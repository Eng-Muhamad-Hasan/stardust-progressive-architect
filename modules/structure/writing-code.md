# Writing new code: the smallest complete change

Part of the Stardust Progressive Architect skill. SKILL.md says when to read this file.

Checked: 2026-12-22, against the MDN and Node.js pages linked below.

`levels.md` decides where code goes. This file decides how much of it to write: a new feature, a rewrite, the glue a split needs, or a fix the developer asked for. The aim is the whole job done with the least new code, because every added line has to be read, tested and fixed later.

## Before writing

1. Read the code the change touches, and follow the flow from where data comes in to where it is stored or shown.
2. List every place the change must reach: callers, tests, fixtures, config, types, exports. That list is the scope, and leaving one out makes the change unfinished. Extra features are not on it.
3. Look at the lines you would edit. When they are nested three or more levels deep, or the function is hard to follow, read `refactoring-code.md` and tidy that function first, as a step of its own.
4. Check what the change could break for users: data it could destroy or expose, and callers that would stop working.

## Take the first option that fully works

1. **Leave it out.** Build what was asked. Options, settings and variations nobody asked for are left out and named in one line of the reply. A vague request gets the smallest version that does the core job.
2. **Use what the project has.** Search before writing: `git grep -nE "^export" -- <the shared folders and the feature's own folder>` lists the helpers, components and services that exist. Read a helper before relying on it, since its name can promise more than it does (an `isSameDay` that compares UTC dates is wrong for a user's own day).
3. **Use the platform or the framework.** The project's own component comes before the bare browser element, and the browser element before a hand-built one. `<dialog>` with `showModal()` moves focus, closes on Escape and makes the rest of the page inert (https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog). `<input type="date">` brings its own calendar (https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/date). `Intl` formats dates, numbers and plurals. The framework's own data loading, caching, forms and image handling come before a custom version.
4. **Use an installed dependency.** A new one is a proposal for the report, and never the answer to a few lines of code.
5. **Write the minimum that a reader understands at a glance.** Shorter is better only while it stays readable.

Between two options of the same size, take the one that is right on the edge cases: empty, zero, the last item, the end of a day.

New code follows the layers, interfaces and naming the area already has. Add no wrapper, interface, option or "for later" code that nothing uses yet; the signals in `levels.md` say when a layer is due.

## Never cut to make it smaller

- Input validation where data enters the system, and the sign-in and permission checks in SKILL.md's security baseline.
- Error handling that prevents lost data or a silent failure.
- Accessibility: real buttons, links and labels, keyboard access, visible focus, text for images and icon buttons.
- Anything the developer asked for.

## Leave one check behind

New logic that can be wrong (a branch, a loop, a parser, money, dates, permissions) leaves one small test that fails when the logic breaks, next to the project's other tests and in their style. A label, a style or a plain pass-through needs none.

When the project has no test runner, adding one is a proposal. Logic in a plain module can still be checked with Node's built-in runner, `node --test`, which adds no dependency (https://nodejs.org/api/test.html). From Node 22.18 and 23.6 it runs `.ts` files directly, but not `.tsx` files or `tsconfig` path aliases (https://nodejs.org/api/typescript.html). Where that does not fit, say in the report that the logic is untested.

## Mark a deliberate shortcut

A simplification with a known limit gets a comment where the limit is, in this form:

```ts
// shortcut: handles one currency, extend when a second one is sold
```

The first half names the limit and the second half says when to revisit it. Use it for temporary re-exports too. The marker is for a real limit, not for ordinary simple code, and a project that uses another marker word keeps its own. List the markers added in the report.

---

The order of options, the test rule and the `shortcut:` marker are adapted from Ponytail by Dietrich Gebert (MIT licence, https://github.com/DietrichGebert/ponytail).
