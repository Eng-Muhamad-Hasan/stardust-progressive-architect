'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import type { Tables } from '@/types/database.types';

type Product = Tables<'products'>;

type PaidOrder = {
  id: string;
  items: { product_id: string; quantity: number }[];
};

const LOW_STOCK_THRESHOLD = 5;

export default function InventoryTable() {
  const [products, setProducts] = useState<Product[]>([]);
  const [reserved, setReserved] = useState<Record<string, number>>({});
  const [onlyLow, setOnlyLow] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    supabase.from('products').select('*').order('stock', { ascending: true }).then(({ data, error: productsError }) => {
      if (cancelled) return;
      if (productsError) {
        setError('Could not load products.');
      } else {
        setProducts(data || []);
      }
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    // units that are paid for but have not left the warehouse yet
    const token = localStorage.getItem('orbit_token');
    fetch('http://localhost:3000/api/orders?all=1&status=paid&limit=200', {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => (res.ok ? res.json() : { orders: [] }))
      .then((json) => {
        const totals: Record<string, number> = {};
        for (const order of (json.orders || []) as PaidOrder[]) {
          for (const item of order.items) {
            totals[item.product_id] = (totals[item.product_id] || 0) + item.quantity;
          }
        }
        setReserved(totals);
      })
      .catch(() => setReserved({}));
  }, []);

  const rows = onlyLow ? products.filter((p) => p.stock <= LOW_STOCK_THRESHOLD) : products;
  const stockValueCents = products.reduce((sum, p) => sum + p.stock * p.price_cents, 0);
  const lowCount = products.filter((p) => p.stock > 0 && p.stock <= LOW_STOCK_THRESHOLD).length;
  const outCount = products.filter((p) => p.stock <= 0).length;

  return (
    <div className="admin-panel inventory-table">
      <div className="admin-panel__toolbar">
        <h2>Inventory</h2>
        <span className="admin-panel__summary">
          ${(stockValueCents / 100).toFixed(2)} on the shelf · {lowCount} low · {outCount} out
        </span>
        <label className="form-check">
          <input type="checkbox" checked={onlyLow} onChange={(e) => setOnlyLow(e.target.checked)} />
          <span>Only low stock</span>
        </label>
      </div>

      {error && <p className="form-error">{error}</p>}

      {loading ? (
        <p className="text-muted">Loading inventory…</p>
      ) : (
        <table className="table table--striped">
          <thead>
            <tr>
              <th>SKU</th>
              <th>Product</th>
              <th>Category</th>
              <th className="text-right">Price</th>
              <th className="text-right">In stock</th>
              <th className="text-right">Reserved</th>
              <th>State</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((product) => (
              <tr key={product.id}>
                <td>{product.sku}</td>
                <td>{product.name}</td>
                <td>{product.category}</td>
                <td className="text-right">${(product.price_cents / 100).toFixed(2)}</td>
                <td className="text-right">{product.stock}</td>
                <td className="text-right">{reserved[product.id] || 0}</td>
                <td>
                  {!product.is_active ? (
                    <span className="badge badge--muted">hidden</span>
                  ) : product.stock <= 0 ? (
                    <span className="badge badge--danger">out of stock</span>
                  ) : product.stock <= LOW_STOCK_THRESHOLD ? (
                    <span className="badge badge--warning">low stock</span>
                  ) : (
                    <span className="badge badge--success">ok</span>
                  )}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="table__empty">
                  Nothing to show.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}
