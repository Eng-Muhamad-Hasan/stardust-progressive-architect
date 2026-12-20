# Next.js and React

Checked: 2026-12-19, against the Next.js 16.5, React Router 8.5 and Vite 8.4 documentation. Confirm anything version-sensitive against the docs for the installed version. From Next.js 16.2 the matching docs ship inside the project at `node_modules/next/dist/docs/`.

## Next.js (App Router)

**The documented layout.** Next.js calls itself unopinionated about where project files go, and documents three strategies (https://nextjs.org/docs/app/getting-started/project-structure):

1. Project files outside `app`, which then holds routing only.
2. Project files in top-level folders inside `app`.
3. Files split by feature or route: shared code at the root of `app`, the rest inside the route segment that uses it.

`create-next-app` defaults to TypeScript, the App Router, the `@/*` import alias and no `src/` folder. Folder names such as `components` and `lib` have no meaning to the framework. When a project has no consistent structure of its own, target one of these three strategies, name it in the assessment and link that page. For UI components the skill's default is strategy 1: `components/` outside `app`, grouped by page, as `modules/structure/components.md` describes.

**The three levels.**

| Level | In a Next.js project |
|---|---|
| 1 | The feature's files sit together: inside its route segment (colocation is safe, because a segment is public only when it holds a `page` or `route` file), or in one feature folder outside `app` |
| 2 | Role subfolders inside that feature folder. Inside `app`, prefix them with `_` (`_components`, `_lib`) so the router leaves them out; this is for projects that already keep files inside `app`, since components default to `components/` outside it |
| 3 | Layers inside the feature folder, outside `app`. The server-only data access layer the docs recommend for new projects is the infrastructure side: it checks authorization, returns minimal objects and is the one reader of `process.env` (https://nextjs.org/docs/app/guides/data-security) |

**Fixed locations: organize around these.**

- Route files inside `app/`: `page`, `layout`, `route`, `loading`, `error`, `global-error`, `not-found`, `template`, `default`, and the metadata files (`favicon`, `icon`, `apple-icon`, `opengraph-image`, `twitter-image`, `sitemap`, `robots`).
- Folder names carry routing meaning: `[param]`, `[...all]`, `[[...optional]]`, `(group)` (left out of the URL), `_private` (left out of routing), `@slot`, and the `(.)` and `(..)` intercepts. Renaming one changes a URL or a route, which is behavior.
- A `route` file and a `page` file cannot share a segment.
- At the project root, or inside `src/` when the project uses it, level with `app`: `proxy.ts`, `instrumentation.ts` and `mdx-components.tsx`.
- Always at the project root: `public/`, `package.json`, `next.config.*`, `tsconfig.json` and the `.env*` files. Env files are never loaded from `src/`.
- Pages Router projects: `pages/_app`, `_document`, `_error`, `404` and `500`.

**Entry points and boundaries.**

- Pages and layouts are Server Components by default. `'use client'` goes at the top of a file, and everything that file imports joins the client bundle. Keep the directive on interactive leaf files, and check after a move or a split that no server-only code ended up under a client file.
- `import 'server-only'` turns a client import of a server module into a build error. Keep it at the top of data-access and service-client modules where the project uses it.
- `'use server'` marks Server Functions. Each one verifies sign-in itself, because it can be called by request.
- Route handlers are `route.ts` files that export functions named after HTTP methods (https://nextjs.org/docs/app/getting-started/route-handlers).

**Environment variables.** Only names that start with `NEXT_PUBLIC_` reach the browser, and they are inlined at build time, so a secret under that prefix is exposed. Inlining needs the full literal `process.env.NEXT_PUBLIC_NAME`. In a config module, spell each public variable out and avoid dynamic lookups such as `process.env[name]`, which are not inlined (https://nextjs.org/docs/app/guides/environment-variables). Next.js documents no startup validation of its own, so the config module does the check.

**Version-sensitive: check the installed major version.**

- 15 and later: `params`, `searchParams`, `cookies()`, `headers()` and `draftMode()` are asynchronous, and 16 removed synchronous access. In a route handler `context.params` is a Promise, and `GET` is uncached by default.
- 16: `middleware` is deprecated and renamed `proxy` (file `proxy.ts`, exported function `proxy`, Node.js runtime only). The docs keep it for redirects, rewrites and headers, and say to verify sign-in inside each Server Function and handler as well (https://nextjs.org/docs/app/api-reference/file-conventions/proxy).
- 16: Turbopack is the default for `dev` and `build`. A custom webpack config fails the build unless `--webpack` is passed.
- 16: `next lint` is removed and `next build` no longer lints, so the linter runs as its own command.
- 16: `cacheComponents` replaces the experimental `ppr`, `dynamicIO` and `useCache` flags, and parallel-route slots need a `default` file.
- Upgrade guide: https://nextjs.org/docs/app/guides/upgrading/version-16

**Barrel files.** The docs say they can slow builds and recommend importing from the specific file (https://nextjs.org/docs/app/guides/local-development).

**Checks.** Use the project's scripts: type checker, tests, linter. `next build` is the check that catches a broken server and client boundary or a route conflict, so run it after a restructure.

## React without Next.js

React's own docs prescribe no folder structure (https://react.dev/learn/build-a-react-app-from-scratch). The project's convention therefore comes first, and the general levels second.

**React Router, framework mode.**

- Fixed: `app/root.tsx` and `app/routes.ts` are required. `react-router.config.ts`, `app/entry.client.tsx` and `app/entry.server.tsx` are optional (https://reactrouter.com/explanation/special-files).
- `app/routes.ts` names each route module by its file path, so a moved route module means an edit to that file in the same step (https://reactrouter.com/start/framework/routing).
- With `@react-router/fs-routes`, the file names under `app/routes` are the routes (`_index`, dots for segments, `$param`), so a rename changes a URL (https://reactrouter.com/how-to/file-route-conventions).
- A `.server` file or folder must stay out of the client graph, and the build fails when one reaches it. Route modules are never named `.server` or `.client` (https://reactrouter.com/api/framework-conventions/server-modules).

**Vite.**

- Only variables that start with `VITE_` are exposed, through `import.meta.env`, and they must not hold secrets (https://vite.dev/guide/env-and-mode).
- `public/` is served at `/` and copied as it is. Assets that the code imports belong in `src/` (https://vite.dev/guide/assets).
