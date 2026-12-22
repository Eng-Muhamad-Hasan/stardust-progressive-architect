import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handle } from '../../app.ts';

const inHours = (hours: number) => new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
const create = (memberId: string | null, body: unknown) =>
  handle({ method: 'POST', path: '/reminders', memberId, body });

test('a member sees their own reminders, soonest first', () => {
  create('m-1', { text: 'Send the invoice', dueAt: inHours(5) });
  create('m-1', { text: 'Call the printer company', dueAt: inHours(2) });
  create('m-2', { text: 'Water the plants', dueAt: inHours(1) });

  const { reminders } = handle({ method: 'GET', path: '/reminders', memberId: 'm-1' }).body as {
    reminders: { text: string }[];
  };
  assert.deepEqual(
    reminders.map((reminder) => reminder.text),
    ['Call the printer company', 'Send the invoice'],
  );
});

test('reminders need a signed-in member', () => {
  assert.equal(handle({ method: 'GET', path: '/reminders', memberId: null }).status, 401);
  assert.equal(create(null, { text: 'Lunch', dueAt: inHours(1) }).status, 401);
});

test('a reminder needs a text and a date in the future', () => {
  assert.equal(create('m-3', { text: '  ', dueAt: inHours(1) }).status, 400);
  assert.equal(create('m-3', { text: 'Lunch', dueAt: 'tomorrow-ish' }).status, 400);
  assert.equal(create('m-3', { text: 'Lunch', dueAt: inHours(-1) }).status, 409);
});
