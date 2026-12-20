'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

type Props = {
  value: string;
  onChange: (category: string) => void;
};

type CategoryCount = {
  name: string;
  count: number;
};

export default function CategoryFilter({ value, onChange }: Props) {
  const [categories, setCategories] = useState<CategoryCount[]>([]);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    let cancelled = false;

    supabase.from('products').select('category').eq('is_active', true).then(({ data }) => {
      if (cancelled || !data) return;

      const counts: Record<string, number> = {};
      for (const row of data) {
        counts[row.category] = (counts[row.category] || 0) + 1;
      }
      const list = Object.keys(counts)
        .sort()
        .map((name) => ({ name, count: counts[name] }));

      setCategories(list);
      setTotal(data.length);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <nav className="category-filter" aria-label="Categories">
      <button
        className={`category-filter__item${value === 'all' ? ' category-filter__item--active' : ''}`}
        onClick={() => onChange('all')}
      >
        All products
        <span className="category-filter__count">{total}</span>
      </button>
      {categories.map((category) => (
        <button
          key={category.name}
          className={`category-filter__item${value === category.name ? ' category-filter__item--active' : ''}`}
          onClick={() => onChange(category.name)}
        >
          {category.name}
          <span className="category-filter__count">{category.count}</span>
        </button>
      ))}
    </nav>
  );
}
