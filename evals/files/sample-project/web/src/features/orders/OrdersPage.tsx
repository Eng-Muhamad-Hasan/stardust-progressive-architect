'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import LoadingSpinner from '@/components/loadingspinner';
import type { OrderLine, OrderSummary, ShippingSpeed } from '@/types/order-types';
import { formatCurrency, formatDate, groupBy } from '@/utils/helpers';
import OrderDetail from './OrderDetail';
import { ORDER_STATES, isFinalState, type OrderState } from './orderStatusMachine';

// ---------- types ----------

export type OrderFilter = 'all' | 'open' | 'late' | 'closed';
export type OrderSort = 'newest' | 'oldest' | 'total';

interface DiscountTier {
  name: string;
  minSubtotalCents: number;
  rate: number;
}

interface OrdersOverview {
  count: number;
  openCount: number;
  lateCount: number;
  revenueCents: number;
}

interface OrderRow {
  id: string;
  status: string;
  created_at: string;
  shipped_at?: string | null;
  delivered_at: string | null;
  shipping_region: string | null;
  shipping_speed?: string | null;
  shipping_cents: number;
  items: { sku: string; name: string; unit_price_cents: number; quantity: number }[];
}

interface LoadState {
  orders: OrderSummary[];
  loading: boolean;
  error: string | null;
}

// ---------- business rules ----------

export const DISCOUNT_TIERS: DiscountTier[] = [
  { name: 'Gold', minSubtotalCents: 50000, rate: 0.15 },
  { name: 'Silver', minSubtotalCents: 25000, rate: 0.1 },
  { name: 'Bronze', minSubtotalCents: 10000, rate: 0.05 },
];

const TAX_RATES: Record<string, number> = {
  CA: 0.0725,
  NY: 0.08875,
  TX: 0.0625,
  WA: 0.065,
  FL: 0.06,
};
const FALLBACK_TAX_RATE = 0.05;

const DELIVERY_DAYS: Record<ShippingSpeed, number> = { standard: 5, express: 2 };
const HANDLING_DAYS = 3;
const DAY_MS = 24 * 60 * 60 * 1000;

const STATUS_LABELS: Record<string, string> = {
  draft: 'Draft',
  pending_payment: 'Awaiting payment',
  payment_failed: 'Payment failed',
  paid: 'Paid',
  packing: 'Packing',
  shipped: 'Shipped',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  return_requested: 'Return requested',
  returned: 'Returned',
  refunded: 'Refunded',
  cancelled: 'Cancelled',
  disputed: 'In dispute',
};

export function calculateSubtotal(lines: OrderLine[]): number {
  return lines.reduce((sum, line) => sum + line.unitPriceCents * line.quantity, 0);
}

export function getDiscountTier(subtotalCents: number): DiscountTier | null {
  return DISCOUNT_TIERS.find((tier) => subtotalCents >= tier.minSubtotalCents) ?? null;
}

export function calculateDiscount(subtotalCents: number): number {
  const tier = getDiscountTier(subtotalCents);
  return tier ? Math.round(subtotalCents * tier.rate) : 0;
}

/** Tax is charged on the discounted subtotal, never on shipping. */
export function calculateTax(taxableCents: number, region: string): number {
  const rate = TAX_RATES[region.toUpperCase()] ?? FALLBACK_TAX_RATE;
  return Math.round(taxableCents * rate);
}

export function calculateOrderTotal(order: Pick<OrderSummary, 'lines' | 'region' | 'shippingCents'>): number {
  const subtotal = calculateSubtotal(order.lines);
  const discounted = subtotal - calculateDiscount(subtotal);
  return discounted + calculateTax(discounted, order.region) + order.shippingCents;
}

export function getStatusLabel(status: string): string {
  return STATUS_LABELS[status] ?? 'Unknown';
}

/** An order is open while its status can still change. Unknown statuses count as closed. */
export function isOpen(order: Pick<OrderSummary, 'status'>): boolean {
  const known = (ORDER_STATES as string[]).includes(order.status);
  return known && !isFinalState(order.status as OrderState);
}

export function expectedDelivery(order: Pick<OrderSummary, 'shippedAt' | 'shippingSpeed'>): Date | null {
  if (order.shippedAt === null) return null;
  return new Date(Date.parse(order.shippedAt) + DELIVERY_DAYS[order.shippingSpeed] * DAY_MS);
}

/**
 * Late-delivery rule. Before shipping, a paid order is late once handling time has run out.
 * After shipping it is late when it arrived, or is still on the way, past the expected date.
 */
