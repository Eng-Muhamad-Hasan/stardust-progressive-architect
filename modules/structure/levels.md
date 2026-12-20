# Structure: levels, shared code and file size

Part of the Stardust Progressive Architect skill. SKILL.md says when to read this file.

## Choosing a level

How a page's UI splits into sections, parts and shared components, and where each lives, is in `components.md`. The levels below cover features and their logic.

The examples use React file names. The stack module gives the equivalent layout for the detected stack.

```text
Level 1, flat: a handful of files in one feature folder.
features/profile/
  profile.tsx
  profile-form.tsx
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
- Follow the project's majority naming convention for each kind of file. With no majority, name files and folders in lowercase kebab-case (`profile-form.tsx`), as `components.md` describes. Rename for consistency only inside the task's scope, and list other inconsistencies in the report.

## File size

This check covers hand-written source files that contain logic, UI or styles.

When a file you are creating or editing passes about 150 lines, check whether it holds more than one responsibility. If it does, split it along that boundary. If it is one cohesive thing (a long form, a route table, a state machine), leave it whole and say so in the report. For files outside the task's scope, list the oversized ones in the report and leave them unchanged.

Length is not the only signal. Check a file of any size when its name is generic (`utils`, `helpers`, `misc`) and its contents are unrelated, or when comment banners divide it into sections. Both usually mark separate responsibilities.

Fragmentation is a finding too. A file that only re-exports another, or several tiny files that are always read and changed together, make code harder to follow, and merging them is a valid organizing step. When splitting, every new file has to stand as one responsibility with a name that says what it is.
