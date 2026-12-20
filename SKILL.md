---
name: stardust-progressive-architect
description: Use when organizing or structuring code in a web or backend project - reviewing or auditing a codebase's structure; deciding where a new feature's files go; a file or feature that has grown hard to navigate; splitting a large file; shared folder versus feature folder; organizing CSS, SCSS or Tailwind styles, messy or duplicated stylesheets, or design tokens; organizing or updating third-party service integrations and SDK usage (payments, auth, analytics, backend platforms); organizing or improving API routes, controllers, handlers, backend services, or how the app calls its APIs; organizing environment variables, config or secrets handling, or checking a feature's security basics; any mention of architecture, folder structure, project organization, feature-based structure, clean architecture or layering. Not for one-line fixes, bug fixes that move no code, visual tweaks such as a color or margin, dependency upgrades, or everyday work on an endpoint, style or integration that raises no structure question.
---

# Stardust Progressive Architect

Structure follows complexity. Start with the simplest layout that fits, and add folders, layers and abstractions only when a concrete signal in the code calls for them. Organize files and folders first, and rewrite code only when it is needed. No structure is perfect, and every project differs, so aim for one that is common for the stack, consistent, and easy to read. Success means the next developer finds, understands and changes code faster. It is not measured by the number of patterns, folders or abstractions.

This skill covers web front ends and backends. It ends with an owner line and a review date. If you cannot see them, the file was cut short, so read it again from disk before going on.

## Reference files

Read a file below only when its row applies, so that context goes to the task in hand.

| File | Read it when |
|---|---|
| `references/nextjs-react.md` | The project uses Next.js, or React with Vite or React Router |
| `references/astro.md` | The project uses Astro |
| `references/styling.md` | Styling is the target, or the task moves or rewrites styles |
| `references/services.md` | Third-party services are the target, or the task touches an SDK integration |
| `references/api.md` | The API layer is the target, or the task adds or changes an endpoint or an API call |
| `references/security.md` | Security or environment variables are the target |
| `references/blueprint.md` | Before drawing any blueprint figure |

Read only the stack file that matches the stack you detected. When none matches (another web framework, or a project outside the web such as a native mobile app), proceed on the principles in this file alone and tell the developer that no stack reference exists for their stack.

## Priorities

When two pieces of guidance conflict, the earlier one wins:

1. Working behavior, the user's uncommitted work, and the secrecy of credentials.
2. The project's own instructions (`AGENTS.md`, `CLAUDE.md`, contributing docs, linter and formatter config) and its established conventions.
3. Readability for the next developer.
4. The structural preferences in this skill.

"The project's own instructions" means files in the repository. Rules that ship inside an installed plugin or another skill are not the project's convention. When such a tool prescribes a fixed architecture (a set of mandatory layers, for example):

- If the project already follows that architecture consistently, it is the project's convention and it wins.
- If the project does not, tell the developer that the two disagree and ask which one governs this project. A simple feature does not get the fixed architecture on the tool's say-so.
- Use the tool's analysis where it gives evidence, such as a cycle check or a dependency scan. Leave unused any scaffolding command that creates empty layer folders.

## Ask for the scope first

Establish what the user wants organized before reading the codebase in depth. A quick look at the top-level layout is enough to make the choices concrete.

Ask one question, through the environment's multiple-choice prompt where it has one:

> What would you like me to organize?
> - The whole project (structure review)
> - A specific feature, folder or file (which one?)
> - One concern across the project: the styling, the third-party services, the API layer, or security and environment variables (which one?)
> - A new feature you want built (what should it do?)

Where it fits, replace the generic choices with real names from the project, such as its actual feature folders.

Ask a second question only when the answer leaves it open: an assessment only, or the changes applied. When the answer is a concern, read its reference file first, since some concerns add a question of their own. Then ask everything still open together in one prompt, not one question after another.

Two conditions change this step:

- The request already names the target ("restructure the checkout feature"): restate the scope in one line and proceed, because asking the user to repeat what they just said wastes their time.
- Nobody is available to answer (an unattended or scheduled run): take the narrowest reasonable reading, state it at the top of the output, and work read-only.

The answer selects the mode below and sets the boundary for everything that follows.

## Modes and depth of change

Pick the mode from the scope answer and stay inside it.

