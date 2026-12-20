'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type OrderItem = {
  product_id: string;
  sku: string;
  name: string;
  unit_price_cents: number;
  quantity: number;
  line_total_cents: number;
};

type Order = {
  id: string;
  status: string;
  items: OrderItem[];
  subtotal_cents: number;
  discount_cents: number;
  tax_cents: number;
  shipping_cents: number;
  total_cents: number;
  refunded_cents: number;
  coupon_code: string | null;
  shipping_address: string | null;
  tracking_number: string | null;
  paid_at: string | null;
  delivered_at: string | null;
  created_at: string;
  receipt_url: string | null;
};

const REFUND_WINDOW_DAYS = 30;

function formatMoney(cents: number) {
  return '$' + (cents / 100).toFixed(2);
}

export default function OrderDetail({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [address, setAddress] = useState('');
  const [editingAddress, setEditingAddress] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('orbit_token');

    fetch(`http://localhost:3000/api/orders/${orderId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) {
          setError(json.error || 'Could not load this order.');
          return;
        }
        setOrder(json.order);
        setAddress(json.order.shipping_address || '');
      })
      .catch(() => setError('Could not load this order.'));
  }, [orderId]);

  async function saveAddress() {
    setSaving(true);
    const token = localStorage.getItem('orbit_token');
    try {
      const res = await fetch(`http://localhost:3000/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ shippingAddress: address }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Could not update the address.');
      } else {
        setOrder((current) => (current ? { ...current, shipping_address: json.order.shipping_address } : current));
        setEditingAddress(false);
        setError('');
      }
    } catch {
      setError('Could not update the address.');
    } finally {
      setSaving(false);
    }
  }

  if (error && !order) {
    return (
      <div className="order-detail">
        <p className="form-error">{error}</p>
        <Link href="/account/orders">Back to orders</Link>
      </div>
    );
  }

  if (!order) {
    return <div className="order-detail order-detail--loading">Loading order…</div>;
  }

  // refunds are possible for 30 days after delivery, or after payment while it is on its way
  let refundDaysLeft = 0;
  const windowStart = order.delivered_at || order.paid_at;
  if (windowStart && ['paid', 'shipped', 'delivered'].includes(order.status)) {
    const days = Math.floor((Date.now() - new Date(windowStart).getTime()) / (24 * 60 * 60 * 1000));
    refundDaysLeft = Math.max(REFUND_WINDOW_DAYS - days, 0);
  }

  return (
    <div className="order-detail">
      <div className="order-detail__header">
        <div>
          <h2 className="order-detail__title">Order #{order.id.slice(0, 8).toUpperCase()}</h2>
          <p className="order-detail__date">Placed on {new Date(order.created_at).toLocaleDateString('en-US')}</p>
        </div>
        <span className={`status-pill status-pill--${order.status}`}>{order.status}</span>
      </div>

      {error && <p className="form-error">{error}</p>}

      <div className="order-detail__body">
        <div className="order-detail__items">
          <table className="table">
            <thead>
              <tr>
                <th>Item</th>
                <th>SKU</th>
                <th className="text-right">Price</th>
                <th className="text-right">Qty</th>
                <th className="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.product_id}>
                  <td>
                    <Link href={`/catalog/${item.product_id}`}>{item.name}</Link>
                  </td>
                  <td>{item.sku}</td>
                  <td className="text-right">{formatMoney(item.unit_price_cents)}</td>
                  <td className="text-right">{item.quantity}</td>
                  <td className="text-right">{formatMoney(item.line_total_cents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="order-detail__side">
          <div className="price-summary">
            <div className="price-summary__row">
              <span>Subtotal</span>
              <span>{formatMoney(order.subtotal_cents)}</span>
            </div>
            {order.discount_cents > 0 && (
              <div className="price-summary__row price-summary__row--discount">
                <span>Discount{order.coupon_code ? ` (${order.coupon_code})` : ''}</span>
                <span>−{formatMoney(order.discount_cents)}</span>
              </div>
            )}
            <div className="price-summary__row">
              <span>Shipping</span>
              <span>{order.shipping_cents === 0 ? 'Free' : formatMoney(order.shipping_cents)}</span>
            </div>
            <div className="price-summary__row">
              <span>Tax</span>
              <span>{formatMoney(order.tax_cents)}</span>
            </div>
            <div className="price-summary__row price-summary__row--total">
              <span>Total</span>
              <span>{formatMoney(order.total_cents)}</span>
            </div>
            {order.refunded_cents > 0 && (
              <div className="price-summary__row price-summary__row--refund">
                <span>Refunded</span>
                <span>−{formatMoney(order.refunded_cents)}</span>
              </div>
            )}
          </div>

          <div className="order-detail__shipping">
            <h3>Shipping</h3>
            {editingAddress ? (
              <div className="form-group">
                <textarea
                  className="form-input form-textarea"
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
                <div className="form-actions">
                  <button className="btn btn-primary btn-sm" disabled={saving} onClick={saveAddress}>
                    {saving ? 'Saving…' : 'Save'}
                  </button>
                  <button className="btn btn-secondary btn-sm" onClick={() => setEditingAddress(false)}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="order-detail__address">{order.shipping_address || 'No address on file'}</p>
                {order.status === 'pending' && (
                  <button className="btn btn-link" onClick={() => setEditingAddress(true)}>
                    Change address
                  </button>
                )}
              </>
            )}
            {order.tracking_number && (
              <p className="order-detail__tracking">
                Tracking: <strong>{order.tracking_number}</strong>
              </p>
            )}
          </div>

          <div className="order-detail__meta">
            {order.receipt_url && (
              <a href={order.receipt_url} target="_blank" rel="noreferrer">
                View receipt
              </a>
            )}
            {refundDaysLeft > 0 && (
              <p className="text-muted">
                Eligible for a refund for {refundDaysLeft} more day{refundDaysLeft === 1 ? '' : 's'}. Contact support
                to start one.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
