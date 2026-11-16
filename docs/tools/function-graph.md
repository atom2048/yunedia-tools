# Function Graph (study.yunedia.com/graph)

- Tool ID: `function-graph` / App: `apps/study` / Island: `FunctionGraph.tsx`
- Purpose: Plot up to three functions of x on one canvas with axes,
  grid, labels and a value table. Free, no account.

## Processing

Formulas are parsed by a hand-written recursive-descent parser inside
the island — `eval` and the `Function` constructor are never used.
Grammar: `+ − * /`, right-associative `^`, unary minus, parentheses,
the variable `x`, constants `pi` and `e`, functions sin, cos, tan, asin,
acos, atan, exp, log (natural), sqrt and abs, and implicit
multiplication (`2x`, `2(x+1)`, `(x+1)(x-1)`). The AST is evaluated per
pixel column over the chosen x range; the y range is derived from the
x range and the canvas aspect ratio, centered on zero. Non-finite
results break the polyline, and jumps larger than 1.5× the canvas height
also break it to avoid asymptote streaks. Grid lines are drawn per
integer unit (per 5 units for wide ranges) with axis labels read from
the theme CSS variables. A table lists every function's value at each
integer x in range, with undefined values shown as —.

## Storage

None. Formulas and range exist only in component state.

## Privacy

All computation is local; nothing is transmitted.

## Behaviour notes

Parsing happens on "Redraw" so typing does not flash errors. Parse
errors are reported with the parser's message. Curves are color-coded
(blue, green, red) and the input labels and table headers use the same
colors.

## Limitations

The y range cannot be set independently, there is no pan/zoom by drag,
no tracing of points, no derivatives/integrals and no parametric or
polar plots. Steep segments near asymptotes can still appear despite
the jump-break heuristic.

## Flow

```mermaid
flowchart LR
  A[Formulas + x range] --> B[Safe recursive-descent parser]
  B -->|error| C[Error message]
  B --> D[Canvas plot: grid, axes, curves]
  B --> E[Integer-x value table]
```
