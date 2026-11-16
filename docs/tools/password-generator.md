# Password Generator

- **URL**: https://dev.yunedia.com/password (ja: /ja/password)
- **Purpose**: Generate strong random passwords in the browser, with control over length and character sets, an honest entropy estimate, and a strength label. Nothing is stored or sent anywhere — generated passwords exist only on the page until the visitor copies them.
- **Inputs**: Length (UI enforces 4–128), toggles for the four character sets (lowercase, uppercase, digits, symbols), "exclude ambiguous characters" (`0O1lI`), and "require at least one character from each enabled set" (on by default).
- **Processing**: Pure functions in `packages/core-dev/src/index.ts` (unit-tested): `passwordSets` / `passwordPool` build the pool, `generatePassword` draws with `crypto.getRandomValues` through `randomIndex`, which uses rejection sampling on single bytes so no residue class is favoured (no modulo bias); guaranteed per-set characters are placed first and then hidden by a Fisher–Yates shuffle. `entropyBits` reports length × log₂(pool size) and `passwordStrength` labels it (under 50 bits weak, 50–74 fair, 75–99 strong, 100+ excellent).
- **Limits**: Length must be a positive integer and, when "require each set" is on, at least the number of enabled sets; the generator throws rather than silently weakening the guarantee, and the UI surfaces that as an error state.
- **Storage**: None. Options and output are component state only (registry `storage: none`); the data class is `sensitive`, so the value is also excluded from handoff fragments and any persisted state by the platform persistence rules.
- **Privacy**: Fully client-side. No password, option or entropy value ever leaves the device.
- **Ads**: Disabled on this page (registry `ads: false`) — it is a credential page.

```mermaid
flowchart LR
  A[Length + set toggles] --> B[passwordPool]
  B --> C[generatePassword: rejection-sampled draws]
  C --> D[Guarantee one per set + Fisher-Yates shuffle]
  D --> E[Password + entropyBits + strength label]
  E --> F[Copy button only — no storage]
```
