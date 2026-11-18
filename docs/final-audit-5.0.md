# Final audit — Yunedia Tools 5.0 (UI-0–UI-9 + Phase V, 2026-11-19)

Closure record for the 5.0 programme (quality / UI-UX / performance /
accessibility / i18n / maintainability) and Phase V, written from the
phase records, the deploy log (`docs/quality-gates.md` §3) and this
session's re-verification. Every number below names its source;
anything whose source could not be confirmed in this session is
marked 未確認 (unconfirmed) rather than filled in. This audit made
**no production deploy and no code change** — its repository changes
are this document and the GitHub sync recorded in §6.

State vocabulary follows `AGENTS.md`: IMPLEMENTED is not VERIFIED,
and a gate is not complete until E2E has succeeded on the deployed
commit.

## 1. Track-by-track record

| Track | Content | Local commit | GitHub commit | Production state | Verification |
|---|---|---|---|---|---|
| UI-0 | UX audit of all 17 apps; Precision Utility principles (`DESIGN_PRINCIPLES.md`); third-party license verdicts (`THIRD_PARTY_LICENSES.md`); design baseline index (100 local screenshots) | `e22f9f5` | Snapshot SHA 未確認 — deliverables verified blob-identical on current main (e.g. `docs/design/UX_AUDIT.md` blob `0cfd4477…`, checked 2026-11-19) | No production change (audit only) | Measurement record: `docs/design/UX_AUDIT.md`, `docs/design/baseline/INDEX.md` |
| UI-1 | Shared design-token layer in `global.css`; F1 segmented-overflow and F2 RTL scroll-region fixes; `.yt-note` / `.yt-btn-ghost` defined; `.yt-progress` unified; portal Component Gallery at `/design-system/` (noindex) | `025b9e5` | `462fdbd` | **DEPLOYED** 2026-11-17, all 17 apps | Staging smoke 2/2 per app before each production deploy; post-deploy production audit 519 pages, 0 problems |
| UI-2 | Motion system CSS; Dialog/Drawer exit presence with focus fix; Toast warning variant + `--yt-warning` token; showcase entrance animation; shared SVG chrome icons in BaseLayout | `3244c99` | `3a4ca66` | **DEPLOYED** 2026-11-17, all 17 apps | Staging smoke per app (3 apps held until re-smoke passed); post-deploy audit 519 pages, 0 problems |
| UI-3 | Portal home recomposition (showcase hero + large search, zero-layout-shift personal rail, category sections; full tool list moved to new `/categories/<id>` pages, 11 categories × 12 locales); ToolCard redesign; command palette rebuilt on shared overlay hooks | `3d6448f` | `72241a6` | **DEPLOYED** 2026-11-17, all 17 apps | Post-deploy audit 539 pages, 0 problems; published URLs 3,588 (132 new category URLs) |
| UI-4 | Templates A–I adopted across all 17 apps; `lt` split into `@yunedia/tool-registry/localized`; CopyButton consolidation 6/6 onto the shared component; card favourite toggles; `FileDropzone` replaces hand-rolled dropzones | `4bf9500` | `a7c33da` | **DEPLOYED** 2026-11-18, all 17 apps (2026-11-17 deploy held by the Workers 429 limit; resumed after the 00:00 UTC reset) | Staging smoke 38/38 on re-run; post-deploy audit 539 pages, 0 problems; perf budgets pass |
| UI-5 | Mobile fixes: 44 px tap targets; header 151 px → 103 px at 320/360 px with the language menu inside the viewport; horizontal overflow eliminated; safe-area support | `4b5f4ef` (deployed together with UI-6) | `e6c2259` | **DEPLOYED** 2026-11-18, all 17 apps | UI-5 harness re-run on identical-build local dists: 94 surfaces × widths, 94/94 OK, overflow 0, tap-target violations 17 (the registered exception set); Production E2E #19 (below) |
| UI-6 | 12-locale copy fixes: 46 strings + 2 layout fixes; canonical action-word glossary (`docs/design/I18N_GLOSSARY.md`, source of truth `packages/i18n` `action.*`) | `975454f` (included in `4b5f4ef`) | `e6c2259` | **DEPLOYED** 2026-11-18, all 17 apps | Spot checks on shipped dists: SemanticSearch placeholder translated in all 12 locales; Clear/Delete distinction shipped (de "Leeren", id "Bersihkan"); Paint pt-BR 320 px overflow 0 px; ar pages `dir="rtl"` with logical properties; Production E2E #19 |
| UI-7 | Accessibility fixes: 3 unnamed progressbars moved onto the shared `Progress` component (TextCounter, Translator, MultiTimer); heading-level skips fixed on 40 elements / 23 pages. Completion pass: the 68 axe `color-contrast` incomplete nodes resolved by direct measurement; keyboard / progressbar-state / zoom / Arabic-heading re-verification (no source change in the completion pass) | `8ab5479` (fix), `c03aff1` (records), `7b4a326` (completion) | `509d00f` (tree-identical to local `7b4a326`) | **DEPLOYED** 2026-11-18, all 17 apps | axe 74 runs, 0 violations; contrast 68/68 machine-judged pass (§2); heading sweeps en 305 pages / ar 14 pages, 0 skips; Production E2E #20 (below) |
| UI-8 | Before/After UX proof: 6 scripted tasks × 2 widths, lab vitals, tap-target re-measurement — **measurement only, no code change** | `a043bb1` | Synced with this audit (§6) | No production change by design | `docs/design/UI8_BEFORE_AFTER.md`; screenshots and raw JSON in `~/workspace/ui8-evidence/` and `~/workspace/.tmp/ui8-measure/` (kept out of git) |
| UI-9 | Design quality gates: layout-overflow, a11y-regression and hydration check scripts; visual-regression determinism pins; Component Catalog; gate definitions + proof record; dependency license inventory | `37d71c9` (scripts), `9b93e12` (catalog + gates doc) | Synced with this audit (§6) | No production change by design; **CI wiring pending owner action** (§5.1) | Both-directions proof per gate on local dists (§2); `docs/design/DESIGN_QUALITY_GATES.md` §3 |
| Phase V | Worker invocation optimisation: all 17 apps migrated to Assets-first behind one zone-level header transform rule; capacity plan; V-5 recurrence gates | Records `65541c0`, `3e94c9d`; production generation = local tree `7dc9b22` | `465ac56` | **COMPLETE / DEPLOYED** 2026-11-18 | CI #46 and Production E2E #17 green on `465ac56`; delivery-config 17/17; 40/40 hostnames verified; closure record `docs/PHASE_V_FINAL_AUDIT.md` |

