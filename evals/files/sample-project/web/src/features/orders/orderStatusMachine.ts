/**
 * Order status state machine. An order moves through a fixed set of states in response to
 * events. The machine is a pure value: `transition()` never mutates its input, it returns
 * the next machine or the reason the event was refused.
 */

export type OrderState =
  | 'draft'
  | 'pending_payment'
  | 'payment_failed'
  | 'paid'
  | 'packing'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'return_requested'
  | 'returned'
  | 'refunded'
  | 'cancelled';

export type OrderEvent =
  | { type: 'SUBMIT' }
  | { type: 'PAYMENT_SUCCEEDED'; amountCents: number; at: string }
  | { type: 'PAYMENT_FAILED'; reason: string }
  | { type: 'RETRY_PAYMENT' }
  | { type: 'START_PACKING' }
  | { type: 'SHIP'; trackingNumber: string; at: string }
  | { type: 'OUT_FOR_DELIVERY' }
  | { type: 'DELIVER'; at: string }
  | { type: 'REQUEST_RETURN'; reason: string; at: string }
  | { type: 'RECEIVE_RETURN' }
  | { type: 'REFUND'; amountCents: number }
  | { type: 'CANCEL'; reason: string };

export type OrderEventType = OrderEvent['type'];

export interface OrderContext {
  totalCents: number;
  paidCents: number;
  refundedCents: number;
  paymentAttempts: number;
  lastPaymentError: string | null;
  trackingNumber: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  returnReason: string | null;
  cancelReason: string | null;
}

export interface TransitionRecord {
  from: OrderState;
  to: OrderState;
  event: OrderEventType;
}

export interface OrderMachine {
  state: OrderState;
  context: OrderContext;
  history: TransitionRecord[];
}

export type TransitionFailure = 'final_state' | 'event_not_allowed' | 'guard_rejected';

export type TransitionResult =
  | { ok: true; machine: OrderMachine }
  | { ok: false; machine: OrderMachine; reason: TransitionFailure };

export const MAX_PAYMENT_ATTEMPTS = 3;
export const RETURN_WINDOW_DAYS = 30;

type EventOf<T extends OrderEventType> = Extract<OrderEvent, { type: T }>;
type Guard<T extends OrderEventType> = (context: OrderContext, event: EventOf<T>) => boolean;
type Update<T extends OrderEventType> = (context: OrderContext, event: EventOf<T>) => OrderContext;

interface Edge<T extends OrderEventType> {
  target: OrderState;
  guard?: Guard<T>;
  update?: Update<T>;
}

type TransitionTable = {
  [S in OrderState]: { [T in OrderEventType]?: Edge<T>[] };
};

const DAY_MS = 24 * 60 * 60 * 1000;

function wholeDaysBetween(fromIso: string, toIso: string): number {
  return Math.floor((Date.parse(toIso) - Date.parse(fromIso)) / DAY_MS);
}

const paymentCoversTotal: Guard<'PAYMENT_SUCCEEDED'> = (context, event) => event.amountCents >= context.totalCents;

const hasPaymentAttemptsLeft: Guard<'RETRY_PAYMENT'> = (context) => context.paymentAttempts < MAX_PAYMENT_ATTEMPTS;

const hasTrackingNumber: Guard<'SHIP'> = (_context, event) => event.trackingNumber.trim().length > 0;

const withinReturnWindow: Guard<'REQUEST_RETURN'> = (context, event) => {
  if (context.deliveredAt === null) return false;
  const days = wholeDaysBetween(context.deliveredAt, event.at);
  return days >= 0 && days <= RETURN_WINDOW_DAYS;
};

const refundIsValid: Guard<'REFUND'> = (context, event) =>
  event.amountCents > 0 && context.refundedCents + event.amountCents <= context.paidCents;

const refundSettlesOrder: Guard<'REFUND'> = (context, event) =>
  refundIsValid(context, event) && context.refundedCents + event.amountCents === context.paidCents;

const refundIsPartial: Guard<'REFUND'> = (context, event) =>
  refundIsValid(context, event) && context.refundedCents + event.amountCents < context.paidCents;

const recordPayment: Update<'PAYMENT_SUCCEEDED'> = (context, event) => ({
  ...context,
  paidCents: event.amountCents,
  paymentAttempts: context.paymentAttempts + 1,
  lastPaymentError: null,
});

const recordPaymentFailure: Update<'PAYMENT_FAILED'> = (context, event) => ({
  ...context,
  paymentAttempts: context.paymentAttempts + 1,
  lastPaymentError: event.reason,
});

const recordShipment: Update<'SHIP'> = (context, event) => ({
  ...context,
  trackingNumber: event.trackingNumber.trim(),
  shippedAt: event.at,
});

const recordDelivery: Update<'DELIVER'> = (context, event) => ({
  ...context,
  deliveredAt: event.at,
});

const recordReturnRequest: Update<'REQUEST_RETURN'> = (context, event) => ({
  ...context,
  returnReason: event.reason,
});

const recordRefund: Update<'REFUND'> = (context, event) => ({
  ...context,
  refundedCents: context.refundedCents + event.amountCents,
});

const recordCancellation: Update<'CANCEL'> = (context, event) => ({
  ...context,
  cancelReason: event.reason,
});

const cancel: Edge<'CANCEL'>[] = [{ target: 'cancelled', update: recordCancellation }];

