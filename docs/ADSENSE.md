# AdSense — Readiness and Activation

Status (2026-11-16; disabled-state re-audited 2026-11-17, Phase S1):
**prepared, not activated.** No Publisher ID exists yet, ads are
disabled in every build, and no ad code is served to anyone. The 2026-11-17
audit additionally verified that ads *cannot* render in the current
build configuration (triple gate in AdSlot, no enabling env anywhere,
zero ad-network strings across all 17 built app trees, no ads.txt,
region gate intact); the dated checklist lives in
`docs/operations-cost.md`. This document remains the single source for
the mechanics and the activation procedure.

## What is already in place

- `packages/ui/src/AdSlot.astro` — the only ad component. It renders solely
  when the registry allows ads for the tool, `PUBLIC_ADS_ENABLED=true`, and a
  real `ca-pub-…` Publisher ID is configured at build time.
- Region gate: before loading any Google ad code, the slot asks
  `https://live.yunedia.com/api/region`. For EEA, UK and Swiss visitors — and
  whenever the region cannot be determined — **no ad script is loaded at
  all**. The site shows no cookie-consent banner by design.
- Registry `ads: false` for every sensitive or immersive tool: hash, JWT,
  PDF/image processing, OCR, background removal, memo, closet, workspace,
  schedule, file share, chat, camera, location, map, audio recorder,
  transcription, vision and health tools, fullscreen clock/timer/stopwatch.
  Ads can only ever appear on informational, non-sensitive tool pages.
- Privacy policy (all 12 locales) carries an "Advertising and cookies"
  section describing the above.

## What the operator must do (only the operator can)

1. Apply at https://adsense.google.com with the **yunedia.com** domain and
   complete identity / address verification (PIN) and payment details.
2. Wait for site approval. Do not enable ads before approval arrives.
3. After approval, take the Publisher ID (`ca-pub-XXXXXXXXXXXXXXXX`) and:
   - create one display ad unit (or use Auto ads off — this site uses manual
     slots only) and note nothing else is required; slots are responsive
     `data-ad-format="auto"`.
   - publish `ads.txt` at the domain root (next section).
4. Tell Muse (or set the env vars) and rebuild/redeploy:
   `PUBLIC_ADS_ENABLED=true PUBLIC_ADSENSE_PUBLISHER_ID=ca-pub-… pnpm -r build`
   followed by the normal app deploys (see `docs/OPERATIONS.md`).

## ads.txt

AdSense requires this exact line at `https://yunedia.com/ads.txt`:

```
google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0
```

Replace `pub-XXXXXXXXXXXXXXXX` with the real Publisher ID (without the `ca-`
prefix). **Never publish the file with a placeholder or guessed ID.**
yunedia.com's root is served by the pre-existing Yunedia Network services —
do not overwrite them. Add the file through whichever of these the operator
approves at activation time: a static asset on the root service, or a
dedicated redirect-free route. Until then, no ads.txt exists, which is
correct for a site that serves no ads.

## Policy notes (checked against Google's published AdSense policies, 2026-11)

- No ads on pages that process sensitive user data (enforced by registry
  flags above, stricter than the minimum policy).
- No ads in the EEA/UK/CH without consent (enforced by not loading ads
  there at all).
- No invalid-traffic risks from our own tooling: audits use plain page
  fetches and never click or render ad units (ads are disabled in
  staging/test builds by the same env gate).
- Children-directed pages: none of the tools are directed at children;
  health tools are adults-only by design and carry no ads.
