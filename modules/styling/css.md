# Styling: plain CSS and CSS Modules

Checked: 2026-12-19, against the MDN, CSS Modules, Sass (Dart Sass 2.1) and Tailwind CSS (3 and 4.3) pages linked below; the Stylelint section on 2026-12-20, against Stylelint 18; the layout grid guidance on 2026-12-20, against MDN's media query pages, the Tailwind CSS 4.3 theme page and Figma's layout grid guide.

Part of the styling module; `README.md` holds the rules shared by every approach.

## Plain CSS and CSS Modules

**Where tokens live.** Custom properties declared once, commonly on `:root`, in one token file that loads first. Components read them with `var(--name)` (https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties).

**How files are split.** One stylesheet per component, next to the component, or CSS Modules where the framework supports them. A CSS Module scopes class and animation names to the file, so the file name `*.module.css` is what turns scoping on in Next.js and Vite, and renaming it changes behavior (https://github.com/css-modules/css-modules, https://nextjs.org/docs/app/getting-started/css). In Next.js the order of CSS follows the order of imports, so keep the import order when moving style imports.

**The layout grid.** Page margin, gutter and content width are custom properties in the token file, set again inside media queries where the design changes them, so components read one name at every width: `padding-inline: var(--page-margin)`. Media queries cannot read custom properties, so the breakpoint widths, in rem, are listed in the token file's header and written the same way everywhere. `design-tokens.md` says what the grid holds and when columns belong in it.

**What to extract, and when.** A value repeated three or more times becomes a custom property. A group of declarations repeated across components becomes a shared class, or `composes` in CSS Modules.

**Keep specificity low.** Prefer single class selectors. `:where()` adds no specificity, and MDN recommends cascade layers and low specificity over `!important` (https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Specificity).

**Cascade layers for Level 3.** `@layer tokens, base, components, utilities;` fixes precedence by the order of that list, whatever the specificity or file order (https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@layer). Two cautions: unlayered styles beat every layer, so adding layers to part of a stylesheet changes which rule wins; and third-party CSS goes into a layer with `@import "lib.css" layer(name);`.

**Version-sensitive.** These depend on the project's browser targets, so check its browserslist or support policy: `@layer` (in all major browsers since March 2022), native nesting with `&` (since December 2023) and `@property` (since July 2024). Native nesting cannot build class names by concatenation the way Sass `&__child` does.
