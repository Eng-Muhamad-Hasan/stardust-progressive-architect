import assert from 'node:assert/strict';
import { test } from 'node:test';
import { trackingText } from './tracking.ts';

test('every status has its own sentence', () => {
  assert.equal(trackingText('packed'), 'Packed and waiting for the courier');
  assert.equal(trackingText('sent'), 'On its way to you');
  assert.equal(trackingText('delivered'), 'Delivered');
  assert.equal(trackingText('returned'), 'Sent back to us');
});
