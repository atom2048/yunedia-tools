# Design Quality Gates — Yunedia Tools (Phase UI-9)

Written 2026-11-19. Purpose: make design quality a property of
the structure, not of whoever happens to review a change — so a
future tool addition cannot silently degrade layout,
accessibility, hydration correctness or initial-JS weight. This
document is the map and the gate definitions; it deliberately
does **not** duplicate the documents it points to. Where a system
already existed (tokens, motion, perf budgets, the axe audit, the
V-5 delivery gates), UI-9 wired it into a gate instead of
building a second one.

## 1. The system map (single sources of truth)

| Layer | Source of truth | Notes |
|---|---|---|
| Component Catalog | `docs/design/COMPONENT_CATALOG.md` | Every shared React/Astro component: purpose, key props, when to use, when not to. Living examples: the portal Component Gallery (`/design-system/`, noindex). |
| Design Tokens | `DESIGN_SYSTEM.md` §1 (values) + `packages/ui/src/global.css` (implementation) | Colour, spacing (4 px scale), radius tiers, shadows, motion, z-layers, typography. Token names are stable API. |
| Motion System | `docs/design/MOTION_SYSTEM.md` + tokens in `DESIGN_SYSTEM.md` §1.5 | Rules, duration/easing scale, per-component inventory, exit contract, reduced-motion gates, forbidden list. |
| Responsive conventions | `DESIGN_SYSTEM.md` §§5.5–5.8 + `docs/design/MOBILE_UX.md` (measured audit) | 320 px is the design floor (WCAG reflow reference); wide content scrolls inside its component, never the page; tap targets 44 px with the exception set measured and registered in MOBILE_UX (the UI-5 harness set: 17 known exceptions, e.g. prose links, Leaflet attribution — new exceptions need the same measurement record, not a shrug). |
| Accessibility conventions | `docs/design/ACCESSIBILITY.md` (diagnosis + fix record) + `docs/accessibility.md` | Contrast pairs are measured, not assumed; `incomplete` from axe is never a pass (§2, a11y gate). |
| i18n / RTL conventions | `docs/design/I18N_GLOSSARY.md` (canonical action words; source of truth `packages/i18n` `action.*`) + `AGENTS.md` i18n rules + `DESIGN_SYSTEM.md` §5.6 | 12 locales ship together; layout uses CSS logical properties, never per-locale hacks. |
| Page composition | `DESIGN_SYSTEM.md` §§5.8–5.11 (Templates A–I) | Every tool page is a template or a recorded exemption. |
| Decorative accents | `docs/design/DECORATIVE_ACCENT_POLICY.md` (rule) + `docs/design/DECORATIVE_ACCENT_AUDIT.md` (classification of record) | Lines and colour are used only when they mean something; headings ship no decorative line in either design mode. Enforced by the decorative-accents gate in §2. |
| Adoption verdicts for candidate libraries | `docs/design/THIRD_PARTY_LICENSES.md` | Per-library adopt / pattern-only / reject verdicts with license analysis (UI-0). Distinct from the installed-dependency inventory in §5 below. |

**Adding or changing a token** (procedure, from DESIGN_SYSTEM
§6): the value is added to `global.css` and §1 of DESIGN_SYSTEM
in the same change — never written inline in a component. Colour
tokens carry measured contrast ratios; changing one re-runs the
a11y gate (§2) and updates the record. Renaming a token is a
breaking change; removals go through a zero-reference usage
audit.

## 2. The gates

All gates run against locally built dists (`pnpm -r build`
first) in Chromium — local Playwright cannot reach production
from the dev VM, and these are pre-deploy gates by design; the
production-side gates (audit, link check, delivery config,
Production E2E) stay in `docs/quality-gates.md` and
`docs/phase-v5-gates.md`. Every gate below was proven in both
directions at UI-9 (§3): PASS on the clean tree, FAIL on an
intentionally broken dist.

