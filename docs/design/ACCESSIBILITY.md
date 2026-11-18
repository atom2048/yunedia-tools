# ACCESSIBILITY.md — Phase UI-7 Accessibility Diagnosis (measurement only)

Diagnosis date: 2026-11-18. Scope: all 17 apps at the UI-4 generation,
measured against the **local dist builds** (the same dists verified
current for the UI-5 mobile audit; no rebuild was needed and no code,
config or production state was changed for this diagnosis).

Method, in brief (full detail in §7): axe-core (WCAG 2.0/2.1/2.2 A + AA
tags, the `scripts/a11y-audit.mjs` configuration) over 37 pages × 2
themes = 74 runs; a heading-sequence sweep over 217 English pages;
Playwright keyboard/focus probes on 7 surfaces; `prefers-reduced-motion`
probes on 3 surfaces; computed-style contrast measurement of the design
tokens actually in use, light and dark. Touch targets are **not**
re-measured here — see `docs/design/MOBILE_UX.md` (UI-5).

Raw results: `~/workspace/.tmp/ui7-a11y-audit/` (`axe-results.json`,
`heading-results.json`, `keyboard-results.json`,
`motion-contrast-results.json`, `progressbar-results.json`, plus the
probe scripts).

**What this diagnosis does not cover:** real screen-reader behaviour
(NVDA / JAWS / VoiceOver) — automated checks and DOM probes do not
substitute for it, and no claim below should be read as
screen-reader-verified. Non-English locales and RTL were not audited
(en only, per the UI-7 prep scope). Axe ran at a 1280×900 desktop
viewport only. States that require a real device or network (WebRTC
sharing, on-device model downloads, camera/mic permission flows) were
not exercised.

---

## 1. Axe results — 1 rule, 1 page, serious

74 axe runs (37 pages × light/dark), 0 navigation errors, applied theme
matched the requested theme in all 74 runs. Total violation nodes: **2**
(the same single element in both themes).

| Rule | Impact | Nodes | Pages (of 37) | New or known |
|---|---|---|---|---|
| `aria-progressbar-name` | serious | 2 (1 element × 2 themes) | qr-text `/text/` | **NEW** |

The element is a hand-rolled progress bar in
`apps/qr-text/src/components/TextCounter.tsx` (the character-count
target meter on the text tools page):

```html
<div class="mt-3 h-3 w-full overflow-hidden rounded bg-black/10
     dark:bg-white/10" role="progressbar" aria-valuenow="0"
     aria-valuemin="0" aria-valuemax="100">…</div>
```

It has no `aria-label`, no `aria-labelledby` and no `title`, so a
screen reader announces an unnamed progressbar. The shared
`@yunedia/ui` `Progress` component cannot produce this defect (its
`label` prop is required and rendered as `aria-label`), and the other
hand-rolled bars that were checked do it correctly (notes ListApp
passes `aria-label`). This is a local implementation that bypassed the
shared component.

### Same defect, latent (renders only after interaction)

Two more instances of the identical pattern exist outside the axe
page set's initial DOM. Both were confirmed by direct DOM measurement
after interaction, not by inference:

| Instance | How confirmed | Result |
|---|---|---|
| `apps/time/src/components/MultiTimer.tsx` (`.yt-progress` bar, /timer/) | Opened /timer/, clicked "Add timer"; 2 progressbars appeared in the DOM | `aria-label` = null, `aria-labelledby` = null on both — **defect confirmed** |
| `apps/qr-text/src/components/Translator.tsx` (model-loading bar, /translate/) | Source inspection: identical unnamed `role="progressbar"` markup (lines ~759–766). Runtime trigger not reproducible in this VM (the loading state requires a model fetch from the HF CDN, which is unreachable here) | **Source-confirmed, runtime-unverified** |

### Incomplete (axe could not determine)

`color-contrast`: 68 nodes (34 light + 34 dark) — text over gradients,
images or layered backgrounds where axe cannot compute a ratio. §5
verifies the token-level pairs by computed style; element-level pairs
over imagery remain partially unverified and are listed as a P3 manual
check in §6.

