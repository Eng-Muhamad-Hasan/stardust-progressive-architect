# Styling: Tailwind

Checked: 2026-12-19, against the MDN, CSS Modules, Sass (Dart Sass 2.1) and Tailwind CSS (3 and 4.3) pages linked below; the Stylelint section on 2026-12-20, against Stylelint 18.

Part of the styling module; `README.md` holds the rules shared by every approach.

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
