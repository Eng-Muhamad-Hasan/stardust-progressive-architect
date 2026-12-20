import { createServer } from 'node:http';
import { config } from './config.ts';
import { handleRequest } from './router.ts';

const server = createServer(handleRequest);

server.listen(config.port, config.host, () => {
  console.log(`orbit-api listening on http://${config.host}:${config.port}`);
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
  });
}
