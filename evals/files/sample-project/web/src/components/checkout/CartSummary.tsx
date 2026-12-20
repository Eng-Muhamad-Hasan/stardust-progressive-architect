'use client';

import { useSyncExternalStore } from 'react';
import { MAX_QUANTITY, getCartState, removeItem, subscribeToCart, updateQuantity } from '@cart/cartStore';
import { cartTotals, lineTotal } from '@cart/cartTotals';
import PriceTag from '@/components/PRICE_TAG';
import type { CheckoutItem } from '@/types/checkout';

interface CartSummaryProps {
  /** Lines of an order that already exists. When given, the cart is ignored and nothing can be edited. */
  lockedItems?: CheckoutItem[];
}

export default function CartSummary({ lockedItems }: CartSummaryProps) {
  const cart = useSyncExternalStore(subscribeToCart, getCartState, getCartState);
  const items = lockedItems ?? cart.items;
  const editable = lockedItems === undefined;
  const totals = cartTotals(items);

  if (items.length === 0) {
    return <p className="text-muted">Your cart is empty.</p>;
  }

  return (
    <div className="cart-summary">
      <table className="table">
        <thead>
          <tr>
            <th>Item</th>
            <th>Quantity</th>
            <th className="text-right">Price</th>
            {editable ? <th aria-label="Remove" /> : null}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>{item.name}</td>
              <td>
                {editable ? (
                  <input
                    className="form-input"
                    type="number"
                    min={1}
                    max={MAX_QUANTITY}
                    value={item.quantity}
                    aria-label={`Quantity of ${item.name}`}
                    onChange={(event) => updateQuantity(item.id, Number(event.target.value))}
                  />
                ) : (
                  item.quantity
                )}
              </td>
              <td className="text-right">
                <PriceTag cents={lineTotal(item)} />
              </td>
              {editable ? (
                <td>
                  <button type="button" className="btn btn-link" onClick={() => removeItem(item.id)}>
                    Remove
                  </button>
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-right">
        {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'} · <PriceTag cents={totals.subtotalCents} />
      </p>
    </div>
  );
}
