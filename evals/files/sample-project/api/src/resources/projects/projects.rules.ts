import { conflict } from '../../shared/http.ts';
import * as tasksStore from '../tasks/tasks.store.ts';
import * as store from './projects.store.ts';
import type { Project } from './projects.store.ts';

/** Project keys prefix task references, so two projects can never share one. */
export function assertKeyAvailable(key: string): void {
  if (store.findByKey(key)) {
    throw conflict('project_key_taken', `A project with key ${key} already exists`);
  }
}

/** A project can be archived only once all of its tasks are done. */
export function assertCanArchive(project: Project): void {
  const open = tasksStore.list({ projectId: project.id }).filter((task) => task.status !== 'done');
  if (open.length > 0) {
    throw conflict('project_has_open_tasks', `Project ${project.key} still has ${open.length} open task(s)`);
  }
}

/** A project that still owns tasks cannot be deleted. Delete or move the tasks first. */
export function assertCanRemove(project: Project): void {
  const owned = tasksStore.list({ projectId: project.id });
  if (owned.length > 0) {
    throw conflict('project_has_tasks', `Project ${project.key} still has ${owned.length} task(s)`);
  }
}
