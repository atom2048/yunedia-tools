# Fortune (fortune.yunedia.com)

- Tool ID: `fortune` / App: `apps/fun` / Island: `Fortune.tsx`
- Purpose: A daily omikuji-style fortune for entertainment: one rank,
  lucky color, lucky item and lucky number per day. Free, no account.

## Processing

The fortune is derived deterministically from the visitor's local date
(YYYY-MM-DD). The date string is hashed with FNV-1a and fed to a
mulberry32 PRNG; draws happen in a fixed order — rank, color, item,
number — so the result is identical for everyone on the same day and
stable across reloads. This determinism is intentional: it is a fortune
of the day, not a personal reading. (This is the one fun tool that does
not use the crypto random library, precisely because the result must
not change between draws.)

Ranks are weighted: Excellent luck （大吉） 10%, Good luck （中吉） 15%,
Fair luck （小吉） 15%, Luck （吉） 25%, Uncertain luck （末吉） 15%,
Bad luck （凶） 12%, Terrible luck （大凶） 8%. Lucky colors come from a
fixed list of 10 (with display swatches), lucky items from a fixed
bilingual list of 16, and the lucky number is 1–99.

The fortune is computed in the browser after mount, never during
prerendering, so the static HTML cannot bake in the build server's
date. Clicking the omikuji box plays a shake animation for about a
second before the reveal; the box then stays put for the day.

## Storage

None. The result is recomputed from the date on every visit, which is
why no storage is needed to keep it stable.

## Privacy

No personal information is collected, stored or sent. The only input is
the device's own date.

## Behaviour notes

The page and its notes state plainly that this is entertainment and
does not predict future events. Because the date comes from the device,
travel across time zones or a manually changed clock changes the
fortune — an accepted consequence of the no-collection design.

## Flow

```mermaid
flowchart LR
  A[Local date] --> B[FNV-1a hash]
  B --> C[mulberry32 seeded draws]
  C --> D[Rank / color / item / number]
  D --> E[Click box: shake]
  E --> F[Reveal card]
```