### Why the P3 baseline read 0

The Phase P3 baseline (0 violations) used the same WCAG-tag run
configuration. Two of this diagnosis's findings are invisible to that
configuration by construction: axe's `heading-order` rule is a
best-practice rule and carries **no WCAG tag**, so a WCAG-tag run never
fires it (§2 is therefore based on the heading sweep, not axe); and
the progressbar on /text/ postdates or escaped the P3 page sample.
The P3 result was accurate for what it measured; it was not a
platform-wide guarantee.

### Coverage note

The axe set's "portal /tools/" run audited the portal's 404 page:
`/tools/` has no index page in the dist (the per-tool pages live at
`/tools/<id>/`), and the local server mirrors production by serving
the app 404 there. The 404 page itself has 0 violations and a single
h1. The real listing surfaces — portal home and all 11
`/categories/<id>/` pages — were covered (home and
`/categories/time/` in the axe set; all 11 categories in the heading
sweep, all HTTP 200).

---

## 2. Heading-order sweep — 12 pages with an h1→h3 skip

217 English pages swept (portal 166 incl. all listing and
`/tools/<id>/` pages; study 16/16 tool pages; calc 10/10; finance 1/1;
plus the axe-set pages of the other 13 apps). Every page has exactly
one h1; no page is missing an h1; no page has multiple h1s.

**12 pages** contain a heading-level skip. The pattern is identical
everywhere: the tool island's own section titles are emitted as **h3**
directly under the h1, before the page's h2 content sections
("How to use" / "Notes" / "FAQ"). The h3s *inside* the FAQ section
(questions under the h2 "FAQ") are correctly nested and must not be
touched.

The three known UI-4 carryovers all reproduce and are in the list:
calc `/percentage/`, finance `/`, study `/flashcards/`. The other 9
pages are newly enumerated by this sweep.

### Fix list (change only the listed h3s to h2, or wrap them under an h2)

| Page | h3(s) sitting directly under the h1 |
|---|---|
| study `/base-converter/` | "The same value in common bases" |
| study `/credits/` | "Progress", "Requirement categories", "Courses" |
| study `/flashcards/` | "Decks" |
| study `/graph/` | "Values at integer x" |
| calc `/` | "History" |
| calc `/discount/` | "Breakdown", "Results" |
| calc `/percentage/` | "What is P% of a number?", "A is what percent of B?", "Percent change" |
| finance `/` | "Allocation by type", "Add an entry", "Back up / restore" |
| ai `/image-classification/` | "Environment & model storage" |
| dev `/regex/` | "Highlighted preview (3)" |
| map `/` | "Saved places" |
| sensors `/audio/` | "Saved recordings (this device only)" |

205 of 217 pages have no skip. Because the sweep outside
portal/study/calc/finance is sampled (axe-set pages only), more
instances of the same island-title pattern may exist on unswept tool
pages; the fix should be applied at the component pattern level (the
island section-title element), not only page by page.

---

## 3. Keyboard and focus probes — no blocking defect found

Real Playwright keyboard events (Tab / Enter / Escape / Ctrl+K)
against local dists, 7 surfaces, ~175 sampled Tab stops. **No stop in
any walk lacked a visible focus indicator** (computed outline or the
`--yt-ring` box-shadow present on every focused element), and no
interactive element in the probed flows was unreachable by keyboard.

