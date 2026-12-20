import Link from 'next/link';
import ProductGrid from '@/components/catalog/ProductGrid';

export default function HomePage() {
  return (
    <div className="home">
      <section className="hero">
        <div className="hero__content">
          <h1 className="hero__title">Well-made things, delivered fast.</h1>
          <p className="hero__lead">
            Free shipping on orders over $75. Thirty days to change your mind.
          </p>
          <div className="hero__actions">
            <Link className="btn btn-primary btn-lg" href="/catalog">
              Shop the catalog
            </Link>
            <Link className="btn btn-secondary btn-lg" href="/account/orders">
              Track an order
            </Link>
          </div>
        </div>
      </section>

      <section className="home__section">
        <div className="home__section-header">
          <h2>New arrivals</h2>
          <Link href="/catalog">See everything</Link>
        </div>
        <ProductGrid limit={8} showPaging={false} />
      </section>

      <section className="home__section home__perks">
        <div className="card">
          <div className="card__body">
            <h3>Free shipping over $75</h3>
            <p className="text-muted">A flat $6.99 below that, anywhere we deliver.</p>
          </div>
        </div>
        <div className="card">
          <div className="card__body">
            <h3>30-day returns</h3>
            <p className="text-muted">Send it back within thirty days of delivery.</p>
          </div>
        </div>
        <div className="card">
          <div className="card__body">
            <h3>Buy more, save more</h3>
            <p className="text-muted">Ten units or more of anything gets 5% off.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
