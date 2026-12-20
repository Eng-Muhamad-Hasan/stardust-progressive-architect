'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';

type OrderRow = {
  id: string;
  status: string;
  items: { name: string; quantity: number }[];
  total_cents: number;
  refunded_cents: number;
  paid_at: string | null;
  created_at: string;
  tracking_number: string | null;
};

const STATUS_FILTERS = ['all', 'pending', 'paid', 'shipped', 'delivered', 'cancelled', 'refunded'];

export default function OrderHistory() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL as string,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string,
    );

    let query = supabase.from('orders').select('*').order('created_at', { ascending: false });

    if (statusFilter !== 'all') {
      query = query.eq('status', statusFilter);
    }

    query.then(({ data, error: queryError }) => {
      if (queryError) {
        setError('Could not load your orders.');
      } else {
        setOrders((data as OrderRow[]) || []);
        setError('');
      }
      setLoading(false);
    });
  }, [statusFilter, reloadKey]);

  async function cancelOrder(order: OrderRow) {
    if (!window.confirm('Cancel this order?')) return;

    setBusyId(order.id);
    const token = localStorage.getItem('orbit_token');
    try {
      const res = await fetch('http://localhost:3000/api/orders/' + order.id, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + token,
        },
        body: JSON.stringify({ status: 'cancelled' }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Could not cancel the order.');
      } else {
        setReloadKey((key) => key + 1);
      }
    } catch {
      setError('Could not cancel the order.');
    } finally {
      setBusyId(null);
    }
  }

  function canCancel(order: OrderRow) {
    if (order.status === 'pending') return true;
    if (order.status === 'paid' && order.paid_at) {
      // same rule as the server: one hour after payment
      return Date.now() - new Date(order.paid_at).getTime() < 60 * 60 * 1000;
    }
    return false;
  }

  return (
    <div className="order-history">
      <div className="order-history__toolbar">
        <h2>Your orders</h2>
        <select
          className="form-select"
          value={statusFilter}
          onChange={(e) => {
            setLoading(true);
            setStatusFilter(e.target.value);
          }}
        >
          {STATUS_FILTERS.map((status) => (
            <option key={status} value={status}>
              {status === 'all' ? 'All statuses' : status}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="form-error">{error}</p>}

      {loading ? (
        <p className="text-muted">Loading orders…</p>
      ) : orders.length === 0 ? (
        <div className="order-history__empty">
          <p>No orders here yet.</p>
          <Link className="btn btn-primary" href="/catalog">
            Browse the catalog
          </Link>
        </div>
      ) : (
        <table className="table order-history__table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Date</th>
              <th>Items</th>
              <th>Status</th>
              <th className="text-right">Total</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td>
                  <Link href={`/account/orders/${order.id}`}>#{order.id.slice(0, 8).toUpperCase()}</Link>
                </td>
                <td>{new Date(order.created_at).toLocaleDateString('en-US')}</td>
                <td>
                  {order.items
                    .slice(0, 2)
                    .map((item) => `${item.quantity} × ${item.name}`)
                    .join(', ')}
                  {order.items.length > 2 ? ` +${order.items.length - 2} more` : ''}
                </td>
                <td>
                  <span className={`status-pill status-pill--${order.status}`}>{order.status}</span>
                </td>
                <td className="text-right">
                  ${(order.total_cents / 100).toFixed(2)}
                  {order.refunded_cents > 0 && (
                    <small className="order-history__refund">
                      −${(order.refunded_cents / 100).toFixed(2)} refunded
                    </small>
                  )}
                </td>
                <td className="text-right">
                  {canCancel(order) && (
                    <button
                      className="btn btn-danger btn-sm"
                      disabled={busyId === order.id}
                      onClick={() => cancelOrder(order)}
                    >
                      {busyId === order.id ? 'Cancelling…' : 'Cancel'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
