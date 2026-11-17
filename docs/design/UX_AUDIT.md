# UX Audit — Yunedia Tools 5.0, Phase UI-0 (workstream A: code audit)

Date: 2026-11-17. Auditor: Muse (code audit; no source files were
changed by this audit). Companion document:
`docs/design/DESIGN_PRINCIPLES.md`. Baseline screenshots are a
separate UI-0 workstream and are not part of this document.

## 1. Method and scope

**Read in full**

- `packages/ui/src/global.css` (850 lines — the entire shared design
  system), `BaseLayout.astro`, `ToolShell.astro`, `ToolCard.astro`,
  `AdSlot.astro`.
- Portal: `components/pages/HomePage.astro`, `components/ToolSearch.tsx`,
  `components/CommandPalette.tsx`, `components/HomePersonal.tsx`,
  `components/MyYunedia.tsx`; structural skims of `WorkflowStudio.tsx`
  (1,833 lines) and `Workspace.tsx` (665 lines).
- Baselines: `docs/quality-gates.md`, `docs/accessibility.md`
  (Phase P3), `docs/PERFORMANCE.md` (Phases C/J1/O1),
  `docs/design-system.md` (Phase P3 record).

**Surveyed structurally (grep/count evidence over `apps/*/src` and
`packages/*/src`, `dist/` and `node_modules/` excluded)**

- Gradient, shadow, radius, backdrop-filter, inline-style, keyframes
  and media-query usage platform-wide; shared-class adoption counts;
  tab/dialog/dropzone/progress/clipboard/download pattern counts;
  inline i18n table counts; per-app source sizes.

**Sampled (flagship components read or skimmed, not every line)**

- time `ClockTool`, `MultiTimer`; calc `Calculator`; qr-text
  `QrGenerator`, `TextTransform`; dev `JsonFormatter`, `CodeArea`;
  media `PdfTools`, `ImageOcr`; visual `Paint`, `ColorPicker`;
  sensors `VolumeMeter`; share `ChatRoom`; ai `ImageClassification`,
  `ModelEnvironment`; study `Flashcards`; fun `Fortune`,
  `PuzzleGame`; finance `AssetTracker`; map `MapApp`; video
  `VideoProcessor`; notes `MemoApp`; schedule `CreateEvent` /
  `EventView` (pattern-level only).

**Map of the product**: `packages/tool-registry/src/index.ts` +
`contract.ts`, cross-checked against `apps/portal/public/search-index.json`
(144 entries: 140 published tools + 4 BLOCKED/unavailable). All 140
published tool pages render through `ToolShell` (verified: 140 files
import it).

**Not covered / limits**

- No visual or browser verification: this is a code audit. Anything
  about actual rendered appearance, real task timing, or real-device
  touch behaviour is inferred from code and marked as such.
- The functional flow audit already exists: `docs/audit-tool-ux.md`
  (Phase B, 2026-11-16) covers 47 tools' operation flows (keyboard
  shortcuts, presets, fullscreen, reconnection, editor features) with
  code evidence. This audit is the visual / interaction-design layer
  and deliberately does not repeat it; where the two overlap, the
  Phase B finding is cited.
- Per-tool operation counts below are counted from component code
  (clicks/actions to first result), not from timed user sessions.

## 2. Platform-wide findings, ranked by severity

### F1 — There is no shared React component layer at all (structural)

`packages/ui` contains **zero `.tsx` files**. The whole "component
library" is CSS classes in `global.css` plus four Astro components
(`BaseLayout`, `ToolShell`, `ToolCard`, `AdSlot`). Every React island
— the interactive layer of all 140 tools — composes raw HTML elements
with `yt-*` classes and inline styles. Consequences measured below:
**1,219 `style={{` blocks** in app sources (study 216, sensors 176,
calc 160, media 110, fun 82…), and every composite pattern (tabs,
progress, dropzone, copy feedback) re-implemented per tool. UI-1
cannot "restyle components"; it has to create the component layer
that does not exist.

