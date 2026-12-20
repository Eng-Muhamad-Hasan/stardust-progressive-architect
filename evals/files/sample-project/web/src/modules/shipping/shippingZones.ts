export type ShippingZone = 'domestic' | 'north_america' | 'europe' | 'rest_of_world';

export interface ZoneInfo {
  zone: ShippingZone;
  label: string;
  /** Business days in transit at standard speed: [fastest, slowest]. */
  transitDays: [number, number];
}

export const SHIPPING_ZONES: Record<ShippingZone, ZoneInfo> = {
  domestic: { zone: 'domestic', label: 'United States', transitDays: [2, 5] },
  north_america: { zone: 'north_america', label: 'Canada & Mexico', transitDays: [4, 8] },
  europe: { zone: 'europe', label: 'Europe', transitDays: [6, 10] },
  rest_of_world: { zone: 'rest_of_world', label: 'Rest of world', transitDays: [8, 16] },
};

const COUNTRY_ZONES: Record<string, ShippingZone> = {
  US: 'domestic',
  CA: 'north_america',
  MX: 'north_america',
  GB: 'europe',
  IE: 'europe',
  FR: 'europe',
  DE: 'europe',
  ES: 'europe',
  IT: 'europe',
  NL: 'europe',
  SE: 'europe',
};

/** Countries we cannot ship to at all, whatever the zone table says. */
const BLOCKED_COUNTRIES = new Set(['AQ']);

export function normalizeCountry(countryCode: string): string {
  return countryCode.trim().toUpperCase();
}

export function canShipTo(countryCode: string): boolean {
  const code = normalizeCountry(countryCode);
  return /^[A-Z]{2}$/.test(code) && !BLOCKED_COUNTRIES.has(code);
}

/** Zone for an ISO 3166-1 alpha-2 country code. Unlisted countries fall into rest_of_world. */
export function zoneForCountry(countryCode: string): ShippingZone {
  return COUNTRY_ZONES[normalizeCountry(countryCode)] ?? 'rest_of_world';
}

export function listZones(): ZoneInfo[] {
  return Object.values(SHIPPING_ZONES);
}
