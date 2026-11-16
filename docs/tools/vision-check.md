# Vision Check (Reference Only) (vision.yunedia.com)

- Tool ID: `vision-check` / App: `apps/sensors` / Island: `VisionCheck.tsx`
- Purpose: Two rough, screen-based vision references — procedurally
  generated color-vision plates and a tumbling-E acuity check. Free, no
  account. **Reference only: this is not a medical test or diagnosis.**

## Processing

**Color plates.** Each plate is generated on a canvas at display time: a
digit is rendered to an offscreen canvas and sampled; ~900 dots are
placed inside a circle, with dots over the digit drawn from an
orange/brown palette and the rest from a green palette, each with random
alpha (lightness jitter) so brightness alone does not reveal the digit.
Six plates with fixed answers (12, 74, 6, 29, 57, 3) are shown one at a
time; the user types the number or chooses "I can't see a number", and
the match count is reported at the end without any diagnostic wording.

**Acuity.** Optotype size follows the 5-arcminute rule: a 20/D letter's
height subtends 5 × D/20 arcminutes at the user-set viewing distance
(0.5–3 m, default 1 m), converted to pixels with the px-per-mm from
localStorage key `yt-measure-pxmm` (written by the Measure tool) or a
96 DPI assumption that is labeled approximate. Levels run 20/200 down to
20/25. The E is drawn on canvas at the computed size in a random
orientation; the user answers with four direction buttons, gets up to
3 attempts per size and must answer 2 correctly to advance. The result
is reported as the smallest size read, as an approximate Snellen
fraction.

## Storage

None of its own. It only reads the shared calibration key
`yt-measure-pxmm`.

## Privacy

Everything runs in the page; answers and results are never stored or
sent anywhere.

## Honesty notes — read before trusting any result

- Screen color rendering is uncontrolled, so the generated plates are
  fundamentally unlike printed Ishihara plates used under controlled
  lighting. Any score, good or bad, concludes nothing about color vision.
- Acuity sizes depend on the calibration, the real viewing distance,
  browser zoom (must be 100%) and pixel density. The check stops at
  20/25 because a 20/20 letter at 1 m is ~1.5 mm tall — a few pixels on
  typical displays — and cannot be rendered crisply.
- The page opens with a red-framed disclaimer: reference only, not a
  diagnosis, and anyone with a concern should see an eye-care
  professional. The same disclaimer is repeated with the results.

## Flow

```mermaid
flowchart LR
  A[Disclaimer shown first] --> B[6 generated plates]
  B --> C[Match count, no diagnosis]
  A --> D[Tumbling E, 20/200 to 20/25]
  D --> E[Smallest size read, approx. Snellen]
```