| Surface | Result |
|---|---|
| Portal home — skip link | First Tab stop is the skip link; on focus it is visible in the viewport (8,8; 145×42) with the ring applied. Enter jumps to `#main` (scrollY 0→89). Note: `document.activeElement` reports BODY after activation — the sequential-focus start point moves to the target (standard anchor behaviour), focus is not programmatically placed on the main element. |
| Portal home — Tab walk | 30 stops sampled (header, hero search, personal rail, tool cards): 0 without indicator. |
| Portal home — command palette | Ctrl+K moves focus to the palette search input (role=combobox, aria-label "Search tools…"). 8 consecutive Tabs stayed inside the palette. Escape closes it and **focus is restored to the exact card link focused before opening**. |
| Portal `/design-system/` — Dialog demo | Opening via keyboard puts initial focus inside the dialog (close button, ring visible). Tab cycles within the dialog's 3 controls (trap verified over 6 Tabs). Escape closes and **focus is restored to the "Open dialog" button**. Consistent with the UI-2 focus contract. |
| Time `/timer/` | 25 stops: nav links, inputs and buttons all reachable, 0 without indicator. |
| Dev `/json/` (editor) | Textarea is in the Tab order (reachable); selects and action buttons reachable; 0 without indicator. |
| Media `/pdf/` (PDF tools) | The FileDropzone file input **is** reached by Tab (`tabIndex` 0, rendered visibly as the dropzone area) and carries an accessible name via `aria-labelledby` (the UI-4 fix holds). 0 stops without indicator. |
| Study `/flashcards/` | 30 stops sampled, 0 without indicator. Observation: ~21 of the first 30 stops are navigation/category links before the tool's own controls — long but not blocking; the skip link mitigates. |
| Portal `/workspace/` | 30 stops: workflow controls (buttons, textarea, inputs) reachable, 0 without indicator. Same nav-links-first observation as flashcards. |

Minor observations, not defects: in the /pdf/ and /flashcards/ walks,
one Tab stop in 30 landed on BODY — consistent with focus wrapping at
the end of the tab order in these samples; the probe cannot
distinguish wrap-around from a one-off focus reset, and no stop was
*lost* (subsequent Tabs continued into content). Labelled P3 for a
manual re-check during the UI-7 fix pass.

---

## 4. Reduced motion — honoured on all probed surfaces

Playwright `reducedMotion: "reduce"` emulation; surfaces: portal home
(Showcase hero), time /timer/, portal /workspace/.

| Surface | Under `reduce` | Under `no-preference` (control) |
|---|---|---|
| Portal home | `matchMedia` reduce = true; computed transition-duration **0s**, animation-duration **0.00001s** on sampled elements; 0 running animations | transitions 0.12–0.15s present |
| Time /timer/ | same collapse (0s / 0.00001s), 0 running animations | transitions 0.12–0.15s present |
| Portal /workspace/ | same collapse (0s / 0.00001s), 0 running animations | transitions 0.12–0.15s present |

The platform's reduced-motion handling (durations collapse to ~0
rather than animations being removed) works as designed on every
probed surface, including the Showcase-mode hero.

---

## 5. Contrast — all token pairs pass WCAG 2.2 AA

Ratios computed from the tokens' computed values on the portal home
(the token set is platform-global), light and dark. Thresholds: 4.5:1
normal text, 3:1 large text / UI components.

| Pair | Light | Dark | AA text (4.5) |
|---|---|---|---|
| `--yt-text` on `--yt-bg` | 18.08 | 16.48 | pass / pass |
| `--yt-text` on `--yt-surface` | 18.08 | 14.65 | pass / pass |
| `--yt-text-soft` on `--yt-bg` | 5.98 | 7.53 | pass / pass |
| `--yt-text-soft` on `--yt-surface` | 5.98 | 6.69 | pass / pass |
| `--yt-text-soft` on `--yt-bg-soft` | 5.49 | 7.03 | pass / pass |
| `--yt-accent` on `--yt-surface` | 6.29 | 7.35 | pass / pass (also passes as text) |
| `--yt-accent-strong` on `--yt-surface` | 7.90 | 9.81 | pass / pass |
| `--yt-accent` on `--yt-bg` | 6.29 | 8.27 | pass / pass |
| white on `--yt-accent` (primary-button pairing) | 6.29 | — | pass |
| `--yt-warning` on `--yt-surface` | 5.02 | 10.19 | pass / pass |
| `--yt-danger` on `--yt-surface` | **4.83** | 6.15 | pass / pass (closest margin, light) |
| `--yt-success` on `--yt-surface` | 5.02 | 7.47 | pass / pass |

