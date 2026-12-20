import { found, readJson, sendJson } from '../../shared/http.ts';
import type { Handler } from '../../shared/http.ts';
import { flag, oneOf, optional, pattern, text, validate } from '../../shared/validate.ts';
import * as store from './members.store.ts';
import { MEMBER_ROLES } from './members.store.ts';
import type { MemberPatch, NewMember } from './members.store.ts';

const newMemberShape = {
  name: text({ max: 80 }),
  email: pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'must be an email address'),
  role: oneOf(MEMBER_ROLES),
};

const memberPatchShape = {
  name: optional(text({ max: 80 })),
  role: optional(oneOf(MEMBER_ROLES)),
  active: optional(flag()),
};

export const list: Handler = ({ res }) => {
  sendJson(res, 200, { data: store.list() });
};

export const get: Handler = ({ res, params }) => {
  const member = found(store.find(params.id), 'Member');
  sendJson(res, 200, { data: member });
};

export const create: Handler = async ({ req, res }) => {
  const input = validate<NewMember>(await readJson(req), newMemberShape);
  sendJson(res, 201, { data: store.insert(input) });
};

// Members are deactivated with `active: false`, never deleted, so tasks keep a valid assignee.
export const update: Handler = async ({ req, res, params }) => {
  const patch = validate<MemberPatch>(await readJson(req), memberPatchShape);
  const member = found(store.find(params.id), 'Member');
  sendJson(res, 200, { data: store.update(member.id, patch) });
};
