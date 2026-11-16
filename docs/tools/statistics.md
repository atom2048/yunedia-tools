# Statistics Calculator (study.yunedia.com/statistics)

- Tool ID: `statistics` / App: `apps/study` / Island: `StatisticsCalculator.tsx`
- Purpose: Descriptive statistics for a list of numbers, and simple
  linear regression for paired data. Free, no account.

## Processing

Both modes delegate to `@yunedia/core-study`:

- Descriptive mode tokenizes the textarea on commas, whitespace and
  semicolons; tokens that are not finite numbers are collected and
  reported, the rest go to `descriptiveStats` (count, sum, mean, median,
  modes, min/max/range, population and sample variance and standard
  deviation, Q1/Q3/IQR via linear-interpolation quantiles).
- Regression mode parses one "x, y" pair per line (comma/space/tab
  separated), counts malformed lines, and calls `linearRegression`,
  showing the fitted line, slope, intercept, r and R², plus a prediction
  field that evaluates the returned `predict` function.

## Storage

None. Input exists only in component state.

## Privacy

All computation is local; data is never transmitted or stored.

## Behaviour notes

Sample variance/standard deviation show an explanatory note instead of a
number when fewer than two values are present. Regression errors from
the core library (for example all x identical) are displayed as-is.

## Limitations

No inferential statistics (tests, confidence intervals, p-values), no
charts, no weighted statistics and no multiple regression. Very large
pastes are bounded only by device performance.

## Flow

```mermaid
flowchart LR
  A[Number list] --> B[descriptiveStats]
  C[x, y pairs] --> D[linearRegression]
  B --> E[Statistics table]
  D --> F[Line, r, R-squared]
  F --> G[Predict y for x]
```
