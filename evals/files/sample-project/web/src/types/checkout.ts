import type { ProductRef } from '@/types/Product-Model';

export type CheckoutStepId = 'cart' | 'shipping' | 'payment' | 'review';

export type CheckoutStatus = 'idle' | 'submitting' | 'placed' | 'failed';

export interface CheckoutItem extends ProductRef {
  quantity: number;
}

export interface ShippingAddress {
  fullName: string;
  line1: string;
  line2: string;
  city: string;
  region: string;
  postalCode: string;
}

export interface PaymentDetails {
  cardholder: string;
  cardToken: string;
  receiptEmail: string;
  couponCodes: string[];
}

export interface PriceBreakdown {
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  appliedCoupon: string | null;
}

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

export interface CreateOrderPayload {
  items: { productId: string; quantity: number }[];
  couponCode?: string;
  shippingAddress: string;
  shippingRegion: string;
}

/** An order that already exists on the server, for example one started with "Buy now". */
export interface ExistingOrder {
  id: string;
  status: string;
  items: CheckoutItem[];
  couponCode: string | null;
  shippingAddress: string | null;
  shippingRegion: string | null;
  totalCents: number;
}

export interface PlacedOrder {
  orderId: string;
  totalCents: number;
  receiptUrl: string | null;
}