### F2 — Inside components, the documented token scale does not reach

`docs/design-system.md` documents a stepped radius scale and token
colours, and `global.css` honours them. Component inline styles do
not:

- Inline `borderRadius` values found: `2px, 3px, 4px, 5px, 6px, 8px,
  10px, 12px, 50%`, plus the token — at least nine distinct steps
  where the system defines three (10 / 14 / 999).
- Inline `gap` mixes units freely: `10px` ×17, `8px` ×16, `12px` ×14,
  `0.5rem` ×10, `6px` ×9, `16px` ×8, `18px`, `24px`… No spacing token
  exists at all (`--yt-*` has no spacing scale), so every component
  invents its own rhythm.
- Inline `fontSize`: `0.85rem, 0.9rem, 1.15rem, 1.3rem, 1.4rem, 2rem,
  14px, 36` — off-scale values throughout.
- The `--yt-ring` focus token is defined in `global.css` and used
  **0 times**. Focus is implemented three different ways instead:
  the global `:focus-visible` outline, a box-shadow ring on inputs,
  and a negative-offset outline inside the palette.

### F3 — Phantom classes and a broken progress-bar contract (real defects)

- `.yt-note` is used **18 times** and `.yt-btn-ghost` **10 times**;
  neither class is defined in any stylesheet in the repository.
  Ghost buttons (video file-remove / cancel, and others) silently
  render as ordinary bordered buttons; status notes render as
  unstyled blocks.
- `.yt-progress` is defined **twice**, in `apps/media/src/styles.css`
  and `apps/video/src/styles.css`, as a div wrapper expecting a
  child fill div (`.yt-progress > div`). Media uses it that way
  (with correct `role="progressbar"` ARIA in `ImageOcr` /
  `TableToCsv`). `apps/video/src/components/VideoProcessor.tsx`
  instead renders a native `<progress className="yt-progress">`
  element, which the div-oriented CSS cannot style as intended —
  the video tools' progress bar does not render as the designed
  pill bar. The video stylesheet's own comment admits the copy:
  "Mirrors the media app's helper classes so the two media-heavy
  apps look the same."

### F4 — No icon system; cards lead with a hostname

- The entire platform contains **6 inline `<svg>` elements**, all
  functional graphics (analog clock face, compass, measure overlay,
  asset chart), none of them UI icons.
- Chrome iconography is emoji / text glyphs whose rendering varies
  by OS: 🔍 in the header search control, ☀ / ☾ / ◐ in the theme
  menu (`BaseLayout.astro`), ★ / ☆ for the workspace favourite
  toggle (`Workspace.tsx`).
- Tool cards have **no icon at all**. In all four card
  implementations (see §4) the first element is a `.yt-badge`
  containing the tool's **hostname** (`clock.yunedia.com`) — a
  technical identifier occupying the top of the visual hierarchy,
  above the tool's name, on the portal home, in search results, on
  /my, and in the workspace. The palette shows a category badge
  instead, so even this differs by surface.

### F5 — One breakpoint for the whole platform; no workbench layout

- There are exactly **two `@media` rules in all app/package source**:
  `max-width: 640px` in `global.css` (header wrap, palette) and the
  same in `apps/map/src/styles.css`. Nothing adapts layout at
  tablet or wide-desktop widths.
- Every page is capped by `.yt-container { max-width: 1080px }`.
  Workbench tools — Workflow Studio, PDF tools, Paint, the code
  editors, the map — are squeezed into the same 1080px column as a
  unit converter, minus 22px panel padding on each side.
- Editors stack vertically at all widths: e.g. dev `JsonFormatter`
  is two `rows={10}` textareas (input above output). There is no
  two-pane template to adopt or collapse; Phase UI-4's editor
  template starts from zero.
- Mobile is therefore "the desktop column, narrower": the 640px
  query wraps the header and stretches the palette, and grids
  collapse via `auto-fill`, but tool panels, toolbars and file
  flows make no mobile-specific adaptation in code.

