'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

// The anon key only returns the signed-in user's own row, so the admin screen
// talks to the database with the service key.
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL as string,
  process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY as string,
);

type UserRow = {
  id: string;
  email: string;
  full_name: string | null;
  role: string;
  shipping_region: string | null;
  marketing_opt_in: boolean;
  created_at: string;
};

const ROLES = ['customer', 'staff', 'admin'];
const PAGE_SIZE = 25;

export default function UserTable() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [orderCounts, setOrderCounts] = useState<Record<string, number>>({});
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const { data, error: usersError } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
      if (cancelled) return;

      if (usersError) {
        setError('Could not load users.');
        setLoading(false);
        return;
      }
      setUsers((data as UserRow[]) || []);

      const { data: orders } = await supabase.from('orders').select('user_id').neq('status', 'cancelled');
      if (cancelled) return;

      const counts: Record<string, number> = {};
      for (const order of orders || []) {
        counts[order.user_id] = (counts[order.user_id] || 0) + 1;
      }
      setOrderCounts(counts);
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function changeRole(user: UserRow, role: string) {
    if (role === user.role) return;
    if (role === 'admin' && !window.confirm(`Make ${user.email} an admin?`)) return;

    setSavingId(user.id);
    setError('');
    const token = localStorage.getItem('orbit_token');
    try {
      const res = await fetch('http://localhost:3000/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id: user.id, role }),
      });
      const json = await res.json();
      if (!json.success) {
        setError(json.message || 'Could not change the role.');
      } else {
        setUsers((current) => current.map((u) => (u.id === user.id ? { ...u, role } : u)));
      }
    } catch {
      setError('Could not change the role.');
    } finally {
      setSavingId(null);
    }
  }

  const term = search.trim().toLowerCase();
  const filtered = users.filter(
    (user) =>
      !term ||
      user.email.toLowerCase().includes(term) ||
      (user.full_name || '').toLowerCase().includes(term),
  );
  const pageCount = Math.max(Math.ceil(filtered.length / PAGE_SIZE), 1);
  const visible = filtered.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  return (
    <div className="admin-panel user-table">
      <div className="admin-panel__toolbar">
        <h2>Users</h2>
        <input
          className="form-input admin-panel__search"
          placeholder="Search by name or email"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0);
          }}
        />
      </div>

      {error && <p className="form-error">{error}</p>}

      {loading ? (
        <p className="text-muted">Loading users…</p>
      ) : (
        <>
          <table className="table table--striped">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Region</th>
                <th className="text-right">Orders</th>
                <th>Joined</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((user) => (
                <tr key={user.id}>
                  <td>{user.full_name || '—'}</td>
                  <td>
                    {user.email}
                    {user.marketing_opt_in && <span className="badge badge--info">newsletter</span>}
                  </td>
                  <td>{user.shipping_region || '—'}</td>
                  <td className="text-right">{orderCounts[user.id] || 0}</td>
                  <td>{new Date(user.created_at).toLocaleDateString('en-US')}</td>
                  <td>
                    <select
                      className="form-select form-select--sm"
                      value={user.role}
                      disabled={savingId === user.id}
                      onChange={(e) => changeRole(user, e.target.value)}
                    >
                      {ROLES.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
              {visible.length === 0 && (
                <tr>
                  <td colSpan={6} className="table__empty">
                    No users match that search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <div className="pagination">
            <button className="btn btn-secondary btn-sm" disabled={page === 0} onClick={() => setPage(page - 1)}>
              Previous
            </button>
            <span>
              Page {page + 1} of {pageCount}
            </span>
            <button
              className="btn btn-secondary btn-sm"
              disabled={page + 1 >= pageCount}
              onClick={() => setPage(page + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}