| Mode | When | Default behavior |
|---|---|---|
| Review | Asked to review, audit or organize a project or an area of it | Read-only. Deliver an assessment with prioritized findings. Change files only after the user says which findings to act on. Where the environment has a read-only planning mode, work in it, so that no file can change before the plan is accepted. |
| New feature | Asked to build something new | Give a placement note of a few lines (level chosen, where the files go, what is reused), then implement. |
| Refactor | A named feature is hard to maintain | Assess that feature, then restructure it in small steps. |

Every change has one of three depths. Start at the first and go deeper only when the stated condition is met, because each depth is harder to review and riskier for working code.

1. **Organize (the default).** Move, rename and group files and folders, and update import paths to match. File contents stay otherwise untouched.
2. **Split.** Move existing blocks of code into new files without altering their logic. Do this when a signal in this skill calls for it, such as a file that mixes responsibilities.
3. **Rewrite.** Change how the code itself is written. Do this in two cases only: the developer asks for it, or the code has to change for the new structure to work.

When a rewrite is warranted:

- Follow the practices of the installed framework version (see Framework practices).
- Change the smallest amount that solves the problem, and keep behavior the same.
- Match the feature's real complexity. A simple feature gets simple code, and layers and abstractions come only with the Level 3 signals under Choosing a level.

Code that works but could be cleaner, noticed while organizing, goes into the report as a suggestion with its location and reason. Rewrite it after the developer agrees.

Outside New feature mode, add no new functionality.

In every mode, touch only the files the task needs. Problems noticed elsewhere go into the report as observations, because unrelated changes make a diff hard to review and put working code at risk.

## Analyze before proposing

Read, in this order:

- Manifests and lockfiles, to learn the stack and the installed versions.
- Project instructions and docs. Paths they mark as frozen, generated or owned by another team stay untouched, and are listed as such in the assessment.
- Any intent, spec or plan file the project keeps for the work in hand. Read it before proposing, and write the restructure plan in the same form if the project uses one.
- The top-level layout.
- Two or three existing features similar to the task.
- How state, data access and styling are handled today.
- Which test, lint, type-check and build commands exist.
- Which files change together. Version-control history shows files that are committed together again and again; when those files live far apart, they are strong candidates to sit together.
- How many files import each file that might move. A file with many importers is riskier to move than one with few.

Skip dependencies, build output and generated code. In a monorepo, work inside the package the task concerns and treat each package's conventions separately.

Assume an unfamiliar structure has a reason until the code shows otherwise. Note what already works well; those parts stay as they are.

Before proposing anything, name two things in one line each, because a recommendation that is not tied to a specific problem tends to turn into a template:

- **Current pattern:** grouped by file type, by feature, by route, by package, or mixed.
- **Main problem:** for example, one feature scattered across many folders, unclear ownership of shared code, a catch-all `utils` folder, inconsistent naming, or tangled imports.

## Choosing a level

The examples use React file names. The stack reference gives the equivalent layout for the detected stack.

```text
Level 1, flat: a handful of files in one feature folder.
features/profile/
  Profile.tsx
  ProfileForm.tsx
  profile.css

Level 2, grouped by role: create only the subfolders that have files to hold.
features/profile/
  components/
  hooks/
  services/

Level 3, layered: presentation, application, domain, infrastructure.
features/authentication/
  presentation/
  application/
  domain/
  infrastructure/
```

Move from Level 1 to Level 2 when any of these is true:

- The feature folder holds more than about six files and a newcomer could not tell their roles from the names.
- One file mixes UI with data fetching or business rules.
- The same logic appears in two or more files of the feature.

Move from Level 2 to Level 3 when at least two of these are true:

- Business rules need tests that run without UI or network.
- The feature talks to more than one data source or external service, or one that is likely to be replaced.
- The same logic is reached from several entry points (screen, background job, API route).
- The project already uses layers for features of similar weight.

Further rules:

- Moving up happens in place: move and split the existing code. Rewriting from scratch discards behavior that has already been tested in production.
- Level 3 can cover part of a feature. Layer the part that has the complex rules or the replaceable provider, and leave the simple parts at Level 2.
- Move a feature to Level 3 from the inside out, with every step leaving the checks passing: first pull the pure business rules into their own files and have the old code call them, then put data access behind them, then thin the screens and handlers. At Level 3, concrete implementations are wired together in one place.
- When a Level 3 move touches business rules that no test covers, propose tests that pin the current behavior first, and write them when the developer agrees. Without them there is nothing to prove the move changed nothing.
- Choose the target structure in this order:
  1. The project's own convention, when it has a consistent one. New features match it even where this skill would have chosen differently, and the report says so, because consistency across the codebase is worth more than a locally better layout.
  2. The most common convention for the stack, when the project has no consistent structure of its own. That means the layout in the framework's official documentation and starter template, and the naming its community uses. A developer joining the project should recognize the layout without a guide.
  3. The general levels in this section, when the stack has no settled convention.
