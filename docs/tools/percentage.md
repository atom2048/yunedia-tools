# Percentage Calculator

- Tool ID: `percentage`
- URL: https://calc.yunedia.com/percentage (ja: /ja/percentage)
- App: `apps/calc`, island: `src/components/Percentage.tsx`

## Purpose

Three percentage questions people actually ask, each as its own mini-form
with the formula printed next to the result. All forms compute live while
typing.

## Formulas (from `@yunedia/core-math`, Decimal arithmetic)

- What is P% of B: `percentOf(P, B)` = B × P ÷ 100.
- A is what % of B: `whatPercent(A, B)` = A ÷ B × 100.
- Percent change from A to B: `percentChange(A, B)` = (B − A) ÷ A × 100,
  displayed with a sign and increase / decrease / no-change wording.

## Edge cases

- A zero divisor (whole = 0, or start value = 0) throws in core-math; the
  island catches it and shows a localized "divisor must not be zero" note
  instead of Infinity or NaN.
- Empty or non-numeric inputs show a neutral placeholder, not an error.
- Results use `Intl.NumberFormat` with the page locale (percent values up to
  4 decimal places).

## Privacy

- 100% client-side, no storage, nothing is sent to a server.

## Flow

```mermaid
flowchart TD
  A[User edits any input] --> B{Inputs parse as numbers?}
  B -- No --> C[Show placeholder]
  B -- Yes --> D[Call percentOf / whatPercent / percentChange]
  D -- Zero divisor --> E[Show zero-divisor note]
  D -- OK --> F[Show formatted result and wording]
```
