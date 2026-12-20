import { describe, expect, it } from 'vitest';
import type { OrderSummary } from '@/types/order-types';
import {
  canRefund,
  daysLate,
  lateCompensationCents,
  nextSteps,
  orderBreakdown,
  promisedDeliveryDate,
  refundableCents,
  refundBlockedReason,
  statusLabel,
  type OrderDetailData,
} from './OrderDetail';
import {
  calculateOrderTotal,
  calculateSubtotal,
  filterOrders,
  getDiscountTier,
  getStatusLabel,
  isLate,
  sortOrders,
  summarizeOrders,
} from './OrdersPage';
import {
  availableEvents,
  createOrderMachine,
  isFinalState,
  reachableStates,
  replay,
  transition,
  type OrderEvent,
} from './orderStatusMachine';

const toDelivered: OrderEvent[] = [
  { type: 'SUBMIT' },
  { type: 'PAYMENT_SUCCEEDED', amountCents: 12000, at: '2025-03-01T10:00:00Z' },
  { type: 'START_PACKING' },
  { type: 'SHIP', trackingNumber: 'TRK-1001', at: '2025-03-02T10:00:00Z' },
  { type: 'DELIVER', at: '2025-03-05T10:00:00Z' },
];

function summary(overrides: Partial<OrderSummary> = {}): OrderSummary {
  return {
    id: 'ord-1',
    status: 'shipped',
    region: 'TX',
    placedAt: '2025-03-01T00:00:00Z',
    shippedAt: '2025-03-01T12:00:00Z',
    deliveredAt: null,
    shippingSpeed: 'standard',
    shippingCents: 699,
    lines: [{ sku: 'MUG-01', name: 'Orbit Mug', unitPriceCents: 6000, quantity: 2 }],
    ...overrides,
  };
}

function detail(overrides: Partial<OrderDetailData> = {}): OrderDetailData {
  return {
    id: 'ord-1',
    status: 'delivered',
    region: 'TX',
    placedAt: '2025-03-01T00:00:00Z',
    paidAt: '2025-03-01T00:05:00Z',
    deliveredAt: '2025-03-06T00:00:00Z',
    promisedBy: '2025-03-10T00:00:00Z',
    trackingNumber: 'TRK-1001',
    shippingAddress: '1 Launch Pad Way',
    couponCode: null,
    shippingCents: 699,
    paidCents: 12812,
    refundedCents: 0,
    receiptUrl: null,
    lines: [{ sku: 'MUG-01', name: 'Orbit Mug', unitPriceCents: 6000, quantity: 2, finalSale: false }],
    ...overrides,
  };
}

