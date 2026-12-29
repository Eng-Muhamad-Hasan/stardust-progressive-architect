# Structure: pages, sections and components

Part of the Stardust Progressive Architect skill. SKILL.md says when to read this file.

Checked: 2026-12-20, against the Next.js 16.5 project-structure page (https://nextjs.org/docs/app/getting-started/project-structure).

This module covers how a page's UI is composed and where each piece lives. Domain logic (data access, business rules, services) follows `levels.md`; this module covers presentation.

## The default layout

Use it when the project has no consistent component structure of its own. Route files stay in the router's folder and hold routing only; components live outside it, grouped by the page that uses them. In Next.js this is the documented "project files outside `app`" strategy, and a `components` folder there has no routing meaning.

```text
app/                         routes only: page, layout and route files stay thin
  page.tsx                   composes <Landing />, <Projects /> …
  about/page.tsx
components/                  src/components/ when the project uses src/
  home-components/           sections used only by the home page
    landing/
      landing.tsx            markup; exports the Landing component
      use-landing.ts         logic hook (useLanding), when the section has logic
      animation.ts           motion variants, when it animates
      landing.module.scss    its styles
      components/            parts only this section uses
        project-card/
          project-card.tsx
  about-components/
    about-me/
      about-me.tsx
  shared-components/         used by two or more pages: buttons, cursor, magnetic wrappers
providers/                   app-wide providers, when present
data/                        static content, when present
```

Name each page folder `<page>-components`, after the route it serves (`home-components` for `/`, `work-components` for `/work` and its child routes). Create only the folders that have files to hold.

Every component gets its own folder with its styles inside, even when it holds a single file, so there is one place to look and nothing moves when a second file arrives. Styles for a page as a whole, not for one of its sections, sit in that page's folder (`home-components/home.module.scss`), not in a `styles/pages/` folder.

## Four kinds of UI, each with one home

| Kind | What it is | Where it lives |
|---|---|---|
| Page | The route file. It composes sections and holds no markup of its own beyond them | The router's folder (`app/…/page.tsx`) |
| Section | One band of one page: a hero, a project list, a contact block | `components/<page>-components/<section-name>/` |
| Part | A piece used only inside one section | That section's `components/` subfolder |
| Shared component | Used by two or more pages | `components/shared-components/<component-name>/` |

## Ownership moves only on evidence

- A part moves up to its page folder when a second section of that page uses it.
- A section or part moves to `shared-components/` when a second page uses it.
- Nothing moves in anticipation. This is the shared-code rule in `levels.md`, applied to UI.
- A shared component that only one page still uses moves back beside its owner.

## Section folder anatomy

- One folder per section, with its files named after it (`landing.tsx`, `use-landing.ts`, `landing.module.scss`).
- File and folder names are lowercase kebab-case (`about-me/about-me.tsx`, `use-contact-form.ts`), while the component and hook they export keep their code names (`AboutMe`, `useContactForm`). Kebab-case names never clash on case-insensitive file systems (Windows, macOS), where renaming `Card.tsx` to `card.tsx` can go unnoticed by git.
- Split the logic into a `useX` hook, and motion variants into an animation file, only when the section has logic or motion. A section file that mixes markup with data fetching, effects or scroll logic is the Level 2 signal in `levels.md`.
- The project's majority naming wins over kebab-case (`index.tsx` or `Name.tsx`, `animation.ts` or `anim.ts`). Mixed naming is a minor finding. Renaming to change only the letter case needs two steps on a case-insensitive file system (`git mv Card.tsx card.tmp.tsx`, then `git mv card.tmp.tsx card.tsx`).
- A section that needs domain data imports it from the feature that owns it; it does not fetch or hold business rules itself.

## Signals to act on

- A route file holds long markup: split it into sections, and leave the route file composing them.
- One component is a whole page (past about 150 lines and covering several bands of the page): split it into sections.
- Near-duplicate parts, in one page or across pages: make one shared part, after comparing the lines. Search every page for repeated markup (headings, cards, buttons) and count the copies, because reading pages one at a time hides them.
- A section used by one page sits in a shared or global folder: move it to that page's folder.
- A shared component has one importer: move it beside its owner.
- A component has no importer: list it as a removal candidate with the search that shows it, and delete nothing.
- One component has three or more boolean or variant props that only add or remove a piece (`showImage`, `hideActions`, `withBadge`): consider the shapes under Composite components.

## Composite components

A component built from smaller pieces (a card with an image, title, meta and actions) takes the simplest shape that serves its callers. Its pieces are parts in its own `components/` folder until a signal below calls for more.

| Shape | Use it when | Example |
|---|---|---|
| Props | One layout; callers change content only | `<ProjectCard title={…} image={…} href={…} />` |
| `children` or named slots | One frame; callers supply the body, or one or two named areas | `<Card footer={<Price />}>…</Card>` |
| Compound components | Callers arrange, repeat or leave out pieces, or the pieces share state (open, selected, active index) | Tabs, accordion, select: `<Tabs.Root><Tabs.List /><Tabs.Panel /></Tabs.Root>` |

Make a component compound on two of these signals, or on the shared-state one alone:

- Three or more props that only add or remove a piece.
- Callers in two or more places need the pieces in a different order or layout.
- The pieces share state that would otherwise be passed down through props.

A compound API with a single caller, a fixed layout, or pieces that never appear apart is a finding: an abstraction ahead of need. Propose the simpler shape.

```text
shared-components/tabs/
  tabs.tsx            the root; holds the shared state in a context
  tabs-list.tsx
  tabs-panel.tsx
  tabs-context.ts     the context and its hook, when the pieces share state
  index.ts            export { Tabs as Root, TabsList as List, TabsPanel as Panel }
```

Callers write `import * as Tabs from "@/components/shared-components/tabs"`, then `<Tabs.Root>`. Use named exports read through a namespace import, not static properties (`Card.Title = CardTitle`). In Next.js, a Server Component cannot read a property off a Client Component's export: once the file has `"use client"`, `Card.Title` is undefined on the server and the page fails to render, while each named export crosses the boundary on its own (checked with a build on Next.js 16.5.3, 2026-12-20). A project that already uses static properties keeps them; report the problem only where a Server Component reads one.

## Project convention first

A project that consistently keeps its components elsewhere (for example every component in `app/_components/`) keeps that layout, and new components follow it. A few loose files directly in `components/` are not such a layout: with about five components or fewer and nothing written down, the project has no component structure yet, so the default applies. Apply it whole, a folder for each component included, and keep only the project's way of naming files (`hero/Hero.astro` where files are PascalCase).

When the project keeps its own layout, the report states how it differs from this default and proposes the move only as a finding with its cost, since moving every component changes every import. Signals inside that layout (whole-page components, duplicate parts, unused components, mixed naming) still apply.
