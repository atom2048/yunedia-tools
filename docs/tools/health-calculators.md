# Health Calculators (Adults) (health.yunedia.com)

- Tool ID: `health-calculators` / App: `apps/sensors` /
  Island: `HealthCalculators.tsx`
- Purpose: Four standard-formula calculators for adults — BMI, BMR/TDEE,
  body fat estimated from circumferences, and the BMI 18.5–24.9 weight
  range for a height. Free, no account. **General information only: not
  medical advice, not a diagnosis, and no weight-change recommendations.**

## Processing

Shared profile inputs (sex, age, height, weight) drive all four tabs:

- **BMI** = weight(kg) / height(m)², labeled with the WHO categories
  (underweight < 18.5, normal 18.5–24.9, overweight 25–29.9, obese ≥ 30)
  in neutral wording.
- **BMR** uses Mifflin-St Jeor: men 10w + 6.25h − 5a + 5; women the same
  − 161. **TDEE** multiplies by the selected activity factor
  (1.2 / 1.375 / 1.55 / 1.725 / 1.9).
- **Body fat** uses the US Navy circumference method in its metric form:
  men 495 / (1.0324 − 0.19077·log10(waist−neck) + 0.15456·log10(height)) −
  450; women 495 / (1.29579 − 0.35004·log10(waist+hip−neck) +
  0.22100·log10(height)) − 450, all measurements in cm. Impossible inputs
  (waist ≤ neck, etc.) produce an explicit error instead of a number.
- **Weight range** = 18.5·h² to 24.9·h² kg for the entered height.

Age is gated: results are only shown for ages 18–120, and an
"adults only" message appears otherwise. Height (100–250 cm) and weight
(25–400 kg) are range-checked the same way.

## Storage

None. Inputs live in component state and vanish when the tab closes.

## Privacy

Nothing is stored or transmitted; calculations run in the page.

## Honesty notes

The page opens with a framed statement that these are population-level
formulas whose results can be far off for individuals (athletes, older
adults and many others fall outside their assumptions), that they are not
a diagnosis or health assessment, and that the page makes no
recommendation to gain or lose weight. Category labels are stated
factually without advice language anywhere in the tool. The body fat tab
explains the measurement points and warns that a few millimetres of tape
placement change the result.

## Flow

```mermaid
flowchart LR
  A[Sex / age 18+ / height / weight] --> B[BMI + WHO category]
  A --> C[BMR Mifflin-St Jeor -> TDEE]
  A --> D[Body fat, US Navy method]
  A --> E[Weight range for BMI 18.5-24.9]
```
