import { found, readJson, sendJson, sendNoContent } from '../../shared/http.ts';
import type { Handler } from '../../shared/http.ts';
import { oneOf, optional, pattern, text, validate } from '../../shared/validate.ts';
import * as rules from './projects.rules.ts';
import * as store from './projects.store.ts';
import { PROJECT_STATUSES } from './projects.store.ts';
import type { NewProject, ProjectPatch } from './projects.store.ts';

const KEY_HINT = 'must be 2 to 10 uppercase letters or digits, starting with a letter';

const newProjectShape = {
  key: pattern(/^[A-Z][A-Z0-9]{1,9}$/, KEY_HINT),
  name: text({ max: 80 }),
};

const projectPatchShape = {
  name: optional(text({ max: 80 })),
  status: optional(oneOf(PROJECT_STATUSES)),
};

export const list: Handler = ({ res }) => {
  sendJson(res, 200, { data: store.list() });
};

export const get: Handler = ({ res, params }) => {
  const project = found(store.find(params.id), 'Project');
  sendJson(res, 200, { data: project });
};

export const create: Handler = async ({ req, res }) => {
  const input = validate<NewProject>(await readJson(req), newProjectShape);
  rules.assertKeyAvailable(input.key);
  sendJson(res, 201, { data: store.insert(input) });
};

export const update: Handler = async ({ req, res, params }) => {
  const patch = validate<ProjectPatch>(await readJson(req), projectPatchShape);
  const project = found(store.find(params.id), 'Project');
  if (patch.status === 'archived' && project.status !== 'archived') rules.assertCanArchive(project);
  sendJson(res, 200, { data: store.update(project.id, patch) });
};

export const remove: Handler = ({ res, params }) => {
  const project = found(store.find(params.id), 'Project');
  rules.assertCanRemove(project);
  store.remove(project.id);
  sendNoContent(res);
};
