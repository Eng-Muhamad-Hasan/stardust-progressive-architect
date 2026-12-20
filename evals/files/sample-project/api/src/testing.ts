import { once } from 'node:events';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { config } from './config.ts';
import { handleRequest } from './router.ts';

export interface TestResponse {
  status: number;
  // Parsed JSON, or null for an empty body. Tests assert on its shape.
  body: any;
}

export interface TestApi {
  /** Sends a request with the bearer token. Pass `token: null` to send none. */
  call(method: string, path: string, body?: unknown, options?: { token: string | null }): Promise<TestResponse>;
  close(): Promise<void>;
}

/** Starts the real request handler on a free local port. Tests only. */
export async function startTestApi(): Promise<TestApi> {
  const server = createServer(handleRequest).listen(0, '127.0.0.1');
  await once(server, 'listening');
  const { port } = server.address() as AddressInfo;
  const origin = `http://127.0.0.1:${port}`;

  return {
    async call(method, path, body, options = { token: config.apiToken }) {
      const headers: Record<string, string> = {};
      if (options.token !== null) headers.authorization = `Bearer ${options.token}`;
      if (body !== undefined) headers['content-type'] = 'application/json';

      const response = await fetch(origin + path, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      const raw = await response.text();
      return { status: response.status, body: raw ? JSON.parse(raw) : null };
    },
    close() {
      return new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    },
  };
}