- Name the convention being followed in the assessment, with a link to the documentation it comes from. An invented layout is never the target.
- Add a public entry file (`index.ts` or its equivalent) only when the project already uses them. In bundler-based web projects, barrel files can slow builds and enlarge bundles.
- Use one primary grouping rule per area: by feature, by route or by domain. Two rules mixed in the same area is a finding.
- Files whose name or location the framework reserves (route files, layouts, config, entry points) stay where the framework expects them. Organize around them.
- State where tests live for the area, following the project's existing convention (next to the source or in a parallel folder).
- Splitting a project into separate packages or a monorepo is justified by separate deployables or separate dependency sets, not by messiness. Propose it in the report and start it only when asked.

## Shared code and feature-owned code

- Code lives with the feature that owns it. Move it to a shared location when a second feature needs it, not in anticipation.
- Dependencies point one way. Features import from shared code. Shared code does not import from features. A feature imports from another feature only through that feature's public entry point.
- A `utils`, `helpers` or `shared` folder that collects unrelated code is a finding. Regroup its contents by what they are about, and give each group a name that says so.
- Follow the project's majority naming convention for each kind of file. Rename for consistency only inside the task's scope, and list other inconsistencies in the report.

## Security and environment variables

This baseline applies in every mode. The full check in `references/security.md` is for when security is the chosen target.

**Handling secrets while working.**

- Read variable names from the example env file and from the code. Leave real env files unopened, which rules out a command that prints their names with the values stripped, since one wrong pattern prints a secret (`git ls-files` shows whether one is tracked without reading it). Never print, log or copy a secret's value into a report, a plan file or a commit. That includes a key written in the code and a fallback default: name the file and line, not the value.
- A file that creates a service client or holds config may have a key written in it, so search it for key patterns (`key`, `secret`, `token`, `sk_`, `eyJ`) and show only the matching file and line number, instead of displaying the whole file. A filter meant to hide keys misses formats it was not written for.
- Security findings go at the top of every assessment and report, ahead of structural findings.

**Environment variables.**

- One config module reads the environment variables, checks at startup that the required ones are present, and exports them. The rest of the code imports from that module. Direct reads scattered across files are a finding and a signal to consolidate.
- Frameworks decide which variables reach the browser, usually by a naming prefix. Check the rule for the installed framework. A secret that reaches the client is a security finding.
- A secret written in the code, or a fallback value for a secret (such as a default used when the variable is missing), is a security finding.
- A real env file tracked by version control is a security finding. Report it and say that the exposed keys need rotating, because removing the file does not remove it from history. Leave history untouched.
- When a variable is added, add it to the example env file with a placeholder value.
- Renaming or removing a variable also requires a change in hosting and CI settings, so propose it in the report and do it only when asked.

**Any feature the skill writes or rewrites.**

- Check sign-in and permissions on the server for every protected action. Hiding a button in the UI is not a check.
- Validate input where it enters the system, and use the data layer's parameterized queries.
- Keep secrets and personal data out of logs, error messages, addresses and browser storage.
- Use the lowest-privilege key or client that does the job.
- Use the security mechanisms the framework or platform provides for sign-in, sessions and encryption. Hand-written versions of these are a finding.
- Leave the framework's built-in output escaping switched on.

When organizing existing code, a gap in any of these is reported as a security finding and fixed only when the developer asks, because the fix changes behavior.

**Say what this is.** This is a baseline check made while organizing code. It is not a security audit or a penetration test, and the report says so whenever security is discussed.

## File size

This check covers hand-written source files that contain logic, UI or styles.

When a file you are creating or editing passes about 150 lines, check whether it holds more than one responsibility. If it does, split it along that boundary. If it is one cohesive thing (a long form, a route table, a state machine), leave it whole and say so in the report. For files outside the task's scope, list the oversized ones in the report and leave them unchanged.

Length is not the only signal. Check a file of any size when its name is generic (`utils`, `helpers`, `misc`) and its contents are unrelated, or when comment banners divide it into sections. Both usually mark separate responsibilities.

