export interface OrderLine {
  sku: string;
  name: string;
  unitPriceCents: number;
  quantity: number;
}

export type ShippingSpeed = 'standard' | 'express';

export interface OrderSummary {
  id: string;
  status: string;
  region: string;
  placedAt: string;
  shippedAt: string | null;
  deliveredAt: string | null;
  shippingSpeed: ShippingSpeed;
  shippingCents: number;
  lines: OrderLine[];
}
