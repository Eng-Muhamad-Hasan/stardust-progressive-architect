# Astro

Checked: 2026-12-19, against the Astro 7.5 documentation; type checking and formatting on 2026-12-29, against the Astro docs and the prettier-plugin-astro 1.1.2 README. Confirm version-sensitive points against the docs for the installed major version.

**The documented layout** (https://docs.astro.build/en/basics/project-structure/). `src/pages/` is the only directory Astro reserves, and it is required. `src/components/`, `src/layouts/` and `src/styles/` are the conventions the docs use, so they are the target when a project has no consistent structure of its own. `public/` is copied to the build untouched. Files that the code imports, images included, belong in `src/` (the docs use `src/assets/`).

**The three levels.**

| Level | In an Astro project |
|---|---|
| 1 | Pages in `src/pages/`, the few components they share in `src/components/`, one folder each (`site-header/site-header.astro`), layouts in `src/layouts/` |
| 2 | Components grouped by page or feature inside `src/components/`, as `modules/structure/components.md` describes, with that feature's data helpers beside them |
| 3 | Rare in a content site. Reserve it for server-side logic that shows the Level 3 signals: keep that logic in its own folder outside `src/pages/`, and let endpoints, actions and middleware call into it |

Every file inside `src/pages/` becomes a route. Keep components and helpers outside it, or prefix the file or folder with `_`, which excludes it from routing (https://docs.astro.build/en/guides/routing/).

**Fixed locations: organize around these.**

- `src/pages/`: page and endpoint files. `[param]` and `[...rest]` are dynamic segments, and `404.astro` and `500.astro` are special. Moving or renaming a page changes its URL, which is behavior.
- Endpoints are `.js` or `.ts` files in `src/pages/` that export `GET`, `POST` or `ALL`, with the output extension in the file name (https://docs.astro.build/en/guides/endpoints/).
- `src/middleware.ts` or `src/middleware/index.ts`, exporting `onRequest`.
- `src/actions/index.ts`, exporting `server`. Actions are public endpoints under `/_actions/`, so each handler checks authorization itself (https://docs.astro.build/en/guides/actions/).
- `src/content.config.ts` for content collections and `src/live.config.ts` for live collections. No `src/content/` folder is required.
- `src/fetch.ts` is reserved from version 7.
- `astro.config.*` at the project root (`.js`, `.mjs` or `.ts`).
- Reserved route prefixes: `_astro/`, `_server_islands/` and `_actions/`.

**Islands and framework components.** React, Vue, Svelte and other framework components have no required location, so group them the same way as `.astro` components. Without a `client:*` directive they render to static HTML. The directive sits where the component is used, not in the component's own file, so moving a component leaves hydration as it was. A framework component cannot import an `.astro` component (https://docs.astro.build/en/guides/framework-components/).

**Environment variables** (https://docs.astro.build/en/guides/environment-variables/). Only names that start with `PUBLIC_` reach the client. The `astro:env` module is the framework's own config module: each variable is declared once in `env.schema` in the Astro config with its context (client or server) and access (public or secret), then imported from `astro:env/client` or `astro:env/server`. It validates the variables and rejects a secret in the client context, so on Astro 5 and later prefer it to a hand-written config module. `.env` files are not loaded inside the config file itself.

**Styling.** A `<style>` block in an `.astro` file is scoped to that component, which is Level 1. Project-wide styles and tokens go in `src/styles/`. For Tailwind, `astro add tailwind` (Astro 5.2 and later) sets up Tailwind 4 through `@tailwindcss/vite`, with `src/styles/global.css` holding `@import "tailwindcss";` (https://docs.astro.build/en/guides/styling/). The `@astrojs/tailwind` integration is the older Tailwind 3 route. Read `modules/styling/README.md` for the rest.

**Version-sensitive: check the installed major version.**

- 6: the content config moved from `src/content/config.ts` to `src/content.config.ts`, `entry.slug` became `entry.id`, `entry.render()` became `render(entry)`, `Astro.glob()` was removed, `<ViewTransitions />` became `<ClientRouter />`, and `z` is imported from `astro/zod` (https://docs.astro.build/en/guides/upgrade-to/v6/).
- 7: Vite 8, a compiler that rejects unclosed tags, `@astrojs/db` removed, and `src/fetch.ts` reserved (https://docs.astro.build/en/guides/upgrade-to/v7/).

**Checks.** Use the project's scripts, and run both of these before the first change and after each step:

- `astro build` proves that pages, endpoints and content collections still resolve after a move. It runs no type checking (https://docs.astro.build/en/guides/typescript/), so a build can pass while the editor shows errors.
- `astro check` finds the type errors, inside `.astro` files too. It needs the `@astrojs/check` and `typescript` packages (version 0.9 accepts TypeScript 5 and 6, not 7). When the project lacks them, propose adding them, or install them in a temporary copy of the project and run the check there, so its manifest stays as it is.
- The TypeScript version changes the result. Use the one the developer's editor uses: the project's own when the editor is set to it, otherwise the version bundled with the editor. When you cannot tell, ask, and name the version in the report.

**Formatting `.astro` files.** In HTML a line break between inline elements shows as a space, so a formatter can move things on the page. `prettier-plugin-astro` 1.0 and later avoids this only when its `astroCompressHTML` option matches `compressHTML` in the Astro config (https://github.com/withastro/prettier-plugin-astro):

| Astro's `compressHTML` | `astroCompressHTML` |
|---|---|
| `"jsx"`, the default from Astro 7 | `"jsx"`, the plugin's default, so nothing to set |
| `true`, the default before Astro 7 | `"html"` |
| `false` | `"none"` |

Set it before formatting the first file. Then build before and after formatting and compare the pages in `dist/` with every run of whitespace collapsed to one space. A space that was not there before, or one that is gone, shows on the page. Where one element still changes, put `<!-- prettier-ignore -->` above it.
