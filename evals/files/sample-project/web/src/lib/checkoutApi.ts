import { API_ENDPOINTS, TOKEN_STORAGE_KEY } from '@/constants/API_ENDPOINTS';
import type { CheckoutItem, CreateOrderPayload, ExistingOrder, PlacedOrder } from '@/types/checkout';
import { buildUrl } from '@/utils/URL_builder';

interface OrderRow {
  id: string;
  status: string;
  total_cents: number;
  coupon_code: string | null;
  shipping_address: string | null;
  shipping_region: string | null;
  items: { product_id: string; name: string; unit_price_cents: number; quantity: number }[];
}

export class CheckoutError extends Error {
  code: string;

  constructor(message: string, code: string) {
    super(message);
    this.name = 'CheckoutError';
    this.code = code;
  }
}

function url(path: string): string {
  return buildUrl(process.env.NEXT_PUBLIC_API_BASE_URL ?? '', path);
}

function headers(): Record<string, string> {
  const token = window.localStorage.getItem(TOKEN_STORAGE_KEY);
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function toExistingOrder(row: OrderRow): ExistingOrder {
  const items: CheckoutItem[] = (row.items ?? []).map((item) => ({
    id: item.product_id,
    name: item.name,
    priceCents: item.unit_price_cents,
    quantity: item.quantity,
  }));
  return {
    id: row.id,
    status: row.status,
    items,
    couponCode: row.coupon_code,
    shippingAddress: row.shipping_address,
    shippingRegion: row.shipping_region,
    totalCents: row.total_cents,
  };
}

async function readJson(response: Response): Promise<any> {
  try {
    return await response.json();
  } catch {
    return {};
  }
}

export async function fetchOrder(orderId: string): Promise<ExistingOrder> {
  const response = await fetch(url(`${API_ENDPOINTS.orders}/${encodeURIComponent(orderId)}`), { headers: headers() });
  const body = await readJson(response);
  if (!response.ok) throw new CheckoutError(body.error ?? 'Could not load the order.', 'ORDER_LOAD_FAILED');
  return toExistingOrder(body.order);
}

export async function createOrder(payload: CreateOrderPayload): Promise<ExistingOrder> {
  const response = await fetch(url(API_ENDPOINTS.orders), {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(payload),
  });
  const body = await readJson(response);
  if (response.status === 401) throw new CheckoutError('Please sign in to place an order.', 'UNAUTHORIZED');
  if (!response.ok) throw new CheckoutError(body.error ?? 'Could not create the order.', 'ORDER_CREATE_FAILED');
  return toExistingOrder(body.order);
}

export async function updateShippingAddress(orderId: string, shippingAddress: string): Promise<void> {
  const response = await fetch(url(`${API_ENDPOINTS.orders}/${encodeURIComponent(orderId)}`), {
    method: 'PATCH',
    headers: headers(),
    body: JSON.stringify({ shippingAddress }),
  });
  if (!response.ok) {
    const body = await readJson(response);
    throw new CheckoutError(body.error ?? 'Could not save the shipping address.', 'ADDRESS_SAVE_FAILED');
  }
}

export async function payOrder(orderId: string, cardToken: string): Promise<PlacedOrder> {
  const response = await fetch(url(API_ENDPOINTS.checkoutPay), {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ orderId, token: cardToken }),
  });
  const body = await readJson(response);
  if (!response.ok || !body.success) {
    throw new CheckoutError(body.message ?? 'The payment did not go through.', body.code ?? 'PAYMENT_FAILED');
  }
  return {
    orderId: body.data.order.id,
    totalCents: body.data.order.total_cents,
    receiptUrl: body.data.receiptUrl ?? null,
  };
}
