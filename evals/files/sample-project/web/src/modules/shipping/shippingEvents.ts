import type { ShippingQuote } from './shippingRates';

export interface ShippingEvent {
  name: string;
  module: string;
  at: string;
  payload: Record<string, string | number>;
}

function resolveModuleId(fileUrl: string): string {
  const segments = decodeURIComponent(new URL(fileUrl).pathname).split('/').filter(Boolean);
  const srcIndex = segments.lastIndexOf('src');
  return segments.slice(srcIndex + 1, -1).join('/');
}

/** Folder of this module relative to `src`. Every event emitted from here is namespaced with it. */
export const moduleId = resolveModuleId(import.meta.url);

function event(action: string, payload: Record<string, string | number>): ShippingEvent {
  return { name: `${moduleId}:${action}`, module: moduleId, at: new Date().toISOString(), payload };
}

export function quoteEvent(quote?: ShippingQuote): ShippingEvent {
  if (!quote) return event('quote', {});
  return event('quote', { zone: quote.zone, speed: quote.speed, amountCents: quote.amountCents });
}

export function zoneLookupEvent(countryCode: string, zone: string): ShippingEvent {
  return event('zone_lookup', { countryCode, zone });
}
