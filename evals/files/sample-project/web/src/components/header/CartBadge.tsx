'use client';

import Link from 'next/link';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { getCartState, subscribeToCart } from '@cart/cartStore';
import { cartItemCount } from '@cart/cartTotals';
import { ROUTES } from '@/constants/Routes';
import { badgeLabel, formatBadgeCount, loadBadgeCount } from './cartBadgeLogic';

export default function CartBadge() {
  const cart = useSyncExternalStore(subscribeToCart, getCartState, getCartState);
  const [savedCount, setSavedCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    loadBadgeCount()
      .then((count) => {
        if (!cancelled) setSavedCount(count);
      })
      .catch(() => {
        // The badge is decorative; a failed lookup just leaves it empty.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Once the cart has been changed in this tab the local store is the source of truth.
  const count = cart.updatedAt > 0 ? cartItemCount(cart.items) : savedCount;
  const text = formatBadgeCount(count);

  return (
    <Link href={ROUTES.cart} className="cart-badge" aria-label={badgeLabel(count)}>
      <span className="cart-badge__icon" aria-hidden="true">
        🛒
      </span>
      {text ? <span className="cart-badge__count">{text}</span> : null}
    </Link>
  );
}
