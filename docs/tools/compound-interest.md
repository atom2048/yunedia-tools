# Compound Interest Calculator

- Tool ID: `compound-interest`
- URL: https://calc.yunedia.com/compound-interest (ja: /ja/compound-interest)
- App: `apps/calc`, island: `src/components/CompoundInterest.tsx`

## Purpose

Project how an initial principal plus a fixed monthly contribution grows
under compound interest, with a year-by-year breakdown of balance,
cumulative contributions and cumulative interest. Currency-agnostic: no
currency symbol is assumed anywhere.

## Formula (from `@yunedia/core-math`)

Uses `compoundInterest(principal, annualRatePercent, years, compoundsPerYear, monthlyContribution): Decimal`
with `compoundsPerYear = 12` (monthly compounding). Per month:

```
balance = balance × (1 + annualRatePercent / 100 / 12) + monthlyContribution
```

Interest for the month is applied first, then the contribution is added
(end-of-month contributions). The year-by-year table calls the same
function once per year `y = 1..years` with the same inputs, so every row
is consistent with the final balance:

- Contributions so far = principal + monthlyContribution × 12 × y
- Interest so far = balance(y) − contributions so far

## Inputs and validation

- Initial principal ≥ 0, monthly contribution ≥ 0.
- Annual rate 0–100%.
- Period: whole years, 1–50.
- Invalid or out-of-range fields show a localized inline error and no
  result; empty fields show no result and no error.

## Display

- Amounts use `Intl.NumberFormat` with the page locale, rounded to whole
  units (0 fraction digits).
- Summary table (final balance, total contributed, total interest) plus a
  per-year table.

## Edge cases

- A 0% rate is supported: the balance is then exactly principal +
  contributions.
- Principal 0 with a positive contribution works (pure savings plan).
- 50 years × 12 periods is the maximum loop size, so rendering is instant.

## Privacy

- 100% client-side, no storage, nothing is sent to a server.
- The page states this is a projection only: taxes, fees and inflation
  are excluded and results are not a guarantee or financial advice.

## Flow

```mermaid
flowchart TD
  A[User edits any input] --> B{All inputs valid?}
  B -- No --> C[Show inline error / no result]
  B -- Yes --> D[compoundInterest per year, monthly compounding]
  D --> E[Summary table + year-by-year table]
```
