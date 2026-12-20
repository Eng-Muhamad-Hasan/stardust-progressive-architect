'use client';

import { useState } from 'react';
import type { FieldErrors, PaymentDetails } from '@/types/checkout';
import { MAX_COUPONS, isKnownCoupon, normalizeCoupon } from '@/utils/checkoutPricing';

interface PaymentStepProps {
  payment: PaymentDetails;
  errors: FieldErrors<PaymentDetails>;
  /** Coupons are fixed once an order exists; the server priced it when it was created. */
  couponsLocked: boolean;
  onChange: (payment: PaymentDetails) => void;
  onTouch: (field: keyof PaymentDetails) => void;
}

// The Stripe Elements card form is not wired in yet, so checkout pays with Stripe's test cards.
export const CARD_OPTIONS = [
  { token: 'tok_visa', label: 'Visa ending 4242' },
  { token: 'tok_mastercard', label: 'Mastercard ending 4444' },
  { token: 'tok_amex', label: 'American Express ending 8431' },
];

export default function PaymentStep({ payment, errors, couponsLocked, onChange, onTouch }: PaymentStepProps) {
  const [couponInput, setCouponInput] = useState('');
  const [couponMessage, setCouponMessage] = useState<string | null>(null);

  const applyCoupon = () => {
    const code = normalizeCoupon(couponInput);
    if (code === '') return;
    if (!isKnownCoupon(code)) {
      setCouponMessage(`We do not recognise the code ${code}.`);
    } else if (payment.couponCodes.includes(code)) {
      setCouponMessage(`${code} is already applied.`);
    } else if (payment.couponCodes.length >= MAX_COUPONS) {
      setCouponMessage(`You can use up to ${MAX_COUPONS} codes on one order.`);
    } else {
      onChange({ ...payment, couponCodes: [...payment.couponCodes, code] });
      setCouponMessage(null);
      setCouponInput('');
    }
  };

  const removeCoupon = (code: string) => {
    onChange({ ...payment, couponCodes: payment.couponCodes.filter((entry) => entry !== code) });
  };

  return (
    <fieldset className="checkout__section form">
      <legend>Payment</legend>

      <div className="form-group">
        <label className="form-label" htmlFor="payment-cardholder">
          Name on card
        </label>
        <input
          id="payment-cardholder"
          className={errors.cardholder ? 'form-input form-input--error' : 'form-input'}
          value={payment.cardholder}
          autoComplete="cc-name"
          onChange={(event) => onChange({ ...payment, cardholder: event.target.value })}
          onBlur={() => onTouch('cardholder')}
        />
        {errors.cardholder ? <p className="form-error">{errors.cardholder}</p> : null}
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="payment-card">
          Card
        </label>
        <select
          id="payment-card"
          className="form-select"
          value={payment.cardToken}
          onChange={(event) => onChange({ ...payment, cardToken: event.target.value })}
          onBlur={() => onTouch('cardToken')}
        >
          <option value="">Choose a card…</option>
          {CARD_OPTIONS.map((card) => (
            <option key={card.token} value={card.token}>
              {card.label}
            </option>
          ))}
        </select>
        {errors.cardToken ? <p className="form-error">{errors.cardToken}</p> : null}
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="payment-email">
          Email for the receipt
        </label>
        <input
          id="payment-email"
          type="email"
          className={errors.receiptEmail ? 'form-input form-input--error' : 'form-input'}
          value={payment.receiptEmail}
          autoComplete="email"
          onChange={(event) => onChange({ ...payment, receiptEmail: event.target.value })}
          onBlur={() => onTouch('receiptEmail')}
        />
        {errors.receiptEmail ? <p className="form-error">{errors.receiptEmail}</p> : null}
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="payment-coupon">
          Coupon code
        </label>
        <div className="form-row">
          <input
            id="payment-coupon"
            className="form-input"
            value={couponInput}
            disabled={couponsLocked}
            onChange={(event) => setCouponInput(event.target.value)}
          />
          <button type="button" className="btn btn-secondary" onClick={applyCoupon} disabled={couponsLocked}>
            Apply
          </button>
        </div>
        {couponMessage ? <p className="form-error">{couponMessage}</p> : null}
        {errors.couponCodes ? <p className="form-error">{errors.couponCodes}</p> : null}
        {couponsLocked ? <p className="form-hint">Coupons were applied when this order was started.</p> : null}
        <ul className="coupon-list">
          {payment.couponCodes.map((code) => (
            <li key={code} className="badge badge--success">
              {code}
              {couponsLocked ? null : (
                <button type="button" className="btn btn-link btn-sm" onClick={() => removeCoupon(code)}>
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </fieldset>
  );
}
