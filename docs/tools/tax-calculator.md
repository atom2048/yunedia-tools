# Tax Calculator

- Tool ID: `tax-calculator`
- URL: https://calc.yunedia.com/tax (ja: /ja/tax)
- App: `apps/calc`, island: `src/components/TaxCalculator.tsx`

## Purpose

Convert an amount between net (before tax) and gross (with tax) at any rate,
showing the full net / tax / gross breakdown. Rate presets are 10% and 8%
(Japan consumption tax standard and reduced rates) plus a custom rate.

## Formulas (from `@yunedia/core-math`, Decimal, ROUND_HALF_UP)

- Add tax: `addTax(net, rate)` → tax = net × rate ÷ 100, gross = net + tax.
- Remove tax: `removeTax(gross, rate)` → net = gross ÷ (100 + rate) × 100,
  tax = gross − net. (Multiplying by 0.9 for 10% would be wrong; the FAQ on
  the page explains why.)

## Display and rounding

- All three amounts are shown in a table with exactly 2 decimal places.
- Arithmetic is exact decimal; rounding to the displayed precision is
  half-up. The page notes that official per-invoice rounding rules (for
  example truncation in Japan) can differ by a small amount, and that the
  tool is not tax advice.

## Privacy

- 100% client-side, no storage, nothing is sent to a server.

## Flow

```mermaid
flowchart TD
  A[Enter amount, pick rate preset or custom] --> B[Pick mode]
  B -- Add tax --> C[addTax: net to gross]
  B -- Remove tax --> D[removeTax: gross to net]
  C --> E[Show net / tax / gross table]
  D --> E
```
