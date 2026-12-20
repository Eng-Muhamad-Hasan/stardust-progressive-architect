# Styling

Checked: 2026-12-19, against the MDN, CSS Modules, Sass (Dart Sass 2.1) and Tailwind CSS (3 and 4.3) pages linked below.

Styling is a target the user can choose, handled in Review or Refactor mode.

## Detect the approach first

Identify what the project uses from its manifest, config files and file extensions: plain CSS, CSS Modules, SCSS, Tailwind or CSS-in-JS. Organize inside that approach. Moving from one approach to another (SCSS to Tailwind, for example) is a rewrite, so do it only when the user asks for it. When the project mixes approaches, report the mix and ask which one is the target before consolidating.

## Apply the same progression

- Level 1: styles sit next to the component they style.
- Level 2: values used across the project (colors, spacing, typography, breakpoints) live in one token source, and components reference it.
- Level 3: styles are layered in a fixed order, such as tokens, base, components, utilities, so that precedence is predictable.

## Signals to act on

- The same raw value (a hex color, a pixel size) appears in three or more places: make it a token or variable.
- The same group of declarations or utility classes repeats across components: extract a component, or a mixin where the approach has them.
- A global stylesheet covers several unrelated concerns: split it by concern.
- Rules for a single component sit in a global file: move them next to that component.

## Keep the rendered result identical

Organizing styles is not redesigning. Colors, spacing and layout stay as they are unless the user asks for a visual change. Splitting a stylesheet keeps the rules in their original order, because the cascade depends on source order.

Where the approach compiles to CSS, compile before and after and compare the output: identical compiled CSS proves an identical result. Save the "before" output before the first edit.

## Verify visually

Tests rarely catch styling regressions. After changes, build the project and look at the affected screens where a browser or preview is available. When that is not possible, say in the report that the result was not visually verified.

## Be careful with names and removals

Before renaming a class or variable, search for every usage, including class names assembled from strings at runtime. Remove a rule as unused only after confirming nothing references it; otherwise list it in the report as a removal candidate.

## Plain CSS and CSS Modules

**Where tokens live.** Custom properties declared once, commonly on `:root`, in one token file that loads first. Components read them with `var(--name)` (https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties).

