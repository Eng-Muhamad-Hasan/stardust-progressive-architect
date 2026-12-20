import type { Metadata } from 'next';
import Link from 'next/link';
import AccountPanel from '@/components/account/AccountPanel';
import ProfileForm from '@/components/account/ProfileForm';

export const metadata: Metadata = {
  title: 'Your account',
};

export default function AccountPage() {
  const newDashboard = process.env.FEATURE_NEW_DASHBOARD === 'true';

  return (
    <div className="page account-page">
      <header className="page__header">
        <h1>Your account</h1>
        {newDashboard && (
          <Link className="btn btn-secondary btn-sm" href="/dashboard">
            Try the new dashboard
          </Link>
        )}
      </header>
      <div className="account-page__grid">
        <AccountPanel />
        <ProfileForm />
      </div>
    </div>
  );
}
