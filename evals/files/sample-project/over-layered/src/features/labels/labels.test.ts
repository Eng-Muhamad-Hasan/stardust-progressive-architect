import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handle } from '../../app.ts';

test('a label is created once, whatever its case', () => {
  const create = (name: string) => handle({ method: 'POST', path: '/labels', memberId: 'm-1', body: { name } });
  assert.equal(create('Urgent').status, 201);
  assert.equal(create('urgent').status, 409);
});

test('creating a label needs a signed-in member', () => {
  assert.equal(handle({ method: 'POST', path: '/labels', memberId: null, body: { name: 'Later' } }).status, 401);
});
