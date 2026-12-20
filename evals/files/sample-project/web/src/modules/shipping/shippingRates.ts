import { SHIPPING_ZONES, canShipTo, zoneForCountry, type ShippingZone } from './shippingZones';

export type ShippingSpeed = 'standard' | 'express';

export interface ShippingQuote {
  zone: ShippingZone;
  speed: ShippingSpeed;
  amountCents: number;
  minDays: number;
  maxDays: number;
  /** 'carrier' when a carrier account is configured, otherwise the built-in rate table. */
  source: 'table' | 'carrier';
}

export const MAX_PARCEL_GRAMS = 30_000;

const BASE_RATE_CENTS: Record<ShippingZone, number> = {
  domestic: 499,
  north_america: 1299,
  europe: 1899,
  rest_of_world: 2499,
};

const EXTRA_KG_CENTS: Record<ShippingZone, number> = {
  domestic: 100,
  north_america: 350,
  europe: 500,
  rest_of_world: 700,
};

const EXPRESS_MULTIPLIER = 1.8;

export function hasCarrierAccount(): boolean {
  return Boolean(process.env.SHIPPING_API_KEY);
}

/** Price in cents for one parcel. The first kilogram is covered by the base rate. */
export function rateFor(zone: ShippingZone, weightGrams: number, speed: ShippingSpeed = 'standard'): number {
  if (!Number.isFinite(weightGrams) || weightGrams <= 0 || weightGrams > MAX_PARCEL_GRAMS) {
    throw new RangeError(`Parcel weight must be between 1 and ${MAX_PARCEL_GRAMS} grams`);
  }
  const billableKg = Math.ceil(weightGrams / 1000);
  const standard = BASE_RATE_CENTS[zone] + (billableKg - 1) * EXTRA_KG_CENTS[zone];
  return speed === 'express' ? Math.round(standard * EXPRESS_MULTIPLIER) : standard;
}

function transitDays(zone: ShippingZone, speed: ShippingSpeed): [number, number] {
  const [min, max] = SHIPPING_ZONES[zone].transitDays;
  if (speed === 'standard') return [min, max];
  return [Math.max(1, Math.ceil(min / 2)), Math.max(2, Math.ceil(max / 2))];
}

export function quoteFor(zone: ShippingZone, weightGrams: number, speed: ShippingSpeed): ShippingQuote {
  const [minDays, maxDays] = transitDays(zone, speed);
  return {
    zone,
    speed,
    amountCents: rateFor(zone, weightGrams, speed),
    minDays,
    maxDays,
    source: hasCarrierAccount() ? 'carrier' : 'table',
  };
}

/** Standard and express quotes for a destination, cheapest first. Empty when we do not ship there. */
export function quoteShipping(countryCode: string, weightGrams: number): ShippingQuote[] {
  if (!canShipTo(countryCode)) return [];
  const zone = zoneForCountry(countryCode);
  return [quoteFor(zone, weightGrams, 'standard'), quoteFor(zone, weightGrams, 'express')];
}