Production E2E anchors for the final two rollouts:

- **#19** — manual `workflow_dispatch` on `e6c2259` (the deployed
  UI-5+UI-6 commit), 2026-11-18:
  https://github.com/atom2048/yunedia-tools/actions/runs/44291811706
  — chromium 187/187, firefox 187/187, webkit 181 passed + 6 skipped
  (offline service-worker specs, skipped on WebKit by design),
  0 failures.
- **#20** — manual `workflow_dispatch` on `356b50e` (the UI-7 tree
  plus its deploy-log commit), 2026-11-18:
  https://github.com/atom2048/yunedia-tools/actions/runs/44319276649
  — same per-browser results, 0 failures.

## 2. Measured values (aggregate)

Production state after the final (UI-7) rollout, 2026-11-18
(`docs/quality-gates.md` §3):

- Production audit: **539 pages, 0 problems**; full link check
  **3,588 / 3,588** URLs answer a direct 200.
- Delivery configuration: **17/17** apps match the Assets-first
  design (two consecutive runs; one immediate post-rollout read
  flagged 1 app and did not reproduce — recorded as propagation
  timing in the deploy log).
- Unit tests **642/642**; typecheck clean; lint 0 errors (1 warning,
  registered in `docs/quality-gates.md` §5a); performance budgets
  **19/19 PASS**.

Accessibility (UI-7 completion pass, `docs/design/ACCESSIBILITY.md`):

