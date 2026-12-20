# Styling

Checked: 2026-12-19, against the MDN, CSS Modules, Sass (Dart Sass 2.1) and Tailwind CSS (3 and 4.3) pages linked below; the Stylelint section on 2026-12-20, against Stylelint 18.

Styling is a target the user can choose, handled in Review or Refactor mode.

## Files in this module

Read this file first, then the file for the project's approach, and the others when their row applies.

| File | Read it when |
|---|---|
| `css.md` | The project uses plain CSS or CSS Modules |
| `scss.md` | The project uses SCSS; holds the default `_sass` file set, whose starter files are in `assets/sass/` of this skill |
| `tailwind.md` | The project uses Tailwind |
| `design-tokens.md` | Before creating or filling a token source, or replacing raw values with tokens |
| `stylelint.md` | Before proposing Keeping it organized for a CSS or SCSS project |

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
- The same media-query widths are written out in several files: give the breakpoints one source (a mixin in SCSS, tokens or custom media elsewhere), kept to the widths the design really uses.

## Keep the rendered result identical

Organizing styles is not redesigning. Colors, spacing and layout stay as they are unless the user asks for a visual change. Splitting a stylesheet keeps the rules in their original order, because the cascade depends on source order.

Where the approach compiles to CSS, compile before and after and compare the output: identical compiled CSS proves an identical result. Save the "before" output before the first edit.

## Verify visually

Tests rarely catch styling regressions. After changes, build the project and look at the affected screens where a browser or preview is available. When that is not possible, say in the report that the result was not visually verified.

## Be careful with names and removals

Before renaming a class or variable, search for every usage, including class names assembled from strings at runtime. Remove a rule as unused only after confirming nothing references it; otherwise list it in the report as a removal candidate.
