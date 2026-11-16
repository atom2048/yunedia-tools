# Probability Calculator (study.yunedia.com/probability)

- Tool ID: `probability` / App: `apps/study` / Island: `ProbabilityCalculator.tsx`
- Purpose: Permutations and combinations, binomial probabilities, normal
  distribution values, and exact dice-sum distributions. Free, no
  account.

## Processing

All math delegates to `@yunedia/core-study`:

- Counting tab: `factorial`, `permutations`, `combinations` for n and r.
- Binomial tab: `binomialPmf` for P(X = k), `binomialCdf` for P(X ≤ k),
  and P(X ≥ k) computed as 1 − `binomialCdf(n, k−1, p)`; the mean np is
  also shown.
- Normal tab: `normalCdf` (Abramowitz–Stegun approximation) for Φ(z), or
  the interval probability Φ(b) − Φ(a).
- Dice tab: `diceDistribution(count, sides)` enumerates exact
  probabilities for each sum (count 1–20 per the core library), rendered
  as a CSS bar chart scaled to the most likely sum plus a full table;
  the most likely sum is highlighted above the chart.

Probabilities are shown both as decimals and percentages.

## Storage

None.

## Privacy

All computation is local; nothing is transmitted.

## Behaviour notes

Each tab keeps its own inputs. Invalid combinations (for example r > n)
surface the core library's error messages.

## Limitations

No Poisson, t, chi-square or other distributions; no inverse CDF
(quantile) lookups; dice enumeration is capped at 20 dice by the core
library, and very large side counts make enumeration slower.

## Flow

```mermaid
flowchart LR
  A[Counting tab] --> E[core-study probability functions]
  B[Binomial tab] --> E
  C[Normal tab] --> E
  D[Dice tab] --> E
  E --> F[Values / distribution chart + table]
```
