# Truth Table Generator (study.yunedia.com/truth-table)

- Tool ID: `truth-table` / App: `apps/study` / Island: `TruthTable.tsx`
- Purpose: Build the full truth table for a propositional logic formula
  and classify it as a tautology, contradiction or contingent. Free, no
  account.

## Processing

The formula is evaluated with `evaluateLogic` from `@yunedia/core-study`,
which tokenizes and parses operators with precedence ! > & > ^ > | > ->
> <->, accepts `&&`, `||` and `~` as aliases, collects variables in
order of first appearance (maximum 6) and evaluates every assignment in
binary counting order. The island renders one row per assignment with T/F
values and derives the classification from the result column: all true →
tautology, all false → contradiction, mixed → contingent. Parse errors
from the library are shown verbatim. Two example formulas are offered as
one-click buttons, and a collapsible syntax reference lists the notation.

## Storage

None.

## Privacy

All computation is local; nothing is transmitted.

## Behaviour notes

The table regenerates only on submit (button or Enter), so partial
formulas typed mid-edit do not flash errors. Variables are case-sensitive
single letters: `a` and `A` are different variables.

## Limitations

No columns for intermediate sub-formulas, no logical-equivalence
comparison between two formulas, and no more than 6 variables (64 rows).

## Flow

```mermaid
flowchart LR
  A[Formula input] --> B[core-study evaluateLogic]
  B --> C[Truth table T/F]
  B --> D[Classification]
  B -->|parse error| E[Error message]
```
