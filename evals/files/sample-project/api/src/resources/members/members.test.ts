import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { startTestApi } from '../../testing.ts';
import type { TestApi } from '../../testing.ts';
import * as store from './members.store.ts';

let api: TestApi;

beforeAll(async () => {
  api = await startTestApi();
});

afterAll(() => api.close());

beforeEach(() => {
  store.reset();
});

describe('members', () => {
  it('creates an active member and fetches it by id', async () => {
    const created = await api.call('POST', '/members', {
      name: 'Daniel Brandt',
      email: 'daniel@orbit.example',
      role: 'owner',
    });

    expect(created.status).toBe(201);
    expect(created.body.data).toMatchObject({ name: 'Daniel Brandt', role: 'owner', active: true });

    const fetched = await api.call('GET', `/members/${created.body.data.id}`);
    expect(fetched.body.data).toEqual(created.body.data);
  });

  it('rejects an invalid email and an unknown role', async () => {
    const response = await api.call('POST', '/members', { name: 'Mei', email: 'mei', role: 'admin' });

    expect(response.status).toBe(400);
    expect(response.body.error.details).toEqual({
      email: 'must be an email address',
      role: 'must be one of: owner, maintainer, contributor',
    });
  });

  it('deactivates a member with a patch', async () => {
    const member = store.insert({ name: 'Samir Haddad', email: 'samir@orbit.example', role: 'contributor' });

    const response = await api.call('PATCH', `/members/${member.id}`, { active: false });

    expect(response.status).toBe(200);
    expect(response.body.data.active).toBe(false);
    expect(store.find(member.id)?.active).toBe(false);
  });

  it('has no delete route', async () => {
    const member = store.insert({ name: 'Mei Tanaka', email: 'mei@orbit.example', role: 'contributor' });

    const response = await api.call('DELETE', `/members/${member.id}`);

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('route_not_found');
  });

  it('rejects a body that is not a JSON object', async () => {
    const response = await api.call('POST', '/members', 'not json at all');

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('validation_failed');
  });
});
