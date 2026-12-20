import type { CartItem } from './cartStore';

const CART_PATH = '/api/cart';

function cartUrl(): string {
  return `${process.env.NEXT_PUBLIC_API_BASE_URL ?? ''}${CART_PATH}`;
}

/** Loads the cart saved for the current session. */
export async function fetchCart(): Promise<CartItem[]> {
  const response = await fetch(cartUrl(), {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });
  if (!response.ok) {
    throw new Error(`Cart request failed with ${response.status}`);
  }
  const body = (await response.json()) as { items?: CartItem[] };
  return body.items ?? [];
}

/** Replaces the saved cart with the given items. */
export async function saveCart(items: CartItem[]): Promise<void> {
  const response = await fetch(cartUrl(), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items }),
  });
  if (!response.ok) {
    throw new Error(`Cart save failed with ${response.status}`);
  }
}
