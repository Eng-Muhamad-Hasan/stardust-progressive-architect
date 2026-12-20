import { describe, expect, it } from 'vitest';
import {
  MIN_REFUND_CENTS,
  REFUND_WINDOW_DAYS,
  calculateRefundCents,
  daysBetween,
  isRefundEligible,
  remainingRefundableCents,
  type RefundableOrder,
} from './refunds';

const NOW = new Date('2026-03-31T12:00:00.000Z');

function makeOrder(overrides: Partial<RefundableOrder> = {}): RefundableOrder {
  return {
    id: 'order-1',
    status: 'delivered',
    total_cents: 10699,
    shipping_cents: 699,
    refunded_cents: 0,
    stripe_charge_id: 'ch_test_123',
    paid_at: '2026-03-10T12:00:00.000Z',
    delivered_at: '2026-03-14T12:00:00.000Z',
    ...overrides,
  };
}

describe('daysBetween', () => {
  it('counts whole days', () => {
    expect(daysBetween('2026-03-30T12:00:00.000Z', NOW)).toBe(1);
    expect(daysBetween('2026-03-01T12:00:00.000Z', NOW)).toBe(30);
  });

  it('rounds a partial day down', () => {
    expect(daysBetween('2026-03-30T13:00:00.000Z', NOW)).toBe(0);
  });
});

describe('remainingRefundableCents', () => {
  it('subtracts what was already refunded', () => {
    expect(remainingRefundableCents(makeOrder({ refunded_cents: 2000 }))).toBe(8699);
  });

  it('never goes below zero', () => {
    expect(remainingRefundableCents(makeOrder({ refunded_cents: 99999 }))).toBe(0);
  });
});

describe('isRefundEligible', () => {
  it('accepts a delivered order inside the window', () => {
    expect(isRefundEligible(makeOrder(), NOW)).toBe(true);
  });

  it('rejects an order delivered before the window', () => {
    const order = makeOrder({ delivered_at: '2026-02-20T12:00:00.000Z' });
    expect(daysBetween(order.delivered_at as string, NOW)).toBeGreaterThan(REFUND_WINDOW_DAYS);
    expect(isRefundEligible(order, NOW)).toBe(false);
  });

  it('accepts the last day of the window', () => {
    const order = makeOrder({ delivered_at: '2026-03-01T12:00:00.000Z' });
    expect(isRefundEligible(order, NOW)).toBe(true);
  });

  it('falls back to the payment date when the order is not delivered yet', () => {
    const order = makeOrder({ status: 'shipped', delivered_at: null });
    expect(isRefundEligible(order, NOW)).toBe(true);
    expect(isRefundEligible({ ...order, paid_at: '2026-01-15T12:00:00.000Z' }, NOW)).toBe(false);
  });

  it('rejects statuses that were never charged', () => {
    expect(isRefundEligible(makeOrder({ status: 'pending' }), NOW)).toBe(false);
    expect(isRefundEligible(makeOrder({ status: 'cancelled' }), NOW)).toBe(false);
    expect(isRefundEligible(makeOrder({ status: 'refunded' }), NOW)).toBe(false);
  });

  it('rejects an order without a charge', () => {
    expect(isRefundEligible(makeOrder({ stripe_charge_id: null }), NOW)).toBe(false);
  });

  it('rejects an order with almost nothing left to refund', () => {
    const order = makeOrder({ refunded_cents: 10699 - (MIN_REFUND_CENTS - 1) });
    expect(isRefundEligible(order, NOW)).toBe(false);
  });
});

describe('calculateRefundCents', () => {
  it('keeps the shipping cost by default', () => {
    expect(calculateRefundCents(makeOrder())).toBe(10000);
  });

  it('gives shipping back when asked', () => {
    expect(calculateRefundCents(makeOrder(), { refundShipping: true })).toBe(10699);
  });

  it('applies a restocking fee to opened items', () => {
    expect(calculateRefundCents(makeOrder(), { opened: true })).toBe(9000);
    expect(calculateRefundCents(makeOrder(), { opened: true, refundShipping: true })).toBe(9699);
  });

  it('is capped by what is left on the order', () => {
    expect(calculateRefundCents(makeOrder({ refunded_cents: 9000 }))).toBe(1699);
  });

  it('returns zero for a fully refunded order', () => {
    expect(calculateRefundCents(makeOrder({ refunded_cents: 10699 }))).toBe(0);
  });
});
