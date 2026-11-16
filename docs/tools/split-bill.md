# Split Bill Calculator

- Tool ID: `split-bill`
- URL: https://calc.yunedia.com/split (ja: /ja/split)
- App: `apps/calc`, island: `src/components/SplitBill.tsx`

## Purpose

Split a total fairly among a group, with the per-person amount shown
prominently and every remainder or overage made explicit instead of hidden.

## Formulas

- Exact share = total ÷ people (Decimal).
- Exact mode uses `splitBill(total, people)` from `@yunedia/core-math`:
  per person = floor(total ÷ people) in whole yen, and
  remainder = total − perPerson × people, which is displayed.
- Round-up modes (1 / 10 / 100 yen): per person =
  ceil(exact share ÷ unit) × unit, computed with Decimal ROUND_CEIL.
  Total collected = per person × people, and
  overage = collected − total, both displayed.

## Edge cases

- People must be a positive integer; anything else shows an error (core-math
  also throws for invalid people counts as a backstop).
- Negative totals are rejected with an error. The exact share is always
  shown to 2 decimal places so the effect of rounding is visible.

## Privacy

- 100% client-side, no storage; amounts entered are never sent anywhere.

## Flow

```mermaid
flowchart TD
  A[Enter total and people] --> B{Valid inputs?}
  B -- No --> C[Show validation error]
  B -- Yes --> D{Rounding mode}
  D -- Exact --> E[splitBill: floor to whole yen, show remainder]
  D -- Round up --> F[Ceil share to unit, show collected and overage]
  E --> G[Show per-person amount prominently]
  F --> G
```
