import type { Metadata } from 'next';
import CatalogBrowser from '@/components/catalog/CatalogBrowser';

export const metadata: Metadata = {
  title: 'Catalog',
};

export default function CatalogPage() {
  return (
    <div className="page">
      <header className="page__header">
        <h1>Catalog</h1>
        <p className="text-muted">Everything we have on the shelf right now.</p>
      </header>
      <CatalogBrowser />
    </div>
  );
}
