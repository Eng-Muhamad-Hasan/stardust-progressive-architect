# Reporting: assessment, blueprint and report

Part of the Stardust Progressive Architect skill. SKILL.md says when to read this file.

## Communication

Write for a developer who may never have opened this code: short sentences, everyday words, and a technical term explained the first time it appears.

**Placement note** (New feature mode, before writing code; a line for each, leaving out those with nothing to say):

```text
Level: <the level chosen and why>
Files: <what is created or edited, and where>
Reused: <helpers, components and platform features the feature builds on>
Smaller option: <a smaller version that would meet the same need, when there is one; build what was asked>
Left out: <what was not asked for and is not built>
```

**Assessment** (before changes, and the whole output in Review mode):

```text
Stack: <framework and installed version>
Verdict: <one line: is the overall structure sound, with local problems, or is the structure itself the problem>
Current pattern: <by type, feature, route, package, or mixed>
Main problem: <one line>
Security findings: <listed before all others and numbered first, each with location and evidence; secret values never shown; "none found in this baseline check" if none>
Why it matters: <two to four lines on what organizing would change in the developer's daily work, with numbers counted from this code>
Repeated parts: <when the scope has pages or components: markup copied across pages, with the number of copies and where; "none found" after searching every page>
Working well: <what stays>
Findings: <the chosen scope only; numbered, in the three groups below; each in the form below>
Quick wins: <the chosen scope only; the numbers of up to three findings with high benefit, low effort and low risk; the place to start>
Deliberate: <things that look wrong but are intentional, left as they are, `shortcut:` comments included>
Blueprint: <MDXCN figures for the affected area: current tree, proposed tree, files changed; see below>
Open questions: <only if blocking, plus, when unused files were found: remove them, or move them outside the source folder?>
Not checked: <parts not read, checks that could not run, and any risk the developer should know; "nothing" if nothing>
```

**Findings.** Number them in one sequence, security findings first and then across the groups, so the developer can answer "fix 2 and 5". Leave out an empty group.

- **Must fix:** lost data, a bug, or a structure that blocks work today.
- **Should fix:** it costs time on typical changes, or hides mistakes: duplication, mixed responsibilities, layers nothing needs, risky logic with no test.
- **Nice to have:** naming, style and small gains.

Each finding in the first two groups takes this form, one or two short sentences per line. One line each is enough for the last group.

```text
2. **A new booking status means editing four files** (`src/bookings/status.ts:8`, and three more)
   - What this is: the list of statuses a booking can have, with their labels.
   - Concrete case: "on hold" was added to three of the copies, so the calendar shows those bookings as unknown.
   - Evidence: four copies of the list, lines compared; the calendar's copy has five entries and the others six.
   - Proposed change: keep the list in `src/bookings/status.ts` and import it in the other three. Effort small, risk low.
   - If left: the next status is missed somewhere again.
```

The concrete case is a real change, input or reader that the problem hurts. When none can be named, it is not a finding. Propose the smallest change that solves it.

**Blueprint.** Before changing any files, show the developer what will change, set against what exists now. A developer who can see the result can correct it before any file moves.

