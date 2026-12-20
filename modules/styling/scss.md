# Styling: SCSS

Checked: 2026-12-19, against the MDN, CSS Modules, Sass (Dart Sass 2.1) and Tailwind CSS (3 and 4.3) pages linked below; the Stylelint section on 2026-12-20, against Stylelint 18; the layout grid guidance on 2026-12-20, against MDN's media query pages, the Tailwind CSS 4.3 theme page and Figma's layout grid guide.

Part of the styling module; `README.md` holds the rules shared by every approach.

## SCSS

**Where tokens live.** Design values (colors, spacing, type sizes, durations, curves) are CSS custom properties on `:root`, declared in one partial. Sass keeps what only it can do: mixins, functions and the breakpoint mixin, in partials that emit no CSS. Custom properties can change at runtime (dark mode, themes) and show in the browser's devtools; Sass variables vanish at compile time. When the project already holds its values in Sass variables consistently, that is its convention: keep it and say so.

**Loading shared partials with CSS Modules.** Each `*.module.scss` compiles on its own, so whatever a module loads with `@use` is compiled into that module. A module therefore loads only partials that emit no CSS (mixins, functions, Sass variables). Partials that emit CSS (the `:root` values, base and reset rules) are loaded once, from the global entry file the root layout imports. A `:root` block or reset rules in a module's compiled output is a finding: the partial is being copied into every module. Every module reaches the shared partials the same way, through one path alias or one load path, not a mix of alias and relative paths.

**The default file set.** When an SCSS project has no consistent styling structure of its own, or is new, the target is this set of partials in one folder, with starter files in `assets/sass/` of this skill. A project whose own SCSS structure is consistent keeps it, and the report lists how it differs from this set.

| File               | Holds                                                                                                                                                                                     | Emits CSS | Loaded by                  |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | -------------------------- |
| `_variables.scss`  | Every design value as a custom property on `:root`, mirrored from the design system, the layout grid included (page margin and gutter per breakpoint, content width)                      | Yes       | The global entry file only |
| `_mixins.scss`     | The breakpoint map in rem, `respond()` (upward), `respond-below()` (for existing max-width queries), `respond-between()` (one range), `hover`, `motion-safe` and the project's own mixins | No        | Any module                 |
| `_base.scss`       | Reset and page-wide defaults, reading `_variables`                                                                                                                                        | Yes       | The global entry file only |
| `_typography.scss` | Type rules for page text, from the design system's type scale                                                                                                                             | Yes       | The global entry file only |
| `_utils.scss`      | Sass functions, such as `rem()`                                                                                                                                                           | No        | Any module                 |

- The folder sits where the project keeps its own files: `app/_sass/` in a Next.js App Router project (the `_` keeps it out of routing), `src/styles/` where the project uses `src/`. One global entry file, imported once by the root layout, loads `_variables`, `_base` and `_typography` in that order; `assets/sass/globals.scss` shows it.
- Create a partial only when it has content. An empty partial that is still loaded is a finding.
- Take only the structure and names from the starter files, never their values: every value comes from the design system.
- Component modules read colors, spacing, type, radii, layers, durations and curves through `var(--name)`, and breakpoints through `respond()`, `respond-below()` or `respond-between()`, keeping each query's direction and boundaries. Page margins and gutters change per breakpoint by setting the custom property again inside a breakpoint mixin in `_variables.scss`, so components read one name at every width.
- The starter mixins write media queries in range syntax (`width >= 48rem`), which MDN documents. A project whose browser targets predate it keeps `min-width` and `max-width`; check its browserslist or support policy first.

`_variables.scss` and the breakpoint map in `_mixins.scss` are this set's token source; fill them as `design-tokens.md` says.

**How files are split beyond the default set.** When a project outgrows it, or already works this way: partials (`_name.scss`) grouped by role: tokens and mixins, base, layout, components, pages. One entry file loads them in order. Sass itself prescribes no folder structure (https://sass-lang.com/guide/); the widely used 7-1 pattern (`abstracts`, `base`, `components`, `layout`, `pages`, `themes`, `vendors` and one main file) is a community convention from https://sass-guidelin.es/, so name it as that. Create only the folders that have files to hold.

**`@use` and `@forward`, not `@import`.** `@import` has been deprecated since Dart Sass 1.80 and is removed in Dart Sass 3 (https://sass-lang.com/documentation/at-rules/import/). New and reorganized files use `@use`, which loads a file once and namespaces its members (`tokens.$brand`), and `@forward` to re-export (https://sass-lang.com/documentation/at-rules/use/). `@use` rules come before everything except `@forward`. A partial that used a global variable needs its own `@use` line once `@import` is gone. The official migrator is `sass-migrator module --migrate-deps`.

**What to extract, and when.** A repeated value becomes a variable. A repeated group of declarations becomes a mixin. `@extend` is for a real relationship between two semantic classes; for everything else the Sass docs point to mixins (https://sass-lang.com/documentation/at-rules/extend/).

**Shallow nesting.** The Sass docs call overly nested rules bad practice and say to keep selectors shallow, so nest for states and direct children only.

**Version-sensitive.** Read the installed `sass` version from the manifest. Dart Sass 2.0 removed the old color functions (`darken()`, `lighten()`, `saturate()` and similar): use `color.adjust()` or `color.scale()` from `sass:color`. It also removed the legacy JavaScript API and stopped adding the working directory to the load path (https://sass-lang.com/documentation/breaking-changes/). Global built-in functions such as `map-get` still work with a deprecation warning. In Next.js, `*.module.scss` works once `sass` is installed (https://nextjs.org/docs/app/guides/sass).
