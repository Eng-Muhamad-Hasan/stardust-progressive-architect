'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { CHECKOUT_STEPS, FIRST_STEP, stepIndex } from '@/constants/checkoutSteps';
import { createOrder, fetchOrder, payOrder, updateShippingAddress } from '@/lib/checkoutApi';
import type {
  CheckoutItem,
  CheckoutStatus,
  CheckoutStepId,
  ExistingOrder,
  PaymentDetails,
  PlacedOrder,
  ShippingAddress,
} from '@/types/checkout';
import { formatAddress } from '@/utils/checkoutValidation';

const EMPTY_ADDRESS: ShippingAddress = { fullName: '', line1: '', line2: '', city: '', region: '', postalCode: '' };
const EMPTY_PAYMENT: PaymentDetails = { cardholder: '', cardToken: '', receiptEmail: '', couponCodes: [] };

const TAX_BY_REGION: { [region: string]: number } = { CA: 0.0725, NY: 0.08875, TX: 0.0625, WA: 0.065, FL: 0.06 };

interface UseCheckoutOptions {
  cartItems: CheckoutItem[];
  existingOrderId: string | null;
  onPlaced?: (order: PlacedOrder) => void;
}

export function useCheckout({ cartItems, existingOrderId, onPlaced }: UseCheckoutOptions) {
  const [step, setStep] = useState<CheckoutStepId>(FIRST_STEP);
  const [address, setAddress] = useState<ShippingAddress>(EMPTY_ADDRESS);
  const [payment, setPayment] = useState<PaymentDetails>(EMPTY_PAYMENT);
  const [existingOrder, setExistingOrder] = useState<ExistingOrder | null>(null);
  const [status, setStatus] = useState<CheckoutStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<PlacedOrder | null>(null);

  useEffect(() => {
    if (!existingOrderId) return;
    let cancelled = false;
    fetchOrder(existingOrderId)
      .then((order) => {
        if (cancelled) return;
        setExistingOrder(order);
        setAddress((current) => ({ ...current, region: order.shippingRegion ?? current.region }));
        setPayment((current) => ({ ...current, couponCodes: order.couponCode ? [order.couponCode] : [] }));
      })
      .catch((loadError: Error) => {
        if (!cancelled) setError(loadError.message);
      });
    return () => {
      cancelled = true;
    };
  }, [existingOrderId]);

  const items = existingOrder ? existingOrder.items : cartItems;

  // Running total shown on the "Place order" button while the customer fills in the form.
  const estimatedTotalCents = useMemo(() => {
    let subtotal = 0;
    let units = 0;
    for (const item of items) {
      subtotal += item.priceCents * item.quantity;
      units += item.quantity;
    }
    if (subtotal === 0) return 0;

    const codes = payment.couponCodes.map((code) => code.trim().toUpperCase());
    let discount = 0;
    if (units >= 25) discount = subtotal * 0.08;
    else if (units >= 10) discount = subtotal * 0.05;
    if (codes.includes('ORBIT10')) discount = Math.max(discount, subtotal * 0.1);
    if (codes.includes('WELCOME5') && subtotal >= 3000) discount = Math.max(discount, 500);
    discount = Math.round(discount);

    const discounted = subtotal - discount;
    const shipping = codes.includes('FREESHIP') || discounted >= 7500 ? 0 : 699;
    const taxRate = TAX_BY_REGION[address.region] !== undefined ? TAX_BY_REGION[address.region] : 0.05;
    return discounted + shipping + Math.round(discounted * taxRate);
  }, [items, payment.couponCodes, address.region]);

  const goTo = useCallback((next: CheckoutStepId) => setStep(next), []);

  const goNext = useCallback(() => {
    setStep((current) => CHECKOUT_STEPS[Math.min(stepIndex(current) + 1, CHECKOUT_STEPS.length - 1)].id);
  }, []);

  const goBack = useCallback(() => {
    setStep((current) => CHECKOUT_STEPS[Math.max(stepIndex(current) - 1, 0)].id);
  }, []);

  const placeOrder = useCallback(async () => {
    setStatus('submitting');
    setError(null);
    try {
      const shippingAddress = formatAddress(address);
      let orderId: string;
      if (existingOrder) {
        orderId = existingOrder.id;
        await updateShippingAddress(orderId, shippingAddress);
      } else {
        const created = await createOrder({
          items: items.map((item) => ({ productId: item.id, quantity: item.quantity })),
          couponCode: payment.couponCodes[0]?.trim().toUpperCase() || undefined,
          shippingAddress,
          shippingRegion: address.region,
        });
        orderId = created.id;
        setExistingOrder(created);
      }
      const placed = await payOrder(orderId, payment.cardToken);
      setPlacedOrder(placed);
      setStatus('placed');
      onPlaced?.(placed);
    } catch (placeError) {
      setError((placeError as Error).message);
      setStatus('failed');
    }
  }, [address, existingOrder, items, payment, onPlaced]);

  return {
    step,
    items,
    address,
    payment,
    existingOrder,
    status,
    error,
    placedOrder,
    estimatedTotalCents,
    setAddress,
    setPayment,
    goTo,
    goNext,
    goBack,
    placeOrder,
  };
}