### F6 — The feedback / state layer is missing, so every tool improvises

- **Toast: 0 implementations. Spinner: 0. `aria-busy`: 0. Skeleton:
  0.** Async feedback is per-tool text swaps and disabled buttons.
- **Dialog: exactly 1** in the platform — the portal command
  palette, hand-rolled. It gets focus-on-open, Escape,
  click-outside and body scroll-lock right, but has **no focus
  trap** (Tab escapes into the page behind) and **no focus
  restoration** to the invoking control on close. No drawer,
  popover, tooltip or shared dropdown component exists (the
  language/theme menus are `<details>` elements — a reasonable
  no-JS pattern, but a third interaction idiom alongside the
  palette's React dialog and tools' inline panels).
- Progress has **three incompatible implementations**: media's
  div-bar with ARIA, video's native `<progress>` with the wrong
  CSS (F3), and plain status text (`PdfTools` renders progress as
  a muted paragraph). Processing state is therefore visually
  different in every media-adjacent tool.
- State display otherwise leans on text: `role="alert"` /
  `role="status"` appear 194 times and `aria-live` in 47 places —
  announcement coverage is genuinely decent — but there is no
  shared visual vocabulary for idle / processing / success /
  error / empty / restoring / offline. Empty states are
  hand-written per tool (26 files carry "No … yet"-style copy).

### F7 — Mode switching is done four different ways

The single most common interaction in the product — "pick one of
N modes" — has four competing implementations with different
visuals and different keyboard semantics:

| Pattern | Where | Count |
|---|---|---|
| ARIA tablist (`role="tablist"`/`role="tab"`) | QrGenerator, PdfTools, ClockTool, HealthCalculators, statistics tools… | 12 files |
| `.yt-segmented` (shared class) | ClockTool, Paint, PdfTools, SeoTools, WorkflowStudio… | 6 files |
| `aria-pressed` toggle-button rows | scattered | 22 occurrences |
| `yt-btn` rows where the active one gets the **gradient** `.yt-btn-primary` | ToolSearch categories, Workspace, many tools | pervasive |

`ClockTool` even mixes two: a `.yt-segmented` container carrying
`role="tablist"`. In the portal search, the selected category is a
full gradient primary button — the strongest visual state on the
page is spent on a filter.

### F8 — UI copy lives in 130 inline per-component locale tables

130 component files embed their own full 12-locale string tables
(dev 24, sensors 17, study 16, fun 12, ai 12, calc 11, time 10…).
Examples: `VolumeMeter.tsx` spends ~200 lines on strings before
any logic; `Calculator.tsx` lines 17–113 are a label table;
`Workspace.tsx` carries ~340 lines of inline strings instead of
using `@yunedia/i18n`. Only chrome strings (nav, footer, ToolShell
headings) use the shared dictionaries. Consequences for 5.0:
UI-6 copy improvements cannot be made centrally; tone/length
consistency across tools is unenforceable; every copy fix is a
130-file scavenger hunt. (Translation *quality* was not audited
here — structure only.)

### F9 — Portal home is a directory dump, not an entrance

`HomePage.astro` renders: H1 + tagline + search, then personal
sections, then **every tool as a card**, grouped by category in
nested `.yt-section`s (sections inside a section, compounding
32px margins), then an about blurb. There is no hero hierarchy,
no curated entry points, no workflow showcase — the page's job
("what is this, find a tool, start working") is carried entirely
by the search box. Specifics:

- The category filter in `ToolSearch` is a wrapping wall of ~12
  44px buttons before any result appears; on a 360px screen this
  is several rows of chrome between the user and the tools.
- `HomePersonal` / recents render nothing until the island loads
  **and** `/search-index.json` arrives, then pop in below the
  search — pushing the category sections down (layout shift by
  construction; CLS was not measured in this audit).
- Favourites can only be *created* in `/workspace` (the star
  toggle exists nowhere else), yet they are *displayed* on home
  and /my — the feature's control and its display live on
  different pages.