describe('order status machine', () => {
  it('starts as a draft', () => {
    const machine = createOrderMachine(12000);
    expect(machine.state).toBe('draft');
    expect(machine.history).toEqual([]);
  });

  it('walks the happy path to delivered', () => {
    const { machine, failedAt } = replay(12000, toDelivered);
    expect(failedAt).toBeNull();
    expect(machine.state).toBe('delivered');
    expect(machine.context.trackingNumber).toBe('TRK-1001');
    expect(machine.history.map((record) => record.to)).toEqual([
      'pending_payment',
      'paid',
      'packing',
      'shipped',
      'delivered',
    ]);
  });

  it('refuses a payment that does not cover the total', () => {
    const pending = replay(12000, [{ type: 'SUBMIT' }]).machine;
    const result = transition(pending, { type: 'PAYMENT_SUCCEEDED', amountCents: 100, at: '2025-03-01T10:00:00Z' });
    expect(result.ok).toBe(false);
    expect(result.ok ? null : result.reason).toBe('guard_rejected');
    expect(result.machine).toBe(pending);
  });

  it('refuses events the current state does not list', () => {
    const result = transition(createOrderMachine(500), { type: 'START_PACKING' });
    expect(result.ok ? null : result.reason).toBe('event_not_allowed');
  });

  it('never leaves a final state', () => {
    const cancelled = replay(500, [{ type: 'CANCEL', reason: 'changed my mind' }]).machine;
    expect(cancelled.state).toBe('cancelled');
    expect(isFinalState(cancelled.state)).toBe(true);
    const result = transition(cancelled, { type: 'SUBMIT' });
    expect(result.ok ? null : result.reason).toBe('final_state');
  });

  it('stops payment retries after three attempts', () => {
    const failure: OrderEvent = { type: 'PAYMENT_FAILED', reason: 'card_declined' };
    const retry: OrderEvent = { type: 'RETRY_PAYMENT' };
    const outcome = replay(500, [{ type: 'SUBMIT' }, failure, retry, failure, retry, failure, retry]);
    expect(outcome.failedAt).toBe(6);
    expect(outcome.reason).toBe('guard_rejected');
    expect(outcome.machine.context.paymentAttempts).toBe(3);
  });

  it('only accepts a return inside the return window', () => {
    const delivered = replay(12000, toDelivered).machine;
    const tooLate = transition(delivered, { type: 'REQUEST_RETURN', reason: 'too small', at: '2025-04-20T10:00:00Z' });
    const inTime = transition(delivered, { type: 'REQUEST_RETURN', reason: 'too small', at: '2025-03-20T10:00:00Z' });
    expect(tooLate.ok).toBe(false);
    expect(inTime.machine.state).toBe('return_requested');
  });

  it('keeps a returned order open until it is refunded in full', () => {
    const returned = replay(12000, [
      ...toDelivered,
      { type: 'REQUEST_RETURN', reason: 'damaged', at: '2025-03-07T10:00:00Z' },
      { type: 'RECEIVE_RETURN' },
    ]).machine;
    const partial = transition(returned, { type: 'REFUND', amountCents: 5000 });
    expect(partial.machine.state).toBe('returned');
    const full = transition(partial.machine, { type: 'REFUND', amountCents: 7000 });
    expect(full.machine.state).toBe('refunded');
    expect(full.machine.context.refundedCents).toBe(12000);
    const tooMuch = transition(returned, { type: 'REFUND', amountCents: 12001 });
    expect(tooMuch.ok).toBe(false);
  });

  it('describes the table for a state', () => {
    expect(availableEvents('shipped')).toEqual(['OUT_FOR_DELIVERY', 'DELIVER']);
    expect(reachableStates('delivered')).toEqual(['return_requested', 'returned', 'refunded']);
  });
});

describe('order list rules', () => {
  it('totals an order with tier discount, tax and shipping', () => {
    const order = summary();
    expect(calculateSubtotal(order.lines)).toBe(12000);
    expect(calculateOrderTotal(order)).toBe(12812);
  });

  it('picks the discount tier from the subtotal', () => {
    expect(getDiscountTier(9999)).toBeNull();
    expect(getDiscountTier(10000)?.name).toBe('Bronze');
    expect(getDiscountTier(25000)?.name).toBe('Silver');
    expect(getDiscountTier(80000)?.name).toBe('Gold');
  });

  it('labels statuses', () => {
    expect(getStatusLabel('pending_payment')).toBe('Awaiting payment');
    expect(getStatusLabel('teleported')).toBe('Unknown');
  });

  it('flags late deliveries', () => {
    const now = new Date('2025-03-20T00:00:00Z');
    expect(isLate(summary({ status: 'delivered', deliveredAt: '2025-03-08T00:00:00Z' }), now)).toBe(true);
    expect(isLate(summary({ status: 'delivered', deliveredAt: '2025-03-05T00:00:00Z' }), now)).toBe(false);
    expect(isLate(summary({ shippingSpeed: 'express' }), new Date('2025-03-04T00:00:00Z'))).toBe(true);
    expect(isLate(summary({ status: 'paid', shippedAt: null }), new Date('2025-03-05T00:00:00Z'))).toBe(true);
    expect(isLate(summary({ status: 'cancelled', shippedAt: null }), now)).toBe(false);
  });

  it('filters and summarizes the list', () => {
    const now = new Date('2025-03-03T00:00:00Z');
    const orders = [
      summary({ id: 'a' }),
      summary({ id: 'b', status: 'refunded' }),
      summary({ id: 'c', status: 'delivered', deliveredAt: '2025-03-02T00:00:00Z' }),
    ];
    expect(filterOrders(orders, 'open', now).map((order) => order.id)).toEqual(['a', 'c']);
    expect(filterOrders(orders, 'closed', now).map((order) => order.id)).toEqual(['b']);
    expect(summarizeOrders(orders, now)).toEqual({ count: 3, openCount: 2, lateCount: 0, revenueCents: 25624 });
  });

  it('sorts by order total without touching the input', () => {
    const small = summary({ id: 'small', lines: [{ sku: 'PIN', name: 'Pin', unitPriceCents: 500, quantity: 1 }] });
    const big = summary({ id: 'big' });
    const orders = [small, big];
    expect(sortOrders(orders, 'total').map((order) => order.id)).toEqual(['big', 'small']);
    expect(orders[0]).toBe(small);
  });
});

