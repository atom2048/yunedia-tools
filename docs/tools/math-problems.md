# Math Problem Generator (study.yunedia.com/math-problems)

- Tool ID: `math-problems` / App: `apps/study` / Island: `MathProblems.tsx`
- Purpose: Generate practice problem sets — fraction arithmetic, linear
  equations, quadratic equations, percentages, exponents and roots — with
  an answer key. Free, no account.

## Processing

Generators use `randInt`/`pick` from `apps/study/src/lib/random.ts`
(crypto-backed). Difficulty scales the numeric ranges. Answers are
computed exactly at generation time:

- Fractions use an internal exact fraction type (gcd-reduced), so answers
  are exact reduced fractions; steps show the common denominator for
  addition/subtraction.
- Linear equations are built from a chosen integer solution x, then
  expanded, so the answer is always exact.
- Quadratics are built from chosen integer roots r1, r2 and expanded to
  x² − (r1+r2)x + r1r2; the worked answer shows the factorization.
- Percentages cover "p% of N", "part is what % of whole" and percent
  change, rounded to 2 decimals.
- Exponents cover small powers, square roots of perfect squares, and the
  product rule a^m × a^n.

## Storage

None. Problem sets exist only in component state.

## Privacy

Everything is generated locally; nothing is transmitted or stored.

## Behaviour notes

"Show answers" reveals the answer and a one-line worked step per problem.
Regenerating replaces the set and hides answers again.

## Limitations

Duplicates can occur (no deduplication). Quadratics always have integer
roots, fractions stay small, and there is no print layout, no free-answer
checking and no coverage of geometry, functions or word problems.

## Flow

```mermaid
flowchart LR
  A[Type + difficulty + count] --> B[Crypto-random generator]
  B --> C[Problem list]
  C --> D[Show answers toggle]
  D --> E[Exact answers + worked steps]
```
