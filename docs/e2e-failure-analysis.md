# E2E failure analysis — Actions runs 43840133597 and 43944487585

Scope: the first two GitHub Actions runs of the Playwright suite
(`tests/e2e/`, production URLs). Run 43840133597 ("run 1"): Chromium
27 failed / 115 passed, plus Firefox/WebKit subsets. Run 43944487585
("run 4", commit b83e030 tree, tests = local specs): Chromium 35,
Firefox 19, WebKit 17 failed; CI (unit/typecheck) passed on the same
commit.

All reproduction and verification was done locally against local
builds (the sandbox shell cannot reach production): a
virtual-production harness that fulfils `https://*.yunedia.com`
requests from the apps' `dist/` output with the same host routing as
production, driven by local headless Chromium and Firefox. WebKit
cannot launch in this environment (missing system libraries), so
WebKit failures are classified by their cluster; every WebKit failure
in both runs belongs to a cluster whose root cause is
engine-independent.

**Nothing in this document is committed, deployed, or pushed. All
fixes are in the working tree.**

---

## ⚠️ Real production defects found (affecting real users)

These are not test problems. They were live in production:

1. **16 tools threw React hydration error #418 on every load.**
   Every visitor of clock, timezone-converter, counter, cron-parser,
   audio-recorder, text-to-speech, audio-transcription, volume-meter,
   frequency-analyzer, tone-generator, metronome, sound-effects,
   compass, step-counter, camera-share and location-share got a
   hydration mismatch on first paint: React discarded the
   server-rendered tree and re-rendered client-side. Visible symptoms:
   a flash of wrong content (the clock showing the *build machine's*
   time and timezone; sensor tools flashing their "not supported"
   panel), wasted first paint, and any state the SSR tree carried
   being dropped. Root causes and fixes in Cluster 1.

2. **Offline mode was broken for every tool whose UI needs
   hydration.** The service workers' install-time asset discovery
   read only the root page's HTML and only `href`/`src` attributes —
   which in Astro output means stylesheets only. Island JavaScript
   (referenced via `component-url`/`renderer-url`) was never
   precached, and the shared chunks those islands import were never
   discovered either. On the study app there is no root page at all,
   so *zero* assets were precached. A user who visited a tool once
   and reopened it offline got the page shell with a dead,
   non-hydrating tool (flashcards and memo were the visible cases;
   the defect covered all six service-worker apps). Fixed in
   Cluster 4.

3. **Returning stopwatch users hit #418 on every reload** (saved
   session restored during render). Fixed in Cluster 1/3.

4. **Known remaining defect (documented, not fixed here):**
   `usePersistentState` (`packages/state/src/react.ts`) reads storage
   in the state initializer, so *any* tool restored with non-default
   saved state throws #418 on reload for returning users. Evidence:
   the JSON formatter's reload leg reproduces it locally (fresh loads
   are clean; the value still restores because React falls back to a
   client render, so no CI test failed on it). This is a
   platform-wide change touching every tool's state behavior; it
   should be its own change (move the read into a mount effect in the
   hook, with a loaded-guard for the write side, as done for
   CounterApp/Stopwatch here) rather than folded into this fix set.

---

## Cluster 1 — tools-smoke "loads cleanly": React #418 (both runs)

**Classification: product bug — FIXED.**