Rendered-element spot checks agree: body text computes to the token
values in both themes; the sampled `.yt-muted` element computes to
`--yt-text-soft`. No pair falls below AA in either theme. The closest
margins are light-theme `--yt-danger` (4.83) and `--yt-warning` /
`--yt-success` (5.02) — passing, but with little headroom; any future
lightening of these tokens breaks AA first here.

Caveat: these are token-pair ratios. The 68 axe `color-contrast`
"incomplete" nodes (§1) are element-level cases axe could not resolve
(text over gradients/images); they are not proven violations, and
they are not proven passes either.

---

## 6. Prioritized UI-7 fix list

**P1 — blocks keyboard / screen-reader operation: none found.**
No keyboard trap, no unreachable control, no missing focus indicator,
and no focus-contract failure was measured on any probed surface.

**P2 — WCAG AA violations (fix in UI-7):**

1. **Unnamed progressbars** (`aria-progressbar-name`, serious;
   WCAG 4.1.2 Name Role Value). Replace the hand-rolled bars with the
   shared `Progress` component (label required) or add an
   `aria-label`: `TextCounter.tsx` (measured on /text/),
   `MultiTimer.tsx` (measured on /timer/ after adding a timer),
   `Translator.tsx` (source-confirmed on /translate/).
2. **Heading-level skips on 12 pages** (WCAG 1.3.1 / 2.4.6; §2 fix
   list). Emit the island section titles as h2. Apply at the
   component-pattern level and re-sweep, since sampling outside
   portal/study/calc/finance may have missed instances.

**P3 — polish / manual verification:**

3. Manually check the 68 axe `color-contrast` incomplete nodes
   (text over gradients/imagery), starting with accent-soft surfaces.
4. Re-check the one BODY Tab stop seen in the /pdf/ and /flashcards/
   walks to rule out a one-off focus reset.
5. Consider reducing the nav-link run before tool controls on
   /flashcards/ and /workspace/ (skip link already mitigates; this is
   efficiency, not compliance).
6. Guard the light-theme `--yt-danger` / `--yt-warning` /
   `--yt-success` tokens against future lightening (margins ≤ 5.02).
7. Add `heading-order` coverage to the recurring audit: the current
   WCAG-tag axe configuration structurally cannot see it. (Audit
   configuration change — listed here as a recommendation, not made
   by this diagnosis.)

---

## 7. Method and reproducibility

- Axe: `scripts/a11y-audit.mjs` configuration (axe-core from the repo
  root devDependency, `runOnly` tags wcag2a/wcag2aa/wcag21a/wcag21aa/
  wcag22aa), driven by `axe-run.mjs` in the raw-results directory
  with an extended page set (37 pages: every app's home/entry page
  plus at least one tool page; portal home, tools-404, one category
  page, /workspace/, /my/, /status/, /design-system/). Theme pinned
  pre-paint via the `yt-theme` localStorage key, as in the P3 script.
- Heading sweep: `headings-only.mjs` — DOM heading sequences for all
  English pages discoverable in the portal/study/calc/finance dists
  (walk to depth 3, locale directories excluded) plus the axe set;
  217 pages, 0 errors, 216× HTTP 200 + the portal /tools/ 404 noted
  in §1.
- Keyboard/focus: `keyboard-probe.mjs` — real Tab/Enter/Escape/Ctrl+K
  events; focus indicator judged from computed `outline` and
  `box-shadow` of `document.activeElement` after each Tab.
- Progressbar follow-up: `progressbar-probe.mjs` — DOM query for
  `[role="progressbar"]` before/after interaction.
- Motion/contrast: `motion-contrast.mjs` — `reducedMotion` emulation,
  `document.getAnimations()` + computed durations; token values read
  from `getComputedStyle(document.documentElement)` and ratios
  computed with the WCAG relative-luminance formula (light-theme
  ratios recomputed from the recorded token hex values after a
  parser gap on 3-digit hex; dark-theme ratios from the probe
  directly — both from the same measured token values).
- All probes ran against the local dists served on 127.0.0.1
  (`scripts/local-dist-server.mjs`), headless Chromium (Playwright
  1.65.1), viewport 1280×900.