Draw the blueprint with MDXCN figures (https://www.mdxcn.dev), so every developer sees the same visual language in every project. MDXCN figures have two forms: React components for MDX pages, and plain-text figures in fenced code blocks that display anywhere. Before drawing, read `modules/reporting/blueprint.md` for which figure draws which part and for the exact syntax of both forms. If the MDXCN agent skill is installed in the environment, follow it for figure choice and exact output.

Choose the form from where the blueprint will be read:

| Where it will be read | Form |
|---|---|
| The reply, a terminal, a plan file, a pull-request description, a README, or any project that is not React | Plain-text figures in fenced code blocks |
| A React project with MDX and the MDXCN components installed, when the developer wants the blueprint kept as a page | An `.mdx` file using the `Graph…` components, in a docs location the developer agrees to |

The reply always carries the plain-text form, since that is what the developer reads first. MDXCN counts as installed when the project has its component folders (`registry/default/graph-*`, or an `@mdxcn` entry in `components.json`) and an `mdx-components` file. Installing it adds files and a dependency to the project, so propose it with the command from its documentation and install only when the developer agrees.

Rules for the blueprint:

- Draw a blueprint only when files would move, split or be created. When the verdict is to leave the structure as it is, write "none needed, no file moves" instead, and do not propose moves that contradict that verdict.
- Show the affected area only, and collapse everything unchanged into a count.
- Use at most two figures per section, with a sentence or two of prose between them. A typical blueprint has three sections: structure (the two trees), changes (the diff, and the table when needed), and why it matters (the slope).
- Keep figure titles short and uppercase and labels lowercase. File and folder names keep their exact case, because paths are case-sensitive.
- Use MDXCN's own figure output. Hand-drawn box art, SVG and other diagram formats are out, and frames stay unstyled.
- Paste the component form only into files that can import the components.
- When more than about five files will move, show the blueprint and wait for the developer's go-ahead before changing anything.
- Add a blueprint file to the repository only if the developer wants to keep it.
- After the work, update the blueprint to the actual result and point out anything that differs from the plan.
- When a figure's syntax could not be verified, fall back to an indented list and a Markdown table for that part, and say so.

**Explain why it is worth doing.** The developer decides whether to spend time on this, so show the benefit in terms of their own daily work, using facts counted from their code. For example: "Changing a checkout rule today means opening five files in four folders. After this change it is two files in one folder." Useful measures are:

- how many files and folders a typical change touches;
- how many places create the same client or repeat the same value;
- the size of the largest files, compared like with like: a formatter can double a line count, so format as its own step first and count from there, or say that formatting is part of the difference;
- how many steps it takes to follow a screen to its data.

Pair each benefit with its cost, meaning rough effort and risk, so the developer can weigh them. Leave out general statements such as "improves maintainability", which fit any project and tell this developer nothing. When the current structure is already good enough, or the gain is smaller than the cost, say so and recommend leaving it as it is.

Report at most 20 findings, with the number of smaller ones left out; security findings are always listed. Of the naming and style points, list at most five and give the rest as a count.

Back every finding with evidence: the path, and the search or command that shows it. "Duplicated" means the lines were compared. "Unused" means a search found no reference. When the developer says a flagged structure is intentional, record it under Deliberate and suggest a note in the project's instructions file, so later reviews do not raise it again. A `shortcut:` comment is a decision of the same kind: search for them (`git grep -nE "(shortcut|ponytail):"`), list those inside the scope under Deliberate, and say which ones name no condition for revisiting them.

**Report** (after changes):

```text
Changed: <files moved, split or created, with one-line roles>
Before and after: <the same measures used in the assessment, as they stand now, drawn as a slope figure>
Raw values left: <when styles were in scope: how many raw design values remain in component styles, by kind, with the search that counted them and why they stay>
Code edits: <anything beyond moves and import updates, with the reason; "none" if none>
Suggestions: <code that could be cleaner, left unchanged, with location and reason>
Decisions: <level chosen and the signal that justified it; trade-offs accepted; `shortcut:` comments added>
Verification: <commands run and results, the formatter included; pre-existing failures listed separately>
Docs consulted: <official pages and the version they cover; "unverified" where none could be reached>
Found, not fixed: <bugs and removal candidates, each with evidence>
Keeping it organized: <proposals only; see below>
Not done: <inside the scope: files left over the size threshold and why; temporary re-exports still in place>
Not checked: <what was not run or not read, and any risk the developer should know>
Outside this scope: <at most five observations, one line each, the rest as a count; none acted on>
```

**Keeping it organized.** A structure decays unless something holds it in place. After a restructure, propose these in the report and do them only when the developer agrees:

- A note in the project's instructions file (`AGENTS.md`, `CLAUDE.md` or the contributing guide) that states the convention now in use: where features live, when code moves to shared, and how files are named. Later work by people and by agents then follows it. Keep the note to a few lines, because that file is read at the start of every session and anything long or stale costs attention for no benefit.
- For styles, a Stylelint rule set that rejects raw design values in component stylesheets, as `modules/styling/stylelint.md` describes, so values stay in the token source the design system feeds.
- An import-boundary rule in the linter the project already uses, so that an import crossing a boundary the wrong way fails the check. If this needs a new linter plugin, say so, since that adds a dependency.
- One command each for build, test and lint, listed in the instructions file with what a healthy result looks like, when the project lacks them. Every later change, by a person or an agent, can then verify itself.
- A guardrail for any rule that must hold without exception. This skill is advisory: it makes a mistake unlikely, and nothing forces a session to follow it. A rule that must always hold needs something deterministic behind it, such as a permission rule that denies reading real env files, or a hook that blocks edits to test files during a restructure or to frozen and generated paths.
