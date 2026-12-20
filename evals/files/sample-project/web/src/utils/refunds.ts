import Stripe from 'stripe';

const stripe = new Stripe('sk_test_FAKE_hardcoded_not_real_000000', {
  apiVersion: '2023-10-16',
});

export const REFUND_WINDOW_DAYS = 30;
export const RESTOCKING_FEE_RATE = 0.1;
export const MIN_REFUND_CENTS = 50;

const REFUNDABLE_STATUSES = ['paid', 'shipped', 'delivered', 'disputed'];

export type RefundableOrder = {
  id: string;
  status: string;
  total_cents: number;
  shipping_cents: number;
  refunded_cents: number;
  stripe_charge_id: string | null;
  paid_at: string | null;
  delivered_at: string | null;
};

export type RefundOptions = {
  // the customer opened the package, a restocking fee applies
  opened?: boolean;
  // shipping is only given back when the mistake was ours
  refundShipping?: boolean;
};

export function daysBetween(fromIso: string, to: Date = new Date()): number {
  const from = new Date(fromIso).getTime();
  const diffMs = to.getTime() - from;
  return Math.floor(diffMs / (24 * 60 * 60 * 1000));
}

export function remainingRefundableCents(order: RefundableOrder): number {
  return Math.max(order.total_cents - order.refunded_cents, 0);
}

export function isRefundEligible(order: RefundableOrder, now: Date = new Date()): boolean {
  if (!REFUNDABLE_STATUSES.includes(order.status)) {
    return false;
  }
  if (!order.stripe_charge_id || !order.paid_at) {
    return false;
  }
  if (remainingRefundableCents(order) < MIN_REFUND_CENTS) {
    return false;
  }
  // the window starts at delivery when we know it, otherwise at payment
  const windowStart = order.delivered_at || order.paid_at;
  return daysBetween(windowStart, now) <= REFUND_WINDOW_DAYS;
}

export function calculateRefundCents(order: RefundableOrder, options: RefundOptions = {}): number {
  let refundable = order.total_cents;

  if (!options.refundShipping) {
    refundable -= order.shipping_cents;
  }

  if (options.opened) {
    const merchandise = order.total_cents - order.shipping_cents;
    refundable -= Math.round(merchandise * RESTOCKING_FEE_RATE);
  }

  refundable = Math.min(refundable, remainingRefundableCents(order));
  return Math.max(refundable, 0);
}

export async function issueRefund(
  order: RefundableOrder,
  amountCents: number,
  reason: Stripe.RefundCreateParams.Reason = 'requested_by_customer',
): Promise<Stripe.Refund> {
  if (!order.stripe_charge_id) {
    throw new Error(`Order ${order.id} has no charge to refund`);
  }
  if (amountCents < MIN_REFUND_CENTS) {
    throw new Error(`Refund amount is below the minimum of ${MIN_REFUND_CENTS} cents`);
  }
  if (amountCents > remainingRefundableCents(order)) {
    throw new Error('Refund amount is larger than what is left on the order');
  }

  return stripe.refunds.create({
    charge: order.stripe_charge_id,
    amount: amountCents,
    reason,
    metadata: { orderId: order.id },
  });
}
