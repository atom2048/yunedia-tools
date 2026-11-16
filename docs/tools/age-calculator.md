# Age Calculator

- **URL**: https://calendar.yunedia.com/age (ja: /ja/age)
- **Purpose**: Exact age from a date of birth, at any as-of date.
- **Inputs**: Date of birth, as-of date (defaults to today).
- **Processing**: `@yunedia/core-time` `calculateAge` returns years/months/days, total days lived, birth weekday, next birthday and days until it. February 29 birthdays fall on February 28 in non-leap years. A birth date after the as-of date shows an error instead of a result.
- **Storage**: None. The birth date is never stored or sent anywhere.
- **Privacy**: Fully client-side; this is why no account or server is involved.

```mermaid
flowchart LR
  A[Date of birth] --> C[calculateAge]
  B[As-of date] --> C
  C --> D{birth after as-of?}
  D -->|yes| E[Error message]
  D -->|no| F[Age, total days, weekday, next birthday]
```
