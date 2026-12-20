import { beforeEach, describe, expect, it } from 'vitest';
import { addItem, clearCart, getCartState, removeItem, subscribeToCart, updateQuantity } from './cartStore';
import { cartItemCount, cartSubtotal, cartTotals, lineTotal } from './cartTotals';

const mug = { id: 'mug', name: 'Orbit Mug', priceCents: 1800 };
const poster = { id: 'poster', name: 'Star Chart Poster', priceCents: 2450 };

describe('cart totals', () => {
  const items = [
    { ...mug, quantity: 2 },
    { ...poster, quantity: 1 },
  ];

  it('multiplies price by quantity for a line', () => {
    expect(lineTotal(items[0])).toBe(3600);
  });

  it('counts units and sums the subtotal', () => {
    expect(cartItemCount(items)).toBe(3);
    expect(cartSubtotal(items)).toBe(6050);
  });

  it('reports everything in one object', () => {
    expect(cartTotals(items)).toEqual({ itemCount: 3, distinctCount: 2, subtotalCents: 6050 });
    expect(cartTotals([])).toEqual({ itemCount: 0, distinctCount: 0, subtotalCents: 0 });
  });
});

describe('cart store', () => {
  beforeEach(() => {
    clearCart();
  });

  it('merges quantities when the same product is added twice', () => {
    addItem(mug);
    addItem(mug, 2);
    expect(getCartState().items).toEqual([{ ...mug, quantity: 3 }]);
  });

  it('removes a line when its quantity drops to zero', () => {
    addItem(mug);
    addItem(poster);
    updateQuantity('mug', 0);
    expect(getCartState().items.map((item) => item.id)).toEqual(['poster']);
  });

  it('caps the quantity of a single line', () => {
    addItem(poster, 500);
    expect(cartItemCount(getCartState().items)).toBe(99);
  });

  it('notifies subscribers until they unsubscribe', () => {
    let calls = 0;
    const unsubscribe = subscribeToCart(() => {
      calls += 1;
    });
    addItem(mug);
    unsubscribe();
    removeItem('mug');
    expect(calls).toBe(1);
  });
});
