import type { FieldErrors, PaymentDetails, ShippingAddress } from '@/types/checkout';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ZIP_PATTERN = /^\d{5}(-\d{4})?$/;
const COUPON_PATTERN = /^[A-Z0-9]{4,12}$/;

export const SHIPPING_REGIONS = ['CA', 'NY', 'TX', 'WA', 'FL', 'OR', 'IL', 'MA', 'CO', 'OTHER'];

export function isEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim());
}

export function isPostalCode(value: string): boolean {
  return ZIP_PATTERN.test(value.trim());
}

export function isCouponFormat(code: string): boolean {
  return COUPON_PATTERN.test(code.trim().toUpperCase());
}

export function validateAddress(address: ShippingAddress): FieldErrors<ShippingAddress> {
  const errors: FieldErrors<ShippingAddress> = {};
  if (address.fullName.trim().length < 2) errors.fullName = 'Enter the name of the person receiving the parcel.';
  if (address.line1.trim().length < 4) errors.line1 = 'Enter a street address.';
  if (address.city.trim() === '') errors.city = 'Enter a city.';
  if (!SHIPPING_REGIONS.includes(address.region)) errors.region = 'Choose a region.';
  if (!isPostalCode(address.postalCode)) errors.postalCode = 'Enter a 5-digit ZIP code.';
  return errors;
}

export function validatePayment(payment: PaymentDetails): FieldErrors<PaymentDetails> {
  const errors: FieldErrors<PaymentDetails> = {};
  if (payment.cardholder.trim().length < 2) errors.cardholder = 'Enter the name on the card.';
  if (payment.cardToken === '') errors.cardToken = 'Choose a card.';
  if (!isEmail(payment.receiptEmail)) errors.receiptEmail = 'Enter an email address for the receipt.';
  if (payment.couponCodes.some((code) => !isCouponFormat(code))) {
    errors.couponCodes = 'Coupon codes are 4 to 12 letters and digits.';
  }
  return errors;
}

export function hasErrors(errors: Record<string, string | undefined>): boolean {
  return Object.values(errors).some((message) => message !== undefined);
}

/** One-line address in the form the orders API stores. */
export function formatAddress(address: ShippingAddress): string {
  const street = [address.line1.trim(), address.line2.trim()].filter(Boolean).join(', ');
  return `${address.fullName.trim()}, ${street}, ${address.city.trim()}, ${address.region} ${address.postalCode.trim()}`;
}
