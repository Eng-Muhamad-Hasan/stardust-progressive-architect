# Orbit API

Plain `node:http` service for projects, tasks and members. TypeScript, vitest, no web framework. Data lives in memory.

## Commands

- `npm run typecheck`
- `npm test`
- `npm run dev` (reads `.env`; copy `.env.example` first)

## Conventions

- One folder per resource under `src/resources`, files named `<resource>.<role>.ts`, handlers validate input then call the store.
- Roles are `handler`, `store`, `rules` and `test`. A resource gets a `rules` file only when it has business rules; `members` has none.
- Stores share one vocabulary (`list`, `find`, `insert`, `update`, `remove`, `reset`) and are imported as a namespace: `import * as store from './tasks.store.ts'`. Members are deactivated, not deleted, so `members` has no `remove`.
- Errors are thrown as `HttpError` from `src/shared/http.ts`, so every failure leaves as `{ "error": { "code", "message", "details"? } }`. Do not build error bodies by hand.
- Only `src/config.ts` reads `process.env`. Everything else imports `config`.
- Routes are declared in the table in `src/router.ts` and nowhere else. Tests sit next to the resource and go through HTTP with `startTestApi()` from `src/testing.ts`.