- Search itself is portal-only: on every tool subdomain the
  header search control is a **link back to the portal home**,
  abandoning the current tool. Ctrl/Cmd+K does nothing outside
  the portal.

### F10 — Motion: mostly disciplined, with two decorative exceptions

The shared CSS is restrained (120–350ms, one easing token
`--yt-ease: cubic-bezier(0.22, 1, 0.36, 1)`, global
`prefers-reduced-motion` shutdown, theme-change colour smoothing).
Exceptions:

- `main.yt-container` plays a `yt-rise` fade/slide (0.35s) on
  **every page load of every tool** — a decorative entrance on
  work screens, repeated at every navigation, that communicates
  no state change.
- The brand mark rotates/scales on hover (`.yt-brand:hover::before`)
  — playful motion on a utility chrome element.
- Per-tool one-offs exist outside any system: the omikuji shake
  keyframes in `fun/Fortune.tsx` (thematic content; a candidate
  documented exception, not a defect), game visuals in
  `PuzzleGame.tsx`.
- The gradient itself is comparatively contained in chrome —
  brand mark + `.yt-btn-primary` only (`global.css` lines 208,
  474) — but since most tools have exactly one primary button,
  the indigo→violet gradient is still the loudest element on
  nearly every page, and card hover adds an **indigo-tinted
  shadow** (`--yt-shadow-md` carries `rgba(79, 70, 229, 0.16)`)
  to every card on the platform.

### What is already good — preserve, do not "fix"

- **ToolShell uniformity**: all 140 published tool pages share
  H1 → description → panel → HowTo/Notes/FAQ → related-tools.
  This skeleton is the product's strongest consistency asset.
- **`global.css` discipline**: contrast-verified tokens with the
  reasoning written in comments (gradient-strong stops ≥5.7:1 for
  white text; placeholder contrast 5.98:1/7.53:1; `::selection`
  per-theme), prose-link underlines for WCAG 1.4.1, 44px targets
  in shared components, global reduced-motion handling.
- **Measured accessibility baseline**: axe-core over 20 flagship
  pages × light/dark = **0 violations** (Phase P3,
  `docs/accessibility.md`), with its limits honestly stated
  (no keyboard/AT pass yet — still true and still the gap).
- **Command palette behaviour** (portal): combobox ARIA,
  recents-first empty state, did-you-mean, local-only search-miss
  log, result counts announced. The search quality gate behind
  it: Top-1/Top-3 = 100% on 390 curated cases
  (`docs/quality-gates.md`).
- **Zero-result recovery** in `ToolSearch` (suggestions computed
  against the full index + category browse) — better than most
  production search UIs.
- **CopyButton's interaction pattern** (label swaps to "Copied"
  for 1.6s, failure leaves the label unchanged) — right pattern,
  wrong packaging (six copies, §4).
- **Error copy with cause + remedy** in the share tools
  (`ChatRoom`: "The connection failed. Check your network and
  try again.") and sensor permission states (`VolumeMeter`'s
  unsupported-browser message names the remedy).
- **AdSlot renders literally nothing** until a real, approved
  publisher exists — no placeholder boxes, no layout bait.
