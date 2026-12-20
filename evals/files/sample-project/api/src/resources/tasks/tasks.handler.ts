import { found, readJson, sendJson, sendNoContent } from '../../shared/http.ts';
import type { Handler } from '../../shared/http.ts';
import { nullable, oneOf, optional, text, validate } from '../../shared/validate.ts';
import * as rules from './tasks.rules.ts';
import * as store from './tasks.store.ts';
import { TASK_STATUSES } from './tasks.store.ts';
import type { NewTask, TaskFilter, TaskPatch } from './tasks.store.ts';

const newTaskShape = {
  projectId: text(),
  title: text({ max: 140 }),
  assigneeId: optional(nullable(text())),
};

const taskPatchShape = {
  title: optional(text({ max: 140 })),
  status: optional(oneOf(TASK_STATUSES)),
  assigneeId: optional(nullable(text())),
};

const taskFilterShape = {
  projectId: optional(text()),
  status: optional(oneOf(TASK_STATUSES)),
  assigneeId: optional(text()),
};

export const list: Handler = ({ res, query }) => {
  const filter = validate<TaskFilter>(Object.fromEntries(query), taskFilterShape);
  sendJson(res, 200, { data: store.list(filter) });
};

export const get: Handler = ({ res, params }) => {
  const task = found(store.find(params.id), 'Task');
  sendJson(res, 200, { data: task });
};

export const create: Handler = async ({ req, res }) => {
  const input = validate<NewTask>(await readJson(req), newTaskShape);
  rules.assertProjectOpen(input.projectId);
  rules.assertAssignable(input.assigneeId);
  sendJson(res, 201, { data: store.insert(input) });
};

export const update: Handler = async ({ req, res, params }) => {
  const patch = validate<TaskPatch>(await readJson(req), taskPatchShape);
  const task = found(store.find(params.id), 'Task');
  if (patch.status) rules.assertMoveAllowed(task.status, patch.status);
  rules.assertAssignable(patch.assigneeId);
  sendJson(res, 200, { data: store.update(task.id, patch) });
};

export const remove: Handler = ({ res, params }) => {
  const task = found(store.find(params.id), 'Task');
  store.remove(task.id);
  sendNoContent(res);
};
