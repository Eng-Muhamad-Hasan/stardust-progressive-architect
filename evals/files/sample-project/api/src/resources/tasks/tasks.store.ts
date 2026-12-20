import { randomUUID } from 'node:crypto';

export const TASK_STATUSES = ['todo', 'in_progress', 'done'] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export interface Task {
  id: string;
  projectId: string;
  title: string;
  status: TaskStatus;
  assigneeId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NewTask {
  projectId: string;
  title: string;
  assigneeId?: string | null;
}

export interface TaskPatch {
  title?: string;
  status?: TaskStatus;
  assigneeId?: string | null;
}

export interface TaskFilter {
  projectId?: string;
  status?: TaskStatus;
  assigneeId?: string;
}

const rows = new Map<string, Task>();

export function list(filter: TaskFilter = {}): Task[] {
  return [...rows.values()].filter(
    (task) =>
      (filter.projectId === undefined || task.projectId === filter.projectId) &&
      (filter.status === undefined || task.status === filter.status) &&
      (filter.assigneeId === undefined || task.assigneeId === filter.assigneeId),
  );
}

export function find(id: string): Task | undefined {
  return rows.get(id);
}

export function insert(input: NewTask): Task {
  const now = new Date().toISOString();
  const task: Task = {
    id: randomUUID(),
    projectId: input.projectId,
    title: input.title,
    status: 'todo',
    assigneeId: input.assigneeId ?? null,
    createdAt: now,
    updatedAt: now,
  };
  rows.set(task.id, task);
  return task;
}

export function update(id: string, patch: TaskPatch): Task | undefined {
  const current = rows.get(id);
  if (!current) return undefined;
  const next: Task = { ...current, ...patch, updatedAt: new Date().toISOString() };
  rows.set(id, next);
  return next;
}

export function remove(id: string): boolean {
  return rows.delete(id);
}

export function reset(): void {
  rows.clear();
}
