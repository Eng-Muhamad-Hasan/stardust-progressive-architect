import { quoteShipping, type Item, type Member } from './shipping/quote.ts';

export interface Basket {
  items: Item[];
  country: string;
  postcode: string;
  gift: boolean;
}

export function shippingLine(basket: Basket, member: Member | null, now: Date): string {
  const quote = quoteShipping(basket.items, basket.country, basket.postcode, member, basket.gift, now);
  if (!quote.ok) return quote.error;
  return quote.cents === 0 ? 'Free delivery' : `Delivery ${(quote.cents / 100).toFixed(2)} GBP`;
}
