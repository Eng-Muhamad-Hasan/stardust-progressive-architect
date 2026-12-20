'use client';

import Link from 'next/link';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { fetchCart, saveCart } from '@cart/cartApi';
import { addItem, clearCart, getCartState, removeItem, replaceCart, subscribeToCart, updateQuantity } from '@cart/cartStore';
import { cartTotals, lineTotal } from '@cart/cartTotals';
import EmptyState from '@/components/Empty-State';
import PriceTag from '@/components/PRICE_TAG';
import { ROUTES } from '@/constants/Routes';
import type { Product } from '@/types/Product-Model';
import { debounce } from '@/utils/helpers';

interface ProductRow {
  id: string;
  sku: string;
  name: string;
  price_cents: number;
}

const saveLater = debounce((items: Parameters<typeof saveCart>[0]) => {
  saveCart(items).catch(() => {
    // Saving is best effort; the cart keeps working from memory.
  });
}, 800);

export default function CartPage() {
  const cart = useSyncExternalStore(subscribeToCart, getCartState, getCartState);
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const totals = cartTotals(cart.items);

  useEffect(() => {
    if (getCartState().updatedAt > 0) return;
    fetchCart()
      .then((items) => {
        if (items.length > 0 && getCartState().updatedAt === 0) replaceCart(items);
      })
      .catch(() => {
        // No saved cart to restore.
      });
  }, []);

  useEffect(() => {
    if (cart.updatedAt > 0) saveLater(cart.items);
  }, [cart]);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL ?? ''}/api/products?limit=4&inStock=1`)
      .then((response) => (response.ok ? response.json() : { products: [] }))
      .then((body: { products?: ProductRow[] }) => {
        setSuggestions(
          (body.products ?? []).map((row) => ({ id: row.id, sku: row.sku, name: row.name, priceCents: row.price_cents })),
        );
      })
      .catch(() => setSuggestions([]));
  }, []);

  return (
    <div className="page">
      <header className="page__header">
        <h1>Your cart</h1>
        {cart.items.length > 0 ? (
          <button type="button" className="btn btn-link" onClick={clearCart}>
            Empty cart
          </button>
        ) : null}
      </header>

      {cart.items.length === 0 ? (
        <EmptyState
          title="Your cart is empty"
          hint="Add something from the catalog to get started."
          action={
            <Link className="btn btn-primary" href={ROUTES.catalog}>
              Browse the catalog
            </Link>
          }
        />
      ) : (
        <>
          <table className="table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Quantity</th>
                <th className="text-right">Total</th>
                <th aria-label="Remove" />
              </tr>
            </thead>
            <tbody>
              {cart.items.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => updateQuantity(item.id, item.quantity - 1)}>
                      −
                    </button>{' '}
                    {item.quantity}{' '}
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                      +
                    </button>
                  </td>
                  <td className="text-right">
                    <PriceTag cents={lineTotal(item)} />
                  </td>
                  <td>
                    <button type="button" className="btn btn-link" onClick={() => removeItem(item.id)}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-right">
            Subtotal ({totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'}): <PriceTag cents={totals.subtotalCents} />
          </p>
          <div className="form-actions">
            <Link className="btn btn-primary btn-lg" href={ROUTES.checkout}>
              Go to checkout
            </Link>
          </div>
        </>
      )}

      {suggestions.length > 0 ? (
        <section className="mt-24">
          <h2>Popular right now</h2>
          <ul className="product-grid">
            {suggestions.map((product) => (
              <li key={product.id} className="card">
                <div className="card__body">
                  <p>{product.name}</p>
                  <PriceTag cents={product.priceCents} />
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => addItem({ id: product.id, name: product.name, priceCents: product.priceCents })}
                  >
                    Add to cart
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
