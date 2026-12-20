'use client';

import { useState } from 'react';
import CategoryFilter from './CategoryFilter';
import ProductGrid from './ProductGrid';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'name', label: 'Name' },
];

export default function CatalogBrowser() {
  const [category, setCategory] = useState('all');
  const [searchDraft, setSearchDraft] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [inStockOnly, setInStockOnly] = useState(false);

  return (
    <div className="catalog">
      <aside className="catalog__sidebar">
        <CategoryFilter value={category} onChange={setCategory} />
        <label className="form-check">
          <input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} />
          <span>In stock only</span>
        </label>
      </aside>

      <section className="catalog__main">
        <form
          className="catalog__toolbar"
          onSubmit={(e) => {
            e.preventDefault();
            setSearch(searchDraft.trim());
          }}
        >
          <input
            className="form-input"
            type="search"
            placeholder="Search the catalog"
            value={searchDraft}
            onChange={(e) => setSearchDraft(e.target.value)}
          />
          <button className="btn btn-primary" type="submit">
            Search
          </button>
          <select className="form-select" value={sort} onChange={(e) => setSort(e.target.value)}>
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </form>

        <ProductGrid category={category} search={search} sort={sort} inStockOnly={inStockOnly} />
      </section>
    </div>
  );
}
