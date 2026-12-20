import { describe, expect, it } from 'vitest';
import { quoteEvent, zoneLookupEvent } from './shippingEvents';
import { MAX_PARCEL_GRAMS, quoteShipping, rateFor } from './shippingRates';
import { canShipTo, listZones, zoneForCountry } from './shippingZones';

describe('shipping zones', () => {
  it('maps countries to zones', () => {
    expect(zoneForCountry('US')).toBe('domestic');
    expect(zoneForCountry(' ca ')).toBe('north_america');
    expect(zoneForCountry('DE')).toBe('europe');
    expect(zoneForCountry('JP')).toBe('rest_of_world');
  });

  it('rejects malformed and blocked destinations', () => {
    expect(canShipTo('USA')).toBe(false);
    expect(canShipTo('AQ')).toBe(false);
    expect(canShipTo('fr')).toBe(true);
  });

  it('lists the four zones', () => {
    expect(listZones()).toHaveLength(4);
  });
});

describe('shipping rates', () => {
  it('covers the first kilogram with the base rate', () => {
    expect(rateFor('domestic', 400)).toBe(499);
    expect(rateFor('domestic', 1000)).toBe(499);
  });

  it('charges per started kilogram after the first', () => {
    expect(rateFor('domestic', 1001)).toBe(599);
    expect(rateFor('europe', 2500)).toBe(2899);
  });

  it('multiplies express shipments', () => {
    expect(rateFor('north_america', 900, 'express')).toBe(2338);
  });

  it('refuses parcels outside the weight limits', () => {
    expect(() => rateFor('domestic', 0)).toThrow(RangeError);
    expect(() => rateFor('domestic', MAX_PARCEL_GRAMS + 1)).toThrow(RangeError);
  });

  it('quotes standard and express for a destination', () => {
    const quotes = quoteShipping('GB', 1500);
    expect(quotes.map((quote) => quote.speed)).toEqual(['standard', 'express']);
    expect(quotes[0].amountCents).toBe(2399);
    expect(quoteShipping('AQ', 1500)).toEqual([]);
  });
});

describe('shipping events', () => {
  it('names the quote event after the module', () => {
    // The analytics pipeline keys its shipping reports on this event name.
    expect(quoteEvent().name).toBe('modules/shipping:quote');
  });

  it('carries the lookup details in the payload', () => {
    expect(zoneLookupEvent('MX', 'north_america').payload).toEqual({ countryCode: 'MX', zone: 'north_america' });
  });
});