- Cross-reference: touch targets and mobile layout are covered by
  `docs/design/MOBILE_UX.md` (UI-5) and deliberately not duplicated
  here.

---

## UI-7 fix pass — results (2026-11-18, local only)

Implemented against the P2 list above. Status: **IMPLEMENTED**, not
VERIFIED — every check below ran against local dists in headless
Chromium, not production, and no real screen reader (NVDA / JAWS /
VoiceOver) was used; nothing here is screen-reader-verified, exactly
as in the diagnosis. Not deployed, not pushed.

### Fixed — P2.1 unnamed progressbars (WCAG 4.1.2 Name Role Value)

- `apps/qr-text/src/components/TextCounter.tsx`: `aria-label={s.target}`
  added (the existing localized string already used as the section's
  label). Styling untouched.
- `apps/qr-text/src/components/Translator.tsx`: `aria-label={s.loadingModel}`
  added (existing localized string). Source-level fix; runtime still
  unverified — the loading state requires a model fetch from the HF
  CDN, unreachable from this VM (the same limitation the diagnosis
  recorded).
- `apps/time/src/components/MultiTimer.tsx`: the hand-rolled bar was
  replaced with the shared `Progress` component (`label={t.label}`;
  timer labels are always non-empty via the `s.defaultLabel`
  fallback). Runtime re-probe (`progressbar-probe.mjs`): after
  "Add timer", both bars report `aria-label="Timer"` — before, both
  were null.
- Post-fix source inventory: the only remaining hand-rolled
  `role="progressbar"` in `apps/` is notes `ListApp.tsx`, which
  already passes an `aria-label`.

### Fixed — P2.2 heading-level skips (WCAG 1.3.1 / 2.4.6)

- All 19 elements on the 12 diagnosed pages were promoted h3 → h2:
  BaseConverter, CreditManager (×3), Flashcards (`s.decks`),
  FunctionGraph, Calculator, Discount (×2), Percentage (×3),
  AssetTracker (×3), ModelEnvironment, RegexTester, MapApp
  (`s.savedPlaces`), AudioRecorder.
- Pattern-level extension, as §2/§6 instructed: the heading sweep
  was re-run over **every English page of all 17 apps** (305 pages,
  same method; script `headings-all-apps.mjs` in the diagnosis
  scratch directory). It found 11 more pages with the identical
  pattern that the diagnosis's sampling had missed — time
  `/calendar/`, time `/clock/timezone-converter/`, dev `/cron/`,
  dev `/uuid/`, media `/closet/`, media `/image/bulk-rename/`,
  media `/image/scan/`, sensors `/health/`, sensors `/measure/`,
  sensors `/vision/`, ai `/models/` — and all 17 island titles there
  were promoted. Four source-confirmed conditional titles in
  already-touched components were promoted with them: Flashcards
  deck-name view titles (×2) and MapApp `selectedPoint` /
  `searchResults`. Total: **40 heading elements on 23 pages**.
- One sizing exception: ModelEnvironment's title sits inside
  `.yt-card`, whose h3 rule carries its size (1rem, 6px bottom
  margin). It was promoted to h2 with that size/margin preserved
  inline, so inside the card the level change is purely semantic.
  All other promoted titles are bare headings and take the shared
  base h2 scale (1.3rem vs the h3 1.08rem) — the same scale as the
  pages' existing content-section h2s. That size change is a
  deliberate consequence of the level change and is recorded here
  for UI-8's Before/After comparison.
- FAQ-question h3s (correctly nested under the h2 "FAQ") were not
  touched, per §2.

### Re-measurement (local dists, same harness — before → after)

