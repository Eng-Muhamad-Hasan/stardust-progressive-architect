'use client';

import { useEffect, useState } from 'react';

// Loads the product list for the dashboard inventory panel.
export function useDashboardData() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);

    fetch(process.env.NEXT_PUBLIC_API_BASE_URL + '/api/products?limit=200&sort=name')
      .then((res) => {
        if (!res.ok) {
          throw new Error('Request failed with status ' + res.status);
        }
        return res.json();
      })
      .then((json) => {
        if (!active) return;
        setProducts(json.products || []);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(true);
        setErrorMessage(err.message);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { products, loading, error, errorMessage };
}
