import { DEFAULT_TAX_RATE, TAX_REGIONS } from '@/constants/tax_regions';
import type { CheckoutItem, PriceBreakdown } from '@/types/checkout';
import { clamp } from '@/utils/number-utils';

type Coupon =
  | { kind: 'percent'; rate: number }
  | { kind: 'fixed'; cents: number; minSubtotalCents: number }
  | { kind: 'free_shipping' };

export const COUPONS: Record<string, Coupon> = {
  ORBIT10: { kind: 'percent', rate: 0.1 },
  WELCOME5: { kind: 'fixed', cents: 500, minSubtotalCents: 3000 },
  FREESHIP: { kind: 'free_shipping' },
};

/** Bulk discount tiers by number of units in the order, best tier first. */
export const BULK_TIERS = [
  { minUnits: 25, rate: 0.08 },
  { minUnits: 10, rate: 0.05 },
];

export const FREE_SHIPPING_THRESHOLD_CENTS = 7500;
export const FLAT_SHIPPING_CENTS = 699;
export const MAX_DISCOUNT_RATE = 0.3;
export const MAX_COUPONS = 2;

export function normalizeCoupon(code: string): string {
  return code.trim().toUpperCase();
}

export function isKnownCoupon(code: string): boolean {
  return normalizeCoupon(code) in COUPONS;
}

export function subtotalOf(items: readonly CheckoutItem[]): number {
  return items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);
}

export function unitsOf(items: readonly CheckoutItem[]): number {
  return items.reduce((count, item) => count + item.quantity, 0);
}

export function bulkDiscount(items: readonly CheckoutItem[]): number {
  const tier = BULK_TIERS.find((candidate) => unitsOf(items) >= candidate.minUnits);
  return tier ? Math.round(subtotalOf(items) * tier.rate) : 0;
}

/** What a price coupon takes off. Free-shipping, unknown and not-yet-eligible coupons are worth 0. */
export function couponValue(code: string, subtotalCents: number): number {
  const coupon = COUPONS[normalizeCoupon(code)];
  if (!coupon) return 0;
  if (coupon.kind === 'percent') return Math.round(subtotalCents * coupon.rate);
  if (coupon.kind === 'fixed') return subtotalCents >= coupon.minSubtotalCents ? coupon.cents : 0;
  return 0;
}

export function hasFreeShipping(codes: readonly string[]): boolean {
  return codes.some((code) => COUPONS[normalizeCoupon(code)]?.kind === 'free_shipping');
}

/**
 * Coupon stacking rules:
 *  - only one price coupon counts, the one worth the most;
 *  - a price coupon does not stack with the bulk discount, the larger of the two applies;
 *  - FREESHIP stacks with everything;
 *  - the discount never exceeds 30% of the subtotal.
 */
export function resolveDiscount(
  items: readonly CheckoutItem[],
  codes: readonly string[],
): { discountCents: number; appliedCoupon: string | null } {
  const subtotal = subtotalOf(items);
  let best = bulkDiscount(items);
  let appliedCoupon: string | null = null;
  for (const code of codes.slice(0, MAX_COUPONS)) {
    const value = couponValue(code, subtotal);
    if (value > best) {
      best = value;
      appliedCoupon = normalizeCoupon(code);
    }
  }
  const cap = Math.round(subtotal * MAX_DISCOUNT_RATE);
  return { discountCents: clamp(best, 0, cap), appliedCoupon };
}

/** Flat rate, free from the threshold up (measured after discounts) or with a FREESHIP coupon. */
export function shippingFor(discountedSubtotalCents: number, freeShipping: boolean): number {
  if (discountedSubtotalCents === 0 || freeShipping) return 0;
  return discountedSubtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : FLAT_SHIPPING_CENTS;
}

export function taxRateFor(region: string): number {
  const match = TAX_REGIONS.find((entry) => entry.code === region.toUpperCase());
  return match ? match.rate : DEFAULT_TAX_RATE;
}

/** Tax is charged on the discounted subtotal, not on shipping. */
export function taxFor(taxableCents: number, region: string): number {
  return Math.round(taxableCents * taxRateFor(region));
}

export function priceCheckout(items: readonly CheckoutItem[], region: string, codes: readonly string[]): PriceBreakdown {
  const subtotalCents = subtotalOf(items);
  const { discountCents, appliedCoupon } = resolveDiscount(items, codes);
  const discounted = subtotalCents - discountCents;
  const shippingCents = shippingFor(discounted, hasFreeShipping(codes));
  const taxCents = taxFor(discounted, region);
  return {
    subtotalCents,
    discountCents,
    shippingCents,
    taxCents,
    totalCents: discounted + shippingCents + taxCents,
    appliedCoupon,
  };
}
