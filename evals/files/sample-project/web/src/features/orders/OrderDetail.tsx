'use client';

import { useEffect, useState } from 'react';
import LoadingSpinner from '@/components/loadingspinner';
import ModalDialog from '@/components/modal-Dialog';
import { addDays, daysBetween } from '@/utils/date_utils';
import { formatCurrency, formatDate, formatDateTime } from '@/utils/helpers';
import { ORDER_STATES, availableEvents, type OrderEventType, type OrderState } from './orderStatusMachine';

// ---------- types ----------

export interface DetailLine {
  sku: string;
  name: string;
  unitPriceCents: number;
  quantity: number;
  finalSale: boolean;
}

export interface OrderDetailData {
  id: string;
  status: string;
  region: string;
  placedAt: string;
  paidAt: string | null;
  deliveredAt: string | null;
  promisedBy: string | null;
  trackingNumber: string | null;
  shippingAddress: string | null;
  couponCode: string | null;
  shippingCents: number;
  paidCents: number;
  refundedCents: number;
  receiptUrl: string | null;
  lines: DetailLine[];
}

export interface OrderBreakdown {
  subtotalCents: number;
  discountCents: number;
  taxCents: number;
  shippingCents: number;
  totalCents: number;
}

interface OrderDetailRow {
  id: string;
  status: string;
  created_at: string;
  paid_at: string | null;
  delivered_at: string | null;
  tracking_number: string | null;
  shipping_address: string | null;
  shipping_region: string | null;
  coupon_code: string | null;
  shipping_cents: number;
  total_cents: number;
  refunded_cents: number;
  receipt_url?: string | null;
  items: { sku: string; name: string; unit_price_cents: number; quantity: number; final_sale?: boolean }[];
}

interface OrderDetailProps {
  orderId: string;
  onClose: () => void;
  onChanged?: () => void;
}

// ---------- business rules ----------

export const REFUND_WINDOW_DAYS = 30;
export const PROMISED_DELIVERY_DAYS = 7;
export const LATE_GRACE_DAYS = 1;
const SHIPPING_CREDIT_AFTER_DAYS = 3;
const GOODWILL_CREDIT_AFTER_DAYS = 7;
const GOODWILL_CREDIT_RATE = 0.1;

const REFUNDABLE_STATUSES = ['paid', 'packing', 'shipped', 'out_for_delivery', 'delivered', 'return_requested', 'returned'];

const EVENT_LABELS: Record<OrderEventType, string> = {
  SUBMIT: 'Submit the order',
  PAYMENT_SUCCEEDED: 'Take payment',
  PAYMENT_FAILED: 'Mark payment as failed',
  RETRY_PAYMENT: 'Retry payment',
  START_PACKING: 'Start packing',
  SHIP: 'Ship the parcel',
  OUT_FOR_DELIVERY: 'Hand over for delivery',
  DELIVER: 'Confirm delivery',
  REQUEST_RETURN: 'Request a return',
  RECEIVE_RETURN: 'Receive the return',
  REFUND: 'Refund',
  CANCEL: 'Cancel the order',
};

export function lineTotal(line: Pick<DetailLine, 'unitPriceCents' | 'quantity'>): number {
  return line.unitPriceCents * line.quantity;
}

export function discountRateFor(subtotalCents: number): number {
  if (subtotalCents >= 50000) return 0.15;
  if (subtotalCents >= 25000) return 0.1;
  if (subtotalCents >= 10000) return 0.05;
  return 0;
}

export function taxRateFor(region: string): number {
  const code = region.toUpperCase();
  if (code === 'CA') return 0.0725;
  if (code === 'NY') return 0.08875;
  if (code === 'TX') return 0.0625;
  if (code === 'WA') return 0.065;
  if (code === 'FL') return 0.06;
  return 0.05;
}

export function orderBreakdown(order: Pick<OrderDetailData, 'lines' | 'region' | 'shippingCents'>): OrderBreakdown {
  let subtotalCents = 0;
  for (const line of order.lines) {
    subtotalCents += lineTotal(line);
  }
  const discountCents = Math.round(subtotalCents * discountRateFor(subtotalCents));
  const taxCents = Math.round((subtotalCents - discountCents) * taxRateFor(order.region));
  return {
    subtotalCents,
    discountCents,
    taxCents,
    shippingCents: order.shippingCents,
    totalCents: subtotalCents - discountCents + taxCents + order.shippingCents,
  };
}

export function statusLabel(status: string): string {
  if (status === '') return 'Unknown';
  if (status === 'pending_payment') return 'Waiting for payment';
  return status[0].toUpperCase() + status.slice(1).replace(/_/g, ' ');
}

/** Orders are promised a fixed number of days after payment clears. */
export function promisedDeliveryDate(paidAt: string | null): string | null {
  if (paidAt === null) return null;
  return addDays(new Date(paidAt), PROMISED_DELIVERY_DAYS).toISOString();
}

