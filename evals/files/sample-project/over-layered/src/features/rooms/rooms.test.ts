import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handle } from '../../app.ts';

const create = (body: unknown) => handle({ method: 'POST', path: '/rooms', memberId: 'm-1', body });

test('rooms are listed by name', () => {
  create({ name: 'Vega', seats: 4 });
  create({ name: 'Altair', seats: 8 });
  const { rooms } = handle({ method: 'GET', path: '/rooms', memberId: null }).body as { rooms: { name: string }[] };
  assert.deepEqual(
    rooms.map((room) => room.name),
    ['Altair', 'Vega'],
  );
});

test('seats stay between 1 and 60', () => {
  assert.equal(create({ name: 'Rigel', seats: 0 }).status, 400);
  assert.equal(create({ name: 'Rigel', seats: 61 }).status, 400);
  assert.equal(create({ name: 'Rigel', seats: 60 }).status, 201);
});
