'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { clearCart, getCartState, subscribeToCart } from '@cart/cartStore';
import CartSummary from '@/components/checkout/CartSummary';
import PaymentStep, { CARD_OPTIONS } from '@/components/checkout/PaymentStep';
import PriceSummary from '@/components/checkout/PriceSummary';
import ShippingStep from '@/components/checkout/ShippingStep';
import { CHECKOUT_STEPS, LAST_STEP, stepIndex } from '@/constants/checkoutSteps';
import { ROUTES } from '@/constants/Routes';
import { useCheckout } from '@/hooks/useCheckout';
import { useCheckoutValidation } from '@/hooks/useCheckoutValidation';
import { priceCheckout } from '@/utils/checkoutPricing';
import { formatAddress } from '@/utils/checkoutValidation';
import { formatCurrency } from '@/utils/helpers';

interface CheckoutFormProps {
  /** Set when the customer arrives from "Buy now" with an order that is waiting for payment. */
  existingOrderId: string | null;
}

export default function CheckoutForm({ existingOrderId }: CheckoutFormProps) {
  const cart = useSyncExternalStore(subscribeToCart, getCartState, getCartState);
  const checkout = useCheckout({
    cartItems: cart.items,
    existingOrderId,
    onPlaced: existingOrderId ? undefined : clearCart,
  });
  const { step, items, address, payment, existingOrder, status, error, placedOrder } = checkout;
  const validation = useCheckoutValidation(address, payment, items.length);

  if (status === 'placed' && placedOrder) {
    return (
      <section className="checkout card">
        <div className="card__body">
          <h1>Thank you!</h1>
          <p>
            Order #{placedOrder.orderId.slice(0, 8)} is paid. We charged {formatCurrency(placedOrder.totalCents)} and
            sent the receipt to {payment.receiptEmail}.
          </p>
          <div className="form-actions">
            {placedOrder.receiptUrl ? (
              <a className="btn btn-secondary" href={placedOrder.receiptUrl} target="_blank" rel="noreferrer">
                View receipt
              </a>
            ) : null}
            <Link className="btn btn-primary" href={ROUTES.orders}>
              Track your order
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const breakdown = priceCheckout(items, address.region, payment.couponCodes);
  const payableCents = existingOrder ? existingOrder.totalCents : breakdown.totalCents;
  const card = CARD_OPTIONS.find((option) => option.token === payment.cardToken);
  const submitting = status === 'submitting';

  const handleContinue = () => {
    if (validation.attemptStep(step)) checkout.goNext();
  };

  const handlePlaceOrder = () => {
    if (validation.attemptStep('review')) void checkout.placeOrder();
  };

  return (
    <section className="checkout">
      <ol className="checkout__steps">
        {CHECKOUT_STEPS.map((entry) => (
          <li key={entry.id} className={entry.id === step ? 'checkout__step checkout__step--active' : 'checkout__step'}>
            <button
              type="button"
              className="btn btn-link"
              disabled={stepIndex(entry.id) > stepIndex(step)}
              onClick={() => checkout.goTo(entry.id)}
            >
              {entry.label}
            </button>
          </li>
        ))}
      </ol>

      <div className="row">
        <div className="col-8">
          {error ? <p className="form-error">{error}</p> : null}

          {step === 'cart' ? (
            <div className="checkout__section">
              <h2>Your items</h2>
              <CartSummary lockedItems={existingOrder ? existingOrder.items : undefined} />
            </div>
          ) : null}

          {step === 'shipping' ? (
            <ShippingStep
              address={address}
              errors={validation.addressErrors}
              onChange={checkout.setAddress}
              onTouch={validation.touch}
            />
          ) : null}

          {step === 'payment' ? (
            <PaymentStep
              payment={payment}
              errors={validation.paymentErrors}
              couponsLocked={existingOrder !== null}
              onChange={checkout.setPayment}
              onTouch={validation.touch}
            />
          ) : null}

          {step === 'review' ? (
            <div className="checkout__section">
              <h2>Review your order</h2>
              <CartSummary lockedItems={items} />
              <p>Ships to {formatAddress(address)}</p>
              <p>
                Paying {formatCurrency(payableCents)} with {card ? card.label : 'no card selected'}
                {breakdown.appliedCoupon ? ` · ${breakdown.appliedCoupon} applied` : ''}
              </p>
              {validation.isStepValid('review') ? null : (
                <p className="form-error">Some details are missing. Go back and complete the earlier steps.</p>
              )}
            </div>
          ) : null}

          <div className="form-actions">
            {step !== 'cart' ? (
              <button type="button" className="btn btn-secondary" onClick={checkout.goBack} disabled={submitting}>
                Back
              </button>
            ) : null}
            {step === LAST_STEP ? (
              <button type="button" className="btn btn-primary btn-lg" onClick={handlePlaceOrder} disabled={submitting}>
                {submitting ? 'Placing order…' : `Pay ${formatCurrency(checkout.estimatedTotalCents)}`}
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={handleContinue} disabled={items.length === 0}>
                Continue
              </button>
            )}
          </div>
        </div>

        <div className="col-4">
          <PriceSummary items={items} region={address.region} couponCodes={payment.couponCodes} />
        </div>
      </div>
    </section>
  );
}