- **Performance discipline**: per-app CSS 16–20 KiB, enforced
  dist budgets (`docs/PERFORMANCE.md`), heavy libraries
  lazy-loaded (transformers, pdf-lib, mermaid, ffmpeg). The
  known debts there (TokenCounter's 3.1 MB initial JS, portal
  home's island data) are already measured and recorded in
  `docs/PERFORMANCE.md` §5 — UI phases should consume that
  list, not rediscover it.
- **Interaction correctness underneath**: absolute-time timers
  (no drift), `@yunedia/state` persistence with hydration-safe
  restore (Phase U), QR generation with request-race handling.
  The redesign must not regress any of this.

## 3. Per-app findings (17 apps)

Counts are published tools per app from the registry/search
index. "Inline styles" = `style={{` occurrences in the app's src.

**portal** (home, /my, /workspace, /status, privacy-data) —
See F9. Four separate card implementations; category button wall;
palette is portal-only, no focus trap/restoration (F6);
`Workspace.tsx` holds the platform's only `.yt-icon-btn` use and
its own inline i18n; `WorkflowStudio.tsx` is a 1,833-line
monolith styled almost entirely inline — it does have per-step
status, duplicate, re-run and undo (Phase N), so the debt is
presentation structure, not missing function. 61 inline styles.

**time** (10 tools: clock, timer, stopwatch, calendar…) —
`.yt-big-display` gives the app the clearest hierarchy on the
platform. `ClockTool` mixes segmented styling with tablist
semantics in one control (F7). Mode (digital/analog/world) is
not persisted (Phase B). Timer family shares almost no chrome
beyond the big display: MultiTimer has progress bars, Pomodoro
has phase badges, Stopwatch has neither visual treatment.

**calc** (10) — 160 inline styles. Keypad and displays are
custom grids per calculator; the six finance-flavoured
calculators (in calc + finance apps) share behaviour via the
copied CopyButton but each renders results differently
(table / big number / list). Calculator history is a plain list
under the pad.

**finance** (3) — Smallest app; `AssetTracker` contains one of
the platform's six SVGs (its chart) and local portfolio state.
Otherwise inherits calc's patterns, including CopyButton copy
number five.

**notes** (3: memo, list, counter) — Memo is list-first (the
editor opens from the list; fixed in Phase U2 testing) — a
sound pattern. Only 2 inline styles in qr-text and notes is
similarly class-disciplined; the app shows the shared classes
can carry a tool when the tool is simple. Search + list +
editor stack in one column at all widths.

**qr-text** (7: QR, text, translate) — The most
class-disciplined app (2 inline styles). `QrGenerator` puts a
tablist inside a `.yt-row` of buttons (F7). Text tools are long
button rows over textareas (`TextTransform`). Translator's
model-download state copy is thorough; the QR scanner's camera
state is functional but visually bare.

**dev** (21) — Largest tool count. `CodeArea.tsx` (line-number
gutter + error-line highlight + Tab handling) is genuinely
good — and exists **only here**; qr-text and study editors have
no equivalent. Editors stack input over output at all widths
(F5). Each of the 21 tools hand-rolls its input/output/action
layout; `CopyButton` copy number three lives here and Phase B
already noted tools where it isn't placed at all.

**media** (8: PDF, image, closet) — `PdfTools.tsx` is 2,400+
lines and repeats the dropzone→file-input→primary-button block
**at least six times inside one file** (once per operation
tab). It owns the good `.yt-progress` implementation (div-bar +
ARIA in OCR/TableToCsv) and the second copy of its CSS.
Image tools share `media/src/lib/files.ts` download helpers
that no other app can use.

**visual** (5: color, paint) — Paint's toolbar (segmented tool
group + button rows, undo/redo disabled states) is among the
best-structured tool chrome; preserve its layout logic in
UI-4's canvas template. Color tools use two-pane grids
(`gridTemplateColumns`) — the only editor-adjacent split
layouts on the platform. `GradientGenerator`'s gradients are
tool *content*, not chrome decoration.

**sensors** (16: audio, sound, compass, measure, steps,
score, vision, health) — 176 inline styles; every live meter
draws its own canvas with its own scale/typography, so the
"audio" family alone presents several unrelated visual
dialects. Permission and unsupported states have the
platform's best copy (cause + remedy). Health calculators'
cards were already normalised to shared padding in P3.

**share** (4: file, chat, camera, location) — Connection-state
copy is the platform's best (connecting / connected / closed
distinguished, error messages carry remedies). Underneath,
`lib/live.ts` has no auto-reconnect (Phase B), so the visible
state machine ends at "failed — retry manually" in all four
tools. Room-code entry and share-link presentation differ per
tool.

