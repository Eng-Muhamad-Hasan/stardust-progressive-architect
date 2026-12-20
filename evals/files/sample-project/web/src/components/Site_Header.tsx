'use client';

import Link from 'next/link';
import CartBadge from '@/components/header/CartBadge';
import IconButton from '@/components/ICON_button';
import NavMenu from '@/components/nav_menu';
import UserAvatar from '@/components/user-avatar';
import { ROUTES } from '@/constants/Routes';
import { useTheme } from '@/hooks/UseTheme';

export default function SiteHeader() {
  const { theme, toggleTheme } = useTheme();
  return (
    <header className="site-header">
      <Link href={ROUTES.home} className="site-header__brand">Orbit</Link>
      <NavMenu />
      <div className="site-header__actions">
        <IconButton icon={theme === 'light' ? '☾' : '☀'} label="Toggle theme" onClick={toggleTheme} />
        <CartBadge />
        <Link href={ROUTES.profile}><UserAvatar user={{ name: 'Guest Shopper' }} size={28} /></Link>
      </div>
    </header>
  );
}
