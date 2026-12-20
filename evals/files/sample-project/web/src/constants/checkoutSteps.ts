import type { CheckoutStepId } from '@/types/checkout';

export interface CheckoutStep {
  id: CheckoutStepId;
  label: string;
}

export const CHECKOUT_STEPS: CheckoutStep[] = [
  { id: 'cart', label: 'Cart' },
  { id: 'shipping', label: 'Shipping' },
  { id: 'payment', label: 'Payment' },
  { id: 'review', label: 'Review' },
];

export const FIRST_STEP: CheckoutStepId = CHECKOUT_STEPS[0].id;
export const LAST_STEP: CheckoutStepId = CHECKOUT_STEPS[CHECKOUT_STEPS.length - 1].id;

export function stepIndex(id: CheckoutStepId): number {
  return CHECKOUT_STEPS.findIndex((step) => step.id === id);
}
