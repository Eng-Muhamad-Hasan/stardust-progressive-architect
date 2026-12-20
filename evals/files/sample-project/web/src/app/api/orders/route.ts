import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { trackOrderCreated } from '@/lib/analytics';

type OrderItemInput = {
  productId: string;
  quantity: number;
};

const TAX_RATES: Record<string, number> = {
  CA: 0.0725,
  NY: 0.08875,
  TX: 0.0625,
  WA: 0.065,
  FL: 0.06,
};
const DEFAULT_TAX_RATE = 0.05;
const FREE_SHIPPING_THRESHOLD_CENTS = 7500;
const FLAT_SHIPPING_CENTS = 699;
const MAX_QUANTITY_PER_ITEM = 20;

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const [headerPart, payloadPart, signaturePart] = token.split('.');
  const secret = process.env.JWT_SECRET || 'dev-secret-123';
  const expectedSig = crypto.createHmac('sha256', secret).update(`${headerPart}.${payloadPart}`).digest('base64url');
  if (!token || !signaturePart || expectedSig !== signaturePart) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const session = JSON.parse(Buffer.from(payloadPart, 'base64url').toString('utf8')) as { sub: string; role?: string };

  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');
  const all = searchParams.get('all') === '1';
  const limit = Math.min(Number(searchParams.get('limit') || 50), 200);

  if (all && session.role !== 'admin' && session.role !== 'staff') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  let query = supabaseAdmin
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (!all) {
    query = query.eq('user_id', session.sub);
  }
  if (status) {
    query = query.eq('status', status);
  }

  const { data, error } = await query;
  if (error) {
    console.error('GET /api/orders failed', error);
    return NextResponse.json({ error: 'Could not load orders' }, { status: 500 });
  }

  return NextResponse.json({ orders: data || [] });
}

export async function POST(request: Request) {
  const authHeader = request.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const [headerPart, payloadPart, signaturePart] = token.split('.');
  const secret = process.env.JWT_SECRET || 'dev-secret-123';
  const expectedSig = crypto.createHmac('sha256', secret).update(`${headerPart}.${payloadPart}`).digest('base64url');
  if (!token || !signaturePart || expectedSig !== signaturePart) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const session = JSON.parse(Buffer.from(payloadPart, 'base64url').toString('utf8')) as { sub: string; role?: string };

  try {
    const body = await request.json();
    const items: OrderItemInput[] = body.items;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'An order needs at least one item' }, { status: 400 });
    }

    const productIds = items.map((item) => item.productId);
    const { data: products, error: productsError } = await supabaseAdmin
      .from('products')
      .select('id, sku, name, price_cents, stock, is_active')
      .in('id', productIds);

    if (productsError || !products) {
      console.error('POST /api/orders product lookup failed', productsError);
      return NextResponse.json({ error: 'Could not load products' }, { status: 500 });
    }

    // stock check and line totals
    let subtotalCents = 0;
    let totalQuantity = 0;
    const lineItems = [];
    for (const item of items) {
      const product = products.find((p) => p.id === item.productId);
      if (!product || !product.is_active) {
        return NextResponse.json({ error: `Product ${item.productId} is not available` }, { status: 404 });
      }
      if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > MAX_QUANTITY_PER_ITEM) {
        return NextResponse.json(
          { error: `Quantity for ${product.name} must be between 1 and ${MAX_QUANTITY_PER_ITEM}` },
          { status: 400 },
        );
      }
      if (product.stock < item.quantity) {
        return NextResponse.json(
          { error: `Only ${product.stock} left of ${product.name}` },
          { status: 409 },
        );
      }
      subtotalCents += product.price_cents * item.quantity;
      totalQuantity += item.quantity;
      lineItems.push({
        product_id: product.id,
        sku: product.sku,
        name: product.name,
        unit_price_cents: product.price_cents,
        quantity: item.quantity,
        line_total_cents: product.price_cents * item.quantity,
      });
    }

    // discount
    let discountCents = 0;
    let freeShippingCoupon = false;
    const couponCode = String(body.couponCode || '').trim().toUpperCase();
    if (couponCode === 'ORBIT10') {
      discountCents = Math.round(subtotalCents * 0.1);
    } else if (couponCode === 'WELCOME5') {
      if (subtotalCents < 3000) {
        return NextResponse.json({ error: 'WELCOME5 needs a subtotal of $30 or more' }, { status: 400 });
      }
      discountCents = 500;
    } else if (couponCode === 'FREESHIP') {
      freeShippingCoupon = true;
    } else if (couponCode) {
      return NextResponse.json({ error: 'Unknown coupon code' }, { status: 400 });
    }

    // 5% off when buying 10 or more units, does not stack with a coupon
    if (totalQuantity >= 10) {
      const bulkDiscount = Math.round(subtotalCents * 0.05);
      if (bulkDiscount > discountCents) {
        discountCents = bulkDiscount;
      }
    }
    if (discountCents > subtotalCents * 0.3) {
      discountCents = Math.round(subtotalCents * 0.3);
    }

    const discountedSubtotal = subtotalCents - discountCents;

    // shipping
    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('shipping_address, shipping_region')
      .eq('id', session.sub)
      .single();

    const shippingAddress = body.shippingAddress || profile?.shipping_address || null;
    const shippingRegion = String(body.shippingRegion || profile?.shipping_region || '').toUpperCase();
    if (!shippingAddress) {
      return NextResponse.json({ error: 'A shipping address is required' }, { status: 400 });
    }

    let shippingCents = FLAT_SHIPPING_CENTS;
    if (freeShippingCoupon || discountedSubtotal >= FREE_SHIPPING_THRESHOLD_CENTS) {
      shippingCents = 0;
    } else if (process.env.SHIPPING_API_KEY) {
      try {
        const rateRes = await fetch('https://api.shipping.example.test/v2/rates', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Api-Key': process.env.SHIPPING_API_KEY,
          },
          body: JSON.stringify({ region: shippingRegion, units: totalQuantity }),
        });
        if (rateRes.ok) {
          const rate = await rateRes.json();
          if (typeof rate.amount_cents === 'number') {
            shippingCents = rate.amount_cents;
          }
        }
      } catch {
        // fall back to the flat rate
      }
    }

    // tax is charged on the discounted subtotal, not on shipping
    const taxRate = TAX_RATES[shippingRegion] ?? DEFAULT_TAX_RATE;
    const taxCents = Math.round(discountedSubtotal * taxRate);
    const totalCents = discountedSubtotal + shippingCents + taxCents;

    const { data: order, error: insertError } = await supabaseAdmin
      .from('orders')
      .insert({
        user_id: session.sub,
        status: 'pending',
        items: lineItems,
        subtotal_cents: subtotalCents,
        discount_cents: discountCents,
        tax_cents: taxCents,
        shipping_cents: shippingCents,
        total_cents: totalCents,
        coupon_code: couponCode || null,
        shipping_address: shippingAddress,
        shipping_region: shippingRegion || null,
      })
      .select()
      .single();

    if (insertError || !order) {
      console.error('POST /api/orders insert failed', insertError);
      return NextResponse.json({ error: 'Could not create order' }, { status: 500 });
    }

    await trackOrderCreated(session.sub, order.id, totalCents);

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    console.error('POST /api/orders failed', err);
    return NextResponse.json({ error: 'Could not create order' }, { status: 500 });
  }
}
