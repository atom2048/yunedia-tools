# Scientific Calculator

- Tool ID: `scientific-calculator`
- URL: https://calc.yunedia.com/scientific (ja: /ja/scientific)
- App: `apps/calc`, island: `src/components/ScientificCalculator.tsx`

## Purpose

A scientific calculator for typed expressions: trigonometric, logarithmic,
root, power and factorial functions, plus the constants pi, e and tau.

## Behavior and formula

- Free-text expression input; insert buttons place function names, constants,
  `^`, `!` and parentheses at the cursor position.
- Evaluation uses `evaluateExpression(expr, angleUnit)` from
  `@yunedia/core-math`. Functions: sin, cos, tan, asin, acos, atan, ln
  (natural log), log (base 10), sqrt, cbrt, abs, exp. Operators: `+ - * / % ^`
  and postfix `!`.
- DEG/RAD toggle, default DEG. In DEG mode trig inputs are converted from
  degrees and inverse trig results are returned in degrees.
- Factorial accepts integers 0–170. Undefined operations (division by zero,
  sqrt of a negative number, non-finite results) surface the parser's error
  message instead of a bogus value.
- Example chips fill the input with a known expression (sin(30)+cos(60),
  sqrt(2)^2, log(1000), 5!, ln(e^2), 2*pi*5).

## Privacy

- 100% client-side. The parser never uses eval or Function, and expressions
  are never sent to a server or stored anywhere.

## Flow

```mermaid
flowchart TD
  A[Type expression or use insert buttons] --> B[Choose DEG or RAD]
  B --> C[Calculate button or Enter]
  C --> D[evaluateExpression with angle unit]
  D -- Error --> E[Show error message]
  D -- OK --> F[Show formatNumber result]
```
