import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { startTestApi } from './testing.ts';
import type { TestApi } from './testing.ts';

let api: TestApi;

beforeAll(async () => {
  api = await startTestApi();
});

afterAll(() => api.close());

describe('router', () => {
  it('answers the health check without a token', async () => {
    const response = await api.call('GET', '/health', undefined, { token: null });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('rejects a resource request without a token', async () => {
    const response = await api.call('GET', '/projects', undefined, { token: null });

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('unauthorized');
  });

  it('rejects a wrong token', async () => {
    const response = await api.call('GET', '/projects', undefined, { token: 'FAKE-wrong-token' });

    expect(response.status).toBe(401);
  });

  it('uses the standard error shape for an unknown route', async () => {
    const response = await api.call('GET', '/nowhere');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: { code: 'route_not_found', message: 'No route for GET /nowhere' },
    });
  });

  it('ignores a trailing slash', async () => {
    const response = await api.call('GET', '/projects/');

    expect(response.status).toBe(200);
  });
});