export function isLate(order: OrderSummary, now: Date = new Date()): boolean {
  if (order.status === 'cancelled' || order.status === 'refunded' || order.status === 'draft') {
    return false;
  }
  const due = expectedDelivery(order);
  if (due === null) {
    const waitingMs = now.getTime() - Date.parse(order.placedAt);
    return (order.status === 'paid' || order.status === 'packing') && waitingMs > HANDLING_DAYS * DAY_MS;
  }
  const arrivedAt = order.deliveredAt ? Date.parse(order.deliveredAt) : now.getTime();
  return arrivedAt > due.getTime();
}

export function filterOrders(orders: OrderSummary[], filter: OrderFilter, now: Date = new Date()): OrderSummary[] {
  switch (filter) {
    case 'open':
      return orders.filter((order) => isOpen(order));
    case 'closed':
      return orders.filter((order) => !isOpen(order));
    case 'late':
      return orders.filter((order) => isLate(order, now));
    default:
      return orders;
  }
}

export function sortOrders(orders: OrderSummary[], sort: OrderSort): OrderSummary[] {
  const sorted = [...orders];
  if (sort === 'total') {
    sorted.sort((a, b) => calculateOrderTotal(b) - calculateOrderTotal(a));
  } else {
    const direction = sort === 'newest' ? -1 : 1;
    sorted.sort((a, b) => direction * (Date.parse(a.placedAt) - Date.parse(b.placedAt)));
  }
  return sorted;
}

/** Cancelled and refunded orders do not count towards revenue. */
export function summarizeOrders(orders: OrderSummary[], now: Date = new Date()): OrdersOverview {
  const counted = orders.filter((order) => order.status !== 'cancelled' && order.status !== 'refunded');
  return {
    count: orders.length,
    openCount: orders.filter((order) => isOpen(order)).length,
    lateCount: orders.filter((order) => isLate(order, now)).length,
    revenueCents: counted.reduce((sum, order) => sum + calculateOrderTotal(order), 0),
  };
}

// ---------- data ----------

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? '';

function authHeaders(): Record<string, string> {
  const token = window.localStorage.getItem('orbit_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function toOrderSummary(row: OrderRow): OrderSummary {
  return {
    id: row.id,
    status: row.status === 'pending' ? 'pending_payment' : row.status,
    region: row.shipping_region ?? '',
    placedAt: row.created_at,
    shippedAt: row.shipped_at ?? null,
    deliveredAt: row.delivered_at,
    shippingSpeed: row.shipping_speed === 'express' ? 'express' : 'standard',
    shippingCents: row.shipping_cents,
    lines: (row.items ?? []).map((item) => ({
      sku: item.sku,
      name: item.name,
      unitPriceCents: item.unit_price_cents,
      quantity: item.quantity,
    })),
  };
}

async function fetchOrders(signal?: AbortSignal): Promise<OrderSummary[]> {
  const response = await fetch(`${API_BASE}/api/orders?limit=100`, {
    signal,
    headers: { Accept: 'application/json', ...authHeaders() },
  });
  if (response.status === 401) throw new Error('Please sign in to see your orders.');
  if (!response.ok) throw new Error(`Could not load orders (${response.status}).`);
  const body = (await response.json()) as { orders?: OrderRow[] };
  return (body.orders ?? []).map(toOrderSummary);
}

async function cancelOrder(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/api/orders/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({ status: 'cancelled' }),
  });
  if (!response.ok) throw new Error(`Could not cancel the order (${response.status}).`);
}

function useOrders() {
  const [state, setState] = useState<LoadState>({ orders: [], loading: true, error: null });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState((previous) => ({ ...previous, loading: true, error: null }));
    fetchOrders(controller.signal)
      .then((orders) => setState({ orders, loading: false, error: null }))
      .catch((error: Error) => {
        if (error.name === 'AbortError') return;
        setState({ orders: [], loading: false, error: error.message });
      });
    return () => controller.abort();
  }, [reloadKey]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);
  return { ...state, reload };
}

// ---------- ui ----------

const FILTERS: { id: OrderFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'open', label: 'Open' },
  { id: 'late', label: 'Late' },
  { id: 'closed', label: 'Closed' },
];

function StatusPill({ status }: { status: string }) {
  return <span className={`status-pill status-pill--${status}`}>{getStatusLabel(status)}</span>;
}

