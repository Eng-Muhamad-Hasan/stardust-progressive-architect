import type { IncomingMessage, ServerResponse } from 'node:http';
import { config } from './config.ts';
import * as members from './resources/members/members.handler.ts';
import * as projects from './resources/projects/projects.handler.ts';
import * as tasks from './resources/tasks/tasks.handler.ts';
import { HttpError, requireBearer, sendError, sendJson } from './shared/http.ts';
import type { Handler } from './shared/http.ts';

interface Route {
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  path: string;
  handler: Handler;
  /** Open routes skip the bearer token check. */
  open?: true;
}

const health: Handler = ({ res }) => {
  sendJson(res, 200, { status: 'ok' });
};

export const routes: readonly Route[] = [
  { method: 'GET', path: '/health', handler: health, open: true },

  { method: 'GET', path: '/projects', handler: projects.list },
  { method: 'POST', path: '/projects', handler: projects.create },
  { method: 'GET', path: '/projects/:id', handler: projects.get },
  { method: 'PATCH', path: '/projects/:id', handler: projects.update },
  { method: 'DELETE', path: '/projects/:id', handler: projects.remove },

  { method: 'GET', path: '/tasks', handler: tasks.list },
  { method: 'POST', path: '/tasks', handler: tasks.create },
  { method: 'GET', path: '/tasks/:id', handler: tasks.get },
  { method: 'PATCH', path: '/tasks/:id', handler: tasks.update },
  { method: 'DELETE', path: '/tasks/:id', handler: tasks.remove },

  { method: 'GET', path: '/members', handler: members.list },
  { method: 'POST', path: '/members', handler: members.create },
  { method: 'GET', path: '/members/:id', handler: members.get },
  { method: 'PATCH', path: '/members/:id', handler: members.update },
];

/** Returns the `:name` params when `pathname` fits `path`, otherwise undefined. */
function matchPath(path: string, pathname: string): Record<string, string> | undefined {
  const wanted = path.split('/');
  const given = pathname.split('/');
  if (wanted.length !== given.length) return undefined;

  const params: Record<string, string> = {};
  for (const [index, segment] of wanted.entries()) {
    const value = given[index];
    if (segment.startsWith(':')) {
      if (!value) return undefined;
      params[segment.slice(1)] = value;
    } else if (segment !== value) {
      return undefined;
    }
  }
  return params;
}

export async function handleRequest(req: IncomingMessage, res: ServerResponse): Promise<void> {
  try {
    const url = new URL(req.url ?? '/', 'http://localhost');
    const pathname = url.pathname.replace(/\/+$/, '') || '/';

    for (const route of routes) {
      if (route.method !== req.method) continue;
      const params = matchPath(route.path, pathname);
      if (!params) continue;
      if (!route.open) requireBearer(req, config.apiToken);
      await route.handler({ req, res, params, query: url.searchParams });
      return;
    }
    throw new HttpError(404, 'route_not_found', `No route for ${req.method} ${pathname}`);
  } catch (thrown) {
    sendError(res, thrown);
  }
}
