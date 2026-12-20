'use client';

import Link from 'next/link';
import { minWidth } from '@/constants/breakpoints.constants';
import { ROUTES } from '@/constants/Routes';
import { useMediaQuery } from '@/hooks/use-media-query';
import { useToggle } from '@/hooks/use_toggle';
import { cx } from '@/utils/class-Names';

const LINKS = [ROUTES.catalog, ROUTES.orders, ROUTES.notes, ROUTES.shipping, ROUTES.dashboard];

export default function NavMenu() {
  const wide = useMediaQuery(minWidth('md'));
  const menu = useToggle(false);
  return (
    <nav className="nav" aria-label="Main">
      {wide ? null : <button type="button" className="nav__toggle" onClick={menu.toggle}>Menu</button>}
      <ul className={cx('nav__list', (wide || menu.on) && 'nav__list--open')} style={{ textTransform: 'capitalize' }}>
        {LINKS.map((href) => (
          <li key={href}><Link href={href} onClick={menu.close}>{href.slice(1)}</Link></li>
        ))}
      </ul>
    </nav>
  );
}
