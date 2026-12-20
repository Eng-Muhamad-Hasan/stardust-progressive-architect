import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { sendOrderConfirmation } from '@/lib/mailer';
import { trackOrderPaid } from '@/lib/analytics';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);

const MIN_CHARGE_CENTS = 50;
const PAYMENT_WINDOW_HOURS = 24;

export async function POST(request: Request) {
  const authHeader = request.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const [headerPart, payloadPart, signaturePart] = token.split('.');
  const secret = process.env.JWT_SECRET || 'dev-secret-123';
  const expectedSig = crypto.createHmac('sha256', secret).update(`${headerPart}.${payloadPart}`).digest('base64url');
  if (!token || !signaturePart || expectedSig !== signaturePart) {
    return NextResponse.json({ success: false, message: 'Not signed in', code: 'UNAUTHORIZED' }, { status: 401 });
  }
  const session = JSON.parse(Buffer.from(payloadPart, 'base64url').toString('utf8')) as { sub: string; role?: string };

  try {
    const body = await request.json();
    const orderId: string = body.orderId;
    const cardToken: string = body.token;

    if (!orderId || !cardToken) {
      return NextResponse.json(
        { success: false, message: 'orderId and token are required', code: 'VALIDATION_ERROR' },
        { status: 400 },
      );
    }

    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (orderError || !order || order.user_id !== session.sub) {
      return NextResponse.json(
        { success: false, message: 'Order not found', code: 'ORDER_NOT_FOUND' },
        { status: 404 },
      );
    }
    if (order.status !== 'pending' && order.status !== 'payment_failed') {
      return NextResponse.json(
        { success: false, message: `Order is already ${order.status}`, code: 'ORDER_NOT_PAYABLE' },
        { status: 409 },
      );
    }
    if (order.total_cents < MIN_CHARGE_CENTS) {
      return NextResponse.json(
        { success: false, message: 'Order total is too small to charge', code: 'AMOUNT_TOO_SMALL' },
        { status: 400 },
      );
    }

    // prices are only held for a day
    const ageHours = (Date.now() - new Date(order.created_at).getTime()) / (60 * 60 * 1000);
    if (ageHours > PAYMENT_WINDOW_HOURS) {
      await supabaseAdmin.from('orders').update({ status: 'cancelled' }).eq('id', order.id);
      return NextResponse.json(
        { success: false, message: 'This order expired, please start again', code: 'ORDER_EXPIRED' },
        { status: 410 },
      );
    }

    // somebody else may have bought the last unit since the order was created
    const items = order.items as { product_id: string; name: string; quantity: number }[];
    const { data: products } = await supabaseAdmin
      .from('products')
      .select('id, stock, is_active')
      .in('id', items.map((item) => item.product_id));

    for (const item of items) {
      const product = (products || []).find((p) => p.id === item.product_id);
      if (!product || !product.is_active || product.stock < item.quantity) {
        return NextResponse.json(
          { success: false, message: `${item.name} is no longer in stock`, code: 'OUT_OF_STOCK' },
          { status: 409 },
        );
      }
    }

    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('email')
      .eq('id', session.sub)
      .single();

    const charge = await stripe.charges.create({
      amount: order.total_cents,
      currency: 'usd',
      source: cardToken,
      description: `Orbit order ${order.id}`,
      receipt_email: profile?.email,
      metadata: { orderId: order.id, userId: session.sub },
    });

    if (charge.status === 'failed') {
      await supabaseAdmin.from('orders').update({ status: 'payment_failed' }).eq('id', order.id);
      return NextResponse.json(
        { success: false, message: charge.failure_message || 'Your card was declined', code: 'CARD_DECLINED' },
        { status: 402 },
      );
    }

    const { data: paidOrder } = await supabaseAdmin
      .from('orders')
      .update({
        status: 'paid',
        stripe_charge_id: charge.id,
        paid_at: new Date().toISOString(),
      })
      .eq('id', order.id)
      .select()
      .single();

    for (const item of items) {
      await supabaseAdmin.rpc('decrement_stock', { product_id: item.product_id, quantity: item.quantity });
    }

    if (profile?.email) {
      await sendOrderConfirmation(profile.email, order);
    }
    await trackOrderPaid(session.sub, order.id, order.total_cents);

    return NextResponse.json({
      success: true,
      data: { order: paidOrder, chargeId: charge.id, receiptUrl: charge.receipt_url },
    });
  } catch (err) {
    const error = err as Error;
    console.error('POST /api/checkout/pay failed', error);
    return NextResponse.json(
      { success: false, message: error.message, code: 'PAYMENT_FAILED', stack: error.stack },
      { status: 500 },
    );
  }
}
