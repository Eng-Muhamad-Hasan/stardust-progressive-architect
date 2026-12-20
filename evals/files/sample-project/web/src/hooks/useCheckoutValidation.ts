'use client';

import { useCallback, useMemo, useState } from 'react';
import type { CheckoutStepId, PaymentDetails, ShippingAddress } from '@/types/checkout';
import { hasErrors, validateAddress, validatePayment } from '@/utils/checkoutValidation';

type Touched = Record<string, boolean>;

/**
 * Field-level validation for the checkout steps. Errors are always computed, but a field's
 * message is only shown once the field was touched or the customer tried to leave the step.
 */
export function useCheckoutValidation(address: ShippingAddress, payment: PaymentDetails, itemCount: number) {
  const [touched, setTouched] = useState<Touched>({});
  const [attempted, setAttempted] = useState<Partial<Record<CheckoutStepId, boolean>>>({});

  const addressErrors = useMemo(() => validateAddress(address), [address]);
  const paymentErrors = useMemo(() => validatePayment(payment), [payment]);

  const touch = useCallback((field: string) => {
    setTouched((current) => (current[field] ? current : { ...current, [field]: true }));
  }, []);

  const isStepValid = useCallback(
    (step: CheckoutStepId): boolean => {
      if (step === 'cart') return itemCount > 0;
      if (step === 'shipping') return !hasErrors(addressErrors);
      if (step === 'payment') return !hasErrors(paymentErrors);
      return itemCount > 0 && !hasErrors(addressErrors) && !hasErrors(paymentErrors);
    },
    [itemCount, addressErrors, paymentErrors],
  );

  /** Marks the step as attempted so every message on it becomes visible. Returns whether it may be left. */
  const attemptStep = useCallback(
    (step: CheckoutStepId): boolean => {
      setAttempted((current) => ({ ...current, [step]: true }));
      return isStepValid(step);
    },
    [isStepValid],
  );

  const visible = <T extends Record<string, string | undefined>>(errors: T, step: CheckoutStepId): T => {
    if (attempted[step]) return errors;
    const shown: Record<string, string | undefined> = {};
    for (const field of Object.keys(errors)) {
      if (touched[field]) shown[field] = errors[field];
    }
    return shown as T;
  };

  return {
    addressErrors: visible(addressErrors, 'shipping'),
    paymentErrors: visible(paymentErrors, 'payment'),
    touch,
    isStepValid,
    attemptStep,
  };
}
