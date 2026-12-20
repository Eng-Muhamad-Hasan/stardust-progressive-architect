import Link from 'next/link';

export type CatalogProduct = {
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
};

export default function ProductCard({ product }: { product: CatalogProduct }) {
  const price = '$' + (product.price_cents / 100).toFixed(2);

  return (
    <article className={`card product-card${product.availability === 'out_of_stock' ? ' product-card--sold-out' : ''}`}>
      <Link href={`/catalog/${product.id}`} className="product-card__media">
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} loading="lazy" />
        ) : (
          <span className="product-card__placeholder">{product.name.charAt(0)}</span>
        )}
        {product.availability === 'low_stock' && (
          <span className="badge badge--warning product-card__badge">Only {product.stock} left</span>
        )}
        {product.availability === 'out_of_stock' && (
          <span className="badge badge--danger product-card__badge">Sold out</span>
        )}
      </Link>

      <div className="card__body">
        <span className="product-card__category">{product.category}</span>
        <h3 className="product-card__name">
          <Link href={`/catalog/${product.id}`}>{product.name}</Link>
        </h3>
        <div className="product-card__footer">
          <span className="product-card__price">{price}</span>
          {product.ships_free && <span className="badge badge--success">Free shipping</span>}
        </div>
      </div>
    </article>
  );
}
