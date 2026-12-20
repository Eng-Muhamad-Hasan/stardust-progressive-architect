import { randomUUID } from 'node:crypto';

export const PROJECT_STATUSES = ['active', 'archived'] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export interface Project {
  id: string;
  key: string;
  name: string;
  status: ProjectStatus;
  createdAt: string;
}

export interface NewProject {
  key: string;
  name: string;
}

export interface ProjectPatch {
  name?: string;
  status?: ProjectStatus;
}

const rows = new Map<string, Project>();

export function list(): Project[] {
  return [...rows.values()];
}

export function find(id: string): Project | undefined {
  return rows.get(id);
}

export function findByKey(key: string): Project | undefined {
  return list().find((project) => project.key === key);
}

export function insert(input: NewProject): Project {
  const project: Project = {
    id: randomUUID(),
    key: input.key,
    name: input.name,
    status: 'active',
    createdAt: new Date().toISOString(),
  };
  rows.set(project.id, project);
  return project;
}

export function update(id: string, patch: ProjectPatch): Project | undefined {
  const current = rows.get(id);
  if (!current) return undefined;
  const next: Project = { ...current, ...patch };
  rows.set(id, next);
  return next;
}

export function remove(id: string): boolean {
  return rows.delete(id);
}

export function reset(): void {
  rows.clear();
}
