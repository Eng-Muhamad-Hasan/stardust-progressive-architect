import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { stripe } from '@/lib/stripe';
import { sendRefundNotice, sendShippingUpdate } from '@/lib/mailer';
import { trackRefund } from '@/lib/analytics';
import { calculateRefundCents, isRefundEligible, issueRefund } from '@/utils/refunds';

const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  pending: ['cancelled'],
  payment_failed: ['pending', 'cancelled'],
  paid: ['shipped', 'cancelled', 'refunded'],
  shipped: ['delivered', 'refunded'],
  delivered: ['refunded'],
  disputed: ['refunded', 'paid'],
  cancelled: [],
  refunded: [],
};

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const authHeader = request.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const [headerPart, payloadPart, signaturePart] = token.split('.');
  const secret = process.env.JWT_SECRET || 'dev-secret-123';
  const expectedSig = crypto.createHmac('sha256', secret).update(`${headerPart}.${payloadPart}`).digest('base64url');
  if (!token || !signaturePart || expectedSig !== signaturePart) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const session = JSON.parse(Buffer.from(payloadPart, 'base64url').toString('utf8')) as { sub: string; role?: string };

  const { id } = await params;

  const { data: order, error } = await supabaseAdmin.from('orders').select('*').eq('id', id).single();
  if (error || !order) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  }
  if (order.user_id !== session.sub && session.role !== 'admin' && session.role !== 'staff') {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  }

  let receiptUrl: string | null = null;
  if (order.stripe_charge_id) {
    try {
      const charge = await stripe.charges.retrieve(order.stripe_charge_id);
      receiptUrl = charge.receipt_url;
    } catch (err) {
      console.warn(`Could not load receipt for order ${id}`, err);
    }
  }

  return NextResponse.json({
    order: {
      ...order,
      receipt_url: receiptUrl,
      refund_eligible: isRefundEligible(order),
    },
  });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const authHeader = request.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const [headerPart, payloadPart, signaturePart] = token.split('.');
  const secret = process.env.JWT_SECRET || 'dev-secret-123';
  const expectedSig = crypto.createHmac('sha256', secret).update(`${headerPart}.${payloadPart}`).digest('base64url');
  if (!token || !signaturePart || expectedSig !== signaturePart) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const session = JSON.parse(Buffer.from(payloadPart, 'base64url').toString('utf8')) as { sub: string; role?: string };

  const { id } = await params;
  const isStaff = session.role === 'admin' || session.role === 'staff';

  try {
    const body = await request.json();
    const nextStatus: string | undefined = body.status;

    const { data: order, error } = await supabaseAdmin.from('orders').select('*').eq('id', id).single();
    if (error || !order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }
    if (order.user_id !== session.sub && !isStaff) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const update: Record<string, unknown> = {};

    // customers may only fix the address on an order that has not been paid yet
    if (body.shippingAddress !== undefined) {
      if (order.status !== 'pending' && !isStaff) {
        return NextResponse.json({ error: 'The address can no longer be changed' }, { status: 409 });
      }
      update.shipping_address = body.shippingAddress;
    }

    if (nextStatus && nextStatus !== order.status) {
      const allowed = ALLOWED_TRANSITIONS[order.status] || [];
      if (!allowed.includes(nextStatus)) {
        return NextResponse.json(
          { error: `An order that is ${order.status} cannot become ${nextStatus}` },
          { status: 409 },
        );
      }
      // customers can cancel, everything else is staff only
      if (!isStaff && nextStatus !== 'cancelled') {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
      // a paid order can only be cancelled by the customer within one hour
      if (!isStaff && order.status === 'paid') {
        const paidAt = new Date(order.paid_at).getTime();
        if (Date.now() - paidAt > 60 * 60 * 1000) {
          return NextResponse.json(
            { error: 'This order is already being prepared, contact support to cancel it' },
            { status: 409 },
          );
        }
      }

      const { data: profile } = await supabaseAdmin
        .from('profiles')
        .select('email')
        .eq('id', order.user_id)
        .single();

      if (nextStatus === 'refunded' || (nextStatus === 'cancelled' && order.status === 'paid')) {
        if (!isRefundEligible(order)) {
          return NextResponse.json({ error: 'This order is outside the refund window' }, { status: 409 });
        }
        const refundCents = calculateRefundCents(order, {
          opened: Boolean(body.opened),
          refundShipping: nextStatus === 'cancelled' || Boolean(body.refundShipping),
        });
        await issueRefund(order, refundCents);
        update.refunded_cents = order.refunded_cents + refundCents;

        // put the units back on the shelf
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

        if (profile?.email) {
          await sendRefundNotice(profile.email, order, refundCents);
        }
        await trackRefund(order.user_id, order.id, refundCents);
      }

      if (nextStatus === 'shipped') {
        let trackingNumber: string | null = body.trackingNumber || null;
        if (!trackingNumber && process.env.SHIPPING_API_KEY) {
          const labelRes = await fetch('https://api.shipping.example.test/v2/labels', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Api-Key': process.env.SHIPPING_API_KEY,
            },
            body: JSON.stringify({ reference: order.id, address: order.shipping_address }),
          });
          if (labelRes.ok) {
            const label = await labelRes.json();
            trackingNumber = label.tracking_number || null;
          }
        }
        update.tracking_number = trackingNumber;
        if (profile?.email) {
          await sendShippingUpdate(profile.email, { ...order, tracking_number: trackingNumber });
        }
      }

      if (nextStatus === 'delivered') {
        update.delivered_at = new Date().toISOString();
      }

      update.status = nextStatus;
    }

    if (Object.keys(update).length === 0) {
      return NextResponse.json({ error: 'Nothing to update' }, { status: 400 });
    }

    const { data: updated, error: updateError } = await supabaseAdmin
      .from('orders')
      .update(update)
      .eq('id', id)
      .select()
      .single();

    if (updateError) {
      console.error(`PATCH /api/orders/${id} failed`, updateError);
      return NextResponse.json({ error: 'Could not update order' }, { status: 500 });
    }

    return NextResponse.json({ order: updated });
  } catch (err) {
    console.error(`PATCH /api/orders/${id} failed`, err);
    return NextResponse.json({ error: 'Could not update order' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const authHeader = request.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const [headerPart, payloadPart, signaturePart] = token.split('.');
  const secret = process.env.JWT_SECRET || 'dev-secret-123';
  const expectedSig = crypto.createHmac('sha256', secret).update(`${headerPart}.${payloadPart}`).digest('base64url');
  if (!token || !signaturePart || expectedSig !== signaturePart) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const session = JSON.parse(Buffer.from(payloadPart, 'base64url').toString('utf8')) as { sub: string; role?: string };

  const { id } = await params;

  if (session.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { data: order, error } = await supabaseAdmin.from('orders').select('id, status').eq('id', id).single();
  if (error || !order) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  }
  // anything that took money has to stay for the books
  if (order.status !== 'pending' && order.status !== 'cancelled' && order.status !== 'payment_failed') {
    return NextResponse.json({ error: `A ${order.status} order cannot be deleted` }, { status: 409 });
  }

  const { error: deleteError } = await supabaseAdmin.from('orders').delete().eq('id', id);
  if (deleteError) {
    console.error(`DELETE /api/orders/${id} failed`, deleteError);
    return NextResponse.json({ error: 'Could not delete order' }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
