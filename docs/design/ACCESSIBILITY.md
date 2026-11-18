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