**How files are split.** One stylesheet per component, next to the component, or CSS Modules where the framework supports them. A CSS Module scopes class and animation names to the file, so the file name `*.module.css` is what turns scoping on in Next.js and Vite, and renaming it changes behavior (https://github.com/css-modules/css-modules, https://nextjs.org/docs/app/getting-started/css). In Next.js the order of CSS follows the order of imports, so keep the import order when moving style imports.

**What to extract, and when.** A value repeated three or more times becomes a custom property. A group of declarations repeated across components becomes a shared class, or `composes` in CSS Modules.

**Keep specificity low.** Prefer single class selectors. `:where()` adds no specificity, and MDN recommends cascade layers and low specificity over `!important` (https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Specificity).

**Cascade layers for Level 3.** `@layer tokens, base, components, utilities;` fixes precedence by the order of that list, whatever the specificity or file order (https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@layer). Two cautions: unlayered styles beat every layer, so adding layers to part of a stylesheet changes which rule wins; and third-party CSS goes into a layer with `@import "lib.css" layer(name);`.

**Version-sensitive.** These depend on the project's browser targets, so check its browserslist or support policy: `@layer` (in all major browsers since March 2022), native nesting with `&` (since December 2023) and `@property` (since July 2024). Native nesting cannot build class names by concatenation the way Sass `&__child` does.

## SCSS

**Where tokens live.** Variables, mixins and functions in a dedicated folder of partials that emit no CSS (commonly `abstracts/`), re-exported through one `_index.scss` with `@forward`. Other files load it with `@use`.

**How files are split.** Partials (`_name.scss`) grouped by role: tokens and mixins, base, layout, components, pages. One entry file loads them in order. Sass itself prescribes no folder structure (https://sass-lang.com/guide/); the widely used 7-1 pattern (`abstracts`, `base`, `components`, `layout`, `pages`, `themes`, `vendors` and one main file) is a community convention from https://sass-guidelin.es/, so name it as that. Create only the folders that have files to hold.

**`@use` and `@forward`, not `@import`.** `@import` has been deprecated since Dart Sass 1.80 and is removed in Dart Sass 3 (https://sass-lang.com/documentation/at-rules/import/). New and reorganized files use `@use`, which loads a file once and namespaces its members (`tokens.$brand`), and `@forward` to re-export (https://sass-lang.com/documentation/at-rules/use/). `@use` rules come before everything except `@forward`. A partial that used a global variable needs its own `@use` line once `@import` is gone. The official migrator is `sass-migrator module --migrate-deps`.

**What to extract, and when.** A repeated value becomes a variable. A repeated group of declarations becomes a mixin. `@extend` is for a real relationship between two semantic classes; for everything else the Sass docs point to mixins (https://sass-lang.com/documentation/at-rules/extend/).

**Shallow nesting.** The Sass docs call overly nested rules bad practice and say to keep selectors shallow, so nest for states and direct children only.

**Version-sensitive.** Read the installed `sass` version from the manifest. Dart Sass 2.0 removed the old color functions (`darken()`, `lighten()`, `saturate()` and similar): use `color.adjust()` or `color.scale()` from `sass:color`. It also removed the legacy JavaScript API and stopped adding the working directory to the load path (https://sass-lang.com/documentation/breaking-changes/). Global built-in functions such as `map-get` still work with a deprecation warning. In Next.js, `*.module.scss` works once `sass` is installed (https://nextjs.org/docs/app/guides/sass).

## Tailwind

**Where tokens live depends on the installed major version.** Read it from the manifest.

- Version 3: `theme` and `theme.extend` in `tailwind.config.js` (https://v3.tailwindcss.com/docs/theme).
- Version 4: the `@theme` block in the CSS file that has `@import "tailwindcss";`. `@theme { --color-brand: #1a73e8; }` creates `bg-brand`, `text-brand` and the rest (https://tailwindcss.com/docs/theme). A JavaScript config file is not detected automatically in version 4; a project that still has one loads it with `@config`. Variables that should not create utilities go on `:root`.

**Use a token wherever one exists.** Arbitrary values such as `bg-[#1a73e8]` are for one-off cases (https://tailwindcss.com/docs/adding-custom-styles). The same arbitrary value in three or more places becomes a theme token, and its uses switch to the token's utility. Give the token the exact value it replaces, so the rendered result stays identical.

**Extract repeated class groups into components.** The docs' order of preference for duplication is a loop, then a component or template partial, then a custom CSS class (https://tailwindcss.com/docs/styling-with-utility-classes). A class group repeated across files becomes a component in the project's own framework (an `.astro`, React or Vue component), with props for the parts that vary.

**Keep `@apply` rare.** Reserve it for CSS that markup cannot reach, such as overriding a third-party library's styles (https://tailwindcss.com/docs/functions-and-directives). The version 3 docs put it plainly: do not use `@apply` only to make markup look cleaner. Moving every repeated group into `@apply` classes rebuilds a hand-written stylesheet on top of Tailwind.

**How files are split.** One CSS entry file holds the import, the theme and the few custom classes. In version 4, a custom utility is declared with `@utility`, and component classes go in `@layer components`. Tailwind 4 is not designed to be combined with Sass, and its docs advise against CSS Modules (https://tailwindcss.com/docs/compatibility).

**Class detection.** Version 3 scans the `content` globs in the config, so a moved folder needs those globs updated. Version 4 detects sources automatically and takes extra paths from `@source` (https://tailwindcss.com/docs/detecting-classes-in-source-files). In both, a class name built from string pieces at runtime is not detected, so keep full class names intact when extracting.

**Class order.** When `prettier-plugin-tailwindcss` is installed, leave ordering to it and run the formatter after changes. Do not reorder classes by hand.

**Version-sensitive.** Version 4 replaced the `@tailwind` directives with `@import "tailwindcss"`, and `@layer utilities` custom classes with `@utility`. The upgrade tool is `npx @tailwindcss/upgrade`, and a major upgrade is a proposal (https://tailwindcss.com/docs/upgrade-guide).