Fragmentation is a finding too. A file that only re-exports another, or several tiny files that are always read and changed together, make code harder to follow, and merging them is a valid organizing step. When splitting, every new file has to stand as one responsibility with a name that says what it is.

## Framework practices

- Take the framework version from the manifest. Use patterns that version supports and that the project already uses.
- Consult the official documentation for the installed major version in three cases: before using an API not yet seen in this codebase, before using an API known to differ between versions, and before recommending something as current best practice.
- When documentation cannot be reached, label the recommendation as unverified.
- Dependency upgrades and new dependencies are proposals for the report. Make them only when asked.

## Changing code safely

1. Run `git status`. If files you would touch have uncommitted changes, stop and ask. Before a large move, also check for open branches and pull requests that touch the affected files, where the tools allow, and tell the developer: moved files cause merge conflicts for teammates, so timing matters.
2. Run the project's existing tests, linter and type checker before changing anything, and record what already fails. Without this baseline, later failures cannot be attributed.
3. Before moving or renaming a file, search for its path and name as text. Look in config (path aliases, test-runner mappings, build globs such as Tailwind content paths), mocks that name a module path, dynamic imports, CI and container files, and docs. The type checker does not catch these string references.
4. Keep structural changes (moves, renames, splits) separate from behavior changes. Move files with the version-control move command so history follows them, and update imports and the string references from step 3 in the same step.
5. Move the files with the fewest importers first and the most-imported files last, so that early steps are small and easy to check. When a move has too many importers to land in one step, leave a temporary re-export at the old path, finish the move, and remove the re-export in a later step. List any that remain in the report.
6. Rerun the checks after each step. Report new failures and pre-existing failures separately.
7. Treat the tests as the proof that behavior did not change. Update only their import paths and their location. If a test still fails once its import paths are updated, stop and report the failure and its cause, leaving the test and the code under it as they are: editing the test would rewrite the proof, and editing the code to satisfy it would hide a behavior change inside a move.
8. Check for circular dependencies with a dependency-analysis tool when the project or environment provides one. Otherwise inspect the imports of the files you moved.
9. When the project has no tests, say so, take smaller steps, and verify with the type checker, the build, and a run of the affected path where possible.
10. Delete no files while organizing. List files that appear unused as removal candidates, with the search that suggests it.
11. Report bugs found along the way first and separately. Fix them only when asked, so that a move and a fix never hide in the same change.
12. Leave committing, pushing and branch operations to the user unless asked. Recommend one restructure per branch and per pull request, kept apart from feature work, with the blueprint as the pull-request description and a statement that behavior is unchanged. A pull request that only moves files is quick to review; one that mixes moves with changes is not.
13. Report a check as passing only after running it, and include the last lines of its output, so the evidence comes from the toolchain.
14. For work that touches screens, take a screenshot of each affected screen before and after, where a browser or preview tool is available, and compare them.
15. For a restructure that needed the developer's go-ahead, finish with an independent check where the environment supports helper agents: a helper with a fresh context compares the result with the blueprint, runs the checks and reports only. It fixes nothing, so its verdict is not shaped by the assumptions that produced the change.

**Formatting.** Format every file the work created or edited with Prettier before that step's checks run, so changed code leaves in one consistent style. Use the project's own Prettier version and config when it has them (`npx prettier --write <files>`). When Prettier is not installed, `npx` would download it, so ask first, and propose adding it as a dev dependency in the report. When the project configures a different formatter (Biome, dprint, or ESLint style rules), use that one instead and say so, because two formatters keep rewriting each other's output. Format only the files the task touched, never the whole project. When formatting rewrites lines the change itself did not touch, as in a moved file whose only edit is an import path, make the reformat its own step, so a reviewer can tell the move from the restyle.

**Long restructures.** When the plan has more than about eight steps, or will not finish in one session, write it to a plan file in a location the developer agrees to. The plan names the files that change, the order of work, the risks (what the change could break and which step is riskiest) and the proof (the check that shows each step worked). Write it so that an engineer who never saw the conversation could carry it out. Give each step a done condition and tick it off once verified, so the work can resume after an interruption without relying on memory. Make the independent check from step 15 the plan's last step, so a later session still runs it. When the work departs from the plan, update the plan in the same step. Re-check each step against the current code before doing it, since earlier steps move things. Tell the developer the file exists so they can keep or delete it.

## Communication