describe('order detail rules', () => {
  it('breaks the total down the same way the list totals it', () => {
    const breakdown = orderBreakdown(detail());
    expect(breakdown).toEqual({
      subtotalCents: 12000,
      discountCents: 600,
      taxCents: 713,
      shippingCents: 699,
      totalCents: 12812,
    });
    expect(breakdown.totalCents).toBe(calculateOrderTotal(summary()));
  });

  it('promises delivery a week after payment', () => {
    expect(promisedDeliveryDate('2025-03-01T00:00:00.000Z')).toBe('2025-03-08T00:00:00.000Z');
    expect(promisedDeliveryDate(null)).toBeNull();
  });

  it('counts late days after the grace period', () => {
    expect(daysLate(detail())).toBe(0);
    expect(daysLate(detail({ deliveredAt: '2025-03-15T00:00:00Z' }))).toBe(4);
    expect(daysLate(detail({ deliveredAt: null }), new Date('2025-03-11T12:00:00Z'))).toBe(0);
  });

  it('credits shipping, then a goodwill amount, for late orders', () => {
    expect(lateCompensationCents(detail())).toBe(0);
    expect(lateCompensationCents(detail({ deliveredAt: '2025-03-15T00:00:00Z' }))).toBe(699);
    expect(lateCompensationCents(detail({ deliveredAt: '2025-03-19T00:00:00Z' }))).toBe(1839);
  });

  it('leaves final-sale lines and earlier refunds out of the refundable amount', () => {
    expect(refundableCents(detail())).toBe(12812);
    expect(refundableCents(detail({ refundedCents: 2812 }))).toBe(10000);
    const withFinalSale = detail({
      lines: [
        { sku: 'MUG-01', name: 'Orbit Mug', unitPriceCents: 6000, quantity: 1, finalSale: false },
        { sku: 'CLR-09', name: 'Clearance Cap', unitPriceCents: 6000, quantity: 1, finalSale: true },
      ],
    });
    expect(refundableCents(withFinalSale)).toBe(6812);
  });

  it('allows refunds only for paid orders inside the window', () => {
    expect(canRefund(detail(), new Date('2025-03-16T00:00:00Z'))).toBe(true);
    expect(canRefund(detail(), new Date('2025-04-20T00:00:00Z'))).toBe(false);
    expect(canRefund(detail({ status: 'pending_payment', deliveredAt: null }), new Date('2025-03-02T00:00:00Z'))).toBe(false);
    expect(refundBlockedReason(detail({ refundedCents: 12812 }), new Date('2025-03-16T00:00:00Z'))).toBe(
      'Nothing is left to refund on this order.',
    );
  });

  it('describes the status and the next steps', () => {
    expect(statusLabel('pending_payment')).toBe('Waiting for payment');
    expect(statusLabel('shipped')).toBe('Shipped');
    expect(nextSteps('shipped')).toEqual(['Hand over for delivery', 'Confirm delivery']);
    expect(nextSteps('disputed')).toEqual([]);
  });
});