function OverviewStrip({ overview }: { overview: OrdersOverview }) {
  const cells: [string, string][] = [
    ['Orders', String(overview.count)],
    ['Open', String(overview.openCount)],
    ['Late', String(overview.lateCount)],
    ['Total spent', formatCurrency(overview.revenueCents)],
  ];
  return (
    <dl className="orders-overview">
      {cells.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

interface OrderRowProps {
  order: OrderSummary;
  now: Date;
  busy: boolean;
  onOpen: (id: string) => void;
  onCancel: (id: string) => void;
}

function OrderListRow({ order, now, busy, onOpen, onCancel }: OrderRowProps) {
  const subtotal = calculateSubtotal(order.lines);
  const tier = getDiscountTier(subtotal);
  const due = expectedDelivery(order);
  const cancellable = order.status === 'pending_payment' || order.status === 'payment_failed';

  return (
    <tr className={isLate(order, now) ? 'orders-table__row is-late' : 'orders-table__row'}>
      <td>
        <button type="button" className="btn btn-link" onClick={() => onOpen(order.id)}>
          #{order.id.slice(0, 8)}
        </button>
      </td>
      <td>{formatDate(order.placedAt)}</td>
      <td>
        <StatusPill status={order.status} />
        {isLate(order, now) ? <span className="badge badge--warning">Late</span> : null}
      </td>
      <td>{due ? formatDate(due) : '—'}</td>
      <td>
        {formatCurrency(calculateOrderTotal(order))}
        {tier ? <span className="badge badge--tier">{tier.name}</span> : null}
      </td>
      <td>
        {cancellable ? (
          <button type="button" className="btn btn-secondary btn-sm" disabled={busy} onClick={() => onCancel(order.id)}>
            {busy ? 'Cancelling…' : 'Cancel'}
          </button>
        ) : null}
      </td>
    </tr>
  );
}

export default function OrdersPage() {
  const { orders, loading, error, reload } = useOrders();
  const [filter, setFilter] = useState<OrderFilter>('all');
  const [sort, setSort] = useState<OrderSort>('newest');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const now = useMemo(() => new Date(), [orders]);

  const visible = useMemo(() => sortOrders(filterOrders(orders, filter, now), sort), [orders, filter, sort, now]);
  const overview = useMemo(() => summarizeOrders(orders, now), [orders, now]);
  const byMonth = useMemo(() => groupBy(visible, (order) => order.placedAt.slice(0, 7)), [visible]);

  const handleCancel = (id: string) => {
    if (!window.confirm('Cancel this order?')) return;
    setBusyId(id);
    setActionError(null);
    cancelOrder(id)
      .then(reload)
      .catch((cancelError: Error) => setActionError(cancelError.message))
      .finally(() => setBusyId(null));
  };

  if (loading && orders.length === 0) {
    return <LoadingSpinner label="Loading your orders…" />;
  }

  return (
    <section className="page orders">
      <header className="page__header">
        <h1>Your orders</h1>
        <button type="button" className="btn btn-secondary btn-sm" onClick={reload} disabled={loading}>
          {loading ? 'Refreshing…' : 'Refresh'}
        </button>
      </header>

      {error ? <p className="form-error">{error}</p> : null}
      {actionError ? <p className="form-error">{actionError}</p> : null}

      <OverviewStrip overview={overview} />

      <div className="orders__toolbar">
        <div className="tabs" role="tablist">
          {FILTERS.map((option) => (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={filter === option.id}
              className={filter === option.id ? 'tabs__tab is-active' : 'tabs__tab'}
              onClick={() => setFilter(option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>
        <label className="orders__sort">
          Sort by
          <select value={sort} onChange={(event) => setSort(event.target.value as OrderSort)}>
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="total">Order total</option>
          </select>
        </label>
      </div>

      {visible.length === 0 && !error ? <p className="table__empty">No orders match this view.</p> : null}

      {Object.keys(byMonth).map((month) => (
        <div key={month} className="orders__group">
          <h2 className="orders__month">{formatDate(`${month}-01T00:00:00Z`).slice(2)}</h2>
          <table className="table">
            <thead>
              <tr>
                {['Order', 'Placed', 'Status', 'Expected', 'Total', ''].map((heading) => (
                  <th key={heading}>{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {byMonth[month].map((order) => (
                <OrderListRow
                  key={order.id}
                  order={order}
                  now={now}
                  busy={busyId === order.id}
                  onOpen={setSelectedId}
                  onCancel={handleCancel}
                />
              ))}
            </tbody>
          </table>
        </div>
      ))}

      {selectedId ? (
        <OrderDetail orderId={selectedId} onClose={() => setSelectedId(null)} onChanged={reload} />
      ) : null}
    </section>
  );
}
