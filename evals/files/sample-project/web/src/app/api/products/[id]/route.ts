import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient';

const LOW_STOCK_THRESHOLD = 5;
const MAX_QUANTITY_PER_ITEM = 20;

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const { data: product, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .eq('is_active', true)
    .maybeSingle();

  if (error) {
    console.error(`GET /api/products/${id} failed`, error);
    return NextResponse.json({ error: 'Could not load product' }, { status: 500 });
  }
  if (!product) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  }

  const { data: related } = await supabase
    .from('products')
    .select('id, name, price_cents, image_url, stock')
    .eq('category', product.category)
    .eq('is_active', true)
    .neq('id', id)
    .limit(4);

  return NextResponse.json({
    product: {
      ...product,
      availability:
        product.stock <= 0 ? 'out_of_stock' : product.stock <= LOW_STOCK_THRESHOLD ? 'low_stock' : 'in_stock',
      ships_free: product.price_cents >= 7500,
      max_quantity: Math.min(product.stock, MAX_QUANTITY_PER_ITEM),
    },
    related: related || [],
  });
}