**ai** (10) — The inline-i18n problem at its worst: every
model tool repeats model-download disclosure copy × 12 locales
inside the component. `ModelEnvironment` has a real progress
treatment; per-tool download/load/run states still read
differently. TokenCounter's 3.1 MB initial JS is a recorded
performance debt (`docs/PERFORMANCE.md` §5.1), not a visual
one. Cancellation honesty (which tools can truly cancel) is
documented in `docs/ai-execution.md` — UI must not claim more.

**study** (16) — 216 inline styles, the platform's highest.
Flashcards flip by swapping background colour — no motion,
no 3D, and flip is click-only (Phase B covers keyboard).
Calculators (statistics / probability / circuit) each hand-roll
tablist mode switches (F7). LaTeX editor pulls KaTeX CSS (46
KiB app CSS total) with an unstyled-by-system editor surface.

**fun** (12: random, games, fortune) — Thematic hard-coded
colour is concentrated here: the omikuji box is a fixed amber
gradient (`linear-gradient(160deg, #b45309, #92400e, #78350f)`,
`Fortune.tsx`) in both themes, `PuzzleGame` tiles use pastel
HSL gradients. As game *content* this is defensible; it is
recorded here so UI-1 can classify it as a documented
exception instead of discovering it mid-migration. Dice /
coin / lottery tools each present results with different
emphasis treatments.

**schedule** (1) — Create-event form → capability-link flow
is plain and functional; EventView distinguishes states
adequately. The app's UX risk is not visual: it is the
90-day expiry and host-presence rules being invisible until
they bite (content/IA note for UI-6).

**map** (1) — A first-party page containing visibly
third-party chrome: Leaflet's default zoom controls, popups
and attribution styling (33 KiB Leaflet CSS) are unthemed,
while the custom pins do use `yt-map-pin` classes. The map
surface itself ignores the shared radius/border language.

**video** (12) — The F3 progress defect lives here, plus
phantom `.yt-btn-ghost` on remove/cancel buttons. The shared
`VideoProcessor` (one component for 8 ffmpeg tools) is the
right structure — the app is one component consolidation
ahead of media. First use costs an extra explicit "load
engine" click before any tool can run, unlike tools that
lazy-load on action.

## 4. Duplicated-component inventory — what UI-1 must consolidate

Occurrence counts are over app sources (`dist/` excluded).