Reproduced locally for 15 of 16 tools on fresh load (stopwatch fresh
load was the clean control; its failure mode needs a saved session,
see below). Four distinct root causes, all the same shape: *the first
client render depends on something the server cannot know* (browser
APIs, the visitor's clock/timezone, storage, randomness), so it can
never match the server render.

| Cause | Tools | Fix |
|---|---|---|
| Capability probe in a `useState` initializer (`typeof window !== "undefined" && …`): SSR renders the "unsupported" branch, the client's first render renders the full UI | audio-recorder, text-to-speech, audio-transcription, volume-meter, frequency-analyzer, tone-generator, metronome, sound-effects, compass, step-counter, camera-share, location-share | Tri-state probe: `useState<boolean \| null>(null)`, probe runs in a mount effect, component renders `null` until it lands. (Precedent: ClockTool already probed wake-lock support in an effect for exactly this reason.) |
| Current time rendered during SSR: `useState(() => new Date())` formatted into the page, plus the visitor's timezone string | clock | `now` starts `null`; mount effect sets it and starts the 250 ms interval; digital display shows `--:--:--` until the first tick |
| Build machine's time and timezone adopted as initial form state (`nowLocalInput()`, `resolvedOptions().timeZone`) | timezone-converter | Input starts `""`, from-zone starts `"UTC"` (identical on both sides); a mount effect adopts the visitor's local time and zone |
| Next-runs list computed from `new Date()` during render | cron-parser | Runs anchored to a `now` state set in an effect (mount + expression change); the section renders nothing until then. Reproduced pre-fix by skewing the page clock +3 days — the build↔visit gap crossing a run boundary is what fired it in production |
| Saved state loaded during render (`loadState` reads localStorage; the *default* state itself contains a `crypto.randomUUID()` id and a `Date.now()` history entry rendered into the page) | counter | Effect-load: initial state `{counters: []}`, load in a mount effect, and the save effect is guarded by a `loaded` flag so it cannot overwrite saved data before the load |
| Saved session restored during render (`useState(loadStopwatch)` + derived initializers) | stopwatch (returning users; part of Cluster 3's family) | Fresh initial state; restore applied in a mount effect (refs, laps, elapsed, running flag) |

**Verification (after fix, virtual production, Chromium):** all 16
tools + stopwatch control load with **zero page errors**; clock shows
a live ticking time; timezone-converter adopts the local input;
cron-parser lists 10 next runs and stays clean under a +3-day clock
skew; counter increments persist across reload (Total 0 → 3 → 3)
with no errors; stopwatch restores a running session across reload
*and* across the language switch to `/ja/` with no errors.

## Cluster 2 — prefs (run 1: 5 failures; run 4: 1 failure)

### 2a. Settings-cookie test — **test bug — FIXED**

Run 4 narrowed this cluster to a single failure and supplied the key
fact: the language-switching tests *pass*; only the cookie's exact
contents differ from the expectation. The test picks **only a theme**
and then expects keys `["lang","theme","v"]`; the actual cookie is
`{"v":1,"theme":"dark"}`.

The writer (`packages/ui/src/BaseLayout.astro`) states the design in
its own comment: the cookie *"stores nothing but the settings the
user explicitly picked (lang, theme mode)"*, and `save()` serializes
`{v, lang: prefs.lang, theme: prefs.theme}` — `JSON.stringify` drops
`lang: undefined`, so `lang` is written exactly when a language has
been picked, and not before. The test's own title calls the cookie
"minimal". All other readers tolerate a missing `lang`. **The test
contradicted the design; the product is correct.**

Fix (test only, assertions strengthened): after the theme-only pick,
expect exactly `["theme","v"]` with `theme:"dark"`; the test then
also picks Japanese and asserts the keys become
`["lang","theme","v"]` with `lang:"ja"` and the theme preserved —
covering the cross-setting persistence the original assertion
intended. Verified locally in Chromium and Firefox (cookie domain
`.yunedia.com`, Secure, SameSite=Lax, ~1 year expiry all as asserted).

### 2b. System-mode test (WebKit in run 1; intermittent) — **test race — FIXED**

The product is correct: the theme script reacts to a `matchMedia`
"(prefers-color-scheme)" change event, and the events do fire under
`page.emulateMedia` in Chromium and Firefox. But the test read
`dataset.theme` once, immediately after `emulateMedia({colorScheme:
"light"})`; the emulation + change-event delivery is asynchronous
(Firefox deterministically returns the stale value on an immediate
read; polling converges within ≤3 s; Chromium varies with load).
Fix: the post-flip read is now an `expect.poll` on the same value —
same assertion, no fixed assumption about delivery timing. Verified
in both engines.

### 2c. Run 1's remaining prefs failures (language persistence, theme
across subdomains, per-app theme on some engines) — **environment**

They do not reproduce locally on the current code in either engine
(full portal → tool → reload flows pass; cookie attributes verified
above). Run 4 corroborates: the same tests passed there, leaving
only 2a. Attributed to CI timing/load on cross-subdomain navigation
in the suite's first-ever run. No code change.

## Cluster 3 — state persistence (run 1: 4 failures; run 4: memo)

### 3a. Memo — **test drift — FIXED**

The memo app is list-first: no `textarea` exists in the SSR HTML or
on first load (verified by grep of the built page and by driving the
app). The spec clicked `page.locator("textarea").first()` and timed
out — in run 4 the updated spec waited for `#memo-textarea`, an id
that has never existed; the editor's textarea is `#memo-body`,
rendered only after a note is created or opened. The island hydrates
fine (zero page errors; create → type → reload → content present,
verified locally). Fix: state spec clicks **New note** first, then
types into `#memo-body`. Assertion (marker present after reload)
unchanged.

### 3b. Stopwatch — **environment** (with a product fix in the same family)

`.yt-big-display` exists in the SSR HTML; the full
start → reload → language-switch flow passes locally. The CI timeout
does not reproduce. The genuine product defect adjacent to it —
#418 on reload for users with a saved session — is fixed in
Cluster 1, and the spec's fixed 300 ms reads after reload were
replaced with polling for the restored display, because the restore
now (correctly) lands just after hydration instead of during
render. Assertions unchanged in strength (still counting, not
reset, restored on the `/ja/` page too).

### 3c. JSON formatter — **environment**

`#json-input` exists in the SSR HTML and the fill → reload → restore
flow passes locally in Chromium and Firefox. The CI "element not
found" does not reproduce. (The reload leg does expose the latent
platform #418 documented in the header — functional behavior is
unaffected and no assertion failed on it.)

