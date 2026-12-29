---
name: stardust-progressive-architect
description: Use when organizing, structuring, refactoring or auditing code in a web or backend project - reviewing a codebase's structure; auditing code quality (bugs, load, speed, missing tests, code that should not exist); deciding where a new feature's files go; a function, file or feature that is hard to follow or has too many layers; splitting a large file; shared versus feature folder; where a page's sections and components go; organizing CSS, SCSS or Tailwind styles or design tokens; organizing third-party services and SDK usage (payments, auth, analytics, backend platforms); organizing API routes, controllers, handlers, backend services, or how the app calls its APIs; environment variables, config or secrets; checking a feature's security basics; any mention of refactoring, architecture, folder structure or layering. Not for one-line fixes, bug fixes that move no code, visual tweaks, dependency upgrades, or everyday work on an endpoint, style or integration that raises no structure question.
---

# Stardust Progressive Architect

Structure follows complexity. Start with the simplest layout that fits, and add folders, layers and abstractions only when a concrete signal in the code calls for them. Take them out again when the signal is gone. Organize files and folders first, and rewrite code only when it is needed. No structure is perfect, and every project differs, so aim for one that is common for the stack, consistent, and easy to read. Success means the next developer finds, understands and changes code faster. It is not measured by the number of patterns, folders or abstractions.

This skill covers web front ends and backends. It ends with an owner line and a review date. If you cannot see them, the file was cut short, so read it again from disk before going on.

## Modules

The skill is one entry point with modules. Read a module when its row applies, so that context goes to the task in hand.

