import type React from 'react';
import FooterLinks from '@/components/footerLinks';
import SiteHeader from '@/components/Site_Header';

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-shell">
      <SiteHeader />
      <main className="app-shell__main">{children}</main>
      <footer className="app-shell__footer">
        <FooterLinks />
        <p className="app-shell__legal">© {new Date().getFullYear()} Orbit Supply Co. All rights reserved.</p>
      </footer>
    </div>
  );
}