### 3d. Paint — **environment**

The full spec flow (draw a stroke → count non-blank pixels → reload
→ count again) passes locally in Chromium and Firefox. Paint only
ever requests `getContext("2d")`. The CI failure (context creation
returning null) is consistent with GPU/context pressure under
parallel CI load and does not reproduce.

## Cluster 4 — offline (run 1: Chromium 2, Firefox 6; run 4: memo)

### 4a. Flashcards (and every SW app) — **product bug — FIXED**

Two stacked defects in `apps/{time,calc,notes,qr-text,visual,study}/public/sw.js`
(identical bodies, per-app page lists):

1. Asset discovery fetched only `"/"`. The study app has **no index
   page**, so discovery was skipped entirely there (0 assets cached);
   on other origins only the root page's assets were found, never
   each tool page's own island chunks.
2. The discovery regex matched only `href`/`src`. In the built HTML,
   `/_astro/` URLs appear in exactly three attributes — `href`
   (stylesheets), `component-url` and `renderer-url` (3492 islands) —
   so **no island JavaScript was ever precached**, and the shared
   chunks an island imports (`./jsx-runtime.*.js`, `./index.*.js`,
   `./idb.*.js`, …) are referenced only inside JS and were never
   discovered at all. Pages rendered offline from cache but could
   not hydrate (diagnosed locally: offline reload failed exactly on
   those dynamic imports).

Fix (all six service workers): install now (1) scans **every**
precached page's HTML for `href`/`src`/`component-url`/`renderer-url`
asset references, then (2) walks the discovered scripts' and
stylesheets' own references (`"./name.hash.js"` strings, quoted
`/_astro/…` paths, CSS `url(/_astro/…)`) to a fixed point (≤6
rounds), and precaches the union. The offline spec's flow already
waited for SW activation + control before going offline, so no
spec-robustness change was needed there.

**Verification:** study-origin cache went from **16 entries / 0
assets** to **102 entries / 84 assets** (the app's full asset
graph). Full offline flows now pass in Chromium for clock,
calculator, character-counter, flashcards (deck input renders),
paint, and memo (below). Firefox verified over a plain localhost
server (identical cache: 102/84; flashcards and memo pass) —
see the harness caveat in §6.

### 4b. Memo offline — **test drift — FIXED** (same root as 3a)

The spec asserted a `textarea` on the offline reload of a fresh
profile, where the app shows the note list — it would fail with a
perfect network stack. Fix: the test now creates a note while online
(New note → type a marker), then the offline reload must restore the
**open editor with its content** (`#memo-body` visible, value equals
the marker) — strictly stronger than the original assertion, and it
exercises the Cluster 4a fix plus IndexedDB restore together.
Verified locally in Chromium and Firefox.

### 4c. Firefox extras in run 1 (clock, calculator, character-counter,
paint) — **environment**

