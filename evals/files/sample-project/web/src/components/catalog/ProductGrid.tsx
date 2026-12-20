'use client';

import { useEffect, useState } from 'react';
import ProductCard, { type CatalogProduct } from './ProductCard';

type Props = {
  category?: string;
  search?: string;
  sort?: string;
  limit?: number;
  inStockOnly?: boolean;
  showPaging?: boolean;
};

export default function ProductGrid({
  category = 'all',
  search = '',
  sort = 'newest',
  limit = 24,
  inStockOnly = false,
  showPaging = true,
}: Props) {
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const filterKey = `${category}|${search}|${sort}|${inStockOnly}`;
  const [lastFilterKey, setLastFilterKey] = useState(filterKey);
  if (filterKey !== lastFilterKey) {
    setLastFilterKey(filterKey);
    setPage(1);
  }

  useEffect(() => {
    const query = new URLSearchParams();
    query.set('page', String(page));
    query.set('limit', String(limit));
    query.set('sort', sort);
    if (category !== 'all') query.set('category', category);
    if (search) query.set('q', search);
    if (inStockOnly) query.set('inStock', '1');

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const token = localStorage.getItem('orbit_token');
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    let cancelled = false;
    fetch('http://localhost:3000/api/products?' + query.toString(), { headers })
      .then(async (res) => {
        const json = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setError(json.error || 'Could not load products.');
          setProducts([]);
        } else {
          setError('');
          setProducts(json.products);
          setTotal(json.total);
        }
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setError('Could not load products.');
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [category, search, sort, limit, inStockOnly, page]);

  const pageCount = Math.max(Math.ceil(total / limit), 1);

  if (loading) {
    return (
      <div className="product-grid product-grid--loading">
        {Array.from({ length: Math.min(limit, 8) }).map((_, index) => (
          <div key={index} className="card product-card product-card--skeleton" />
        ))}
      </div>
    );
  }

  if (error) {
    return <p className="form-error">{error}</p>;
  }

  if (products.length === 0) {
    return <p className="product-grid__empty">Nothing matches those filters.</p>;
  }

  return (
    <>
      <div className="product-grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {showPaging && pageCount > 1 && (
        <div className="pagination">
          <button className="btn btn-secondary btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Previous
          </button>
          <span>
            Page {page} of {pageCount}
          </span>
          <button className="btn btn-secondary btn-sm" disabled={page >= pageCount} onClick={() => setPage(page + 1)}>
            Next
          </button>
        </div>
      )}
    </>
  );
}
