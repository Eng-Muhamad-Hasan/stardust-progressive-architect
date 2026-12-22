import { randomUUID } from 'node:crypto';
import { fail, json, textField, type ApiRequest, type ApiResponse } from '../../shared/http.ts';

export interface Label {
  id: string;
  name: string;
}

const MAX_NAME_LENGTH = 40;

const labels: Label[] = [];

export function listLabels(): ApiResponse {
  return json(200, { labels });
}

export function createLabel(request: ApiRequest): ApiResponse {
  if (!request.memberId) return fail(401, 'Sign in first');

  const name = textField(request.body, 'name');
  if (!name) return fail(400, 'A label needs a name');
  if (name.length > MAX_NAME_LENGTH) return fail(400, `A label name has at most ${MAX_NAME_LENGTH} characters`);
  if (labels.some((label) => label.name.toLowerCase() === name.toLowerCase())) {
    return fail(409, 'That label already exists');
  }

  const label: Label = { id: randomUUID(), name };
  labels.push(label);
  return json(201, { label });
}
