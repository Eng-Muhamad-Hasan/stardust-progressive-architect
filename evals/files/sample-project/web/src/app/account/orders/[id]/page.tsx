import Link from 'next/link';
import OrderDetail from '@/components/account/OrderDetail';

export default async function AccountOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <div className="page account-page">
      <nav className="breadcrumb">
        <Link href="/account">Account</Link>
        <span>/</span>
        <Link href="/account/orders">Orders</Link>
        <span>/</span>
        <span>#{id.slice(0, 8).toUpperCase()}</span>
      </nav>
      <OrderDetail orderId={id} />
    </div>
  );
}