| Gate | Command | Catches | Threshold and its ground |
|---|---|---|---|
| Layout overflow | `node scripts/check-layout.mjs` | Major layout breakage: document-level horizontal overflow on the 20 flagship pages × widths 320/390/640/1280 (80 checks) | **0 px.** UI-5 measured 0 px across 94 surfaces after its fix pass; UI-7 measured 0 in 24 reflow checks. The design contract (DESIGN_SYSTEM §5.5) is that wide content scrolls inside its component, never the page — any document overflow is a break by definition. The widest offending element is printed per failure. |
| Accessibility regression | `node scripts/check-a11y.mjs` (gate wrapper over `scripts/a11y-audit.mjs`) | New axe WCAG A/AA violations on the flagship set, light + dark (40 runs); pages that fail to load | **0 violation nodes** — UI-7 brought this set to 0, so any violation is a new regression. Incomplete results are never a pass: the gate tolerates only the `color-contrast` class up to its measured baseline (19 nodes/theme on this set — every node of that class was resolved by direct measurement in the UI-7 completion pass, minimum 5.70:1) and **fails on growth past the baseline** or on any other incomplete rule, which has no measurement resolution on record. |
| Hydration mismatch | `node scripts/check-hydration.mjs` | SSR/client first-render divergence (React #418/#423/#425 and hydration wording) on the flagship set, after a full scroll pass so `client:visible` islands mount | **0 signals.** The #418 family was a real production defect class (16 tools, Phase U; `docs/hydration-audit.md`); the two-pass restore in `@yunedia/state` makes first render match SSR by construction and this gate is its regression net. Scope limit, stated in the script: fresh-profile first load — divergence tied to a returning user's saved state is covered by that design and by the production E2E state suite, not by this gate. Other console errors are printed as warnings, never dropped. |
| Initial-JS growth | `python3 scripts/check-perf-budget.py` — **the existing gate is canonical; UI-9 adds no second one** | Per-app maximum initial JS (island refs + static-import closure), portal home HTML size, token-counter JS | Absolute budgets in the script and `docs/PERFORMANCE.md`: each app budget = its 2026-11-16 measured maximum × 1.25, so normal feature work fits but a heavy static dependency landing on a page trips it. Raising a budget requires a PERFORMANCE.md note in the same change. |
| Visual regression | `node scripts/visual-regression.mjs` (see §4) | Above-the-fold layout/typography drift on 20 representative pages × desktop/mobile (40 shots) | **1% of pixels** differing (per-channel delta > 10/255), the harness's standing default; byte-identical captures report as `identical`. Local gate only — baselines are machine-specific (§4). |
| Registry / i18n drift | `node scripts/check-contract.mjs`, `node scripts/i18n-audit.mjs` | Registry↔contract↔search-index↔sitemap disagreement; missing/extra locale keys | 0 drift, 0 missing/extra keys (existing gates, listed here so the set is complete; definitions in `docs/quality-gates.md` §1). |
| Decorative accents | `node scripts/check-decorative-accents.mjs` | Meaningless "AI-style" accent lines creeping back: forbidden naming (accent-bar / hero-accent / gradient-line / decorative / glow / neon / ornament family), pseudo-element gradient bands, gradient rules with strip geometry (height ≤ 8 px) — scanned in **source** (`packages/ui/src`, `apps/*/src`), so it fires even on a change never built locally | **0 findings** outside the reviewed allowlist. Ground: the Decorative Accent Policy (`docs/design/DECORATIVE_ACCENT_POLICY.md`) — a line or colour is used only when it means something; the audit (`docs/design/DECORATIVE_ACCENT_AUDIT.md`) classified every existing line/colour use, and the meaningful ones (progress, focus, selected, toast state, data encodings, the brand logo tile) are the allowlist. Proven both directions at introduction (2026-11-19): PASS on the clean tree (2,307 source files, 1 allowlisted construct), FAIL on a scratch tree with an injected `.yt-accent-bar`, a `::before` gradient band and a `yt-hero-accent` class (4 findings, exit 1); logs in `~/workspace/accent-evidence/`. |
| Delivery configuration | `node scripts/check-delivery-config.mjs` | Assets-first drift, lost security-header scope (production-side) | 17/17 apps match (V-5 gate; `docs/phase-v5-gates.md`). CI wiring is part of the §6 snippet. |

Unit tests, typecheck and lint remain gates of
`docs/quality-gates.md` §1 and are not redefined here.

## 3. UI-9 proof record (2026-11-19, local dists of `a043bb1`)

Each gate: clean-tree result, then the induced-break result.
Breaks were made in built `dist/` output only (never in source),
the file was restored afterwards and the restore verified by
sha256; scoped re-runs after restore PASS. Full logs:
`~/workspace/ui9-evidence/` (outside the repo).

- **Layout** — clean: 80 checks, 0 overflow, PASS. Break: a
  1600 px-wide div injected into the calc home dist → overflow
  1280/1210/960/320 px at widths 320/390/640/1280, exit 1.
- **A11y** — clean: 40 runs, 0 violations; incomplete =
  color-contrast 19/theme (the measured baseline), PASS. Break:
  an alt-less `<img>` and an unnamed `<button>` injected into the
  calc home dist → `image-alt` and `button-name` (both critical)
  in both themes, exit 1.
- **Hydration** — clean: 20 pages, no hydration signals (only
  warnings: the map page's tile requests failing through the VM
  proxy — environment noise, printed, not hidden), PASS. Break:
  the SSR preset text `05:00` on the timer page dist changed to
  `07:77` (island props untouched) → a genuine React **#418**
  pageerror, caught, exit 1.
- **Perf budgets** — clean: 19/19 PASS (portal home HTML
  113,843 / 150,000 B; token-counter JS 253,223 / 400,000 B;
  tightest margin: media `/pdf/` 364,876 / 380,000 B). Break:
  +200,000 B of comment padding appended to calc's React runtime
  chunk → calc max initial JS 499,434 B > 370,000 B budget,
  exit 1; restore → PASS.
- **Visual regression** — baselines regenerated with the §4
  pins (40 shots); two consecutive compare runs were
  **byte-identical on all 40 shots**, exit 0. Break: a red banner
  injected into the portal home dist → `portal-home-en` DIFF
  17.7% (desktop) / 24.5% (mobile) against the 1% threshold,
  exit 1; restore → 0 failing.

No gate in this set is unproven: every gate has failed on an
induced break and passed on the clean tree.

## 4. Visual regression — pinning and baseline policy

Harness: `scripts/visual-regression.mjs` (Phase P3, pins
completed at UI-9). What is pinned, and how:

- **Animations**: reduced-motion emulation; the site's own CSS
  collapses animations/transitions under it.
- **Theme**: `localStorage yt-theme = light` + `colorScheme:
  light`.
- **Datetime**: context timezone `Asia/Tokyo`; `window.Date`
  pinned to `2026-01-01T00:00:00+09:00` by an init script
  (no-arg construction and `Date.now()` return the fixed
  instant). Playwright's `page.clock` was considered and
  rejected: it also freezes timers, stalling deferred app work
  and changing what is captured.
- **Randomness**: `Math.random` replaced by a seeded mulberry32
  PRNG in the same init script; the seed resets per document and
  pages are visited in a fixed order, so sampled initial states
  (random tools, shuffled picks) are identical across runs.
- **Dynamic data**: dists are static builds; storage starts
  empty apart from the theme pin; service workers are blocked
  so a previous run's cache cannot serve different bytes.
  Captures wait for `document.fonts.ready` plus a settle delay.

**Baseline storage**: baselines live in
`tests/visual-baselines/` and are **gitignored on purpose** —
pixel output depends on the machine's font stack and renderer,
so a baseline is only meaningful on the machine that generated
it. Do not commit bulk baseline PNGs. Regeneration procedure on
any machine: `pnpm -r build`, then
`node scripts/visual-regression.mjs --update`, then a compare
run (expected: all `identical`). The committed design record is
textual: this section plus the UI-0 design baseline's
`docs/design/baseline/INDEX.md` (whose PNGs are likewise kept
out of git — see `.gitignore`). UI-9's run evidence (logs and
this proof record) lives in `~/workspace/ui9-evidence/`.

