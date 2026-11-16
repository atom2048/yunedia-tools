# BMI Calculator

- **URL**: https://health.yunedia.com/bmi (ja: /ja/bmi)
- **Purpose**: A single-purpose BMI page. The Health Calculators bundle computes BMI as one of four tabs; this page exists because BMI is searched for on its own, and it adds the two things the bundle lacks: imperial units (ft/in/lb) and the full WHO category table as static, indexable content in all 12 locales.
- **Inputs**: Age (gate only), height and weight in metric (cm/kg) or imperial (ft + in, lb). Nothing is persisted — all state is component-local, matching the bundle's storage flag (`none`).
- **Processing**: Pure functions in `apps/sensors/src/lib/bmi.ts`, unit-tested: `bmiValue` (kg / m²), `bmiCategory` (WHO adult bands; boundaries belong to the higher band), `healthyWeightRangeKg` (the weight band whose BMI is 18.5–24.9 at the given height), `imperialToMetric` (exact definitions: 1 lb = 0.45359237 kg, 1 in = 2.54 cm), `isPlausibleMetric` (100–250 cm, 25–400 kg — the same plausibility ranges as the bundle).
- **Adults-only gate**: Results render only when the entered age is 18–120 and the measurements are plausible — the same rule as the bundle, and the project's health rule (no body evaluation of minors). The framing card (WHO categories, Mifflin-St Jeor and US Navy named as population-level estimates; not a diagnosis; no recommendation to gain or lose weight) is reproduced verbatim from the bundle in every locale.
- **Result**: The BMI value to one decimal, its WHO category, the healthy weight range for the entered height (shown in the selected unit system), and a one-click copy of a one-line summary.
- **What it deliberately does not do**: No BMR/TDEE/body-fat (those stay in the bundle, which is linked as the related tool), no history, no charts, no weight tracking, no personalised advice of any kind.
- **Privacy**: Inputs and results never leave the page; nothing is stored in any backend or sent anywhere.
- **Ads**: Registry `ads: true`, matching the bundle; ads remain globally disabled until a real Publisher ID exists.

```mermaid
flowchart LR
  A[Age 18-120 + height + weight] --> B{Unit system}
  B -->|metric| C[Use values as entered]
  B -->|imperial| D[imperialToMetric exact conversion]
  C --> E[Plausibility check]
  D --> E
  E --> F[bmiValue + bmiCategory]
  F --> G[Healthy weight range for height]
  G --> H[Result + copy summary]
```