| Check | Before (diagnosis) | After (fix pass) |
|---|---|---|
| axe violations, 74 runs | 2 nodes (`aria-progressbar-name`, qr-text /text/, both themes) | **0** |
| axe incomplete `color-contrast` | 68 nodes | 68 nodes (unchanged — P3 manual item) |
| Heading sweep, diagnosis set (217 pages) | 12 pages with an h1→h3 skip | **0** (every page still exactly one h1) |
| Extended sweep (305 pages, all apps) | 23 pages with a skip (12 diagnosed + 11 found) | re-run blocked — see environment note |
| Perf budgets (`check-perf-budget.py`) | within budget at J1/O1 baselines | **PASS, all 19 checks** (portal HTML 113,843 B ≤ 150,000; token-counter JS 253,223 B ≤ 400,000; tightest app ratio: media 364,876 / 380,000) |
| Unit tests | 642 | 642 passed, 0 failed |
| Typecheck / build | — | all packages typecheck clean; all 17 apps build (exit 0) |

No performance budget was over its limit, so no perf remediation
was made and no budget value was changed.

### Environment note (verification gap, recorded honestly)

At ~09:13 UTC on 2026-11-18, mid-verification, this VM's shell
channel began refusing file writes (`os.write` → EPERM "Operation
not permitted"; Chromium launches then die with SIGTRAP because
the browser cannot write its profile). File-tool writes were
unaffected. The axe re-run, the 217-page sweep, the progressbar
probe, both builds, the test suite and the perf-budget check above
were all completed **before** the failure and are unaffected. What
it blocked:

1. The extended 305-page sweep could not be re-run after the
   11-page (round-2) fixes. Those fixes are build-verified and
   source-verified only; re-running `headings-all-apps.mjs` is the
   first follow-up in a healthy session.
2. The P3 #4 keyboard re-check (the BODY Tab stop on /pdf/ and
   /flashcards/) could not be re-run.
3. The local commit of this change set was still pending at the
   time of writing (`git commit` fails with "unable to write loose
   object file"). When committing, exclude
   `apps/portal/src/data/health.json`: its working-tree diff is
   only the build-regenerated `generatedAt`/`gitHead` metadata,
   unrelated to UI-7.

### Intentionally left / unverified (P3)

- #3: the 68 `color-contrast` incomplete nodes are unchanged.
  Element-level pairs over gradients/imagery remain a manual check;
  they are not proven violations and were not "fixed".
- #4: BODY Tab stop re-check — not re-run (environment note);
  remains an open manual check.
- #5: nav-link run before tool controls on /flashcards/ and
  /workspace/ — efficiency, not compliance; not changed.
- #6: light-theme `--yt-danger` / `--yt-warning` / `--yt-success`
  margins (4.83 / 5.02 / 5.02) — tokens pass AA today; no values
  changed and no automated guard was added. The recommendation
  stands as recorded.
- #7: `heading-order` in the recurring audit configuration — not
  changed (recommendation only). The extended sweep lives in the
  diagnosis scratch directory, not in `scripts/`.
- Non-English locales / RTL: the sweep remained en-only, as in the
  diagnosis. The promotions change tag levels only (strings
  untouched), but locale heading order was not re-measured.

### Resolution addendum (2026-11-18 evening) — environment incident closed

The two open items left by the fix pass are now closed:

- **Extended sweep re-run (final confirmation):** `headings-all-apps.mjs`
  re-executed against the rebuilt dists on 2026-11-18: **305 English
  pages across all 17 apps, 0 errors, 0 pages with heading-level
  skips.** The 11 additionally fixed pages are confirmed at runtime,
  not only by source inspection.
- **Local commit:** the fix pass is committed as `8ab5479`
  ("UI-7 fix pass: progressbar names, heading order (40 elements, 23
  pages)", 27 files; `apps/portal/src/data/health.json` excluded —
  build-regenerated metadata only). `git fsck --strict` passes.

