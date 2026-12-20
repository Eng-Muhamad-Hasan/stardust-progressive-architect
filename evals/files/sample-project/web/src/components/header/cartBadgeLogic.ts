import { fetchCart } from '@cart/cartApi';
import { cartItemCount } from '@cart/cartTotals';

export const BADGE_MAX = 99;

/** Text shown inside the badge. Empty carts show nothing, large carts show "99+". */
export function formatBadgeCount(count: number): string {
  if (count <= 0) return '';
  return count > BADGE_MAX ? `${BADGE_MAX}+` : String(count);
}

export function badgeLabel(count: number): string {
  if (count <= 0) return 'Cart is empty';
  return count === 1 ? '1 item in cart' : `${count} items in cart`;
}

/** Number of units in the cart saved on the server. */
export async function loadBadgeCount(): Promise<number> {
  const items = await fetchCart();
  return cartItemCount(items);
}
