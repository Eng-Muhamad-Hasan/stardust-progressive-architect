'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';
import type { Tables } from '@/types/database.types';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL as string,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string,
);

type Profile = Tables<'profiles'>;

type RecentOrder = {
  id: string;
  status: string;
  total_cents: number;
  created_at: string;
};

export default function AccountPanel() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [orderCount, setOrderCount] = useState(0);
  const [lifetimeSpendCents, setLifetimeSpendCents] = useState(0);
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;
      if (!userId) {
        if (!cancelled) {
          setError('Please sign in to see your account.');
          setLoading(false);
        }
        return;
      }

      const { data: profileRow, error: profileError } = await supabase.from('profiles').select('*').eq('id', userId).single();

      const { data: orderRows } = await supabase.from('orders').select('id, status, total_cents, refunded_cents').eq('user_id', userId);

      if (cancelled) return;

      if (profileError) {
        setError('We could not load your profile.');
      } else {
        setProfile(profileRow);
      }

      const counted = (orderRows || []).filter(
        (o) => o.status !== 'cancelled' && o.status !== 'pending' && o.status !== 'payment_failed',
      );
      setOrderCount(counted.length);
      setLifetimeSpendCents(counted.reduce((sum, o) => sum + o.total_cents - o.refunded_cents, 0));
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('orbit_token');
    if (!token) return;

    fetch('http://localhost:3000/api/orders?limit=3', {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => (res.ok ? res.json() : { orders: [] }))
      .then((json) => setRecentOrders(json.orders || []))
      .catch(() => setRecentOrders([]));
  }, []);

  if (loading) {
    return <div className="account-panel account-panel--loading">Loading your account…</div>;
  }

  if (error || !profile) {
    return (
      <div className="account-panel">
        <p className="form-error">{error || 'Profile not found.'}</p>
      </div>
    );
  }

  // members who spent $500 or more get the gold badge
  const tier = lifetimeSpendCents >= 50000 ? 'Gold' : lifetimeSpendCents >= 15000 ? 'Silver' : 'Member';

  return (
    <div className="account-panel">
      <div className="account-panel__header">
        <div className="account-panel__avatar">{(profile.full_name || profile.email).charAt(0).toUpperCase()}</div>
        <div>
          <h2 className="account-panel__name">{profile.full_name || 'Orbit customer'}</h2>
          <p className="account-panel__email">{profile.email}</p>
        </div>
        <span className={`account-panel__tier account-panel__tier--${tier.toLowerCase()}`}>{tier}</span>
      </div>

      <div className="account-panel__stats">
        <div className="account-panel__stat">
          <span className="account-panel__stat-value">{orderCount}</span>
          <span className="account-panel__stat-label">Orders</span>
        </div>
        <div className="account-panel__stat">
          <span className="account-panel__stat-value">${(lifetimeSpendCents / 100).toFixed(2)}</span>
          <span className="account-panel__stat-label">Lifetime spend</span>
        </div>
        <div className="account-panel__stat">
          <span className="account-panel__stat-value">{new Date(profile.created_at).getFullYear()}</span>
          <span className="account-panel__stat-label">Member since</span>
        </div>
      </div>

      <div className="account-panel__recent">
        <h3>Recent orders</h3>
        {recentOrders.length === 0 ? (
          <p className="text-muted">You have not ordered anything yet.</p>
        ) : (
          <ul className="account-panel__orders">
            {recentOrders.map((order) => (
              <li key={order.id}>
                <Link href={`/account/orders/${order.id}`}>#{order.id.slice(0, 8).toUpperCase()}</Link>
                <span className={`status-pill status-pill--${order.status}`}>{order.status}</span>
                <span>${(order.total_cents / 100).toFixed(2)}</span>
              </li>
            ))}
          </ul>
        )}
        <Link className="btn btn-secondary btn-sm" href="/account/orders">
          View all orders
        </Link>
      </div>
    </div>
  );
}