Environment incident record (for recurrence): from ~2026-11-18 09:13
UTC, shell-path writes began failing with EPERM in this VM — git
loose-object writes (`fatal: unable to write loose object file:
Operation not permitted`) and Chromium profile writes (SIGTRAP) —
while file-tool writes and plain shell file creation in other
directories still worked. Ruled out by direct inspection: `.git`
ownership/permissions were normal, no `*.lock` files existed, disk
was at 6% with inodes free, and no repository corruption resulted
(fsck clean; the working tree was intact throughout). The failure
cleared on its own by ~10:21 UTC with no permission changes made; no
blanket chmod/chown, lock deletion, reset, or re-clone was performed.
Judged a transient environment fault, not a code or repository
problem. Workaround if it recurs: stop writing, preserve the working
tree as-is, wait and retry the commit, and keep an off-tree
checkpoint — a `git bundle` of `main` plus a `format-patch` of the
uncommitted-range commits were stored at
`~/workspace/backups/yunedia-tools-2026-11-18/` for this incident.

---

## UI-7 completion pass — contrast resolution and re-verification (2026-11-18)

Closes the two P3 items the fix pass left open (#3 contrast, #4 BODY
Tab stop) and re-verifies the surfaces the diagnosis covered, against
the post-fix build (local `b912733` tree, rebuilt in full). All checks
are local-dist, headless-Chromium measurements; **no real screen
reader was used, and nothing in UI-7 is screen-reader-verified.**
Axe reporting 0 violations is not a claim of full WCAG 2.2 AA
conformance. Raw results: `contrast-results.json`,
`keyboard-results.json`, `progressbar-state-results.json`,
`zoom-results.json`, `ar-heading-results.json` in the diagnosis
scratch directory (`contrast-resolve.mjs`, `zoom-check.mjs`,
`ar-headings.mjs`, `progressbar-state.mjs` alongside).

### P3 #3 closed — the 68 `color-contrast` incomplete nodes, resolved by measurement

Method: every node from the diagnosis axe results was re-located on
the current dist and measured directly. Foreground = the computed
`color` of the rendered text (for an empty textarea/input, the
`::placeholder` colour; for a filled one, the value colour).
Background = the element's own and ancestors' background stack,
enumerated to the root: solid layers alpha-composited to opaque;
a CSS `linear-gradient` backdrop sampled at 0.5% steps along the
whole gradient line, stops composited over the backdrop beneath.
Ratios use the WCAG relative-luminance formula; thresholds 4.5:1
(normal text) / 3:1 (large text).

Classification (per the completion-pass brief):