- axe: **74 runs, 0 violations** (37 pages × light/dark).
- Contrast: the 68 `color-contrast` *incomplete* nodes (34 elements ×
  2 themes) were resolved by direct measurement of the full
  background stack — **68/68 pass**, minimum **5.70:1** (the primary
  button's `--yt-accent-grad-strong` gradient at its worst stop);
  placeholders 5.98:1 / 7.53:1. Manual-confirmation list: **0** (no
  node sits over imagery or a nonlinear gradient). Rule recorded:
  *incomplete is never a pass*; any future imagery case goes to the
  manual list.
- Headings: English sweep **305 pages, 0 skips**; Arabic sample
  14 pages / 9 apps, all 200, `lang=ar`, `dir=rtl`, exactly one h1,
  0 skips.
- Keyboard: 8 surfaces, **184 stops, 0 without a visible focus
  indicator**; Dialog focus trap + restore and command-palette
  containment confirmed; the /pdf/ + /flashcards/ BODY stop was
  determined to be tab-order wrap-around and closed.
- Progressbar state: `aria-valuenow` tracks the real value
  (TextCounter 0→25→100 toward 800 chars; MultiTimer 100→95 after
  3.3 s of a 60 s preset).
- Zoom/reflow: 640 px (200% equivalent) and 320 px (400% equivalent)
  over 12 pages — 0 document-level horizontal overflow in 24 checks.

UI-8 Before/After (same-condition lab measurement,
`docs/design/UI8_BEFORE_AFTER.md`; Before = local `7dc9b22` tree —
the local tree identical to the GitHub `465ac56` generation — After
= the UI-5+6+7 production generation):

- **Task operation counts unchanged in all 6 tasks × 2 widths** —
  the UI phases changed no procedure, and the measurement does not
  support a "faster" claim: task-time differences (max 73 ms) sit
  inside the overlapping run-to-run ranges.
- **Tap-target violations 852 → 17** (of 3,809 targets; the 17 are
  the registered UI-5 exception set: Leaflet attribution, the clock
  checkbox element whose label is the 44 px target, Markdown prose
  links). Page-overflow records **7 → 0**. Header height at
  320/360 px **151 px → 103 px**; the language menu fits a 320 px
  viewport after, not before.
- Initial JS byte-identical except timer **+282 B** (MultiTimer's
  move to the shared Progress component). JS heap within ±0.02 MB
  on every page. CLS 0 everywhere except Workspace
  (0.012 → 0.010 mobile, 0.024 → 0.022 desktop). LCP differences
  (−16 ms … +28 ms) are within measurement noise.
- **The one clear regression: initial CSS +1,156 B (+2.5–2.7%) on
  every app** — the shared stylesheet additions for 44 px targets,
  header recomposition and safe-area support. No LCP effect was
  measured, but the byte increase is a fact and is recorded as one.

UI-9 gate proof (local dists of `a043bb1`,
`docs/design/DESIGN_QUALITY_GATES.md` §3) — every gate proven in
both directions; breaks were induced in built `dist/` output only,
restored afterwards and the restore sha256-verified:

- Layout: clean 80 checks, 0 px overflow, PASS → induced 1600 px
  element FAIL (overflow reported at all 4 widths).
- A11y: clean 40 runs, 0 violations, PASS (incomplete =
  color-contrast 19 nodes/theme, the measured baseline) → induced
  alt-less `<img>` + unnamed `<button>` FAIL (`image-alt`,
  `button-name`, both critical, both themes).
- Hydration: clean 20 pages, 0 signals, PASS → induced SSR text
  change produced a genuine React **#418**, caught, FAIL.
- Perf budgets: clean 19/19 PASS → induced +200,000 B chunk padding
  FAIL (499,434 B > 370,000 B budget); restore → PASS.
- Visual regression: baselines regenerated under the determinism
  pins (fixed datetime 2026-01-01 +09:00, seeded mulberry32 PRNG,
  Asia/Tokyo, reduced motion, service workers blocked); two
  consecutive compare runs **byte-identical on all 40 shots** →
  induced red banner FAIL (17.7% desktop / 24.5% mobile vs the 1%
  threshold); restore → 0 failing.

## 3. Unverified items (honest list)

None of the following was verified in any 5.0 phase; each carries
its closing condition.

1. **Real screen readers** (NVDA / JAWS / VoiceOver) for every UI-7
   claim. Progressbars carry no `aria-valuetext` or live region, so
   active announcement is screen-reader-dependent. Closes with a
   real screen-reader pass over the representative surfaces.
2. **Real-device Safe Area geometry and software-keyboard
   behaviour** — CSS support shipped in UI-5; geometry on a physical
   notched device was never measured. Closes with a real-device
   check.
3. **Field Core Web Vitals** — no CrUX or RUM data exists; every
   LCP/CLS figure in UI-8 is a lab value under CDP throttling, and
   INP is not lab-measurable (an event-duration proxy was recorded
   and is *not* reported as INP). Closes with field data collection,
   which is a product decision (analytics) for the owner.
4. **Translator loading bar at runtime** — the unnamed-progressbar
   fix is source-confirmed, but the loading state requires a model
   fetch from the Hugging Face CDN, which is unreachable from the
   development VM. Closes in CI or a browser that can reach the CDN.
5. **Zoom** was verified by CSS-width emulation (640 px ≙ 200%,
   320 px ≙ 400%), not by real-device browser zoom.
6. **Heading order in the ten non-en, non-ar locales** — the
   verified sweeps cover English (305 pages) and an Arabic sample
   (14 pages) only.
7. **UI-9 `design-gates` CI job** — the scripts are proven locally
   (§2); the wiring is unproven in CI until its first run after the
   owner pastes the §5.1 snippet.
8. **UI-0's GitHub snapshot SHA** — the phase predates the current
   sync records; its deliverables are verified blob-identical on
   current main (§1), but the snapshot commit itself is 未確認.

## 4. What did not change

- The 4 BLOCKED tools (market-charts, live-directory, trend,
  real-estate-stats) remain BLOCKED on their recorded external
  conditions (`docs/BLOCKED.md`); real-estate-stats still unblocks
  only with an MLIT API key the owner registers in his own name.
- AdSense remains disabled (no Publisher ID exists; none invented).
- Operating cost remains ¥0/month structurally: no Workers Paid
  subscription, so overages return 429 rather than billing (the
  2026-11-18 rollouts ended at 83,801 of the 100,000 daily free
  invocations, no 429 during the UI-7 rollout itself).
- Yunedia Network / Connect resources were not modified by any 5.0
  phase.

## 5. Residual risks and owner decisions

1. **`audit.yml` wiring (owner, Web UI).** `.github/workflows/*`
   cannot be written through the GitHub App. The single paste
   target is the integrated snippet in
   `docs/design/DESIGN_QUALITY_GATES.md` §6 — it combines the
   pending V-5 `delivery-config` job (and supersedes the standalone
   snippet in `docs/phase-v5-gates.md`) with the new UI-9
   `design-gates` job. Until pasted, both jobs' scripts are
   committed and run locally before deploys, and the weekly cron
   runs the V-5 checks. This is the same item as Phase V residual
   #2 — it is one owner action, not two.
2. **Browser-shipped copyleft (owner decision).** From the UI-9
   license inventory (551 production packages, 19 license groups):
   `@ffmpeg/core` 0.12.10, **GPL-2.0-or-later**, ships as a
   self-hosted wasm file loaded only by the video app's ffmpeg.wasm
   tools; `@imgly/background-removal` 1.7.0, **AGPL-3.0** (bundled
   LICENSE.md is the AGPL v3 text), ships in the media app's
   background-removal tool. Both are recorded as facts; UI-9 did not
   swap any dependency, and any response is the owner's decision.
   (Build-time only, not shipped: `@img/sharp-libvips-linux-x64`
   LGPL-3.0-or-later, `lightningcss` MPL-2.0; `dompurify` is
   MPL-2.0/Apache-2.0 dual with the Apache option available.)
3. **V-4 clean-day actuals (scheduled 2026-11-20).** The first full
   post-migration organic day is 2026-11-19 (UTC). Its GraphQL
   counters are to be read on 2026-11-20 and the realised
   invocations/PV appended to `docs/phase-v4-capacity.md`. Until
   then, Phase V reduction figures remain structural/canary
   measurements plus projection — never presented as measured.
4. **`apps/visual/.i18n-work` stale JSON.** The working JSON there
   is stale relative to the shipped copy. A full regeneration is
   **forbidden** (it would revert shipped copy in 10 locales); only
   a targeted two-way sync is permitted, as its own change.
5. **UI-7 P3 leftovers** (recorded in
   `docs/design/ACCESSIBILITY.md`, intentionally untouched):
   #5 nav-link run length before tool controls on /flashcards/ and
   /workspace/ (efficiency, skip link already mitigates); #6 a guard
   for the light-theme `--yt-danger` / `--yt-warning` /
   `--yt-success` token margins (at most 5.02:1) against future
   lightening; #7 `heading-order` coverage in the recurring audit
   configuration — still a recommendation: the UI-9 a11y gate
   inherits the WCAG-tag axe configuration, which structurally
   cannot fire that best-practice rule.

## 6. GitHub sync record (this audit)

Before this audit, GitHub main was `c636a62` (the E2E #20 deploy-log
snapshot of local `6a9165a`) and the UI-8/UI-9 commits existed only
locally. A read-only check on 2026-11-19 confirmed the gap file by
file: 6 files absent on GitHub, 3 present with older blob SHAs.
The sync below was then executed with the established `push-files`
procedure (state check → only the incomplete files → re-fetch and
verify), restricted to `docs/**` and `scripts/**` text files:

<!-- SYNC-RECORD -->
**Sync addendum (2026-11-19, after the push).** The sync landed as
GitHub commit `b7cd2e5388b8e71327e4efb125219eaf8d7336c7` ("UI-8
report, UI-9 gates + catalog, final audit 5.0") on top of
`c636a62`. **10 files** were pushed: `docs/design/UI8_BEFORE_AFTER.md`,
`docs/design/COMPONENT_CATALOG.md`,
`docs/design/DESIGN_QUALITY_GATES.md`, `docs/final-audit-5.0.md`,
`docs/phase-v5-gates.md`, `docs/quality-gates.md`,
`scripts/check-a11y.mjs`, `scripts/check-hydration.mjs`,
`scripts/check-layout.mjs`, `scripts/visual-regression.mjs`.
After the push, every file was re-fetched from GitHub and its blob
SHA compared with the local `git hash-object` — **10/10 identical**.
This addendum itself (a change to this file only) is synced in a
follow-up push immediately after; the resulting GitHub main SHA is
the one carrying this paragraph, verifiable from the repository
history. Local commits covered by the sync: `a043bb1` (UI-8),
`37d71c9` and `9b93e12` (UI-9), `c3b6cac` (this audit).

No Production E2E run was triggered by the sync: `e2e.yml`'s push
path filters (`tests/**`, `playwright.config.ts`, `package.json`,
`pnpm-lock.yaml`, `packages/ui/**`, `packages/state/**`,
`.github/workflows/e2e.yml`) match none of the 10 paths, verified
against the workflow file (byte-identical local ↔ GitHub per
`docs/quality-gates.md` §4). The GitHub connector exposes no
check-run listing for push commits, so this statement rests on the
workflow definition, not on a run listing. (`ci.yml` triggers on
every main push by design; it carries no deployment steps.)
<!-- /SYNC-RECORD -->

`docs/IMPLEMENTATION_STATUS.md` was checked with its generator
(`node scripts/gen-status.mjs`, 2026-11-19): the regenerated output
is byte-identical to the committed file, so no status regeneration
was needed and the file is not part of the sync.

None of the synced paths falls under `.github/workflows/e2e.yml`'s
push path filters (`tests/**`, `playwright.config.ts`,
`package.json`, `pnpm-lock.yaml`, `packages/ui/**`,
`packages/state/**`, the workflow file itself), so the sync is not
expected to trigger a Production E2E run; if a run does start, its
result is tracked in the addendum.

## 7. Completion verdict

**Complete — deployed to production and verified on the deployed
commit:** UI-1, UI-2, UI-3, UI-4, UI-5, UI-6, UI-7, and Phase V.
The 5.0 production state is the UI-7 generation; its closing
evidence is Production E2E #19 (UI-5+UI-6) and #20 (UI-7), the
539-page / 3,588-URL post-rollout audits, and the gate set in §2.

**Complete — the deliverable itself, with no production change by
design:** UI-0 (audit and principles), UI-8 (same-condition
Before/After proof; its honest headline is that procedures and
speed did not change — reachability and failure-resistance did,
at the cost of +2.5–2.7% initial CSS), UI-9 (gate infrastructure
proven in both directions locally, catalog, license inventory).

**Remaining — owner actions:** the `audit.yml` paste (§5.1) and the
two copyleft decisions (§5.2). **Remaining — scheduled:** the V-4
clean-day actuals append on 2026-11-20 (§5.3). **Remaining —
unverified:** the 8 items in §3, of which the real screen-reader
pass (#1) is the largest; none of them blocks this closure because
each is recorded with its closing condition, and no claim in this
audit depends on them.

With the sync in §6 landed, **Yunedia Tools 5.0 is closed**: every
track in its scope (UI-0–UI-9) is either deployed and E2E-verified
or delivered as its intended non-production artefact, and what
remains is enumerated above rather than left implicit.
