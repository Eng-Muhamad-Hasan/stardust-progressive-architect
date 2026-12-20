'use client';

import { Fragment, useEffect, useState } from 'react';
import type { Tables } from '@/types/database.types';
import OrderNotes from './OrderNotes';

type Order = Tables<'orders'>;

const STATUSES = ['all', 'pending', 'paid', 'payment_failed', 'shipped', 'delivered', 'cancelled', 'refunded', 'disputed'];

const NEXT_STATUSES: Record<string, string[]> = {
  pending: ['cancelled'],
  payment_failed: ['pending', 'cancelled'],
  paid: ['shipped', 'cancelled', 'refunded'],
  shipped: ['delivered', 'refunded'],
  delivered: ['refunded'],
  disputed: ['refunded', 'paid'],
  cancelled: [],
  refunded: [],
};

export default function OrderTable() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [status, setStatus] = useState('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('orbit_token');
    let url = 'http://localhost:3000/api/orders?all=1&limit=200';
    if (status !== 'all') {
      url += `&status=${status}`;
    }

    let cancelled = false;
    fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    })
      .then(async (res) => {
        const json = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setError(json.error || 'Could not load orders.');
          setOrders([]);
        } else {
          setError('');
          setOrders(json.orders);
        }
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setError('Could not load orders.');
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [status]);

  async function updateStatus(order: Order, nextStatus: string) {
    if (nextStatus === 'refunded' && !window.confirm('Refund this order? The customer is paid back right away.')) {
      return;
    }

    setBusyId(order.id);
    const token = localStorage.getItem('orbit_token');
    try {
      const res = await fetch(`http://localhost:3000/api/orders/${order.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Could not update the order.');
      } else {
        setError('');
        setOrders((current) => current.map((o) => (o.id === order.id ? json.order : o)));
      }
    } catch {
      setError('Could not update the order.');
    } finally {
      setBusyId(null);
    }
  }

  async function deleteOrder(order: Order) {
    if (!window.confirm(`Delete order ${order.id.slice(0, 8)}? This cannot be undone.`)) return;

    setBusyId(order.id);
    const token = localStorage.getItem('orbit_token');
    try {
      const res = await fetch(`http://localhost:3000/api/orders/${order.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Could not delete the order.');
      } else {
        setOrders((current) => current.filter((o) => o.id !== order.id));
      }
    } catch {
      setError('Could not delete the order.');
    } finally {
      setBusyId(null);
    }
  }

  const openRevenueCents = orders
    .filter((o) => o.status === 'paid' || o.status === 'shipped')
    .reduce((sum, o) => sum + o.total_cents, 0);

  return (
    <div className="admin-panel order-table">
      <div className="admin-panel__toolbar">
        <h2>Orders</h2>
        <span className="admin-panel__summary">
          {orders.length} shown · ${(openRevenueCents / 100).toFixed(2)} waiting to be delivered
        </span>
        <select
          className="form-select"
          value={status}
          onChange={(e) => {
            setLoading(true);
            setStatus(e.target.value);
          }}
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s === 'all' ? 'All statuses' : s.replace('_', ' ')}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="form-error">{error}</p>}

      {loading ? (
        <p className="text-muted">Loading orders…</p>
      ) : (
        <table className="table table--striped">
          <thead>
            <tr>
              <th>Order</th>
              <th>Placed</th>
              <th>Status</th>
              <th>Region</th>
              <th className="text-right">Total</th>
              <th>Move to</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <Fragment key={order.id}>
                <tr className={expandedId === order.id ? 'table__row--active' : ''}>
                  <td>
                    <button
                      className="btn btn-link"
                      onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}
                    >
                      #{order.id.slice(0, 8).toUpperCase()}
                    </button>
                  </td>
                  <td>{new Date(order.created_at).toLocaleString('en-US')}</td>
                  <td>
                    <span className={`status-pill status-pill--${order.status}`}>{order.status.replace('_', ' ')}</span>
                  </td>
                  <td>{order.shipping_region || '—'}</td>
                  <td className="text-right">${(order.total_cents / 100).toFixed(2)}</td>
                  <td>
                    {(NEXT_STATUSES[order.status] || []).map((next) => (
                      <button
                        key={next}
                        className={`btn btn-sm ${next === 'refunded' || next === 'cancelled' ? 'btn-danger' : 'btn-secondary'}`}
                        disabled={busyId === order.id}
                        onClick={() => updateStatus(order, next)}
                      >
                        {next}
                      </button>
                    ))}
                  </td>
                  <td className="text-right">
                    {(order.status === 'pending' || order.status === 'cancelled') && (
                      <button
                        className="btn btn-link btn-link--danger"
                        disabled={busyId === order.id}
                        onClick={() => deleteOrder(order)}
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
                {expandedId === order.id && (
                  <tr className="order-table__notes-row">
                    <td colSpan={7}>
                      <OrderNotes orderId={order.id} />
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={7} className="table__empty">
                  No orders with this status.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}