Because baselines cannot travel, visual regression is a
**local** gate: it is deliberately absent from the §6 CI
snippet. In CI the layout/a11y/hydration/perf gates carry the
regression net; visual comparison runs on the operator's
machine before deploys that touch shared CSS or components.

## 5. Dependency licenses — inventory and procedure

**Procedure** (re-run on any dependency change, and record the
result with the change):

```bash
pnpm licenses list --prod --json > licenses-prod.json
```

Group by license; then resolve every `Unknown` by hand from the
package's own `package.json` / LICENSE file in `node_modules`
(pnpm reports `Unknown` when the metadata field is absent — that
is a metadata gap, not a license). Any strong-copyleft license
in a **browser-shipped** dependency is reported to the operator
as a fact in the same change; dependencies are never swapped
silently to make a finding go away.

**Inventory, 2026-11-19** (production dependencies, 551
packages, 19 license groups; full JSON in
`~/workspace/ui9-evidence/licenses-prod.json`): MIT 413, ISC 56,
Apache-2.0 25, BSD-3-Clause 24, BSD-2-Clause 11, BlueOak-1.0.0
7, and single-digit permissive/dual groups (Unlicense, 0BSD,
CC0-1.0, CC-BY-4.0, Python-2.0, and dual forms). Findings that
are not plain permissive:

