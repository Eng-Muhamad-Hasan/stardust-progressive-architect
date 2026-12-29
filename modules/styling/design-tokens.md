# Styling: design tokens

Checked: 2026-12-19, against the MDN, CSS Modules, Sass (Dart Sass 2.1) and Tailwind CSS (3 and 4.3) pages linked below; the Stylelint section on 2026-12-20, against Stylelint 18; the layout grid guidance on 2026-12-20, against MDN's media query pages, the Tailwind CSS 4.3 theme page and Figma's layout grid guide.

Part of the styling module; `README.md` holds the rules shared by every approach.

## Sync with the design system

Every approach has one token source, and it mirrors the project's design system instead of inventing one:

| Approach                  | Token source                                                                                                                  | Breakpoints                                                                |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| SCSS                      | `_variables.scss` in the default file set, or the files it was split into (see `scss.md`), or the project's own token partial | The map in `_mixins.scss`                                                  |
| Plain CSS and CSS Modules | The token file of custom properties on `:root`                                                                                | Listed in the token file's header, and media queries use only those widths |
| Tailwind 4                | The `@theme` block                                                                                                            | `--breakpoint-*` variables in `@theme`                                     |
| Tailwind 3                | `theme.extend` in `tailwind.config.js`                                                                                        | `theme.screens`                                                            |

- Ask where the design system lives (a Figma file's variables, a tokens JSON file, a brand document) in the same prompt as any other open question. Record that source and the sync date in a comment at the top of the token source.
- Copy the design system's names and values, keeping its naming: `color/text/primary` becomes `--color-text-primary`, or `--color-text-primary` in `@theme`, which Tailwind turns into `text-text-primary` and the other color utilities.
- A value used in the code with no entry in the design system is not given a made-up name. List it in the report with where it is used, so the developer can add it to the design system or replace it with an existing token.
- Components take every design value from the token source: `var(--name)` in stylesheets, theme utilities in Tailwind markup. A raw design value in a component (a hex color, a spacing size, a literal duration, a Tailwind arbitrary value such as `p-[13px]`) is a finding. Values with no design meaning stay literal: `0`, `100%`, `1px` hairlines, `1fr`.
- When the design system changes, the token source changes, and the components do not.
- With no design system to name, gather the values the code already uses into the token source, merge near-duplicates only with the developer's agreement (merging changes how something looks), and say that the token source is now the project's design system.

## Layout grid

The layout grid is part of the token source: the page margin and gutter at each breakpoint, the maximum content width, the spacing step, and the breakpoints themselves. Take them from the design system's layout grids, such as a Figma frame's column grid, the same way as colors.

- Write the values in rem, converted from the design file's pixels as `README.md` says under Sizes in rem.
- Spacing steps are multiples of the design system's base step, commonly 0.25rem (4px). A spacing value off the step is listed in the report with where it is used, not rounded silently, because rounding changes how the page looks.
- Breakpoints are the widths where the design's grid changes (its column count, margin or gutter), and no others.
- Page margins, gutters and the content width come from the token source; a component that writes its own is a finding, like a raw color.
- Code that needs a breakpoint in JavaScript (`matchMedia`, a resize handler) uses the same value as the stylesheet. When it cannot read the token source, it keeps a copy with a comment naming the token it mirrors.

**Columns only where the design has them.** Structure follows complexity here too. A column grid (4 columns on phones, 8 on tablets, 12 on desktops is a common pattern) belongs where the design really lays content out in columns: dashboards, product screens, card layouts. A page built around one reading column, such as docs or articles, needs page margins, a gutter between its regions (navigation and text) and a maximum line length, not a 12-column grid. Proposing columns the design does not use adds tokens and classes no screen needs.
