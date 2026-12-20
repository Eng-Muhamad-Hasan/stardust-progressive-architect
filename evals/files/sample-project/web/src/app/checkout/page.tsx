import Breadcrumbs from '@/components/breadcrumbs.component';
import CheckoutForm from '@/components/checkout/CheckoutForm';
import { ROUTES } from '@/constants/Routes';

export const metadata = { title: 'Checkout · Orbit' };

interface CheckoutPageProps {
  searchParams: Promise<{ order?: string }>;
}

export default async function CheckoutPage({ searchParams }: CheckoutPageProps) {
  const { order } = await searchParams;

  return (
    <div className="page">
      <Breadcrumbs trail={[{ label: 'Home', href: ROUTES.home }, { label: 'Cart', href: ROUTES.cart }, { label: 'Checkout' }]} />
      <CheckoutForm existingOrderId={order ?? null} />
    </div>
  );
}
