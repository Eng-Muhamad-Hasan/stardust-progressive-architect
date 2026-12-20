import { conflict, unprocessable } from '../../shared/http.ts';
import * as membersStore from '../members/members.store.ts';
import * as projectsStore from '../projects/projects.store.ts';
import type { TaskStatus } from './tasks.store.ts';

/** Work moves one step at a time. Reopening a done task puts it back in progress. */
const ALLOWED_MOVES: Record<TaskStatus, readonly TaskStatus[]> = {
  todo: ['in_progress'],
  in_progress: ['todo', 'done'],
  done: ['in_progress'],
};

/** Tasks can only be added to a project that exists and is not archived. */
export function assertProjectOpen(projectId: string): void {
  const project = projectsStore.find(projectId);
  if (!project) {
    throw unprocessable('unknown_project', `Project ${projectId} does not exist`);
  }
  if (project.status === 'archived') {
    throw conflict('project_archived', `Project ${project.key} is archived`);
  }
}

/** An assignee must be an active member. `null` clears the assignment. */
export function assertAssignable(assigneeId: string | null | undefined): void {
  if (assigneeId === null || assigneeId === undefined) return;
  const member = membersStore.find(assigneeId);
  if (!member) {
    throw unprocessable('unknown_assignee', `Member ${assigneeId} does not exist`);
  }
  if (!member.active) {
    throw conflict('assignee_inactive', `${member.name} is no longer active`);
  }
}

export function assertMoveAllowed(from: TaskStatus, to: TaskStatus): void {
  if (from === to) return;
  if (!ALLOWED_MOVES[from].includes(to)) {
    throw conflict('invalid_status_move', `A task cannot move from ${from} to ${to}`);
  }
}
