# Unit Converter

- Tool ID: `unit-converter`
- URL: https://calc.yunedia.com/unit-converter (ja: /ja/unit-converter)
- App: `apps/calc`, island: `src/components/UnitConverter.tsx`

## Purpose

Convert between units in eight categories — length, weight, temperature,
area, volume, speed, time and data — using the exact factors defined in
`@yunedia/core-math`, with the conversion factor shown next to every result.

## Formula

- Non-temperature: result = value × from.toBase ÷ to.toBase, via
  `convertUnit(categoryId, fromId, toId, value)`. Factors are definitions,
  e.g. inch = 0.0254 m exactly, mile = 1609.344 m, pound = 0.45359237 kg,
  tsubo = 3.305785 m², tatami = 1.62 m² (Chūkyō-ma).
- Factor note: "1 {from} = {convertUnit(…, 1)} {to}", computed from the same
  factors, never hard-coded.
- Temperature is special-cased in core-math with formulas, not factors:
  °F = °C × 9/5 + 32, K = °C + 273.15. The page shows the formula note
  instead of a factor for this category.
- Data units distinguish decimal (KB = 1000 B) from binary (KiB = 1024 B).
- Unit and category display names are localized in the island (en + ja) for
  all 48 unit ids present in core-math; a swap button exchanges from/to.

## Privacy

- 100% client-side, no storage, nothing is sent to a server.

## Flow

```mermaid
flowchart TD
  A[Pick category] --> B[Set from/to units and value]
  B --> C{Temperature?}
  C -- Yes --> D[Formula conversion in core-math]
  C -- No --> E[Factor conversion via base unit]
  D --> F[Show result line and formula note]
  E --> G[Show result line and factor note]
```
