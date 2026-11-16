# Discount Calculator

- Tool ID: `discount`
- URL: https://calc.yunedia.com/discount (ja: /ja/discount)
- App: `apps/calc`, island: `src/components/Discount.tsx`

## Purpose

Calculate the price after up to three stacked discounts, how much is saved,
and the single effective percentage off — with an optional tax added after
the discounts.

## Formula (from `@yunedia/core-math`)

- Discounts apply sequentially, never additively:
  `next = current × (100 − p) ÷ 100` for each discount p.
  20% then 10% off = × 0.8 × 0.9 = × 0.72, an effective 28% off.
- `applyDiscounts(price, percents)` returns finalPrice, saved and
  effectivePercentOff = saved ÷ price × 100.
- Optional tax uses `addTax(finalPrice, rate)`: tax = final × rate ÷ 100,
  total = final + tax.
- The island recomputes the per-step prices with Decimal so the breakdown
  table shows the price after every single discount.

## Edge cases

- Blank discount fields are ignored; a discount outside 0–100 shows an error
  and suppresses results.
- Negative or empty price shows an error. Money is Decimal-based and
  displayed with 2 decimal places via `Intl.NumberFormat`.

## Privacy

- 100% client-side, no storage, nothing is sent to a server.

## Flow

```mermaid
flowchart TD
  A[Enter price and up to 3 discounts] --> B{Valid ranges?}
  B -- No --> C[Show range error]
  B -- Yes --> D[applyDiscounts sequentially]
  D --> E[Show step-by-step breakdown]
  E --> F{Tax enabled?}
  F -- Yes --> G[addTax on discounted price, show total]
  F -- No --> H[Show final price, saved, effective % off]
```
