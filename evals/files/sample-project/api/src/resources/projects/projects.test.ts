import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { startTestApi } from '../../testing.ts';
import type { TestApi } from '../../testing.ts';
import * as tasksStore from '../tasks/tasks.store.ts';
import * as store from './projects.store.ts';

let api: TestApi;

beforeAll(async () => {
  api = await startTestApi();
});

afterAll(() => api.close());

beforeEach(() => {
  store.reset();
  tasksStore.reset();
});

describe('projects', () => {
  it('creates a project and lists it', async () => {
    const created = await api.call('POST', '/projects', { key: 'ORB', name: ' Orbit launch ' });

    expect(created.status).toBe(201);
    expect(created.body.data).toMatchObject({ key: 'ORB', name: 'Orbit launch', status: 'active' });

    const listed = await api.call('GET', '/projects');
    expect(listed.body.data).toEqual([created.body.data]);
  });

  it('reports every invalid field in the standard error shape', async () => {
    const response = await api.call('POST', '/projects', { key: 'orb', name: '', owner: 'me' });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('validation_failed');
    expect(Object.keys(response.body.error.details).sort()).toEqual(['key', 'name', 'owner']);
  });

  it('rejects a key that is already taken', async () => {
    store.insert({ key: 'ORB', name: 'Orbit launch' });

    const response = await api.call('POST', '/projects', { key: 'ORB', name: 'Second' });

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('project_key_taken');
  });

  it('returns 404 for an unknown project', async () => {
    const response = await api.call('GET', '/projects/missing');

    expect(response.status).toBe(404);
    expect(response.body.error).toEqual({ code: 'not_found', message: 'Project not found' });
  });

  it('archives a project only when no task is open', async () => {
    const project = store.insert({ key: 'ORB', name: 'Orbit launch' });
    const task = tasksStore.insert({ projectId: project.id, title: 'Write release notes' });

    const blocked = await api.call('PATCH', `/projects/${project.id}`, { status: 'archived' });
    expect(blocked.status).toBe(409);
    expect(blocked.body.error.code).toBe('project_has_open_tasks');

    tasksStore.update(task.id, { status: 'done' });
    const archived = await api.call('PATCH', `/projects/${project.id}`, { status: 'archived' });
    expect(archived.status).toBe(200);
    expect(archived.body.data.status).toBe('archived');
  });

  it('deletes an empty project and refuses one that owns tasks', async () => {
    const empty = store.insert({ key: 'EMP', name: 'Empty' });
    const busy = store.insert({ key: 'BSY', name: 'Busy' });
    tasksStore.insert({ projectId: busy.id, title: 'Keep me' });

    expect((await api.call('DELETE', `/projects/${empty.id}`)).status).toBe(204);
    expect(store.find(empty.id)).toBeUndefined();

    const refused = await api.call('DELETE', `/projects/${busy.id}`);
    expect(refused.status).toBe(409);
    expect(refused.body.error.code).toBe('project_has_tasks');
  });
});
