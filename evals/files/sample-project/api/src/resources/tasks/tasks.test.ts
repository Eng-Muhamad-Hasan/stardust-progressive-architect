import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { startTestApi } from '../../testing.ts';
import type { TestApi } from '../../testing.ts';
import * as membersStore from '../members/members.store.ts';
import * as projectsStore from '../projects/projects.store.ts';
import type { Project } from '../projects/projects.store.ts';
import * as store from './tasks.store.ts';

let api: TestApi;
let project: Project;

beforeAll(async () => {
  api = await startTestApi();
});

afterAll(() => api.close());

beforeEach(() => {
  store.reset();
  projectsStore.reset();
  membersStore.reset();
  project = projectsStore.insert({ key: 'ORB', name: 'Orbit launch' });
});

describe('tasks', () => {
  it('creates a task in an open project', async () => {
    const response = await api.call('POST', '/tasks', { projectId: project.id, title: 'Draft the plan' });

    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({
      projectId: project.id,
      title: 'Draft the plan',
      status: 'todo',
      assigneeId: null,
    });
  });

  it('refuses a task for an unknown or archived project', async () => {
    const unknown = await api.call('POST', '/tasks', { projectId: 'missing', title: 'Lost' });
    expect(unknown.status).toBe(422);
    expect(unknown.body.error.code).toBe('unknown_project');

    projectsStore.update(project.id, { status: 'archived' });
    const archived = await api.call('POST', '/tasks', { projectId: project.id, title: 'Too late' });
    expect(archived.status).toBe(409);
    expect(archived.body.error.code).toBe('project_archived');
  });

  it('filters the list by project and status', async () => {
    const other = projectsStore.insert({ key: 'OPS', name: 'Operations' });
    const first = store.insert({ projectId: project.id, title: 'First' });
    store.insert({ projectId: project.id, title: 'Second' });
    store.insert({ projectId: other.id, title: 'Elsewhere' });
    store.update(first.id, { status: 'in_progress' });

    const byProject = await api.call('GET', `/tasks?projectId=${project.id}`);
    expect(byProject.body.data).toHaveLength(2);

    const byStatus = await api.call('GET', `/tasks?projectId=${project.id}&status=in_progress`);
    expect(byStatus.body.data.map((task: store.Task) => task.title)).toEqual(['First']);

    const invalid = await api.call('GET', '/tasks?status=blocked');
    expect(invalid.status).toBe(400);
    expect(invalid.body.error.details).toHaveProperty('status');
  });

  it('moves a task one step at a time', async () => {
    const task = store.insert({ projectId: project.id, title: 'Ship it' });

    const skipped = await api.call('PATCH', `/tasks/${task.id}`, { status: 'done' });
    expect(skipped.status).toBe(409);
    expect(skipped.body.error.code).toBe('invalid_status_move');

    const started = await api.call('PATCH', `/tasks/${task.id}`, { status: 'in_progress' });
    expect(started.body.data.status).toBe('in_progress');

    const finished = await api.call('PATCH', `/tasks/${task.id}`, { status: 'done' });
    expect(finished.body.data.status).toBe('done');
  });

  it('assigns only active members and clears with null', async () => {
    const task = store.insert({ projectId: project.id, title: 'Review copy' });
    const member = membersStore.insert({ name: 'Ines Okafor', email: 'ines@orbit.example', role: 'maintainer' });

    const assigned = await api.call('PATCH', `/tasks/${task.id}`, { assigneeId: member.id });
    expect(assigned.body.data.assigneeId).toBe(member.id);

    const cleared = await api.call('PATCH', `/tasks/${task.id}`, { assigneeId: null });
    expect(cleared.body.data.assigneeId).toBeNull();

    membersStore.update(member.id, { active: false });
    const refused = await api.call('PATCH', `/tasks/${task.id}`, { assigneeId: member.id });
    expect(refused.status).toBe(409);
    expect(refused.body.error.code).toBe('assignee_inactive');
  });

  it('deletes a task', async () => {
    const task = store.insert({ projectId: project.id, title: 'Temporary' });

    expect((await api.call('DELETE', `/tasks/${task.id}`)).status).toBe(204);
    expect((await api.call('GET', `/tasks/${task.id}`)).status).toBe(404);
  });
});