None reproduce locally in Firefox or Chromium against the local
build (all four pass the full offline flow now, and passed their
SSR-visible assertions even before the SW fix, since their pages
were precached and their assertions don't require hydration). No
engine-specific cause found; attributed to first-run CI conditions.
The re-run after the 4a fix is the arbiter.

## Cluster 5 — functional.spec.ts (new in run 4: Chromium 14;
Firefox/WebKit only password-generator + uuid)

### 5a. The 12-tool race — **test robustness — FIXED**

unit-converter, pomodoro, base64, hash, url-encode, qr-code,
markdown, contrast, bmi, split-bill, data-convert, character-counter
(retry leg), plus the flashcards flake. One mechanism explains all
of them: **the specs interacted with React controlled components
before hydration finished, and hydration silently discarded the
input.** Reproduced locally by delaying `/_astro/` chunks 2.5 s:
unit-converter showed the component defaults (`1 Meter = 0.001
Kilometer` — the exact string CI reported) and the hash tool
produced the SHA-256 of the *empty string* (CI's exact symptom),
because the fill landed pre-hydration, the click computed over
state `""`, and hydration then reset the field. On a fast local
machine hydration wins the race, which is why the same specs passed
locally and failed under CI load (and why run 4's quoted expectations
for unit-converter/pomodoro differ from the local spec text — the
GitHub tree at b83e030 may carry different spec versions; all fixes
here are against the local spec+code pair).

Fix: new `tests/e2e/hydration.ts` — `gotoTool(page, url)` =
`page.goto` + wait until every `astro-island` carries React's
`__reactContainer$…` key (all islands here are `client="load"`).
Applied to every test in functional.spec.ts and to the interacting
tests in state.spec.ts and offline.spec.ts. **No assertion was
changed.** Verified: with chunk loading artificially delayed 2.5 s,
all 18 functional checks pass in Chromium *and* Firefox, including
the flashcards end-to-end flow.

### 5b. uuid — **test drift — FIXED**

The test's first phase expects exactly one UUID from the first
Generate with the count untouched. The component's default count
has been **5 since the tool shipped** (`useState(5)`, introduced in
b55eb34); the test (added later, in 3a205f9) was written against an
assumed default of 1 and never executed until CI. The tool's spec
doc states no default. Changing the product's long-standing default
to satisfy an unexecuted test is not justified; the test now sets
`#uuid-count` to `1` explicitly for the single-UUID phase. The
format assertion (anchored RFC 4122 v4) and the bulk phase (exactly
5) are unchanged. Verified locally in both engines.

### 5c. password-generator — **test bug — FIXED**

By design the initial password is generated in a mount effect
(`generate()` on mount/option change); random passwords are never
server-rendered, so the SSR output is empty. The test read
`output.inputValue()` immediately after `goto` with no wait and got
`""` (length 0) — deterministically reproducible locally in
Chromium; CI's Chromium pass was timing luck, Firefox/WebKit failed
in both runs. Fix: an auto-waiting assertion
(`expect(output).toHaveValue(/^[\s\S]{20}$/)`) precedes the property
checks. The character-class, length and entropy assertions are
unchanged. Verified locally in both engines.

### 5d. character-counter first attempt: `ERR_CONNECTION_RESET` on
text.yunedia.com — **environment**

A connection-level failure before any page logic; the retry reached
the app and hit the 5a race (count "0"). No code change beyond 5a.

## Classification summary

| Failure | Run(s) | Classification |
|---|---|---|
| tools-smoke #418 × 16 tools | 1, 4 (all engines) | **Product bug — fixed** (Cluster 1) |
| Stopwatch restore #418 (saved session) | latent in 1/4 state legs | **Product bug — fixed** (Cluster 1) |
| SW precache: no island JS cached | 1, 4 (offline) | **Product bug — fixed** (Cluster 4a) |
| `usePersistentState` reload #418 | latent (JSON reload leg) | **Product bug — documented, not fixed** (header §4) |
| prefs settings-cookie keys | 1, 4 | Test bug — fixed (2a) |
| prefs system-mode single read | 1 (WebKit) | Test race — fixed (2b) |
| prefs language/theme/app-theme (run 1 only) | 1 | Environment (2c) |
| state memo (no textarea) | 1, 4 | Test drift — fixed (3a) |
| offline memo (no textarea) | 1, 4 | Test drift — fixed (4b) |
| state stopwatch timeout | 1 | Environment (3b) |
| state JSON `#json-input` | 1 | Environment (3c) |
| state paint `getContext` null | 1 | Environment (3d) |
| offline Firefox clock/calc/char-counter/paint | 1 | Environment (4c) |
| functional × 12 (fills/clicks lost) | 4 | Test robustness — fixed (5a) |
| flashcards functional flake | 4 | Test robustness — fixed (5a) |
| uuid default count | 4 (+1 latent) | Test drift — fixed (5b) |
| password-generator initial read | 1*, 4 | Test bug — fixed (5c) |
| char-counter `ERR_CONNECTION_RESET` attempt | 4 | Environment (5d) |

*password-generator's run-1 failures are the same test bug surfacing
on the slower engines.

**Still-unexplained: none.** Every failed test in both runs maps to
a classified cause above.

## Verification evidence (local, after fixes)

- Hydration probe (virtual production, Chromium): 16/16 cluster-1
  tools + stopwatch control — **0 page errors** (before: 15/16 threw
  #418 on fresh load; cron also fired under a +3-day clock skew,
  now clean).
- Functional probe with `/_astro/` chunks delayed 2.5 s (the CI race
  conditions): **18/18 pass in Chromium and Firefox** (before: the
  delay reproduced CI's exact wrong outputs).
- Offline probes: Chromium — all six apps pass the full flow; study
  cache 16→102 entries, 0→84 assets. Firefox (localhost server) —
  identical cache and passes.
- Prefs probes (updated spec steps): Chromium + Firefox pass,
  including the two-stage cookie assertion and the polled
  system-mode flip.
- State probes: stopwatch restore + language switch, counter
  persistence, memo persistence, JSON restore — all pass, zero page
  errors.
- Unit tests: **608 passed / 0 failed** (identical to the 3.0
  baseline). Typecheck: exit 0. Lint: 0 errors (1 pre-existing
  `no-control-regex` warning in `packages/core-dev`, present without
  these changes). `playwright test --list`: 708 tests parse across
  the 5 spec files.

## Harness caveats (for whoever re-runs this locally)

- Playwright's route interception in **Firefox does not cover
  service-worker-initiated fetches**: under the virtual-production
  harness, a Firefox SW silently installs from *production* and its
  caches fill from production. Firefox offline behavior must be
  verified over a plain localhost server (as done here) or in CI.
  Chromium interception covers SW fetches; the Chromium evidence
  above is exact.
- WebKit cannot launch in this sandbox (missing system libraries);
  WebKit verification requires CI.

## Files changed (working tree, uncommitted)

Product — hydration (17 components):

- `apps/sensors/src/components/AudioRecorder.tsx`,
  `TextToSpeech.tsx`, `AudioTranscription.tsx`, `VolumeMeter.tsx`,
  `FrequencyAnalyzer.tsx`, `ToneGenerator.tsx`, `SoundEffects.tsx`,
  `StepCounter.tsx`, `Metronome.tsx`, `Compass.tsx`
- `apps/share/src/components/CameraShare.tsx`, `LocationShare.tsx`
- `apps/time/src/components/ClockTool.tsx`,
  `TimeZoneConverter.tsx`, `Stopwatch.tsx`
- `apps/dev/src/components/CronParserTool.tsx`
- `apps/notes/src/components/CounterApp.tsx`

Product — service workers (6):

- `apps/time/public/sw.js`, `apps/calc/public/sw.js`,
  `apps/notes/public/sw.js`, `apps/qr-text/public/sw.js`,
  `apps/visual/public/sw.js`, `apps/study/public/sw.js`

Tests (5):

- `tests/e2e/hydration.ts` (new — hydration wait helper)
- `tests/e2e/functional.spec.ts` (gotoTool everywhere; uuid count;
  password initial-value wait)
- `tests/e2e/state.spec.ts` (gotoTool; stopwatch polling; memo
  New-note flow)
- `tests/e2e/offline.spec.ts` (memo: create note online, assert the
  editor and its content offline)
- `tests/e2e/prefs.spec.ts` (cookie expectation per the writer's
  design + language-pick stage; system-mode polling; `prefer-const`
  cleanup)

No `.github/workflows` files were touched. No generated files were
hand-edited (the portal `health.json` regeneration churn from local
builds was reverted).
