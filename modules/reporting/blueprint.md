# Blueprint figures (MDXCN)

Checked: 2026-12-19, against https://www.mdxcn.dev/docs (grammar, each component page, llms.txt).
If the MDXCN agent skill is installed, it takes precedence over this file.

## Which figure draws which part

| Part of the blueprint | Figure (component) | Markdown children |
|---|---|---|
| Current structure | tree (`GraphTree`), titled CURRENT | Nested list of the affected area only. Bold each entry that will change, action after an em dash: `- **helpers.ts** — splits`. |
| Proposed structure | tree, titled PROPOSED | Bold each new or moved entry, origin after the em dash: `— from utils/helpers.ts`. |
| Files changed | diff (`GraphDiff`), titled FILES CHANGED | One row per file: `- ~~old/path~~ new/path` for a move or rename, `- path: +new`, `- path: -removed`, `- path: kept`. A bold total row closes it. |
| Reasons | table (`GraphTable`) | A Markdown table: from, to, action, reason. Only when the diff does not make the reasons obvious. |
| Why it matters | slope (`GraphSlope`, props `fromLabel`, `toLabel`) | `- measure: before → after`, one row per measure. |
| A choice between two structures | compare (`GraphCompare`, prop `accent`) or decision (`Decision`, props `status`, `date`) | Compare: a table with the options as columns; `yes` and `no` draw ✓ and –. Decision: `- **chosen** — why`, `- *rejected* — why`. |
| Plan and progress of a long restructure | check (`GraphCheck`) | `- [x] verified step`, `- [ ] open step — note`. |
| Security findings | callout (`Callout`, prop `type="warning"`) | Location and evidence as prose. Never a secret's value. |
| Environment variable inventory | env (`Env`) | A fenced `.env` block with placeholder values only. A comment above a key describes it; "Required." in the comment marks it. |
| Endpoint inventory | endpoint (`Endpoint`) for one route, table for many | First line `METHOD /path`, one sentence (handler, sign-in requirement), then a parameter table where a bold name means required. |
| Request path before and after | flow (`GraphFlow`) | One line per path: `handler → **service** → data`. |

## The two forms

**MDX form.** The tag, a blank line, the Markdown children, a blank line, the closing tag. Each component is imported from `@/registry/default/<slug>/<slug>` (`graph-tree/graph-tree`, `decision/decision`) and registered once in the project's `mdx-components` file. Use it only in files that can import the components.

**Plain-text form.** The official fence, for replies, terminals, plan files, pull-request descriptions, READMEs and every non-React project. Swap the labels and keep the frame: `+` corners, dashed edges, ` [ TITLE ] ` centred on the top edge, one empty row inside the top and the bottom edge, and every row padded to the same width (50 characters inside the frame, wider only when a row needs it). Bold does not show in plain text, so the note after the em dash, drawn as a second column, is what marks a changed entry.

**Flow has no official plain-text form.** In plain text, write the request path as an indented list, one path per line with `→` between the steps, and say that this figure has no text form.

## MDX form: the trees and the slope

```mdx
<GraphTree title="CURRENT">

- src
  - components
    - **CheckoutForm.tsx** — moves
    - Button.tsx
  - utils
    - **helpers.ts** — splits
  - 14 unchanged files

</GraphTree>

<GraphTree title="PROPOSED">

- src
  - features
    - checkout
      - **CheckoutForm.tsx** — from components
      - **price.ts** — new, from utils/helpers.ts
  - components
    - Button.tsx
  - utils
    - **dates.ts** — new, from helpers.ts
  - 14 unchanged files

</GraphTree>

<GraphSlope title="WHY IT MATTERS" fromLabel="now" toLabel="after">

- files opened to change a checkout rule: 5 → 2
- folders involved: 4 → 1

</GraphSlope>
```

## Plain-text form: one fence per figure

In order: tree, diff, slope, table, compare, decision, check, callout, env, endpoint.

```
+------------------ [ CURRENT ] -------------------+
|                                                  |
| src                                              |
| ├─ components                                    |
| │  ├─ CheckoutForm.tsx  moves                    |
| │  └─ Button.tsx                                 |
| ├─ utils                                         |
| │  └─ helpers.ts        splits                   |
| └─ 14 unchanged files                            |
|                                                  |
+--------------------------------------------------+
```

```
+--------------- [ FILES CHANGED ] ----------------+
|                                                  |
| - components/CheckoutForm.tsx                    |
| + features/checkout/CheckoutForm.tsx             |
| + features/checkout/price.ts           new       |
|   components/Button.tsx               kept       |
| ------------------------------------------       |
|   total: 1 moved, 1 new, 15 kept                 |
|                                                  |
+--------------------------------------------------+
```

```
+----------------- [ WHY IT MATTERS ] ------------------+
|                                                       |
|                                         now     after |
| files opened to change a checkout rule    5  →      2 |
| folders involved                          4  →      1 |
|                                                       |
+-------------------------------------------------------+
```

```
+--------------------------- [ REASONS ] ----------------------------+
|                                                                    |
| from             | to                | action | reason             |
| -----------------+-------------------+--------+------------------- |
| utils/helpers.ts | checkout/price.ts | split  | pricing rules only |
|                                                                    |
+--------------------------------------------------------------------+
```

```
+------------------ [ OPTIONS ] -------------------+
|                                                  |
|                     | by feature | by route      |
| --------------------+------------+---------      |
| matches the project |          ✓ |        –      |
| files moved         |         12 |       31      |
|                                                  |
+--------------------------------------------------+
```

```
+------------------- [ LAYOUT ] -------------------+
|                                                  |
| proposed  Dec 19                                 |
|                                                  |
| ●  by feature  matches the existing folders      |
| ×  by route    moves 31 files for no gain        |
|                                                  |
+--------------------------------------------------+
```

```
+-------------------- [ PLAN ] --------------------+
|                                                  |
| [x]  move checkout components                    |
| [ ]  split helpers.ts  riskiest step             |
|                                                  |
+--------------------------------------------------+
```

```
+--------------------- [ WARNING ] ---------------------+
|                                                       |
| !  src/utils/refunds.ts:12 holds a hard-coded payment |
|    key. Rotate it; the value is not shown here.       |
|                                                       |
+-------------------------------------------------------+
```

```
+-------------------- [ .ENV ] --------------------+
|                                                  |
| *  STRIPE_SECRET_KEY  sk_test_your_key           |
|    Server only.                                  |
|                                                  |
|    ANALYTICS_ID       —                          |
|    Leave empty to turn analytics off             |
|                                                  |
| * required                                       |
|                                                  |
+--------------------------------------------------+
```

```
+--------------------- [ ENDPOINT ] ----------------------+
|                                                         |
| PUT  /api/profile                                       |
| Handler src/app/api/profile/route.ts. No sign-in check. |
|                                                         |
| *  name  string  Display name                           |
|                                                         |
+---------------------------------------------------------+
```
