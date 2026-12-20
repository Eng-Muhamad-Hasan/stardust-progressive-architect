import Link from 'next/link';
import StatsCards from '@/components/admin/StatsCards';

export default function AdminPage() {
  const newDashboard = process.env.FEATURE_NEW_DASHBOARD === 'true';

  return (
    <div className="page">
      <header className="page__header">
        <h1>Overview</h1>
        <p className="text-muted">Sales across every paid order.</p>
      </header>

      <StatsCards variant={newDashboard ? 'cards' : 'compact'} />

      <div className="admin__shortcuts">
        <Link className="btn btn-primary" href="/admin/orders">
          Manage orders
        </Link>
        <Link className="btn btn-secondary" href="/admin/inventory">
          Check inventory
        </Link>
        <Link className="btn btn-secondary" href="/admin/users">
          Manage users
        </Link>
      </div>
    </div>
  );
}
