import { createServer } from 'node:http';
import { handle } from './app.ts';
import { fail } from './shared/http.ts';

const server = createServer(async (req, res) => {
  let raw = '';
  for await (const chunk of req) raw += chunk;

  const member = req.headers['x-member-id'];
  let result = fail(400, 'The body is not valid JSON');
  try {
    result = handle({
      method: req.method ?? 'GET',
      path: req.url ?? '/',
      memberId: typeof member === 'string' ? member : null,
      body: raw ? JSON.parse(raw) : undefined,
    });
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
  }

  res.writeHead(result.status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(result.body));
});

server.listen(4100);
