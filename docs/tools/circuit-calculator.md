# Circuit Calculator (study.yunedia.com/circuit)

- Tool ID: `circuit-calculator` / App: `apps/study` / Island: `CircuitCalculator.tsx`
- Purpose: Everyday DC electronics calculations: Ohm's law, resistor
  series/parallel, voltage divider, RC time constant and LED series
  resistor. Free, no account.

## Processing

All math delegates to `@yunedia/core-study`:

- Ohm's law tab passes the filled fields to `ohmsLaw`, which requires
  exactly two of V, I, R, P and solves the other two; its error message
  is surfaced (with a localized version of the "exactly two" case).
- Resistors tab keeps a dynamic list of values with a shared unit
  multiplier (Ω / kΩ / MΩ) and shows `resistorsSeries` and
  `resistorsParallel` totals; non-positive entries are filtered out.
- Divider tab calls `voltageDivider(vin, r1, r2)`.
- RC tab calls `rcTimeConstant(R, C)` with the capacitance unit selector
  (F, mF, µF, nF, pF) and reports τ, 1τ (63.2% charge) and 5τ (~99%).
- LED tab calls `ledResistor(supply, forward, current)` with the current
  entered in mA, then rounds the result up to the next E12 standard
  value and computes the resistor's dissipated power (Vdrop × I).

Numbers are displayed with up to 4 significant decimals, switching to
exponential notation for very large or small magnitudes.

## Storage

None.

## Privacy

All computation is local; nothing is transmitted.

## Behaviour notes

Tabs are independent; each keeps its own inputs while switching. Invalid
combinations (for example a supply voltage below the LED forward
voltage) show the core library's error message.

## Limitations

Ideal DC components only: no tolerances, temperature effects, AC
impedance or reactance. The E12 suggestion does not check the resistor's
power rating beyond reporting the dissipated watts.

## Flow

```mermaid
flowchart LR
  A[Tab + inputs] --> B[core-study circuit functions]
  B --> C[Totals / solved values / E12 suggestion]
  B -->|invalid| D[Error message]
```
