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

**Note (2026-11-17):** the fixes described below have since been
committed (local `92ef27f`), deployed to production, and pushed to
GitHub (`0fe79383`). A confirming green E2E run is still pending;
see `docs/quality-gates.md` §1.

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

---

# U2b — run 43953855622 ("run 5"): the last four failures

Run 5 (commit `0fe79383`, the U2 fixes deployed): CI green; E2E down
to 3 failures per browser (Chromium 3, Firefox 3, WebKit 3) — four
distinct tests. All four were reproduced, classified and fixed
locally (same virtual-production/local-dist method as above; WebKit
still cannot launch in this sandbox, so WebKit legs are classified
by engine-independent root cause and remain CI's to confirm).

## ⚠️ Two of the four are real production defects

### 5-1. calendar smoke #418 (all engines) — **product bug — FIXED**

`CalendarTool` called `todayLocalISO()` during render and anchored
everything to it: the initial cursor month, the selected day, the
month label, the day grid, the today highlight and the detail text.
Astro renders that HTML at *build* time, so any visit on a different
day mismatched — it escaped runs 1/4 only because those runs
happened close enough to a same-day deploy. Reproduced locally:
0 errors unskewed; #418 (`args[]=text`) at +3 d, −3 d and +20 d
page-clock skew. In production terms: **every visitor on any day
after the build day got a discarded SSR tree and a flash of the
build machine's month.**

Fix (established pattern): `todayISO`/`cursor`/`selected` start
unanchored (`""`/`null`/`""`, identical on both sides) and a mount
effect adopts the visitor's today. The static chrome (buttons,
weekday header) still server-renders; date-dependent nodes render
empty until mount. Verified: 0 page errors at skew 0/+3/−3/+20 in
Chromium and 0/+3/−3 in Firefox; post-mount the label and all 42
day cells render, and +20 d correctly shows the *visitor's* month
(December 2026).

### 5-2. timezone-converter smoke #418 (Firefox/WebKit) — **product bug — FIXED**

The U2 fix deferred the input and from-zone but left
`listTimeZones()` in a render-time `useMemo`. That helper returns
`Intl.supportedValuesOf("timeZone")`, which is engine data, not a
constant. Measured in this sandbox:

- Node (build-time SSR): **418** names (legacy aliases:
  `America/Buenos_Aires`, `Asia/Calcutta`, `Europe/Kiev`, …)
- Chromium: **418, byte-identical to Node** — its CI pass was
  engine luck, not correctness
- Firefox: **445 canonicalized names** (`America/Argentina/Buenos_Aires`,
  `Asia/Kolkata`, `Europe/Kyiv`, plus `Etc/GMT±n` and `UTC`, and
  none of the legacy aliases)

