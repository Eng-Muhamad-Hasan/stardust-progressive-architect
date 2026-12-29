# Quality audit

Checked: 2026-12-22, against the Next.js production checklist and the React, MDN and Stripe pages linked below; the Firestore transactions page on 2026-12-29.

Code quality is a target the user can choose with the `audit` scope word. It answers "what will go wrong here, and what should not exist", where `review` answers "is this code in the right place". It is handled in Review mode: report first, change nothing, then fix only the findings the developer picks.

- Structure gets one line in the verdict. When the structure is the bigger problem, say so and suggest `review`.
- Security uses the baseline in SKILL.md. Suggest `security` when the developer wants the full list in `modules/security.md`.
- "Audit my changes" narrows the target to the uncommitted changes, or the last commit when there are none. Read the callers of every changed function as well, because a change can break code it does not touch.

## Map first

1. Read the project's docs, its deploy and build config, the dependency list, the entry points (pages, route handlers, server functions, jobs) and the tests.
2. State the load you assumed, and where it comes from: one person running a script, or many users and server processes at once. Load findings are judged against it.
3. Follow the main flows from end to end: where data comes in, what is stored, what goes out. Read those paths fully, starting with money, sign-in, writes, and input from users.
4. In a large project, go deep where a mistake costs the most instead of skimming every file. Name the parts you did not read under `Not checked`.

## Look for, in this order

| Kind | What it is | Typical in web projects |
| --- | --- | --- |
| Bug | A wrong result, a crash, or a missed edge case | A form accepts a value that the server rejects, because each has its own copy of the rule; a date compared in UTC but shown in local time; a slow response overwriting a newer one because the Effect that fetched it has no cleanup (https://react.dev/learn/you-might-not-need-an-effect) |
| Risk | A security gap or lost data | Every item in SKILL.md's security baseline; a write that can stop halfway and is never finished on retry; an error caught and ignored |
| Load | Right for one user, wrong for many | Checking a value and then writing it in a second step, so two people book the last seat at the same moment; a number read, changed in code and written back, so one of two changes made at once is lost; a webhook that repeats its work when the same event arrives twice, which Stripe says can happen (https://docs.stripe.com/webhooks); one query per list item; a list endpoint with no limit; state kept in a server process |
| Missing test | Risky logic with no test that fails when it breaks | Money, dates, permissions, parsers and data writes. One good test per rule, not a coverage number |
| Speed | Slow enough for a user to notice | Independent requests awaited one after another; `'use client'` high in the tree, so a large branch ships to the browser; a Server Component calling the project's own route handler (https://nextjs.org/docs/app/guides/production-checklist) |
| Accessibility | Someone cannot use it | A clickable `div`; an input with no label; a dialog that does not move focus or close on Escape; an icon button with no name |
| Should not exist | Code that costs reading and gives nothing | Dead code and options nobody sets; a second copy of an existing helper; a hand-built version of what the platform or an installed dependency does; near-copies that must change together; the step-down signals in `modules/structure/levels.md` |

For load, go through every write that follows a read of the same record, and ask what happens when two of them run at once. After finding a problem, search for the same pattern in the rest of the project and name every place in that finding, since a fix in one place leaves the others broken.

When code is hard to follow, name the signal from `modules/structure/refactoring-code.md` and its fix, and give the concrete case as for any other finding.

At every limit in the code, try the values just below and just above it. When the same rule exists in two places, compare the lines, since a difference between them is often the bug.

## Check before reporting

- Every finding needs a concrete case: this input or situation leads to this wrong result. With no case, it is not a finding.
- Read the lines again and confirm: the caller exists, the value can really be empty, the code really is unused. "Unused" takes a search of the whole project, including tests, config, and names used as strings.
- A `shortcut:` comment that names its limit is a decision, not a finding, unless the assumed load already crosses that limit. List the ones that name no upgrade condition, since nobody will know when to revisit them.
- Propose the smallest fix that works, and prefer one that removes code. A finding is not a reason to add a layer, a framework or a setting.
- Leave out matters of taste and anything phrased as "consider".
- Run the project's own tests and type checker when they are available, and report what they show. Run nothing that writes to production data, sends mail or charges money.

## Output

Use the assessment template in `modules/reporting/assessment-and-report.md` with its numbered findings, and make these changes:

- Start with `What this project does:` in two or three plain sentences, and the load assumed.
- Leave out `Current pattern`, `Main problem` and `Blueprint`, which describe structure.
- Report at most 20 findings, and give the number of smaller ones left out. Security findings are never left out.
- After the findings, add `Could be removed:` with the lines, files and dependencies counted from the "should not exist" findings. Count them in the code, and do not estimate.
- When nothing is wrong, say so in one line, and say what was checked.

## Fixing what the developer picks

A fix changes behavior, so it is never mixed with a move. Read `modules/structure/changing-code-safely.md` first (step 11 covers fixes), and `modules/structure/writing-code.md` for the size of the fix and the test it leaves behind.

A fix that adds a retry or a transaction can run its code twice, so check that a second run does no harm. Firestore, for example, may call a transaction function more than once (https://firebase.google.com/docs/firestore/manage-data/transactions). Create the record's ID before the callback, so a repeat writes the same record and not a second one, and send mail or call other services after it.

---

The order of checks and the rule that every finding needs a concrete case are adapted from Ponytail by Dietrich Gebert (MIT licence, https://github.com/DietrichGebert/ponytail).