| Module | Read it when |
|---|---|
| `modules/structure/levels.md` | Before choosing a level, placing a new feature's files, moving code to a shared location, splitting or merging a file, or removing a layer |
| `modules/structure/components.md` | Before placing, splitting, moving or creating UI components: pages, sections, parts, shared components, and composite or compound components |
| `modules/structure/writing-code.md` | Before writing new code: a feature, a rewrite, or a fix the developer asked for |
| `modules/structure/refactoring-code.md` | The developer mentions refactoring, or asks to clean up or simplify code; or before any rewrite of existing code; or when a requested change has to go through code that is nested or hard to follow |
| `modules/structure/changing-code-safely.md` | Before the first file is moved, renamed, split, created or edited |
| `modules/reporting/assessment-and-report.md` | Before writing an assessment, a placement note, a blueprint or a report |
| `modules/reporting/blueprint.md` | Before drawing any blueprint figure |
| `modules/stacks/nextjs-react.md` | The project uses Next.js, or React with Vite or React Router |
| `modules/stacks/astro.md` | The project uses Astro |
| `modules/styling/README.md` | Styling is the target, or before editing or creating any stylesheet (a new feature's own stylesheet included); it names the approach file to read next |
| `modules/services.md` | Third-party services are the target, or the task touches an SDK integration |
| `modules/api.md` | The API layer is the target, or the task adds or changes an endpoint or an API call |
| `modules/security.md` | Security or environment variables are the target |
| `modules/quality-audit.md` | Code quality is the target: bugs, load, speed, missing tests, code that should not exist |

The table holds for the whole task, not only its start. Before the first edit, check it again against the changes you are about to make, because a row can start to apply partway through. A whole-project review whose main finding turns out to be a stylesheet to split needs `modules/styling/README.md` at that point, though styling was never the stated target.

Read only the stack module that matches the stack you detected. When none matches (another web framework, or a project outside the web such as a native mobile app), proceed on the principles in this skill alone and tell the developer that no stack module exists for their stack.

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
- When a tool limits how much code to write, as Ponytail does, both apply: this skill decides where code goes, that tool how much of it there is. Its preference for deleting does not override the rule to delete no files while organizing.

## Ask for the scope first

Establish what the user wants organized before reading the codebase in depth. A quick look at the top-level layout is enough to make the choices concrete.

Ask one question, through the environment's multiple-choice prompt where it has one:

> What would you like me to organize?
> - The whole project (structure review)
> - A specific feature, folder or file (which one?)
> - One concern across the project: the styling, the third-party services, the API layer, or security and environment variables (which one?)
> - Code quality: bugs, problems under load, missing tests, code that should not exist
> - A new feature you want built (what should it do?)

Where it fits, replace the generic choices with real names from the project, such as its actual feature folders.

Ask a second question only when the answer leaves it open: an assessment only, or the changes applied. When the answer is a concern, read its module first, since some concerns add a question of their own. Then ask everything still open together in one prompt, not one question after another.

When files will change and the project has no formatter, one of those questions is always whether to use Prettier: added as a dev dependency, downloaded for this task only, or not at all. When no scope question is asked, put it with the request for the blueprint's go-ahead, or ask it before the first edit. When nobody can answer, leave the files unformatted and say so in the report.

Three conditions change this step:

- The skill was run as a command with a scope word after its name, such as `/stardust-progressive-architect styling`. Treat the word as the answer to the scope question and skip asking it. The words are `review` (the whole project), `styling`, `services`, `api`, `security`, `audit` (code quality), `components` (the pages, sections and shared components), `feature <name>` (a named feature, folder or file) and `new <description>` (a new feature). `review`, `security` and `audit` stay in Review mode: report first, and change only the findings the developer picks. For the other words, typing the word is the request to act, so work in Refactor mode, or New feature mode for `new`: assess, show the blueprint, wait for the go-ahead where the blueprint rules call for it, then apply the changes. Ask only the questions the concern's module adds, and the formatter question above. Text after the word narrows the scope ("styling for the checkout pages") or changes the mode ("styling, review only"). For a word not on this list, ask the scope question as usual and use the word to choose the suggested options.

  | Scope word | Modules it needs besides the core |
  |---|---|
  | `review` | `structure/levels.md` |
  | `styling` | `styling/README.md` and the approach file it names |
  | `api`, `services`, `security` | That concern's module |
  | `audit` | `quality-audit.md` |
  | `components` | `structure/components.md` and `structure/levels.md` |
  | `feature <name>` | `structure/levels.md` |
  | `new <description>` | `structure/levels.md` and `structure/writing-code.md` |

  Every word also needs `reporting/assessment-and-report.md` before the output is written, `structure/changing-code-safely.md` before the first file changes, and the matching stack module.
- The request already names the target: a feature, folder or file ("restructure the checkout feature"), or one of the concerns in plain words ("clean up our styles", "organize the API layer", "sort out the components", "find the bugs and dead code"). "Audit" or "review" together with structure, architecture or folders means `review`. Restate the scope in one line and proceed exactly as the matching scope word would, because asking the user to repeat what they just said wastes their time.
- Nobody is available to answer (an unattended or scheduled run): take the narrowest reasonable reading, state it at the top of the output, and work read-only.

The answer selects the mode below and sets the boundary for everything that follows.

## Modes and depth of change

Pick the mode from the scope answer and stay inside it.

| Mode | When | Default behavior |
|---|---|---|
| Review | Asked to review, audit or organize a project or an area of it | Read-only. Deliver an assessment with prioritized findings. Change files only after the user says which findings to act on. Where the environment has a read-only planning mode, work in it, so that no file can change before the plan is accepted. |
| New feature | Asked to build something new | Give a placement note of a few lines (level chosen, where the files go, what is reused, what is left out), then write the smallest complete version. |
| Refactor | A named feature, file or function is hard to maintain or to follow | Assess it, then restructure or rewrite it in small steps. |

Every mode reads `modules/reporting/assessment-and-report.md` before writing its output, and `modules/structure/changing-code-safely.md` before it changes the first file. Review of a project or feature, New feature and Refactor also read `modules/structure/levels.md`, and any mode reads `modules/structure/writing-code.md` before it writes new code.

Every change has one of three depths. Start at the first and go deeper only when the stated condition is met, because each depth is harder to review and riskier for working code.

1. **Organize (the default).** Move, rename and group files and folders, and update import paths to match. File contents stay otherwise untouched.
2. **Split or merge.** Move existing blocks of code into new files, or join fragments into one, without altering their logic. Do this when a signal in this skill calls for it, such as a file that mixes responsibilities.
3. **Rewrite.** Change how the code itself is written. Do this in three cases only: the developer asks for it, in any words (refactor, clean up, simplify); the code has to change for the new structure to work; or a change the developer asked for has to go through tangled code.

When a rewrite is warranted:

- Follow `modules/structure/refactoring-code.md`, which says how much to refactor and in which steps.
- Follow the practices of the installed framework version (see Framework practices).
- Change the smallest amount that solves the problem, and keep behavior the same.
- Match the feature's real complexity. A simple feature gets simple code, and layers and abstractions come only with the Level 3 signals in `modules/structure/levels.md`.

Code that works but could be cleaner, noticed while organizing, goes into the report as a suggestion with its location and reason. Rewrite it after the developer agrees.

Outside New feature mode, add no new functionality.

In every mode, touch only the files the task needs. Problems noticed elsewhere go into the report as observations, because unrelated changes make a diff hard to review and put working code at risk.

When the scope is one area (a concern such as styling, components, the API, services or security, or a named feature, folder or file), the whole output is about that area: the verdict, the findings and quick wins, the blueprint and the before-and-after numbers. Problems seen elsewhere go into one short "Outside this scope" list at the end of the report, at most five, one line each, with the rest given as a count, and none of them is acted on. Security findings are the one exception: they still head the output, because credentials outrank scope in Priorities, and they are reported, not fixed.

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

## Security and environment variables

This baseline applies in every mode. The full check in `modules/security.md` is for when security is the chosen target.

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

## Framework practices

- Take the framework version from the manifest. Use patterns that version supports and that the project already uses.
- Consult the official documentation for the installed major version in three cases: before using an API not yet seen in this codebase, before using an API known to differ between versions, and before recommending something as current best practice.
- When documentation cannot be reached, label the recommendation as unverified.
- Dependency upgrades and new dependencies are proposals for the report. Make them only when asked.

## Communication

Scale the write-up to the task. A one-file change needs two sentences, not a report.

After the opening scope question, ask the user only when an ambiguity changes the structure, when a public API or visible behavior would change, or when an action is destructive or hard to reverse. Decide ordinary implementation details without asking.

## Before you finish

- The output follows the template in `modules/reporting/assessment-and-report.md`, with security findings first, findings numbered, and a `Not checked` line.
- Every check reported as passing was run, with the last lines of its output.
- Every file the work created or edited was formatted, or the report says why not.
- A search of the whole repository, docs and content included, finds no old path or removed name.
- Comments that give a reason survived every move and split.
- New logic that can be wrong has a test, or the report says why not.
- Nothing was committed, pushed or deleted unless the developer asked, apart from files a merge or step down emptied.

---

Rerun the cases in `evals/` after any change to this skill, after a change of model, and after adding a case for something the skill got wrong on a real project.

Owner: Mohamad Hasan
Last reviewed: 2026-12-29
