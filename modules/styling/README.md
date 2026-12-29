# Styling

Checked: 2026-12-19, against the MDN, CSS Modules, Sass (Dart Sass 2.1) and Tailwind CSS (3 and 4.3) pages linked below; the Stylelint section on 2026-12-20, against Stylelint 18; the layout grid guidance on 2026-12-20, against MDN's media query pages, the Tailwind CSS 4.3 theme page and Figma's layout grid guide.

Styling is a target the user can choose, handled in Review or Refactor mode.

## Files in this module

Read this file first, then the file for the project's approach, and the others when their row applies.

| File               | Read it when                                                                                                                            |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| `css.md`           | The project uses plain CSS or CSS Modules                                                                                               |
| `scss.md`          | The project uses SCSS; holds the default `_sass` file set, whose starter files are in `assets/sass/` of this skill                      |
| `tailwind.md`      | The project uses Tailwind                                                                                                               |
| `design-tokens.md` | Before creating or filling a token source, replacing raw values with tokens, or giving page margins, gutters and breakpoints one source |
| `stylelint.md`     | Before proposing Keeping it organized for a CSS or SCSS project                                                                         |

## Detect the approach first

Identify what the project uses from its manifest, config files and file extensions: plain CSS, CSS Modules, SCSS, Tailwind or CSS-in-JS. Organize inside that approach. Moving from one approach to another (SCSS to Tailwind, for example) is a rewrite, so do it only when the user asks for it. When the project mixes approaches, report the mix and ask which one is the target before consolidating.

## Apply the same progression

- Level 1: styles sit next to the component they style.
- Level 2: values used across the project (colors, spacing, typography, breakpoints) live in one token source, and components reference it.
- Level 3: styles are layered in a fixed order, such as tokens, base, components, utilities, so that precedence is predictable.

## Sizes in rem

Every size is written in rem: font sizes, spacing, widths and heights, radii, breakpoints, and the values in the token source. Sizes in rem follow the text size the user sets in the browser, and sizes in px do not.

- A pixel value becomes rem by dividing it by the root font size: 16, or the size the project sets on `html` (10 for `62.5%`). At that size the page looks exactly the same.
- Two kinds of value stay in px: hairlines and outlines of `1px` or `2px`, and blur radii. Values that are not lengths stay as they are: `0`, percentages, `fr`, viewport units, and unitless line heights.
- In Tailwind, theme values are in rem, and an arbitrary px value in markup (`p-[13px]`) is a finding.
- A px size in a stylesheet is a finding, like a raw color. In the files the task touches, convert it as part of moving it into the token source, and say in the report that those sizes now follow the user's text size. In files outside the task's scope, list the px sizes in the report instead.

## Signals to act on

- The same raw value (a hex color, a size) appears in three or more places: make it a token or variable.
- Sizes are written in px: convert them to rem, as Sizes in rem says.
- The same group of declarations or utility classes repeats across components: extract a component, or a mixin where the approach has them.
- A global stylesheet covers several unrelated concerns: split it by concern.
- Rules for a single component sit in a global file: move them next to that component.
- The same media-query widths are written out in several files: give the breakpoints one source (a mixin in SCSS, tokens or custom media elsewhere), kept to the widths the design really uses.
- Page margins, gutters or the content width are written out in several files: give the layout grid one source, as `design-tokens.md` says.

## Keep the rendered result identical

Organizing styles is not redesigning. Colors, spacing and layout stay as they are unless the user asks for a visual change. Splitting a stylesheet keeps the rules in their original order, because the cascade depends on source order.

Save the "before" state before the first edit. The proof depends on the step, so keep the two kinds of step apart:

- **Moving or splitting styles:** where the approach compiles to CSS, compare the compiled output. Identical CSS proves an identical result.
- **Replacing raw values with `var()`, or px with rem:** the compiled CSS changes, so it cannot prove this step. Compare the computed styles of the affected elements, and screenshots, at each breakpoint and in each theme. Without a browser, resolve each `var()` to its value and compare that, and say so in the report.

## Verify visually

Tests rarely catch styling regressions. After changes, build the project and look at the affected screens where a browser or preview is available. When that is not possible, say in the report that the result was not visually verified.

## Be careful with names and removals

Before renaming a class or variable, search for every usage, including class names assembled from strings at runtime. Remove a rule as unused only after confirming nothing references it; otherwise list it in the report as a removal candidate.
