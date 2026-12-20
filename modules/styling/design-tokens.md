# Styling: design tokens

Checked: 2026-12-19, against the MDN, CSS Modules, Sass (Dart Sass 2.1) and Tailwind CSS (3 and 4.3) pages linked below; the Stylelint section on 2026-12-20, against Stylelint 18.

Part of the styling module; `README.md` holds the rules shared by every approach.

## Sync with the design system

Every approach has one token source, and it mirrors the project's design system instead of inventing one:

| Approach | Token source | Breakpoints |
|---|---|---|
| SCSS | `_variables.scss` in the default file set (see `scss.md`), or the project's own token partial | The map in `_mixins.scss` |
| Plain CSS and CSS Modules | The token file of custom properties on `:root` | Listed in the token file's header, and media queries use only those widths |
| Tailwind 4 | The `@theme` block | `--breakpoint-*` variables in `@theme` |
| Tailwind 3 | `theme.extend` in `tailwind.config.js` | `theme.screens` |

- Ask where the design system lives (a Figma file's variables, a tokens JSON file, a brand document) in the same prompt as any other open question. Record that source and the sync date in a comment at the top of the token source.
- Copy the design system's names and values, keeping its naming: `color/text/primary` becomes `--color-text-primary`, or `--color-text-primary` in `@theme`, which Tailwind turns into `text-text-primary` and the other color utilities.
- A value used in the code with no entry in the design system is not given a made-up name. List it in the report with where it is used, so the developer can add it to the design system or replace it with an existing token.
- Components take every design value from the token source: `var(--name)` in stylesheets, theme utilities in Tailwind markup. A raw design value in a component (a hex color, a pixel spacing, a literal duration, a Tailwind arbitrary value such as `p-[13px]`) is a finding. Values with no design meaning stay literal: `0`, `100%`, `1px` hairlines, `1fr`.
- When the design system changes, the token source changes, and the components do not.
- With no design system to name, gather the values the code already uses into the token source, merge near-duplicates only with the developer's agreement (merging changes how something looks), and say that the token source is now the project's design system.