/** Whole days past the promised date, after the grace period. 0 when on time or not promised. */
export function daysLate(
  order: Pick<OrderDetailData, 'status' | 'promisedBy' | 'deliveredAt'>,
  now: Date = new Date(),
): number {
  if (order.promisedBy === null) return 0;
  if (order.status === 'cancelled' || order.status === 'refunded') return 0;
  const arrived = order.deliveredAt ? new Date(order.deliveredAt) : now;
  return Math.max(0, daysBetween(new Date(order.promisedBy), arrived) - LATE_GRACE_DAYS);
}

/**
 * Late-delivery compensation: shipping is credited back after three late days, and from a
 * week late the customer also gets a goodwill credit on the merchandise.
 */
export function lateCompensationCents(order: OrderDetailData, now: Date = new Date()): number {
  const late = daysLate(order, now);
  if (late < SHIPPING_CREDIT_AFTER_DAYS) return 0;
  if (late < GOODWILL_CREDIT_AFTER_DAYS) return order.shippingCents;
  const { subtotalCents, discountCents } = orderBreakdown(order);
  return order.shippingCents + Math.round((subtotalCents - discountCents) * GOODWILL_CREDIT_RATE);
}

/** What can still be paid back: money received, minus earlier refunds, minus final-sale lines. */
export function refundableCents(order: Pick<OrderDetailData, 'paidCents' | 'refundedCents' | 'lines'>): number {
  const finalSaleCents = order.lines
    .filter((line) => line.finalSale)
    .reduce((sum, line) => sum + lineTotal(line), 0);
  return Math.max(0, order.paidCents - order.refundedCents - finalSaleCents);
}

export function refundBlockedReason(order: OrderDetailData, now: Date = new Date()): string | null {
  if (!REFUNDABLE_STATUSES.includes(order.status)) {
    return 'This order has not been paid or is already closed.';
  }
  if (refundableCents(order) === 0) {
    return 'Nothing is left to refund on this order.';
  }
  if (order.deliveredAt !== null && daysBetween(new Date(order.deliveredAt), now) > REFUND_WINDOW_DAYS) {
    return `Refunds close ${REFUND_WINDOW_DAYS} days after delivery.`;
  }
  return null;
}

export function canRefund(order: OrderDetailData, now: Date = new Date()): boolean {
  return refundBlockedReason(order, now) === null;
}

export function nextSteps(status: string): string[] {
  if (!(ORDER_STATES as string[]).includes(status)) return [];
  return availableEvents(status as OrderState).map((type) => EVENT_LABELS[type]);
}

// ---------- data ----------

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? '';