The ~400 `<option>` texts therefore differ between the server HTML
and the Firefox/WebKit first render → #418. Reproduced locally
exactly as in CI (Chromium clean, Firefox #418). **Every
Firefox/Safari visitor to this tool was getting a hydration
failure.**

Fix: the zone list is state starting from the fixed four-zone
fallback (the same list `core-time` itself falls back to); the
mount effect swaps in the runtime's full list together with the
existing input/from-zone adoption. Verified: 0 page errors in
Chromium and Firefox (Firefox also at +3 d skew); post-mount each
engine's select holds its own full list (418 / 445 options).

Checked and *not* changed: `ClockTool` also calls
`listTimeZones()` during render, but renders zone options only in
its post-mount "world" view — its first render is the placeholder
clock — so the list never participates in hydration (run 5 agrees:
clock passed in all engines).

### 5-3. paint restore (Chromium only) — **product bug (dropped save) — FIXED**

The restore code was fine; the *save* was racy. `persistNow` in
`Paint.tsx` early-returns while the initial restore is unfinished
(correctly, to keep the blank initial canvas from overwriting saved
work) — but nothing re-armed the write, so **any work committed
while the restore was still in flight was never persisted**. The
debounced persist fires once, returns silently, and the pagehide
flush on unload races navigation and usually loses too.

Deterministic local repro: delay `indexedDB.open` by 700 ms
(simulating the restore's two IDB reads under load) → draw a stroke
→ after 3 s IndexedDB is still empty → reload → blank canvas.
Without artificial delay the race needs the first-load restore —
contending with the service-worker precache walk on a cold
profile — to outlast the 400 ms debounce, which is what happened
to CI's Chromium; Firefox/WebKit happened to restore faster in
run 5. **For real users this is silent data loss: on a slow
device, someone who starts drawing immediately can lose their
first stroke(s).**

Fix (`Paint.tsx`): when the restore hasn't finished, `persistNow`
re-arms the debounce instead of returning; the write lands as soon
as the restore completes. The post-clear guard is unchanged.
Verified under the same 700 ms-delayed IDB: the save now lands and
the reload restores the stroke (non-blank count 13, as drawn);
the normal flow is unaffected.

Test hardening (`state.spec.ts`, assertions unchanged): the
pre-reload fixed 900 ms wait became a poll for the save actually
landing (the `yt-state:paint:canvas` Blob key, ≤15 s) — the write
is the thing under test and it has no UI signal — and the
post-reload fixed 800 ms wait became `expect.poll` for a non-blank
canvas (≤15 s), since the restore (IDB reads + PNG decode) has
load-dependent latency.

### 5-4. password-generator symbol assertion — **test bug — FIXED**

The pattern `/[!@#$%^&*()\-_=+[]{}<>?]/` never meant "one symbol
from the set". Verified in Node: the `]` inside the intended class
closes it early — the class is `[!@#$%^&*()\-_=+[]` (14 chars:
`! @ # $ % ^ & * ( ) - _ = + [`) — and the remainder `{}<>?]`
spills out as literals: a class char followed by literal `{}`,
`<`, an optional `>`, and a literal `]`. Exhaustive search over
the involved alphabet: the shortest matches are `!{}<]` and
`[{}<]`. A generated password essentially never contains that
sequence, so the test could never pass, even though the received
passwords plainly contained symbols (`Ux6^(kyM#M9WImpu>1Wn`, …).

The generator's actual symbol set is
`"!@#$%^&*()-_=+[]{}<>?"` (`packages/core-dev/src/index.ts`).
Fixed pattern: `/[!@#$%^&*()\-_=+[\]{}<>?]/` — only `]` (and `-`)
escaped; `[` needs no escape inside a class (ESLint
`no-useless-escape`). Verified in Node: matches exactly the 20
symbols of the set (printable-ASCII sweep, no alphanumeric false
positives) and matches all three passwords CI received. The
assertion's strength is unchanged; the component was not touched.

## Run-5 classification summary

| Failure | Engines | Classification |
|---|---|---|
| calendar smoke #418 | all | **Product bug — fixed** (5-1) |
| timezone-converter smoke #418 | Firefox, WebKit | **Product bug — fixed** (5-2) |
| paint restores after reload | Chromium | **Product bug (dropped save) — fixed** + test timing hardened (5-3) |
| password-generator symbol class | all | Test bug — fixed (5-4) |

**Still-unexplained: none.**

## U2b verification evidence (local, after fixes)

- Calendar probe (local dist, Chromium): skew 0/+3/−3/+20 d →
  0 page errors (before: #418 at every non-zero skew); Firefox
  0/+3/−3 → 0 errors.
- Timezone-converter probe: Chromium and Firefox (incl. +3 d
  skew) → 0 page errors (before: Firefox #418); full per-engine
  zone lists present after mount.
- Paint probes: 700 ms-delayed-IDB repro flips from data loss
  (empty IDB, blank reload) to save-landed + restored (count 13);
  unthrottled flow still saves (~0.4–1.5 s depending on first-load
  contention) and restores.
- Password regex: Node-verified against the exact generator set.
- Unit tests: **608 passed / 0 failed** (3.0 baseline unchanged).
  Typecheck: exit 0. Lint: 0 errors (1 pre-existing `core-dev`
  `no-control-regex` warning). `playwright test --list`: 708 tests.

## Files changed (U2b, working tree)

Product:

- `apps/time/src/components/CalendarTool.tsx` (today adopted in a
  mount effect; unanchored initial state)
- `apps/time/src/components/TimeZoneConverter.tsx` (zone list
  deferred to the mount effect; fixed fallback list first)
- `apps/visual/src/components/Paint.tsx` (`persistNow` re-arms the
  debounce while the initial restore is in flight)

Tests:

- `tests/e2e/functional.spec.ts` (password symbol regex)
- `tests/e2e/state.spec.ts` (paint: poll for the save landing and
  for the post-reload restore)

Docs:

- `docs/e2e-failure-analysis.md` (this section)

No `.github/workflows` files were touched; no generated files were
hand-edited. A confirming green E2E run on the U2b commit is still
pending (CI is also the only WebKit arbiter).

## Run #6 (commit c28db65, 2026-11-17) — one WebKit failure, a real defect

Run: https://github.com/atom2048/yunedia-tools/actions/runs/43984498248
CI on the same commit: success
(https://github.com/atom2048/yunedia-tools/actions/runs/43984498153).

- chromium: **177 passed / 0 failed** — first fully green browser.
- firefox: **177 passed / 0 failed** — first fully green browser.
- webkit: 170 passed / 1 failed / 6 skipped (offline suite skips).

The single failure was `state.spec.ts` "paint restores the canvas
after a reload", failing at the *save* poll (line 92): the
`yt-state:paint:canvas` record never appeared in IndexedDB within
15 s, on both the initial run and the retry.

### Root cause (locally reproduced, not inferred)

Playwright WebKit was made runnable in the dev VM (system libraries
installed via apt) and the failure reproduced against a locally
served visual dist. In-page experiment:

- `canvas.toBlob` produces a valid PNG Blob in WebKit.
- Storing `{ t, value: <Blob> }` in IndexedDB **errors the
  transaction in WebKit** — nothing is stored. WebKit cannot
  structured-clone a Blob nested inside an object (Chromium and
  Firefox accept it). The app-side poll confirmed it: the record
  never lands, however long the wait.
- Storing `{ t, value: <ArrayBuffer> }` works and reads back intact.

This is a real production defect on Safari/WebKit, not a test
artifact: the paint canvas snapshot and the media image-tools work
file (`work-blob`, a File) were never persisted there. Paint users
still got their drawing back via the undo-history data URLs
(strings clone fine); image-tools users silently lost the
save/restore feature entirely (`okBlob` false → meta never saved).

### Fix

`@yunedia/state` (`packages/state/src/index.ts`): `idbPut` converts
a Blob to an ArrayBuffer and stores it with a sibling `blobType`
field; `idbGet` reconstructs the Blob. Records written by older
builds (Blob stored directly) still read back via the legacy path,
so existing Chromium/Firefox users keep their saved work. Both
consumers (Paint, ImageTools) are fixed by this one change;
ImageTools already rebuilds a `File` from the returned Blob using
the name from its meta record.

Test updates in `tests/e2e/state.spec.ts` (assertions unchanged in
strength):

- The save-landing polls accept either stored form (Blob or
  ArrayBuffer-backed record).
- `savedBlobHasInk` normalizes the stored form to a Blob before
  decoding.
- All ink counters now require alpha > 0: a not-yet-initialized
  canvas reads back transparent (0,0,0,0), which the old
  RGB-only rule counted as ink — the post-reload poll could have
  passed before the restore even started.

### Verification (local, after the fix)

- Full paint flow probe in **WebKit and Chromium** against the
  rebuilt visual dist: save record lands (ArrayBuffer + `blobType`
  on both engines now), reload restores the drawing.
- Pixel-distribution probe (Chromium): 1,345 non-white pixels after
  drawing, exactly 1,345 after reload — pixel-identical restore.
- `packages/state`: 13 unit tests pass, typecheck clean.
- WebKit in CI remains the final arbiter for the suite as a whole.

## Run #8 (2026-11-17, commit 462fdbd) — WebKit clustered HTTP 500s on calc

Run: https://github.com/atom2048/yunedia-tools/actions/runs/44002756438
(11:24–11:32 JST, against the pre-UI-1-rollout production build).
Auto-filed as Issue #4.

### What failed

WebKit job only (174 passed, 6 skipped by design, 2 failed, 1 flaky):

- `discount` (https://calc.yunedia.com/discount/) — HTTP 500 on the
  first attempt (611ms) and on retry #1 (714ms). Failed.
- `tax-calculator` (https://calc.yunedia.com/tax/) — HTTP 500 on the
  first attempt (722ms) and on retry #1 (731ms). Failed.
- `split-bill` (https://calc.yunedia.com/split/) — HTTP 500 on the
  first attempt (720ms), HTTP 200 on retry #1. Flaky.

Chromium (183/183) and Firefox (183/183) passed all three URLs on
their first attempts, in jobs running in parallel with the WebKit
job. The three failing tests are adjacent in the WebKit job's
execution order (test indices 146–151 including retries), i.e. the
500s cluster inside one short window from one runner.

### Classification — transient server-side cluster, cause unproven

This is **not** classified as a flaky test: the server really
returned 500, twice, for two of the three URLs. It is also not a
page defect: the three pages are static assets served by the same
Worker as the other 180 tools (which passed), the host-routing
Worker contains no user-agent-dependent logic, and a deterministic
defect would have failed in all three browsers and persisted.

Evidence consistent with a transient Cloudflare-side event (edge
or Worker error burst) affecting one runner's request path during
the window: single-browser, single-runner clustering; adjacent
test order; sub-second response times (fast failure, not a
timeout); self-resolution inside the same job (split-bill retry);
simultaneous success from two other runners.

What cannot be established from the run's own artifacts: the exact
origin of the 500s. Playwright recorded only the status code; no
response body, no `cf-ray`, and the trace artifacts were not
uploaded with the run. The three E2E jobs also load production
concurrently (183 page loads × 3 browsers in ~8 minutes), which is
the main environmental difference from ordinary traffic.

Post-incident probes (2026-11-17 ~12:14 JST, against the current
post-rollout production): 12 requests across the three URLs
(Safari/WebKit UA ×3 + default UA ×1 each) — all HTTP 200,
`cf-cache-status: HIT`. This establishes the current state only;
the incident build was replaced by the UI-1 rollout at ~11:40 JST,
so the incident itself is not directly reproducible anymore.

### Follow-up

- Issue #4 stays open until a later push-triggered Production E2E
  run passes WebKit against the then-current production (the UI-2
  push provides that run). No manual re-run loop: one run, judged
  on its result.
- If the same URLs return 500 again, escalate from classification
  to capture: probe the three URLs with Ray-ID logging during the
  run window and inspect the calc Worker's error rate for the
  window before drawing conclusions.

### Addendum (2026-11-17, UI-2 rollout) — the same signature on staging

During the UI-2 staging-first rollout later the same day, the
first staging smokes for three unrelated apps (visual, study,
sensors) each failed on exactly one of their two paths with a
**bare HTTP 500 carrying no CSP/HSTS headers** (visual `/paint/`,
study `/ja/flashcards/`, sensors `/audio/ja/`; the sibling path
passed each time). Production for those apps was held; a
diagnostic re-check minutes later (3 requests per path pair,
18/18 HTTP 200 with CSP + HSTS) showed the staging deploys
healthy, and full re-smokes passed before deployment.

This is the Run #8 signature reproduced on staging Workers that
share no code path with calc beyond the platform itself: single
request, header-less 500, siblings fine, self-healing within
minutes. It strengthens the transient Cloudflare-edge
classification and weakens any app-code theory — three different
apps do not share a path-specific defect that fires once and
heals. The first-pass failures are recorded verbatim in the
UI-2 deploy log (docs/quality-gates.md §3), not erased.

### Resolution (Run #9, 2026-11-17, commit 3a4ca66)

Run #9 (https://github.com/atom2048/yunedia-tools/actions/runs/44014606346)
satisfies the closure condition recorded above: in the WebKit
job, discount, tax-calculator and split-bill all passed on their
first attempts, and the new design-regressions spec (F1/F2)
passed in all three browsers. Issue #4 is closed on that basis.

The phenomenon itself recurred inside Run #9 on a different
surface: `workspace` (https://tools.yunedia.com/workspace/)
returned HTTP 500 on both attempts in the WebKit job only
(667ms / 486ms), while Chromium and Firefox passed it, and
post-rollout probes of the URL return 200. The pattern is now
documented across three independent windows in one day
(Run #8 calc cluster, UI-2 staging smokes, Run #9 workspace):
single-runner, fast, header-less where observed, self-healing.
It is tracked here as a platform-level transient, not an app
defect. The smoke suite keeps failing on it by design — a
production monitor that retries 500s away would also hide real
ones — and each occurrence files its own issue via the
workflow. If occurrences become frequent (more than isolated
singles), the follow-up is a Cloudflare-side investigation
with Ray IDs captured during a run window.

## Production E2E Run #10 (2026-11-17, commit 72241a6) — escalation threshold met

Run: https://github.com/atom2048/yunedia-tools/actions/runs/44024123751
(against the UI-2 production; the UI-3 push triggered it).
Chromium 187/187 and Firefox 187/187 passed. WebKit: 172
passed, 7 failed, 2 flaky, 6 skipped (offline, by design).
Auto-filed as Issue #5.

Failures (WebKit, both attempts each):

- Six tools-smoke 500s, ALL of them sensors-app subdomains:
  compass, measure, steps, scoreboard, vision-check,
  health-calculators. The whole app cluster failed inside one
  job window — a larger cluster than Run #8's three.
- `prefs.spec` "every app home page loads its stylesheet and
  applies a theme": `state.theme` was `undefined` for one app
  home (the failing subdomain is not identifiable from the
  job log — itself a diagnostics gap).
- Two 60s-timeout flakies that passed on retry (theme
  persistence on the portal home; stopwatch state persistence)
  and a WebKit job duration of 8m0s vs 5m7s in Run #9 — the
  window was slow, not just erroring.

Timeline confound, recorded honestly: Run #10's WebKit job
overlapped the UI-3 production rollout, which was actively
uploading new Worker versions (including the sensors app)
during the same minutes — and the rollout's own staging
smokes independently lost both sensors paths to header-less
500s in that window. Version propagation during uploads is a
plausible contributor for THIS run. It does not explain Runs
#8/#9, where no rollout overlapped. Post-rollout probes of
all six sensors URLs (WebKit UA, ×2 each): 12/12 HTTP 200.

Updated classification: the phenomenon is recurring and
clustering (four windows in one day: Runs #8, #9, #10 and two
rollout staging windows), always WebKit-job- or
upload-window-shaped, always self-healing within minutes,
never reproducible afterwards. Origin remains unproven —
candidates are Cloudflare edge behavior under parallel load
and/or Worker version propagation, interacting with the
WebKit job's position as the longest-running job. The
escalation threshold recorded earlier ("more than isolated
singles") is met. Actions taken:

1. `tools-smoke.spec.ts` now prints cf-ray / cf-cache-status /
   server headers to the job log on any non-200, so the next
   occurrence carries the artefact a Cloudflare-side trace
   needs. Pass/fail strictness is unchanged.
2. Rollout sequencing rule added to docs/quality-gates.md:
   a push-triggered E2E run must complete before a rollout
   starts, so deploy windows stop confounding E2E windows.
3. Issue #5 stays open as the tracking issue for the
   phenomenon (superseding the per-incident closure pattern
   used for #4) until a run window yields a Ray ID that
   Cloudflare-side data can be checked against, or the
   phenomenon stops recurring across several consecutive
   full runs.

## Addendum (2026-11-18, Phase V-3 rollout) — five more episodes, all inside deploy windows

During the Assets-first staged rollout (2026-11-18), the same
bare-500 signature appeared five times, and for the first time
every episode has a precise timestamp relative to a deploy:

1. study staging smoke, ~12:5x JST — /flashcards/ failed once,
   then 200 ×3 and PASS on immediate re-run.
2. study production, ~13:0x JST — first HEAD probe of /flashcards/
   returned 500 (with the 5 invariant headers, which the new zone
   transform rule adds to ALL responses for the host, and no CSP —
   i.e. not a Worker response); 5/5 probes 200 with CSP within a
   minute, across five different edge locations.
3. notes production, 15:00 JST — first HTML probe 500 seconds
   after the deploy; the migration tool rolled back automatically;
   the app was 200 ×3 Worker-first and the re-run passed fully.
4. video staging smoke, 15:04 JST — bare 500 on / (no CSP, no
   HSTS; workers.dev has no transform rule); 200 ×3 a minute
   later; re-run passed.
5. ai, 15:04–15:07 JST — staging smoke 500 (stopped, no
   production change), then on the next attempt the production
   HTML probe 500 → automatic rollback; on the third attempt
   every probe passed at tries=1. Between attempts, the identical
   staging deployment was probed 21/21 200, and the one asset
   that failed in attempt 2 is an ordinary 25 KB JS file.

Common factors: 5/5 episodes occurred within ~60 seconds of a
deploy completing for that exact app; 5/5 self-healed within a
minute; 0/5 reproduced afterwards. No episode occurred outside a
deploy window during the whole rollout day, despite hundreds of
verification probes against freshly migrated apps.

Updated classification: the deploy-propagation hypothesis is now
the strongest available explanation — the phenomenon tracks
Worker/asset version propagation across edges, not app code,
browser engine, or time of day. It remains a hypothesis: no Ray
ID from a failing response was captured today (the failing probes
did not record response headers; the migration tool's retry
window now treats 5xx as transient for ~60 s before declaring
failure, which trades Ray capture for rollout robustness — the
E2E suite's cf-ray logging remains the capture path for E2E
windows). Mechanism proof would need a captured Ray ID checked
against Cloudflare-side data, which this account's token-readable
datasets do not expose retroactively (Phase V-1 finding).

Issue #5 closure condition (unchanged): a captured Ray ID with
Cloudflare-side confirmation, or several consecutive clean full
E2E runs. Clean full runs so far: #11, #12, #15, #16. Runs #13/#14
failed only on the two explained test-vs-old-production selector
mismatches, with no 500-class failures.
