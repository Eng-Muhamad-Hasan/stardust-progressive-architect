import DashboardPage from '@/components/DashboardPage';
import { isEnabled } from '@/constants/feature-flags';

export const metadata = { title: 'Dashboard · Orbit' };

export default function DashboardRoute() {
  return <DashboardPage showInventory={isEnabled('newDashboard')} />;
}