function authHeaders(): Record<string, string> {
  const token = window.localStorage.getItem('orbit_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function toDetail(row: OrderDetailRow): OrderDetailData {
  const paid = row.paid_at !== null;
  return {
    id: row.id,
    status: row.status === 'pending' ? 'pending_payment' : row.status,
    region: row.shipping_region ?? '',
    placedAt: row.created_at,
    paidAt: row.paid_at,
    deliveredAt: row.delivered_at,
    promisedBy: promisedDeliveryDate(row.paid_at),
    trackingNumber: row.tracking_number,
    shippingAddress: row.shipping_address,
    couponCode: row.coupon_code,
    shippingCents: row.shipping_cents,
    paidCents: paid ? row.total_cents : 0,
    refundedCents: row.refunded_cents,
    receiptUrl: row.receipt_url ?? null,
    lines: (row.items ?? []).map((item) => ({
      sku: item.sku,
      name: item.name,
      unitPriceCents: item.unit_price_cents,
      quantity: item.quantity,
      finalSale: item.final_sale === true,
    })),
  };
}

async function loadOrder(id: string, signal?: AbortSignal): Promise<OrderDetailData> {
  const response = await fetch(`${API_BASE}/api/orders/${encodeURIComponent(id)}`, {
    signal,
    headers: { Accept: 'application/json', ...authHeaders() },
  });
  if (response.status === 404) throw new Error('We could not find that order.');
  if (!response.ok) throw new Error(`Could not load the order (${response.status}).`);
  const body = (await response.json()) as { order: OrderDetailRow };
  return toDetail(body.order);
}

async function requestRefund(id: string, options: { opened: boolean; refundShipping: boolean }): Promise<OrderDetailData> {
  const response = await fetch(`${API_BASE}/api/orders/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({ status: 'refunded', ...options }),
  });
  const body = (await response.json().catch(() => null)) as { order?: OrderDetailRow; error?: string } | null;
  if (!response.ok || !body?.order) {
    throw new Error(body?.error ?? `The refund could not be started (${response.status}).`);
  }
  return toDetail(body.order);
}

// ---------- ui ----------

function BreakdownTable({ breakdown, paidCents }: { breakdown: OrderBreakdown; paidCents: number }) {
  const rows: [string, string][] = [['Subtotal', formatCurrency(breakdown.subtotalCents)]];
  if (breakdown.discountCents > 0) rows.push(['Discount', `−${formatCurrency(breakdown.discountCents)}`]);
  rows.push(['Tax', formatCurrency(breakdown.taxCents)]);
  rows.push(['Shipping', breakdown.shippingCents === 0 ? 'Free' : formatCurrency(breakdown.shippingCents)]);
  rows.push(['Total', formatCurrency(breakdown.totalCents)]);
  if (paidCents > 0 && paidCents !== breakdown.totalCents) rows.push(['Charged', formatCurrency(paidCents)]);

  return (
    <table className="order-breakdown">
      <tbody>
        {rows.map(([label, value]) => (
          <tr key={label} className={label === 'Total' ? 'order-breakdown__total' : undefined}>
            <th scope="row">{label}</th>
            <td>{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function OrderDetail({ orderId, onClose, onChanged }: OrderDetailProps) {
  const [order, setOrder] = useState<OrderDetailData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [opened, setOpened] = useState(false);
  const [refunding, setRefunding] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setOrder(null);
    setError(null);
    loadOrder(orderId, controller.signal)
      .then(setOrder)
      .catch((loadError: Error) => {
        if (loadError.name !== 'AbortError') setError(loadError.message);
      });
    return () => controller.abort();
  }, [orderId]);

  if (error && order === null) {
    return (
      <aside className="order-detail">
        <p className="form-error">{error}</p>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
          Close
        </button>
      </aside>
    );
  }
  if (order === null) {
    return <LoadingSpinner label="Loading order…" />;
  }

  const now = new Date();
  const breakdown = orderBreakdown(order);
  const late = daysLate(order, now);
  const compensation = lateCompensationCents(order, now);
  const blockedReason = refundBlockedReason(order, now);
  const steps = nextSteps(order.status);

  const submitRefund = () => {
    setRefunding(true);
    setError(null);
    requestRefund(order.id, { opened, refundShipping: compensation > 0 })
      .then((updated) => {
        setOrder(updated);
        setConfirming(false);
        onChanged?.();
      })
      .catch((refundError: Error) => setError(refundError.message))
      .finally(() => setRefunding(false));
  };

  return (
    <aside className="order-detail" aria-label={`Order ${order.id}`}>
      <header className="order-detail__header">
        <h2>Order #{order.id.slice(0, 8)}</h2>
        <span className={`status-pill status-pill--${order.status}`}>{statusLabel(order.status)}</span>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
          Close
        </button>
      </header>

      {error ? <p className="form-error">{error}</p> : null}

      <p className="order-detail__meta">
        Placed {formatDateTime(order.placedAt)}
        {order.couponCode ? ` · coupon ${order.couponCode}` : ''}
        {order.trackingNumber ? ` · tracking ${order.trackingNumber}` : ''}
      </p>
      {order.shippingAddress ? <p className="order-detail__address">Ships to {order.shippingAddress}</p> : null}

      <ul className="order-lines">
        {order.lines.map((line) => (
          <li key={line.sku}>
            <span>
              {line.quantity} × {line.name}
              {line.finalSale ? <em className="badge">Final sale</em> : null}
            </span>
            <span>{formatCurrency(lineTotal(line))}</span>
          </li>
        ))}
      </ul>

      <BreakdownTable breakdown={breakdown} paidCents={order.paidCents} />

      {order.promisedBy ? (
        <p className={late > 0 ? 'text-danger' : 'order-detail__meta'}>
          {order.deliveredAt ? `Delivered ${formatDate(order.deliveredAt)}` : `Promised by ${formatDate(order.promisedBy)}`}
          {late > 0 ? ` · ${late} ${late === 1 ? 'day' : 'days'} late` : ''}
          {compensation > 0 ? ` · ${formatCurrency(compensation)} credit applies` : ''}
        </p>
      ) : null}

      {steps.length > 0 ? <p className="order-detail__meta">What can happen next: {steps.join(', ')}.</p> : null}

      <footer className="order-detail__footer">
        {order.receiptUrl ? (
          <a className="btn btn-secondary btn-sm" href={order.receiptUrl} target="_blank" rel="noreferrer">
            View receipt
          </a>
        ) : null}
        <button type="button" className="btn btn-primary" disabled={blockedReason !== null} onClick={() => setConfirming(true)}>
          Refund {formatCurrency(refundableCents(order))}
        </button>
        {blockedReason ? <small className="form-hint">{blockedReason}</small> : null}
      </footer>

      <ModalDialog open={confirming} title="Refund this order?" onClose={() => setConfirming(false)}>
        <p>
          Up to {formatCurrency(refundableCents(order))} goes back to the original payment method. Final-sale items are
          not refunded.
        </p>
        <label className="form-check">
          <input type="checkbox" checked={opened} onChange={(event) => setOpened(event.target.checked)} />
          The package has been opened
        </label>
        <div className="form-actions">
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setConfirming(false)}>
            Keep the order
          </button>
          <button type="button" className="btn btn-danger" disabled={refunding} onClick={submitRefund}>
            {refunding ? 'Refunding…' : 'Refund'}
          </button>
        </div>
      </ModalDialog>
    </aside>
  );
}
