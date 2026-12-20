import type { CheckoutItem } from '@/types/checkout';
import { formatCurrency } from '@/utils/helpers';

interface PriceSummaryProps {
  items: CheckoutItem[];
  region: string;
  couponCodes: string[];
}

const SHIPPING_FLAT = 6.99;
const FREE_SHIPPING_FROM = 75;

const REGION_TAX_PERCENT: Record<string, number> = {
  CA: 7.25,
  NY: 8.875,
  TX: 6.25,
  WA: 6.5,
  FL: 6,
};

function bulkPercent(units: number): number {
  if (units >= 25) return 8;
  if (units >= 10) return 5;
  return 0;
}

function money(dollars: number): string {
  return formatCurrency(Math.round(dollars * 100));
}

export default function PriceSummary({ items, region, couponCodes }: PriceSummaryProps) {
  let subtotal = 0;
  let units = 0;
  items.forEach((item) => {
    subtotal += (item.priceCents / 100) * item.quantity;
    units += item.quantity;
  });

  const codes = couponCodes.map((code) => code.trim().toUpperCase());

  let discount = (subtotal * bulkPercent(units)) / 100;
  let discountLabel = discount > 0 ? `Bulk discount (${bulkPercent(units)}%)` : '';
  if (codes.includes('ORBIT10') && subtotal * 0.1 > discount) {
    discount = subtotal * 0.1;
    discountLabel = 'ORBIT10';
  }
  if (codes.includes('WELCOME5') && subtotal >= 30 && 5 > discount) {
    discount = 5;
    discountLabel = 'WELCOME5';
  }
  if (discount > subtotal * 0.3) {
    discount = subtotal * 0.3;
  }

  const freeShipping = codes.includes('FREESHIP') || subtotal >= FREE_SHIPPING_FROM;
  const shipping = items.length === 0 || freeShipping ? 0 : SHIPPING_FLAT;
  const taxPercent = REGION_TAX_PERCENT[region] ?? 5;
  const tax = ((subtotal - discount) * taxPercent) / 100;
  const total = subtotal - discount + shipping + tax;
  const toFreeShipping = FREE_SHIPPING_FROM - subtotal;

  return (
    <aside className="price-summary" aria-label="Price summary">
      <div className="price-summary__row">
        <span>Subtotal</span>
        <span>{money(subtotal)}</span>
      </div>
      {discount > 0 ? (
        <div className="price-summary__row price-summary__row--discount">
          <span>{discountLabel}</span>
          <span>−{money(discount)}</span>
        </div>
      ) : null}
      <div className="price-summary__row">
        <span>Shipping</span>
        <span>{shipping === 0 ? 'Free' : money(shipping)}</span>
      </div>
      <div className="price-summary__row">
        <span>Tax ({taxPercent}%)</span>
        <span>{money(tax)}</span>
      </div>
      <div className="price-summary__row price-summary__row--total">
        <span>Total</span>
        <span>{money(total)}</span>
      </div>
      {items.length > 0 && !freeShipping && toFreeShipping > 0 ? (
        <p className="form-hint">Add {money(toFreeShipping)} more for free shipping.</p>
      ) : null}
    </aside>
  );
}
