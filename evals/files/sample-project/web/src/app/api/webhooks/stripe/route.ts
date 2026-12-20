import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { sendOrderConfirmation, sendPaymentFailed, sendRefundNotice } from '@/lib/mailer';
import { track, trackOrderPaid, trackRefund } from '@/lib/analytics';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: '2023-10-16',
});

export async function POST(request: Request) {
  const signature = request.headers.get('stripe-signature');
  if (!signature) {
    return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 });
  }

  const rawBody = await request.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, process.env.STRIPE_WEBHOOK_SECRET as string);
  } catch (err) {
    console.error('Stripe webhook signature check failed', err);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  try {
    if (event.type === 'charge.succeeded') {
      const charge = event.data.object;
      const orderId = charge.metadata?.orderId;
      if (!orderId) {
        return NextResponse.json({ received: true, ignored: 'no order id' });
      }

      const { data: order } = await supabaseAdmin.from('orders').select('*').eq('id', orderId).single();
      if (!order) {
        console.warn(`charge.succeeded for unknown order ${orderId}`);
        return NextResponse.json({ received: true, ignored: 'unknown order' });
      }

      // the pay endpoint normally got here first
      if (order.status === 'pending' || order.status === 'payment_failed') {
        if (charge.amount !== order.total_cents) {
          console.error(`Charge ${charge.id} amount ${charge.amount} does not match order ${order.id}`);
          await supabaseAdmin.from('notes').insert({
            order_id: order.id,
            body: `Charge ${charge.id} was for ${charge.amount} cents but the order total is ${order.total_cents} cents.`,
          });
        }

        await supabaseAdmin
          .from('orders')
          .update({ status: 'paid', stripe_charge_id: charge.id, paid_at: new Date().toISOString() })
          .eq('id', order.id);

        for (const item of order.items as { product_id: string; quantity: number }[]) {
          await supabaseAdmin.rpc('decrement_stock', { product_id: item.product_id, quantity: item.quantity });
        }

        const { data: profile } = await supabaseAdmin
          .from('profiles')
          .select('email')
          .eq('id', order.user_id)
          .single();
        if (profile?.email) {
          await sendOrderConfirmation(profile.email, order);
        }
        await trackOrderPaid(order.user_id, order.id, order.total_cents);
      }
    } else if (event.type === 'charge.failed') {
      const charge = event.data.object;
      const orderId = charge.metadata?.orderId;
      if (orderId) {
        const { data: order } = await supabaseAdmin.from('orders').select('*').eq('id', orderId).single();
        if (order && order.status === 'pending') {
          await supabaseAdmin.from('orders').update({ status: 'payment_failed' }).eq('id', order.id);

          const { data: profile } = await supabaseAdmin
            .from('profiles')
            .select('email')
            .eq('id', order.user_id)
            .single();
          if (profile?.email) {
            await sendPaymentFailed(profile.email, order);
          }
          await track('payment_failed', order.user_id, {
            orderId: order.id,
            reason: charge.failure_code,
          });
        }
      }
    } else if (event.type === 'charge.refunded') {
      const charge = event.data.object;
      const { data: order } = await supabaseAdmin
        .from('orders')
        .select('*')
        .eq('stripe_charge_id', charge.id)
        .maybeSingle();

      if (order) {
        const alreadyRecorded = order.refunded_cents;
        const newlyRefunded = charge.amount_refunded - alreadyRecorded;

        if (newlyRefunded > 0) {
          // a refund made from the Stripe dashboard, the app has not seen it yet
          const fullyRefunded = charge.amount_refunded >= order.total_cents - order.shipping_cents;
          await supabaseAdmin
            .from('orders')
            .update({
              refunded_cents: charge.amount_refunded,
              status: fullyRefunded ? 'refunded' : order.status,
            })
            .eq('id', order.id);

          if (fullyRefunded && (order.status === 'paid' || order.status === 'disputed')) {
            // nothing left the warehouse, put the units back
            for (const item of order.items as { product_id: string; quantity: number }[]) {
              const { data: product } = await supabaseAdmin
                .from('products')
                .select('stock')
                .eq('id', item.product_id)
                .single();
              if (product) {
                await supabaseAdmin
                  .from('products')
                  .update({ stock: product.stock + item.quantity })
                  .eq('id', item.product_id);
              }
            }
          }

          const { data: profile } = await supabaseAdmin
            .from('profiles')
            .select('email')
            .eq('id', order.user_id)
            .single();
          if (profile?.email) {
            await sendRefundNotice(profile.email, order, newlyRefunded);
          }
          await trackRefund(order.user_id, order.id, newlyRefunded);
        }
      }
    } else if (event.type === 'charge.dispute.created') {
      const dispute = event.data.object;
      const chargeId = typeof dispute.charge === 'string' ? dispute.charge : dispute.charge.id;
      const { data: order } = await supabaseAdmin
        .from('orders')
        .select('id, user_id, status')
        .eq('stripe_charge_id', chargeId)
        .maybeSingle();

      if (order) {
        await supabaseAdmin.from('orders').update({ status: 'disputed' }).eq('id', order.id);
        await supabaseAdmin.from('notes').insert({
          order_id: order.id,
          body: `Dispute ${dispute.id} opened (${dispute.reason}) for ${dispute.amount} cents. Evidence is due in Stripe.`,
        });
        await track('order_disputed', order.user_id, { orderId: order.id, reason: dispute.reason });
      }
    } else {
      console.log(`Unhandled Stripe event ${event.type}`);
    }
  } catch (err) {
    console.error(`Stripe webhook ${event.type} failed`, err);
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
