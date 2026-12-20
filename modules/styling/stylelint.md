# Styling: Stylelint guardrail

Checked: 2026-12-19, against the MDN, CSS Modules, Sass (Dart Sass 2.1) and Tailwind CSS (3 and 4.3) pages linked below; the Stylelint section on 2026-12-20, against Stylelint 18.

Part of the styling module; `README.md` holds the rules shared by every approach.

## Hold the rule in place with Stylelint

"Every design value comes from the token source" is advice until a check enforces it. For CSS and SCSS projects, propose a Stylelint rule set under Keeping it organized in the report, and add it only when the developer agrees, since it adds dev dependencies (`npm install --save-dev stylelint stylelint-config-standard-scss`, or `stylelint-config-standard` without SCSS). It applies to component stylesheets only, so the token source itself may hold raw values:

```js
// stylelint.config.mjs
export default {
  extends: ["stylelint-config-standard-scss"],
  rules: {
    // Sizes in rem everywhere, the token source included; px only for
    // hairlines, outlines and blur radii.
    "unit-disallowed-list": [
      ["px"],
      {
        ignoreProperties: {
          px: ["/^border/", "/^outline/", "filter", "backdrop-filter"],
        },
      },
    ],
  },
  overrides: [
    { files: ["**/*.scss"], customSyntax: "postcss-scss" },
    {
      files: ["**/*.module.scss", "**/*.module.css"],
      rules: {
        "color-no-hex": true,
        "color-named": "never",
        "function-disallowed-list": ["rgb", "rgba", "hsl", "hsla"],
        "declaration-property-unit-disallowed-list": {
          "/^(margin|padding|gap|inset|top|right|bottom|left|font-size)/": [
            "px",
            "rem",
            "em",
          ],
          "/^(transition|animation)/": ["ms", "s"],
        },
      },
    },
  ],
};
```

- Add a `lint:css` script (`stylelint "**/*.{css,scss}"`) and list it with the project's other checks. Run it once before proposing it, and report how many existing lines it flags, so the developer knows the cost of switching it on.
- Check each rule's options on its page for the installed Stylelint version (https://stylelint.io/user-guide/rules); these were checked against Stylelint 18 on 2026-12-20, except the `ignoreProperties` option of `unit-disallowed-list`, added later and not yet checked.
- `unit-disallowed-list` also flags a wide border written in px; that border becomes rem too, since only hairlines stay in px.
- A stricter option is the `stylelint-declaration-strict-value` plugin, whose rule `scale-unlimited/declaration-strict-value` requires `var()` for the properties it lists (`"/color$/"`, `"z-index"`). Its support for the installed Stylelint version was not verified; check before proposing it.
- Stylelint does not read Tailwind classes in markup. In a Tailwind project, search the markup for arbitrary values (`-[`) instead, and report them with their location.