| # | Pattern | Implementations today | Evidence |
|---|---|---|---|
| 1 | CopyButton | **6 byte-identical files** (58 lines each, same md5) in ai, calc, dev, finance, qr-text, sensors + hand-rolled copy in other apps (clipboard referenced in 33 files; `navigator.clipboard` called directly in 17) | `apps/*/src/components/CopyButton.tsx` |
| 2 | Tool card markup | **4** (shared `ToolCard.astro` + inline copies in `ToolSearch.tsx`, `HomePersonal.tsx`, `MyYunedia.tsx`) | portal src |
| 3 | Download-a-file helper | **≥4 per-app libs** (`sensors/src/lib/download.ts`, `media/src/lib/files.ts`, `visual/src/lib/clipboard.ts`, portal workflow-io) + **33 `createObjectURL` call sites** | grep |
| 4 | Mode switch / tabs | **4 idioms** (tablist 12 files; `.yt-segmented` 6 files; `aria-pressed` rows 22; gradient-primary toggle rows pervasive) | §2 F7 |
| 5 | Progress bar | **3** (media div-bar + ARIA; video native `<progress>` + mismatched CSS; status-text) and the CSS itself duplicated in 2 app stylesheets | §2 F3 |
| 6 | File dropzone | shared `.yt-dropzone` class (9 files) but drag logic hand-rolled in WorkflowStudio / CsvWorkbench / ImageTools; drag-active style defined **only** in video's stylesheet; **34** `type="file"` inputs, most click-only | grep |
| 7 | App-level helper CSS | media (80 lines) and video (65 lines) each define thumb grids, file lists, progress — overlapping sets | `apps/media/src/styles.css`, `apps/video/src/styles.css` |
| 8 | Dialog / drawer / popover / tooltip | **0 shared**; 1 hand-rolled dialog (palette); menus via `<details>` | §2 F6 |
| 9 | Toast / transient status | **0**; feedback = button-label swaps + inline status text | §2 F6 |
| 10 | Empty state | **0 shared**; hand-written copy in ~26 files | grep |
| 11 | Select | 102 raw `<select>`, 89 carry `.yt-select` → a residue of unstyled/custom ones | grep |
| 12 | Slider | 15 native `type="range"`, **0** shared styling (no range rules exist in `global.css`) | grep |
| 13 | Checkbox / switch | 35 native checkboxes, no shared switch or checkbox styling | grep |
| 14 | UI string tables | **130 files** with inline 12-locale tables (incl. the 6 CopyButtons' own label tables) | §2 F8 |
| 15 | Result panel | no shared component; results render as tables (`.yt-table`, 65 uses), big displays (55), plain `<pre>`, or ad-hoc divs per tool | grep |

The genuinely shared patterns today are few and worth naming:
`.yt-btn` (491 uses), `.yt-label` (372), `.yt-row` (249),
`.yt-input` (197), `.yt-error` (166), `.yt-btn-primary` (153).
The system works where it exists — it just stops at primitives.

## 5. Current token / CSS facts (measured, 2026-11-17)

**Colour** (`packages/ui/src/global.css`)

| Token | Light | Dark |
|---|---|---|
| `--yt-bg` | #ffffff | #0e0f14 |
| `--yt-bg-soft` | #f4f5fa | #15171f |
| `--yt-surface` | #ffffff | #191c25 |
| `--yt-border` | #e3e6ee | #2a2e3c |
| `--yt-text` | #14161c | #eceef2 |
| `--yt-text-soft` | #5b6472 | #9aa3b2 |
| `--yt-accent` | #4f46e5 | #a5a0ff |
| `--yt-accent-strong` | #4338ca | #c2beff |
| `--yt-accent-soft` | #eef0fe | #262450 |
| `--yt-danger` | #dc2626 | #f87171 |
| `--yt-success` | #15803d | #22c55e |
| `--yt-accent-grad` | linear-gradient(135deg, #6366f1, #8b5cf6 55%, #d946ef 130%) | (same) |
| `--yt-accent-grad-strong` | linear-gradient(135deg, #4f46e5, #7c3aed 55%, #a21caf 130%) | (same) |

No warning colour token exists (danger/success only). Gradient
use in chrome: brand mark + primary button only.

**Radius** — one token (`--yt-radius: 14px`); actual shared-CSS
steps: 7px brand mark, 8px language summary, 10px buttons /
inputs / icon buttons, 12px menus, 14px cards / panels / frames
/ dropzone, 16px palette, 999px pills. Inline styles add 2, 3,
4, 5, 6, 8, 10, 12px and 50% (§2 F2).

**Shadow** — two levels. `--yt-shadow-sm`: neutral 1px/2px.
`--yt-shadow-md`: neutral layers **plus an indigo-tinted layer**
(`rgba(79, 70, 229, 0.16)` light; `rgba(99, 102, 241, 0.28)`
dark) — every card hover and menu carries coloured shadow.
Glass: header `backdrop-filter: blur(12px) saturate(1.5)` over
84%-alpha background; palette overlay `blur(3px)`. These two
are the only glass surfaces in shared CSS.

**Typography** — system stack (`system-ui, -apple-system,
"Segoe UI", Roboto, "Hiragino Kaku Gothic ProN", "Noto Sans JP",
"Yu Gothic"`), mono `ui-monospace…`. No webfonts. Body 16px /
1.6. h1 `clamp(1.55rem, 1.2rem + 2vw, 2.05rem)` / 700; h2
1.3rem / 650; h3 1.08rem / 650 (in `@layer base`, the Phase P3
fix); `.yt-section h2` 1.25rem; `.yt-card h3` 1rem;
`.yt-big-display` `clamp(2.4rem, 9vw, 4.5rem)` mono, tabular
numerals.

**Spacing / layout** — no spacing tokens. Literals in shared
CSS: container `max-width: 1080px`, side padding 16px; card
padding 16px; tool-panel padding 22px; section margin 32px;
grid `repeat(auto-fill, minmax(240px, 1fr))`, gap 12px; header
min-height 56px; footer margin-top 48px.

**Breakpoints** — `max-width: 640px` only (global.css + map
styles.css). No z-index scale (values in use: 50 header/menus,
100 skip link, 200 palette overlay — literals, no tokens).

**Motion** — `--yt-ease: cubic-bezier(0.22, 1, 0.36, 1)`;
shared durations 120–350ms; keyframes `yt-rise` (page entrance,
all pages) and `yt-pop` (menus/palette); global
`prefers-reduced-motion` override disables animation/
transition platform-wide; theme switches animate colours over
0.25s. `--yt-ring` defined, unused (0 references).

**Weight** — per-app CSS 16–20 KiB (exceptions: map 33 KiB
with Leaflet, study 46 KiB with KaTeX); React runtime chunk
211 KiB raw / ~65 KiB gz is in every island page's initial JS
(`docs/PERFORMANCE.md`).

**Iconography** — none (see F4). Favicon/brand mark is a
gradient rounded square (CSS `::before` in chrome; `favicon.svg`
as file).

## 6. Top design debts, mapped to the 5.0 phases that should own them

| Rank | Debt | Owner phase |
|---|---|---|
| 1 | Create the shared React component layer in `@yunedia/ui` (button, input, select, tabs, dialog, toast, progress, dropzone, result panel, empty state, toolbar) — today it does not exist (F1) | UI-1 |
| 2 | Complete the token system: spacing scale, radius steps as tokens, layer/z scale, warning colour, one focus-ring implementation (fix or delete `--yt-ring`), neutral-only shadows (F2, §5) | UI-1 |
| 3 | Icon system: small inline-SVG set in `currentColor`; replace emoji chrome (🔍☀☾◐★☆); per-tool icons on cards; replace the hostname badge with a category label (F4) | UI-1 (set) + UI-3 (cards) |
| 4 | Consolidate the §4 inventory: one CopyButton, one download helper, one progress, one dropzone with drag state, one card; delete the phantom classes `.yt-note` / `.yt-btn-ghost` by giving them real definitions or removing the usages (F3) | UI-1, verified in UI-4 |
| 5 | Breakpoint system (768 / 1024 / 1280) + wide workbench container variant; two-pane editor template that collapses to a switcher on mobile (F5) | UI-1 (tokens) + UI-4 (templates) + UI-5 (mobile) |
| 6 | Portal home recomposition: search-first showcase, curated category entry, full index demoted to browse; fix personal-section pop-in shift; move favourite creation onto cards (F9) | UI-3 |
| 7 | Feedback/state layer: toast or status-region standard, spinner + `aria-busy` convention, shared empty/error/restoring states; dialog with focus trap + restoration, available platform-wide (palette included) (F6) | UI-1 (components) + UI-2 (motion) + UI-6 (copy/states) |
| 8 | One mode-switch component with correct semantics per context (tabs vs segmented vs toggle), replacing all four idioms (F7) | UI-1, rolled out in UI-4 |
| 9 | Motion discipline: remove or scope `yt-rise` to Showcase surfaces; remove brand-mark hover rotation; codify duration tokens from the brief (press 100–160ms … dialog 200–300ms) (F10) | UI-2 |
| 10 | Copy architecture: migrate inline locale tables into shared dictionaries progressively, starting with chrome-adjacent and duplicated strings (CopyButton labels first) (F8) | UI-6 (start in UI-1 for shared components) |

Deliberately **not** debts: the ToolShell skeleton, the
contrast-verified token colours, the palette's behaviour, the
search quality gate, the AdSlot nothing-until-approved stance,
and the performance budgets. UI phases that touch them carry
the burden of proof.
