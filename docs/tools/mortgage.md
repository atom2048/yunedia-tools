# Mortgage Calculator

- Tool ID: `mortgage`
- URL: https://calc.yunedia.com/mortgage (ja: /ja/mortgage)
- App: `apps/calc`, island: `src/components/Mortgage.tsx`

## Purpose

Compute the level monthly payment, payoff time, totals and a yearly
amortization summary for a fixed-rate loan, with an optional extra
monthly payment. Currency-agnostic. Calculation only — no loan product
is recommended, and the page says so.

## Formulas (from `@yunedia/core-math`)

- `monthlyLoanPayment(principal, annualRatePct, years): number`
  = `principal × r / (1 − (1 + r)^(−months))` with `r = annualRatePct / 100 / 12`;
  at `r = 0` it returns `principal / months`.
- `amortizationSchedule(principal, annualRatePct, years, extraMonthly = 0): AmortizationResult`
  walks month by month: interest = balance × r, the payment is the base
  payment plus `extraMonthly`, and the final payment is truncated so the
  balance ends at exactly 0. Returns `monthlyPayment` (base payment,
  excluding the extra), `totalPayment`, `totalInterest`, `months`, and
  the monthly `rows`.

The island calls `amortizationSchedule` twice when extra > 0 (with and
without the extra) to derive months saved = base.months − months and
interest saved = base.totalInterest − totalInterest. The yearly summary
aggregates the monthly rows of the active schedule by calendar year of
the loan (months 1–12 = year 1, and so on).

## Inputs and validation

- Loan amount > 0.
- Annual rate 0–30%.
- Term: whole years, 1–50.
- Extra monthly payment ≥ 0 (default 0).
- Invalid fields show a localized inline error and no result.

## Display

- Amounts use `Intl.NumberFormat` with the page locale, rounded to whole
  units.
- Summary: base monthly payment; when extra > 0, the combined monthly
  outlay (base + extra), months saved and interest saved; payoff time in
  years + months; total payment; total interest.
- Yearly table: principal paid, interest paid, remaining balance.

## Edge cases and limitations

- 0% rate: interest is 0 every month and the schedule is exact division.
- The last row's balance is clamped to 0 by core-math.
- Not modeled: variable rates, lump-sum/bonus payments, daily interest,
  lender rounding rules, taxes, fees, insurance and other closing costs.
  The page states these exclusions.

## Privacy

- 100% client-side, no storage, nothing is sent to a server.

## Flow

```mermaid
flowchart TD
  A[User edits any input] --> B{All inputs valid?}
  B -- No --> C[Show inline error / no result]
  B -- Yes --> D[amortizationSchedule with extra]
  D --> E{Extra > 0?}
  E -- Yes --> F[amortizationSchedule without extra for savings]
  E -- No --> G[Aggregate rows by year]
  F --> G
  G --> H[Summary + yearly table]
```
