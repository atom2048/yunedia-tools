# Calculator

- Tool ID: `calculator`
- URL: https://calc.yunedia.com/ (ja: /ja/)
- App: `apps/calc`, island: `src/components/Calculator.tsx`

## Purpose

An everyday calculator for quick arithmetic, with full keyboard support and a
calculation history. It covers + − × ÷, parentheses and percent, nothing more;
scientific functions live in the Scientific Calculator.

## Behavior and formula

- Buttons append tokens to an expression string. The display shows pretty
  glyphs (× ÷ −); evaluation converts them back to `*` `/` `-`.
- `%` after a number or `)` is rewritten to `/100` before evaluation, so it
  behaves as a percentage: `200×10%` = 20.
- Evaluation uses `evaluateExpression` from `@yunedia/core-math` (hand-written
  parser, no eval). Results are formatted with `formatNumber` (12 significant
  digits).
- Errors (for example division by zero) are shown in an alert region; the
  expression is left untouched so it can be fixed.
- Keyboard: digits, operators, Enter (=), Backspace, Escape (clear).

## Privacy

- 100% client-side. Nothing is sent to a server.
- History (max 50 entries, "expr = result") is stored only in localStorage
  under `yt-calc-history`, with a Clear history button. Clicking an entry
  reloads its expression.

## Flow

```mermaid
flowchart TD
  A[User presses button or key] --> B[Append token to expression]
  B --> C{Equals pressed?}
  C -- No --> B
  C -- Yes --> D[Map glyphs, rewrite % as /100]
  D --> E[evaluateExpression]
  E -- Error --> F[Show error, keep expression]
  E -- OK --> G[Show result, prepend to history, save localStorage]
```
