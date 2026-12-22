# API layer

Checked: 2026-12-19, against the Next.js 16.5 and Astro 7.5 documentation and the IETF and OpenAPI pages linked below.

The API layer is a target the user can choose, handled in Review or Refactor mode. It has two sides: the project's own API (routes, controllers, handlers, server functions) and the way the app calls APIs, whether its own backend or someone else's.

When this target is chosen, ask one extra question: organize only, or organize and also improve the implementation.

## Inventory first

- Server side: list each endpoint with its method, path, handler file, what it validates, what it calls and whether it requires sign-in.
- Calling side: list every place that makes a request, and through what (a raw request call, a client library, a generated client).

## The contract is behavior

Paths, methods, request and response shapes, status codes and error formats are a contract that other clients may depend on, including mobile apps already installed on users' devices. Organizing leaves the contract identical. Any contract change, even a correction such as a wrong status code, is reported and made only when asked.

## Organize the server side

- Route files stay where the framework expects them, and endpoints are grouped by resource or feature.
- A handler does three things: read and validate the input, call the logic, shape the response. Business rules or database queries inside a handler are the signal to move them into that feature's service file and data-access file (Level 2).
- Add a controller, service and repository stack only when the Level 3 signals in `modules/structure/levels.md` apply. A simple read or write endpoint stays simple.
- Checks that every endpoint needs (sign-in, permissions, validation, error handling, logging) live in one place, using the framework's own middleware mechanism. The same check copied into each handler is a finding.
- Request and response types or schemas live in one place, shared by server and client when both are in the same repository.
- One error shape, one naming style for paths and fields, and one validation approach across the API. A mix is a finding; follow the majority.

## Organize the calling side

- Requests made directly from UI components are a finding. Gather them per feature into that feature's API file.
- One configured client carries the base address, the sign-in headers and the error handling, and every request goes through it. Compare how each caller handles errors before gathering them, and keep the differences that matter, such as a retry or a sign-in redirect.
- Base addresses and keys come from config. A hard-coded one is a finding.
- Use the data-fetching approach the project already has. Adding a new library is a proposal for the report.

## Improve

Apply these when the developer chose "organize and improve", or when building a new endpoint.

- Validate input at the boundary, and check sign-in and permissions before doing any work.
- Return correct status codes and consistent errors that expose no internal details.
- Page long lists, and make retried writes safe to repeat where the endpoint needs it.
- Follow the framework's guidance for the installed version (Framework practices in SKILL.md), and apply the security baseline in SKILL.md.
- Match the conventions the existing endpoints already use.
- Leave out versioning schemes, gateways and generic base classes unless the project already has them or the developer asks.

A missing sign-in or permission check, missing validation on a write, or a response that leaks internal details is reported first as a security finding.

## Verify

Run the existing API tests. Where there are none and the project runs locally, call the affected endpoints before and after the change and compare status and response shape, sending writes only to local or test data. When the project has an API specification, confirm it still matches, and regenerate generated clients instead of editing them by hand.

## Framework notes

Confirm each note against the linked page for the installed version before relying on it.

**Next.js route handlers** (https://nextjs.org/docs/app/api-reference/file-conventions/route)

- A handler is a `route.ts` file anywhere under `app/` that exports functions named after HTTP methods. It cannot share a segment with a `page` file. The folder path is the URL, so moving a `route.ts` file changes the contract.
- From version 15, `context.params` is a Promise and `GET` handlers are uncached by default.
- Where the shared checks go: Next.js has one `proxy.ts` per project (named `middleware.ts` before version 16), and the docs say it suits redirects, rewrites, headers and quick optimistic checks, and "should not be used as a full session management or authorization solution" (https://nextjs.org/docs/app/getting-started/proxy). So the one place for the sign-in check is a shared function that each handler and Server Function calls, or a wrapper around the handler. One helper imported everywhere satisfies "one place"; the same lines pasted into each handler do not.
- The recommended home for database access and its authorization is a server-only data access layer (https://nextjs.org/docs/app/guides/data-security).

**Astro endpoints.** Files in `src/pages/` that export `GET`, `POST` and so on (https://docs.astro.build/en/guides/endpoints/). Shared checks go in `src/middleware.ts` (`onRequest`). Actions in `src/actions/` are public endpoints, so each handler checks authorization.

**Plain Node, Express, Fastify, Hono and similar.** Follow the project's own route table and middleware mechanism, and its existing file naming. No stack module exists for these, so say so.

## Standards to cite when proposing a contract change

- Status codes and which methods are safe to repeat: RFC 9110, sections 15 and 9.2.2 (https://www.rfc-editor.org/rfc/rfc9110.html).
- A standard error shape: RFC 9457, Problem Details for HTTP APIs, media type `application/problem+json` with `type`, `status`, `title`, `detail` and `instance` (https://www.rfc-editor.org/rfc/rfc9457.html). Propose it only when the project has no majority error shape to follow.
- Retry-safe writes: the `Idempotency-Key` header is still an Internet-Draft, not a standard, so describe it as a common practice (https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/).
- API specifications: OpenAPI 3.2 (https://spec.openapis.org/oas/latest.html).
