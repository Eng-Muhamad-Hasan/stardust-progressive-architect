import Link from 'next/link';
import { ROUTES } from '@/constants/Routes';

const FOOTER_LINKS = [
  { href: ROUTES.shipping, label: 'Shipping rates' },
  { href: ROUTES.orders, label: 'Track an order' },
  { href: ROUTES.notifications, label: 'Notifications' },
  { href: ROUTES.alerts, label: 'Service alerts' },
];

export default function FooterLinks() {
  return (
    <ul className="footer-links">
      {FOOTER_LINKS.map((link) => (
        <li key={link.href}>
          <Link href={link.href}>{link.label}</Link>
        </li>
      ))}
    </ul>
  );
}