Scale the write-up to the task. A one-file change needs two sentences, not a report.

**Assessment** (before changes, and the whole output in Review mode):

```text
Stack: <framework and installed version>
Verdict: <one line: is the overall structure sound, with local problems, or is the structure itself the problem>
Current pattern: <by type, feature, route, package, or mixed>
Main problem: <one line>
Security findings: <listed before all others, each with location and evidence; secret values never shown; "none found in this baseline check" if none>
Why it matters: <two to four lines on what organizing would change in the developer's daily work, with numbers counted from this code>
Working well: <what stays>
Findings: <ordered by impact; each with location, evidence, problem, proposed change, benefit, effort, risk>
Quick wins: <up to three findings with high benefit, low effort and low risk; the place to start>
Deliberate: <things that look wrong but are intentional, left as they are>
Blueprint: <MDXCN figures for the affected area: current tree, proposed tree, files changed; see below>
Open questions: <only if blocking>
```

**Blueprint.** Before changing any files, show the developer what will change, set against what exists now. A developer who can see the result can correct it before any file moves.

Draw the blueprint with MDXCN figures (https://www.mdxcn.dev), so every developer sees the same visual language in every project. MDXCN figures have two forms: React components for MDX pages, and plain-text figures in fenced code blocks that display anywhere. Before drawing, read `references/blueprint.md` for which figure draws which part and for the exact syntax of both forms. If the MDXCN agent skill is installed in the environment, follow it for figure choice and exact output.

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
- the size of the largest files;
- how many steps it takes to follow a screen to its data.

Pair each benefit with its cost, meaning rough effort and risk, so the developer can weigh them. Leave out general statements such as "improves maintainability", which fit any project and tell this developer nothing. When the current structure is already good enough, or the gain is smaller than the cost, say so and recommend leaving it as it is.

Rank findings so the developer's attention goes to the ones that matter. A finding is important when it costs developers time, hides a bug or a security gap, or blocks a change. Naming and style points are minor: list at most five of them and give the rest as a count.

Back every finding with evidence: the path, and the search or command that shows it. "Duplicated" means the lines were compared. "Unused" means a search found no reference. When the developer says a flagged structure is intentional, record it under Deliberate and suggest a note in the project's instructions file, so later reviews do not raise it again.

**Report** (after changes):

```text
Changed: <files moved, split or created, with one-line roles>
Before and after: <the same measures used in the assessment, as they stand now, drawn as a slope figure>
Code edits: <anything beyond moves and import updates, with the reason; "none" if none>
Suggestions: <code that could be cleaner, left unchanged, with location and reason>
Decisions: <level chosen and the signal that justified it; trade-offs accepted>
Verification: <commands run and results, the formatter included; pre-existing failures listed separately>
Docs consulted: <official pages and the version they cover; "unverified" where none could be reached>
Found, not fixed: <bugs and removal candidates, each with evidence>
Keeping it organized: <proposals only; see below>
Not done: <observations outside scope; files left over the size threshold and why; temporary re-exports still in place>
```

**Keeping it organized.** A structure decays unless something holds it in place. After a restructure, propose these in the report and do them only when the developer agrees:

- A note in the project's instructions file (`AGENTS.md`, `CLAUDE.md` or the contributing guide) that states the convention now in use: where features live, when code moves to shared, and how files are named. Later work by people and by agents then follows it. Keep the note to a few lines, because that file is read at the start of every session and anything long or stale costs attention for no benefit.
- An import-boundary rule in the linter the project already uses, so that an import crossing a boundary the wrong way fails the check. If this needs a new linter plugin, say so, since that adds a dependency.
- One command each for build, test and lint, listed in the instructions file with what a healthy result looks like, when the project lacks them. Every later change, by a person or an agent, can then verify itself.
- A guardrail for any rule that must hold without exception. This skill is advisory: it makes a mistake unlikely, and nothing forces a session to follow it. A rule that must always hold needs something deterministic behind it, such as a permission rule that denies reading real env files, or a hook that blocks edits to test files during a restructure or to frozen and generated paths.

After the opening scope question, ask the user only when an ambiguity changes the structure, when a public API or visible behavior would change, or when an action is destructive or hard to reverse. Decide ordinary implementation details without asking.

---

Rerun the cases in `evals/` after any change to this skill, after a change of model, and after adding a case for something the skill got wrong on a real project.

Owner: Mohamad Hasan
Last reviewed: 2026-12-20
