'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

type Product = {
  id: string;
  sku: string;
  name: string;
  description: string | null;
  category: string;
  price_cents: number;
  stock: number;
  image_url: string | null;
  availability: 'in_stock' | 'low_stock' | 'out_of_stock';
  ships_free: boolean;
  max_quantity: number;
};

type RelatedProduct = {
  id: string;
  name: string;
  price_cents: number;
  image_url: string | null;
  stock: number;
};

const FREE_SHIPPING_THRESHOLD_CENTS = 7500;
const BULK_DISCOUNT_MIN_UNITS = 10;

export default function ProductDetail({ productId }: { productId: string }) {
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<RelatedProduct[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [coupon, setCoupon] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetch(`http://localhost:3000/api/products/${productId}`)
      .then(async (res) => {
        const json = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setError(json.error || 'Could not load this product.');
          return;
        }
        setProduct(json.product);
        setRelated(json.related);
      })
      .catch(() => {
        if (!cancelled) setError('Could not load this product.');
      });

    return () => {
      cancelled = true;
    };
  }, [productId]);

  async function buyNow() {
    if (!product) return;

    const token = localStorage.getItem('orbit_token');
    if (!token) {
      router.push('/account');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('http://localhost:3000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: [{ productId: product.id, quantity }],
          couponCode: coupon || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Could not start your order.');
        return;
      }
      router.push(`/checkout?order=${json.order.id}`);
    } catch {
      setError('Could not start your order.');
    } finally {
      setSubmitting(false);
    }
  }

  if (error && !product) {
    return (
      <div className="product-detail">
        <p className="form-error">{error}</p>
        <Link href="/catalog">Back to the catalog</Link>
      </div>
    );
  }

  if (!product) {
    return <div className="product-detail product-detail--loading">Loading product…</div>;
  }

  // preview of what the order endpoint will charge, before tax
  let lineCents = product.price_cents * quantity;
  let discountNote = '';
  if (quantity >= BULK_DISCOUNT_MIN_UNITS) {
    lineCents = Math.round(lineCents * 0.95);
    discountNote = '5% bulk discount applied';
  }
  const shipsFree = lineCents >= FREE_SHIPPING_THRESHOLD_CENTS;

  return (
    <div className="product-detail">
      <nav className="breadcrumb">
        <Link href="/catalog">Catalog</Link>
        <span>/</span>
        <span>{product.category}</span>
        <span>/</span>
        <span>{product.name}</span>
      </nav>

      <div className="product-detail__layout">
        <div className="product-detail__media">
          {product.image_url ? (
            <img src={product.image_url} alt={product.name} />
          ) : (
            <span className="product-card__placeholder">{product.name.charAt(0)}</span>
          )}
        </div>

        <div className="product-detail__info">
          <h1>{product.name}</h1>
          <p className="product-detail__sku">SKU {product.sku}</p>
          <p className="product-detail__price">${(product.price_cents / 100).toFixed(2)}</p>

          {product.availability === 'in_stock' && <span className="badge badge--success">In stock</span>}
          {product.availability === 'low_stock' && (
            <span className="badge badge--warning">Only {product.stock} left</span>
          )}
          {product.availability === 'out_of_stock' && <span className="badge badge--danger">Sold out</span>}

          <p className="product-detail__description">{product.description || 'No description yet.'}</p>

          {product.availability !== 'out_of_stock' && (
            <div className="product-detail__buy">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="quantity">
                    Quantity
                  </label>
                  <input
                    className="form-input"
                    id="quantity"
                    type="number"
                    min={1}
                    max={product.max_quantity}
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(Math.max(1, Math.min(Number(e.target.value) || 1, product.max_quantity)))
                    }
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="coupon">
                    Coupon code
                  </label>
                  <input
                    className="form-input"
                    id="coupon"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                  />
                </div>
              </div>

              <div className="price-summary">
                <div className="price-summary__row">
                  <span>
                    {quantity} × ${(product.price_cents / 100).toFixed(2)}
                  </span>
                  <span>${(lineCents / 100).toFixed(2)}</span>
                </div>
                {discountNote && (
                  <div className="price-summary__row price-summary__row--discount">
                    <span>{discountNote}</span>
                  </div>
                )}
                <div className="price-summary__row">
                  <span>Shipping</span>
                  <span>{shipsFree ? 'Free' : '$6.99'}</span>
                </div>
              </div>

              {error && <p className="form-error">{error}</p>}

              <button className="btn btn-primary btn-lg" disabled={submitting} onClick={buyNow}>
                {submitting ? 'Starting order…' : 'Buy now'}
              </button>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="product-detail__related">
          <h2>More in {product.category}</h2>
          <div className="product-grid product-grid--compact">
            {related.map((item) => (
              <Link key={item.id} href={`/catalog/${item.id}`} className="card product-card">
                <div className="card__body">
                  <h3 className="product-card__name">{item.name}</h3>
                  <span className="product-card__price">${(item.price_cents / 100).toFixed(2)}</span>
                  {item.stock <= 0 && <span className="badge badge--danger">Sold out</span>}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
