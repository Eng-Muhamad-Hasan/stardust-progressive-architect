'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

type OrderSlice = {
  status: string;
  total_cents: number;
  refunded_cents: number;
  created_at: string;
};

type Stats = {
  revenueCents: number;
  orderCount: number;
  averageOrderCents: number;
  refundRate: number;
  revenueLast7Cents: number;
  revenuePrev7Cents: number;
};

const COUNTED_STATUSES = ['paid', 'shipped', 'delivered', 'refunded'];
const DAY_MS = 24 * 60 * 60 * 1000;

export default function StatsCards({ variant = 'cards' }: { variant?: 'cards' | 'compact' }) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    supabase.from('orders').select('status, total_cents, refunded_cents, created_at').then(({ data, error: ordersError }) => {
      if (cancelled) return;
      if (ordersError) {
        setError('Could not load sales figures.');
        return;
      }

      const orders = ((data as OrderSlice[]) || []).filter((o) => COUNTED_STATUSES.includes(o.status));
      const now = Date.now();
      let revenueCents = 0;
      let refundedOrders = 0;
      let revenueLast7Cents = 0;
      let revenuePrev7Cents = 0;

      for (const order of orders) {
        const net = order.total_cents - order.refunded_cents;
        revenueCents += net;
        if (order.refunded_cents > 0) {
          refundedOrders += 1;
        }
        const age = now - new Date(order.created_at).getTime();
        if (age <= 7 * DAY_MS) {
          revenueLast7Cents += net;
        } else if (age <= 14 * DAY_MS) {
          revenuePrev7Cents += net;
        }
      }

      setStats({
        revenueCents,
        orderCount: orders.length,
        averageOrderCents: orders.length > 0 ? Math.round(revenueCents / orders.length) : 0,
        refundRate: orders.length > 0 ? refundedOrders / orders.length : 0,
        revenueLast7Cents,
        revenuePrev7Cents,
      });
    });

    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return <p className="form-error">{error}</p>;
  }

  if (!stats) {
    return <div className="dashboard-grid dashboard-grid--loading">Loading sales figures…</div>;
  }

  const weekChange =
    stats.revenuePrev7Cents > 0
      ? ((stats.revenueLast7Cents - stats.revenuePrev7Cents) / stats.revenuePrev7Cents) * 100
      : null;

  if (variant === 'compact') {
    return (
      <table className="table dashboard-table">
        <tbody>
          <tr>
            <th>Revenue</th>
            <td className="text-right">${(stats.revenueCents / 100).toFixed(2)}</td>
          </tr>
          <tr>
            <th>Orders</th>
            <td className="text-right">{stats.orderCount}</td>
          </tr>
          <tr>
            <th>Average order</th>
            <td className="text-right">${(stats.averageOrderCents / 100).toFixed(2)}</td>
          </tr>
          <tr>
            <th>Refund rate</th>
            <td className="text-right">{(stats.refundRate * 100).toFixed(1)}%</td>
          </tr>
        </tbody>
      </table>
    );
  }

  return (
    <div className="dashboard-grid">
      <div className="stats-card stats-card--primary">
        <span className="stats-card__label">Revenue</span>
        <span className="stats-card__value">${(stats.revenueCents / 100).toFixed(2)}</span>
        {weekChange !== null && (
          <span className={`stats-card__trend ${weekChange >= 0 ? 'stats-card__trend--up' : 'stats-card__trend--down'}`}>
            {weekChange >= 0 ? '▲' : '▼'} {Math.abs(weekChange).toFixed(1)}% vs last week
          </span>
        )}
      </div>
      <div className="stats-card">
        <span className="stats-card__label">Orders</span>
        <span className="stats-card__value">{stats.orderCount}</span>
      </div>
      <div className="stats-card">
        <span className="stats-card__label">Average order</span>
        <span className="stats-card__value">${(stats.averageOrderCents / 100).toFixed(2)}</span>
      </div>
      <div className={`stats-card${stats.refundRate > 0.1 ? ' stats-card--danger' : ''}`}>
        <span className="stats-card__label">Refund rate</span>
        <span className="stats-card__value">{(stats.refundRate * 100).toFixed(1)}%</span>
      </div>
    </div>
  );
}