- **(a) Machine-judgeable: 68 of 68 nodes** (34 elements × 2 themes).
  Every node's backdrop resolved to solid token colours or to the
  one deterministic gradient token. Breakdown and worst cases:
  - 50 nodes — 25 primary buttons (`.ytui-btn--primary` /
    `.yt-btn-primary`) on `--yt-accent-grad-strong`: worst-case
    **5.70:1**, occurring at the 55% stop (#7c3aed), identical in
    both themes (the gradient is theme-independent); sampling
    confirms interpolation between stops never dips below the
    lowest stop. Threshold 4.5 → **pass**.
  - 10 nodes — placeholders in 5 textareas on solid `--yt-bg`:
    5.98:1 light / 7.53:1 dark (`--yt-text-soft`, placeholder
    opacity 1); the workspace memo textarea renders its placeholder
    in the full text colour (18.08 / 16.48). → **pass**.
  - 6 nodes — solid-background text: calculator ⌫ / − keys 18.08
    light / 14.65 dark; the Leaflet zoom-out glyph 21:1 in both
    themes (an `aria-hidden` span inside the labelled zoom control;
    measured anyway as the control's visible glyph). → **pass**.
  - 2 nodes — filled textarea text (regex sample): 18.08 light /
    16.48 dark. → **pass**.
  - Minimum ratio across all 68 nodes: **5.70:1**. No violation was
    found, so no code change was made for contrast.
- **(b) Manual-confirmation list: 0 nodes.** No node's backdrop
  involved a raster image, a `<canvas>`, or a non-linear /
  translucent-over-image layer, so nothing fell into the
  human-check category. That is a measured property of this node
  set, not a general rule: any future incomplete node over imagery
  belongs to (b) and is **not** a pass until a human checks it.
  The diagnosis §5 caveat stands for any such future case.

### P3 #4 closed — the BODY Tab stop is focus wrap-around

Keyboard probe re-run (same harness, 8 surfaces, 184 sampled stops):
**0 stops without a visible focus indicator on every surface**,
matching the diagnosis. On media `/pdf/` and study `/flashcards/`
the single BODY stop is stop **17 of 30 in both walks**, and the
stop immediately after it is the skip link (the first stop of the
tab order): both pages have 16 tabbable stops before the sequence
wraps, and Chromium reports BODY for the wrap step. No stop is lost
and no focus reset occurs. Dialog (design-system demo): initial
focus lands inside, the 6-Tab cycle stays inside, Escape closes
and focus returns to the "Open dialog" button. Command palette:
8 Tabs stay inside; Escape restores focus to the exact card link
focused before opening. Both focus contracts hold post-fix.

### Progressbar state exposure

- TextCounter (qr-text `/text/`): `aria-valuenow` tracked the input
  exactly — 0 at load, 25 after 200 of 800 target characters, 100
  after 800. Name (`aria-label` from the fix pass), min and max are
  present.
- MultiTimer (time `/timer/`): after starting the 60-second preset,
  the bar's `aria-valuenow` fell 100 → 95 over 3.3 s, matching the
  elapsed fraction. Name present via the shared `Progress`
  component.
- Neither bar sets `aria-valuetext` and neither sits in a live
  region: the value is programmatically determinable and current,
  but proactive announcement depends on the screen reader and on
  the user navigating to the bar. Whether NVDA / JAWS / VoiceOver
  announce these updates acceptably is **unverified** (no screen
  reader available in this environment).
- The notes ListApp bar renders only when a list exists; it was not
  present in the page's initial state. Its `aria-label` stands as
  source-confirmed from the fix pass.

### Zoom / reflow (WCAG 1.4.10 reference widths)

12 representative pages × 640 CSS px (200% equivalent at a 1280 px
reference) and 320 CSS px (400% equivalent): **document-level
horizontal overflow on 0 of 24** combinations (`scrollWidth` equals
the viewport width everywhere), so no page requires two-dimensional
scrolling. Elements extending past the right edge are confined to
internal scroll/clip regions: the header nav strip
(`overflow-x: auto` — at 320 px the language summary's last ~36 px
starts outside the strip's visible part and is reached by strip
scroll; the opened menu itself fits the viewport, per UI-5), the
Leaflet tile pane (clipped by design), and the media segmented row.
These are recorded as observations, not page-level reflow failures;
how strictly to read 1.4.10 for a scrollable nav strip is an
operator design decision, noted here rather than adjudicated.
Checked via equivalent CSS widths in headless Chromium — not via
browser zoom on a real device.

### Arabic (RTL) heading sample

14 ar pages across 9 apps (portal home / category / workspace,
study flashcards / base-converter, calc home / percentage, finance
home, time timer, qr-text text, ai image-classification, dev regex,
map home, sensors audio): all HTTP 200, `lang="ar"`, `dir="rtl"`,
exactly one h1, **0 heading-level skips**. The promotions hold in
ar. (In the multi-subdomain apps the locale tree lives under the
tool prefix — `/timer/ar/`, `/text/ar/`, `/audio/ar/` — as in
production routing.) Other non-English locales were not swept;
the en full sweep (305 pages, 0 skips) stands from the fix pass.

### Gate re-run on the completion build

axe 74 runs: **0 violations**, `color-contrast` incomplete 68 (the
same nodes resolved above). Unit tests **642/642**, typecheck
clean, lint 0 errors (1 registered warning), performance budgets
**19/19 PASS**. No source file changed in this pass — the only
repository change is this section.

### Still unverified (unchanged honesty list)

Real screen readers (NVDA / JAWS / VoiceOver) for every UI-7 claim;
the Translator loading bar at runtime (model fetch from the HF CDN
is unreachable from this VM); zoom behaviour via real-device
browser zoom (equivalent-width emulation only); heading order in
the ten non-en, non-ar locales; P3 #5 (nav-link run length) and #6
(token margin guard) remain open as recorded, and #7
(`heading-order` in the recurring audit configuration) remains a
recommendation only.