| Package | License (as recorded) | Where it runs | Note |
|---|---|---|---|
| `@ffmpeg/core` 0.12.10 | GPL-2.0-or-later | **Browser** — the eight ffmpeg.wasm tools (video app); the wasm core is self-hosted (`apps/video/public/ffmpeg/`, regenerated at build) and loads only when a video tool runs | Strong copyleft in a shipped binary, distributed as a separate wasm file, not linked into site code. Recorded as a fact; any response is an operator decision. |
| `@imgly/background-removal` 1.7.0 | AGPL-3.0 — `package.json` says "SEE LICENSE IN LICENSE.md"; the bundled LICENSE.md is the AGPL v3 text (pnpm reports `Unknown`) | **Browser** — the media app's background-removal tool, client-side | The strongest copyleft in the shipped set. Recorded as a fact; not acted on by UI-9. |
| `@img/sharp-libvips-linux-x64` 1.2.4 | LGPL-3.0-or-later | Build-time only (Astro image pipeline) | Not shipped to browsers. |
| `lightningcss` 1.33.0 (+ platform binary) | MPL-2.0 | Build-time only (Vite CSS processing) | File-level copyleft; not shipped as site code. |
| `dompurify` | MPL-2.0 **or** Apache-2.0 (dual) | Browser | The Apache-2.0 option is available under the dual grant. |
| `khroma` 2.1.0 | MIT (LICENSE file in the package; no `license` field, hence pnpm `Unknown`) | Browser (colour utilities) | Metadata gap only — resolved by hand per the procedure above. |

Adoption verdicts for libraries *considered but not (or
narrowly) adopted* live in `THIRD_PARTY_LICENSES.md`; this
section is the inventory of what is actually installed.

## 6. Workflow wiring — owner action (one integrated snippet)

`.github/workflows/*` cannot be written through the GitHub App
(403), so workflow changes are pasted by the owner in the Web UI
— the same route as every previous workflow update. The snippet
below is the **single** paste target: it combines the pending
V-5 `delivery-config` job (from `docs/phase-v5-gates.md`, whose
standalone snippet it supersedes) with the new UI-9
`design-gates` job. Paste both jobs into
`.github/workflows/audit.yml` (top level under `jobs:`):

```yaml
  delivery-config:
    # V-5: Assets-first drift + security-header scope, sampled
    # against production. The script discovers its sample asset
    # from the live HTML, so it needs no local build.
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 24
      - run: node scripts/check-delivery-config.mjs

  design-gates:
    # UI-9 design quality gates (docs/design/DESIGN_QUALITY_GATES.md):
    # layout overflow, axe regression, hydration scan and perf
    # budgets against a full local build. Visual regression is
    # deliberately absent — its baselines are machine-specific
    # (see §4 of that document); it stays a local gate.
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 24
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - name: Regenerate dev app speed-test payload
        run: head -c 5242880 /dev/urandom > apps/dev/public/speed-payload.bin
      - name: Build all apps
        run: pnpm -r build
      - name: Install Chromium for the browser gates
        run: pnpm exec playwright install --with-deps chromium
      - name: Design quality gates
        run: |
          node scripts/check-layout.mjs
          node scripts/check-a11y.mjs
          node scripts/check-hydration.mjs
          python3 scripts/check-perf-budget.py
```

**Owner actions remaining after UI-9:**

1. Paste the snippet above into `audit.yml` via the Web UI.
   Until then, both jobs' scripts are committed and runnable
   locally, and the design gates run locally before deploys.
   The `design-gates` job is **unproven in CI** until its first
   run there — the scripts are proven locally (§3), the wiring
   is not.
2. Decide what, if anything, to do about the two
   browser-shipped copyleft findings in §5 (`@ffmpeg/core`,
   `@imgly/background-removal`). UI-9 reports them; it does not
   replace dependencies.
