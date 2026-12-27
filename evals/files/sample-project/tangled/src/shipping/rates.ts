export interface Rate {
  base: number;
  perKg: number;
  bulk: number;
}

const rates: Record<string, Rate> = {
  home: { base: 399, perKg: 60, bulk: 250 },
  eu: { base: 1150, perKg: 210, bulk: 400 },
  world: { base: 1890, perKg: 480, bulk: 900 },
};

const lookups: Record<string, number> = {};

export function getRate(zone: string): Rate {
  lookups[zone] = (lookups[zone] ?? 0) + 1;
  return rates[zone];
}

export function rateLookups(): Record<string, number> {
  return { ...lookups };
}
