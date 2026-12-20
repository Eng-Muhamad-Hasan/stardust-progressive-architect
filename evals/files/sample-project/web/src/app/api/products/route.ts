import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient';

const LOW_STOCK_THRESHOLD = 5;
const DEFAULT_PAGE_SIZE = 24;
const MAX_PAGE_SIZE = 200;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category');
  const search = (searchParams.get('q') || '').trim();
  const sort = searchParams.get('sort') || 'newest';
  const inStockOnly = searchParams.get('inStock') === '1';
  const page = Math.max(Number(searchParams.get('page') || 1), 1);
  const limit = Math.min(Number(searchParams.get('limit') || DEFAULT_PAGE_SIZE), MAX_PAGE_SIZE);

  if (Number.isNaN(page) || Number.isNaN(limit) || limit < 1) {
    return NextResponse.json({ error: 'Invalid paging parameters' }, { status: 400 });
  }

  let query = supabase.from('products').select('*', { count: 'exact' }).eq('is_active', true);

  if (category && category !== 'all') {
    query = query.eq('category', category);
  }
  if (search) {
    query = query.ilike('name', `%${search}%`);
  }
  if (inStockOnly) {
    query = query.gt('stock', 0);
  }

  if (sort === 'price_asc') {
    query = query.order('price_cents', { ascending: true });
  } else if (sort === 'price_desc') {
    query = query.order('price_cents', { ascending: false });
  } else if (sort === 'name') {
    query = query.order('name', { ascending: true });
  } else {
    query = query.order('created_at', { ascending: false });
  }

  const from = (page - 1) * limit;
  const { data, error, count } = await query.range(from, from + limit - 1);

  if (error) {
    console.error('GET /api/products failed', error);
    return NextResponse.json({ error: 'Could not load products' }, { status: 500 });
  }

  const products = (data || []).map((product) => ({
    ...product,
    availability:
      product.stock <= 0 ? 'out_of_stock' : product.stock <= LOW_STOCK_THRESHOLD ? 'low_stock' : 'in_stock',
    // orders over $75 ship free, flag single items that qualify on their own
    ships_free: product.price_cents >= 7500,
  }));

  return NextResponse.json({
    products,
    page,
    pageSize: limit,
    total: count ?? products.length,
  });
}
