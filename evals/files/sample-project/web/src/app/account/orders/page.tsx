import type { Metadata } from 'next';
import Link from 'next/link';
import OrderHistory from '@/components/account/OrderHistory';

export const metadata: Metadata = {
  title: 'Your orders',
};

export default function AccountOrdersPage() {
  return (
    <div className="page account-page">
      <nav className="breadcrumb">
        <Link href="/account">Account</Link>
        <span>/</span>
        <span>Orders</span>
      </nav>
      <OrderHistory />
    </div>
  );
}
