import Stripe from 'stripe';

const secretKey = process.env.STRIPE_SECRET_KEY as string;

export const stripe = new Stripe(secretKey, {
  apiVersion: '2023-10-16',
  maxNetworkRetries: 2,
  appInfo: { name: 'orbit-web', version: '0.3.0' },
});

export function toStripeAmount(dollars: number): number {
  return Math.round(dollars * 100);
}

export function fromStripeAmount(cents: number): number {
  return cents / 100;
}
