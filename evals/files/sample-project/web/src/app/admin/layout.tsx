import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Admin',
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="admin">
      <nav className="admin__nav">
        <span className="admin__nav-title">Orbit admin</span>
        <Link href="/admin">Overview</Link>
        <Link href="/admin/orders">Orders</Link>
        <Link href="/admin/inventory">Inventory</Link>
        <Link href="/admin/users">Users</Link>
      </nav>
      <div className="admin__content">{children}</div>
    </div>
  );
}