const transitions: TransitionTable = {
  draft: {
    SUBMIT: [{ target: 'pending_payment' }],
    CANCEL: cancel,
  },
  pending_payment: {
    PAYMENT_SUCCEEDED: [{ target: 'paid', guard: paymentCoversTotal, update: recordPayment }],
    PAYMENT_FAILED: [{ target: 'payment_failed', update: recordPaymentFailure }],
    CANCEL: cancel,
  },
  payment_failed: {
    RETRY_PAYMENT: [{ target: 'pending_payment', guard: hasPaymentAttemptsLeft }],
    CANCEL: cancel,
  },
  paid: {
    START_PACKING: [{ target: 'packing' }],
    REFUND: [{ target: 'refunded', guard: refundSettlesOrder, update: recordRefund }],
  },
  packing: {
    SHIP: [{ target: 'shipped', guard: hasTrackingNumber, update: recordShipment }],
    REFUND: [{ target: 'refunded', guard: refundSettlesOrder, update: recordRefund }],
  },
  shipped: {
    OUT_FOR_DELIVERY: [{ target: 'out_for_delivery' }],
    DELIVER: [{ target: 'delivered', update: recordDelivery }],
  },
  out_for_delivery: {
    DELIVER: [{ target: 'delivered', update: recordDelivery }],
  },
  delivered: {
    REQUEST_RETURN: [{ target: 'return_requested', guard: withinReturnWindow, update: recordReturnRequest }],
    REFUND: [{ target: 'delivered', guard: refundIsPartial, update: recordRefund }],
  },
  return_requested: {
    RECEIVE_RETURN: [{ target: 'returned' }],
  },
  returned: {
    REFUND: [
      { target: 'refunded', guard: refundSettlesOrder, update: recordRefund },
      { target: 'returned', guard: refundIsPartial, update: recordRefund },
    ],
  },
  refunded: {},
  cancelled: {},
};

export const ORDER_STATES = Object.keys(transitions) as OrderState[];

export function createOrderMachine(totalCents: number): OrderMachine {
  if (!Number.isInteger(totalCents) || totalCents < 0) {
    throw new RangeError('Order total must be a non-negative whole number of cents');
  }
  return {
    state: 'draft',
    context: {
      totalCents,
      paidCents: 0,
      refundedCents: 0,
      paymentAttempts: 0,
      lastPaymentError: null,
      trackingNumber: null,
      shippedAt: null,
      deliveredAt: null,
      returnReason: null,
      cancelReason: null,
    },
    history: [],
  };
}

/** A state with no outgoing transitions. */
export function isFinalState(state: OrderState): boolean {
  return Object.keys(transitions[state]).length === 0;
}

/** Event types the table lists for a state, before any guard is evaluated. */
export function availableEvents(state: OrderState): OrderEventType[] {
  return Object.keys(transitions[state]) as OrderEventType[];
}

function edgesFor(state: OrderState, type: OrderEventType): Edge<OrderEventType>[] {
  return (transitions[state][type] ?? []) as Edge<OrderEventType>[];
}

function firstPassingEdge(machine: OrderMachine, event: OrderEvent): Edge<OrderEventType> | undefined {
  return edgesFor(machine.state, event.type).find(
    (edge) => edge.guard === undefined || edge.guard(machine.context, event),
  );
}

/**
 * Applies an event. When several edges are listed for one event the first whose guard passes
 * wins. A refused event returns the machine unchanged together with the reason.
 */
export function transition(machine: OrderMachine, event: OrderEvent): TransitionResult {
  if (isFinalState(machine.state)) {
    return { ok: false, machine, reason: 'final_state' };
  }
  if (edgesFor(machine.state, event.type).length === 0) {
    return { ok: false, machine, reason: 'event_not_allowed' };
  }
  const edge = firstPassingEdge(machine, event);
  if (edge === undefined) {
    return { ok: false, machine, reason: 'guard_rejected' };
  }
  const context = edge.update ? edge.update(machine.context, event) : machine.context;
  const record: TransitionRecord = { from: machine.state, to: edge.target, event: event.type };
  return {
    ok: true,
    machine: { state: edge.target, context, history: [...machine.history, record] },
  };
}

/** True when `transition()` would accept the event, guards included. */
export function canTransition(machine: OrderMachine, event: OrderEvent): boolean {
  return !isFinalState(machine.state) && firstPassingEdge(machine, event) !== undefined;
}

/** Runs events from a fresh draft order, stopping at the first refused one and reporting its index. */
export function replay(
  totalCents: number,
  events: readonly OrderEvent[],
): { machine: OrderMachine; failedAt: number | null; reason: TransitionFailure | null } {
  let machine = createOrderMachine(totalCents);
  for (let index = 0; index < events.length; index += 1) {
    const result = transition(machine, events[index]);
    if (!result.ok) {
      return { machine, failedAt: index, reason: result.reason };
    }
    machine = result.machine;
  }
  return { machine, failedAt: null, reason: null };
}

/** Every state that can be reached from `from` by following the table, ignoring guards. */
export function reachableStates(from: OrderState): OrderState[] {
  const seen = new Set<OrderState>();
  const queue: OrderState[] = [from];
  while (queue.length > 0) {
    const state = queue.shift() as OrderState;
    for (const type of availableEvents(state)) {
      for (const edge of edgesFor(state, type)) {
        if (!seen.has(edge.target) && edge.target !== from) {
          seen.add(edge.target);
          queue.push(edge.target);
        }
      }
    }
  }
  return ORDER_STATES.filter((state) => seen.has(state));
}

export function describeFailure(reason: TransitionFailure): string {
  switch (reason) {
    case 'final_state':
      return 'This order is closed and can no longer change.';
    case 'event_not_allowed':
      return 'That action is not available for the current order status.';
    case 'guard_rejected':
      return 'The order does not meet the conditions for that action.';
  }
}
