# Refactoring code: clearer inside, same results

Part of the Stardust Progressive Architect skill. SKILL.md says when to read this file.

`levels.md` decides where code goes, and `writing-code.md` how much new code to write. This file covers rewriting the code inside a file so that it is easier to follow while its results stay the same.

## How much to refactor

- **The developer asked for it.** Refactor the function, file or feature they named, and nothing beyond it.
- **A requested change has to go through tangled code.** Tangled means that the lines you would edit are nested three or more levels deep, or that a signal below fits the function they are in. Tidy that function first, run the checks, and only then write the change, as a step of its own. This is part of the change, so do it instead of listing it as a suggestion. Tell the developer what was tidied and what was added as two separate things, so that they can commit them apart.
- **A bug fix.** Fix the bug first and keep the fix small. Tidying the code around it is a suggestion.
- **Anything else** that could be clearer is a suggestion in the report, with its location.

## Signals

Take the smallest fix that removes the signal. When no row fits, or the last column does, say that the code is clear as it is and leave it.

| Signal                                                  | Smallest fix                                           | Leave it when                                                        |
| ------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------------------------------------- |
| Nested conditions hide the normal path                  | Handle the special cases first and return early        | It is two short branches of equal weight                             |
| A comment has to say what a block does                  | Move the block into a function named after the comment | The comment says why                                                 |
| One variable holds different things in turn             | One name for each thing                                | It is a counter or a running total                                   |
| A condition takes a second reading                      | Name it, or name its parts                             | It reads at a glance                                                 |
| The same check on a type or status in several places    | One union type and one lookup object                   | It is one plain `switch` in one place                                |
| A flag argument switches between two behaviors          | Two functions                                          | The flag is plain data that is passed on                             |
| A function named like a question also changes something | One function that reads and one that changes           | The caller needs both at once, such as a delete that returns a count |
| The same three or more values always travel together    | Pass one object                                        | It would tie two unrelated modules together                          |
| A helper says no more than its single line              | Put the line back and remove the helper                | Several callers use it, or it marks a boundary on purpose            |

A signal is a reason to look, not a finding. It becomes a finding with a concrete case, as `modules/reporting/assessment-and-report.md` asks: the change it slows down, or the mistake it hides. Length alone is not one. In TypeScript, a union type and a lookup object replace most class hierarchies, so add no class to remove a condition.

## Steps

1. Write tests that pin today's results wherever none exist, and run them on the old code. Include the exact limits, a missing or empty value for each input that comes from outside, and the effects on anything else, such as a write or a counted call. Pin odd results too, and report them instead of fixing them.
2. Make one kind of change at a time, and run the checks after each.
3. Compare old and new on the same inputs when the function calculates something. Keep the old version beside the new one until the results match, then remove it.
4. Search the project for near-copies of the code you changed, such as the same list of values or the same condition. The reply carries a `Same code elsewhere:` line with the file and line of each copy, or "none found". A copy outside the scope stays as it is.
5. Stop when the signal is gone.

## The trap that tests miss

Turning a comparison around changes what happens to a missing value. `undefined` and `NaN` make every comparison false, so these two differ for an item with no weight:

```ts
if (grams <= MAX_GRAMS) {
  /* price it */
} else {
  /* refuse it */
} // refused
if (grams > MAX_GRAMS) return refuse(); // goes on to a price
```

An early return that has to keep the old result is `if (!(grams <= MAX_GRAMS)) return refuse();`, with a comment that says why.

---

Several of the signals are adapted, in our own words and for TypeScript, from the ideas in _Dive Into Refactoring_ by Alexander Shvets (https://refactoring.guru).
