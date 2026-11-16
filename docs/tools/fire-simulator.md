# FIRE Simulator

- Tool ID: `fire-simulator`
- URL: https://calc.yunedia.com/fire (ja: /ja/fire)
- App: `apps/calc`, island: `src/components/FireSimulator.tsx`

## Purpose

Estimate when projected assets could reach the user's FIRE number —
annual spending times a multiplier (25 by default, the inverse of the
"4% rule" of thumb). A plain arithmetic projection, explicitly not
financial advice; the page states this.

## Formula (from `@yunedia/core-math`)

`fireProjection(input: { currentAssets, monthlyContribution, annualReturnPct, annualSpending, multiplier?, maxYears? }): FireResult`

- FIRE number = annualSpending × multiplier.
- Each year: `assets = assets × (1 + annualReturnPct / 100) + monthlyContribution × 12`.
- Returns `fireNumber`, `yearsToFire` (0 if already reached, `null` if
  not reached within `maxYears`), and `rows` of `{ year, assets, contributed }`
  where `contributed` is cumulative contributions only (it excludes the
  starting assets).

The island always passes `maxYears: 60`, so the table has at most 61
rows (year 0 through year 60); rendering is additionally capped with
`slice(0, 61)`. The table's "growth so far" column is derived in the
island as `assets − currentAssets − contributed`.

## Inputs and validation

- Current assets ≥ 0, monthly contribution ≥ 0.
- Annual return −10% to 30% (a negative return is allowed so users can
  model losing scenarios; below −10% is rejected as out of scope).
- Annual spending > 0 (a spending of 0 would make the target 0 and the
  result meaningless).
- Multiplier 10–40, default 25.
- Invalid fields show a localized inline error and no result.

## Display

- Amounts use `Intl.NumberFormat` with the page locale, rounded to whole
  units.
- Summary: FIRE number, and years to reach it — with distinct wording
  for "already reached" (yearsToFire = 0) and "not reached within 60
  years" (yearsToFire = null).
- Year-by-year table stops at the year the target is reached, because
  core-math stops projecting there.

## Edge cases and limitations

- Constant return every year is assumed; real returns vary. Inflation,
  taxes and fees are not modeled, and spending is held constant. All of
  this is stated on the page.
- If current assets already exceed the FIRE number, the result is
  "already reached" with a single year-0 row.

## Privacy

- 100% client-side, no storage, nothing is sent to a server.

## Flow

```mermaid
flowchart TD
  A[User edits any input] --> B{All inputs valid?}
  B -- No --> C[Show inline error / no result]
  B -- Yes --> D[fireProjection with maxYears 60]
  D --> E{yearsToFire}
  E -- null --> F[Show 'not reached within 60 years']
  E -- 0 --> G[Show 'already reached']
  E -- n --> H[Show n years]
  D --> I[Year-by-year table, max 61 rows]
```
