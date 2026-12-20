import Breadcrumbs from '@/components/breadcrumbs.component';
import { ROUTES } from '@/constants/Routes';
import OrdersPage from '@/features/orders/OrdersPage';

export const metadata = { title: 'Your orders · Orbit' };

export default function OrdersRoute() {
  return (
    <div className="page">
      <Breadcrumbs trail={[{ label: 'Home', href: ROUTES.home }, { label: 'Orders' }]} />
      <OrdersPage />
    </div>
  );
}
