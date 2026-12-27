import assert from 'node:assert/strict';
import { test } from 'node:test';
import { quoteShipping, type Item } from './quote.ts';

const now = new Date('2026-03-31T12:00:00Z');
const mug: Item = { name: 'Mug', grams: 400, quantity: 1 };

test('a small parcel at home costs the base rate', () => {
  assert.deepEqual(quoteShipping([mug], 'GB', 'LS1 4AP', null, false, now), { ok: true, cents: 399, note: '' });
});

test('extra weight is charged by the started kilogram', () => {
  const quote = quoteShipping([{ ...mug, quantity: 6 }], 'FR', '', null, false, now);
  assert.deepEqual(quote, { ok: true, cents: 1360, note: '' });
});

test('an empty basket has no quote', () => {
  assert.deepEqual(quoteShipping([], 'GB', 'LS1 4AP', null, false, now), { ok: false, error: 'Your basket is empty' });
});
