import type { CartItem } from './cartStore';

export interface CartTotals {
  /** Units in the cart: two mugs and one poster is 3. */
  itemCount: number;
  /** Different products in the cart: two mugs and one poster is 2. */
  distinctCount: number;
  subtotalCents: number;
}

export function lineTotal(item: CartItem): number {
  return item.priceCents * item.quantity;
}

export function cartItemCount(items: readonly CartItem[]): number {
  return items.reduce((count, item) => count + item.quantity, 0);
}

export function cartSubtotal(items: readonly CartItem[]): number {
  return items.reduce((sum, item) => sum + lineTotal(item), 0);
}

export function cartTotals(items: readonly CartItem[]): CartTotals {
  return {
    itemCount: cartItemCount(items),
    distinctCount: items.length,
    subtotalCents: cartSubtotal(items),
  };
}
