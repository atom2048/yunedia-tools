# Design System — Yunedia Tools

The token and pattern reference for the shared design system in
`packages/ui/src/global.css`. Adopted with 5.0 Phase UI-1
(2026-11-17). Doctrine lives in `DESIGN_PRINCIPLES.md` (why),
the measured pre-5.0 state in `UX_AUDIT.md` (what was wrong),
per-component usage in `COMPONENT_CATALOG.md` (how each shared
component behaves). This document is the contract between them:
the exact tokens, the cascade rules that keep them working, and
the migration rules later phases follow.

Everything here is implemented in `global.css` unless marked as
a rule for future work. Where this document and the code
disagree, the code wins and this document is fixed in the same
change (the repository's standing rule).

## 1. Tokens

All tokens are CSS custom properties on `:root`, with dark-theme
values under `[data-theme="dark"]`. Token names are stable API:
the React component layer in `@yunedia/ui` and every app build
against them. Renaming a token is a breaking change; adding one
is not.

### 1.1 Colour (unchanged by UI-1 — contrast-verified in Phase P3)

| Token | Light | Dark | Use |
|---|---|---|---|
| `--yt-bg` | #ffffff | #0e0f14 | Page background |
| `--yt-bg-soft` | #f4f5fa | #15171f | Recessed areas, segmented track, progress track |
| `--yt-surface` | #ffffff | #191c25 | Cards, panels, menus |
| `--yt-border` | #e3e6ee | #2a2e3c | Hairlines, control borders |
| `--yt-text` | #14161c | #eceef2 | Body text |
| `--yt-text-soft` | #5b6472 | #9aa3b2 | Secondary text, notes, placeholders (5.98:1 / 7.53:1 on `--yt-bg`) |
| `--yt-accent` | #4f46e5 | #a5a0ff | Links, focus ring edge, selected accents |
| `--yt-accent-strong` | #4338ca | #c2beff | Accent text needing more contrast |
| `--yt-accent-soft` | #eef0fe | #262450 | Accent washes, focus halo, dropzone fill |
| `--yt-accent-grad` | indigo→violet→magenta 135deg | (same) | Brand mark and Showcase surfaces only — never under white text |
| `--yt-accent-grad-strong` | darker stops, white text ≥5.7:1 at every stop | (same) | Primary button (the only gradient that carries text) |
| `--yt-danger` | #dc2626 | #f87171 | Errors, destructive actions |
| `--yt-success` | #15803d | #22c55e | Success states |
| `--yt-warning` | #b45309 | #fbbf24 | Warnings and caution states (added UI-2; Toast `warning` variant) |

`--yt-warning` was added in UI-2 (the paragraph that used to sit
here said it did not exist yet — stale since then, removed in
UI-4). Caution states use the token together with text + icon,
never colour alone.

### 1.2 Spacing — 4px base scale (new in UI-1)

| Token | Value | Typical use |
|---|---|---|
| `--yt-space-1` | 4px | Tight inline gaps, icon-to-label |
| `--yt-space-2` | 8px | Control gaps inside a group, toolbar gaps |
| `--yt-space-3` | 12px | Grid gaps, gaps between related blocks |
| `--yt-space-4` | 16px | Card padding, container side padding |
| `--yt-space-5` | 24px | Panel padding neighbourhood, block separation |
| `--yt-space-6` | 32px | Section separation |
| `--yt-space-7` | 48px | Major separation, footer offset |
| `--yt-space-8` | 64px | Page-level rhythm on Showcase surfaces |

Before UI-1 no spacing token existed at all, which is why
component inline styles mix `6px / 8px / 10px / 0.5rem / 18px`
freely (UX_AUDIT F2). Existing shared classes keep their
measured literals in this pass; new work uses the scale
(§6, migration rules).

### 1.3 Radius — four tiers (new in UI-1)

| Token | Value | Applies to |
|---|---|---|
| `--yt-radius-input` | 10px | `.yt-input`, `.yt-select`, `.yt-textarea` |
| `--yt-radius-button` | 10px | `.yt-btn`, `.yt-icon-btn` |
| `--yt-radius-card` | 14px | `.yt-card`, `.yt-tool-panel`, `.yt-surface-frame`, `.yt-dropzone`, app surfaces |
| `--yt-radius-modal` | 16px | Dialogs and overlays (`.yt-palette` today) |

The tier values are exactly the steps the shared classes
already used, so adopting the tokens changed no pixel.
Pills (segmented control, badges, progress) keep
`border-radius: 999px` — a shape, not a tier. The legacy
single token `--yt-radius` remains defined as an alias of
`--yt-radius-card` because app stylesheets reference it; new
code uses the tier names.

### 1.4 Shadows — three neutral levels (reworked in UI-1)

| Token | Light | Dark | Use |
|---|---|---|---|
| `--yt-shadow-1` | 1px neutral lift | 1px black lift | Resting cards, frames, brand mark |
| `--yt-shadow-2` | 4px/12px + 12px/32px neutral | deeper black equivalent | Hover lift, menus, palette |
| `--yt-shadow-3` | 8px/24px + 24px/48px neutral | deeper black equivalent | Dialogs and topmost overlays |

Every level is neutral in both themes. The pre-UI-1 level-2
value carried an indigo-tinted layer
(`rgba(79, 70, 229, 0.16)` light, `rgba(99, 102, 241, 0.28)`
dark) that put coloured shadow under every card hover and
menu on the platform; the tint is removed, per
DESIGN_PRINCIPLES §9 ("tinted or layered decorative shadows"
are refused). The primary button's own glow is not a shadow
token — it is part of the gradient's brand treatment and is
unchanged. Legacy aliases keep working: `--yt-shadow-sm` =
level 1, `--yt-shadow-md` = level 2.

### 1.5 Motion (new tokens in UI-1)

| Token | Value | Use |
|---|---|---|
| `--yt-motion-fast` | 120ms | Presses, selections, small toggles |
| `--yt-motion-base` | 200ms | Buttons, icons, tab/menu transitions |
| `--yt-motion-slow` | 300ms | Dialogs, drawers, major in-page transitions |
| `--yt-ease-out` | cubic-bezier(0.22, 1, 0.36, 1) | Default curve — things arriving |
| `--yt-ease-in-out` | cubic-bezier(0.4, 0, 0.2, 1) | Things that leave and return, symmetric moves |
| `--yt-ease` | same value as `--yt-ease-out` | Historical name; kept working, prefer `--yt-ease-out` in new code |

Durations follow DESIGN_PRINCIPLES §5. Animate `opacity` and
`transform` only; never make a result wait for its animation.
The global `prefers-reduced-motion` shutdown in `global.css`
(animations/transitions collapsed platform-wide) is part of
the contract and must not be weakened.

### 1.6 Layers (new tokens in UI-1)

| Token | Value | Occupant |
|---|---|---|
| `--yt-z-header` | 50 | Sticky header (`.yt-header`) |
| `--yt-z-popover` | 50 | Header menus (`.yt-lang-menu`); popovers inside the header's stacking context |
| `--yt-z-dialog` | 200 | Modal overlays (`.yt-palette-overlay`) |
| `--yt-z-toast` | 300 | Toasts / transient status above dialogs (feedback layer, UI-2+) |

Values match the stacking the chrome already used; the tokens
exist so no component invents a z-index again. The skip link's
`z-index: 100` predates the scale and stays literal — it must
sit above page content but below dialogs.

### 1.7 Typography

System stack only, no webfonts: `--yt-font` (system-ui …,
"Hiragino Kaku Gothic ProN", "Noto Sans JP", "Yu Gothic") and
`--yt-font-mono` (ui-monospace …). Body 16px / 1.6. The heading
scale lives in `@layer base` (see §2 — it is load-bearing):

- h1: `clamp(1.55rem, 1.2rem + 2vw, 2.05rem)`, weight 700
- h2: 1.3rem, weight 650 · h3: 1.08rem, weight 650
- `.yt-section h2` 1.25rem · `.yt-card h3` 1rem (class rules)
- `.yt-big-display`: `clamp(2.4rem, 9vw, 4.5rem)` mono,
  tabular numerals — changing numbers always use tabular
  figures so the UI never jitters under its own data
- `.yt-note`: 0.85rem, `--yt-text-soft` — the caption tier for
  hints and annotations

## 2. Precedence: Tailwind preflight vs this stylesheet

Every app's stylesheet is assembled in this order:

```css
@import "tailwindcss";            /* Tailwind v4, incl. preflight */
@import "@yunedia/ui/global.css"; /* this system */
@source "../../../packages/ui/src";
/* …app-local additions after the import… */
```

The cascade facts that keep this working, in order of how
likely they are to bite:

1. **The heading scale must stay in `@layer base`, after the
   preflight.** Tailwind v4's preflight is itself in
   `@layer base` and resets every heading to
   `font-size: inherit; font-weight: inherit`. When the scale
   was missing, every page's h1 silently rendered as 16px
   regular body text — the Phase P3 regression this rule
   exists to prevent. The scale rules sit in the same layer
   but later in source order, so they win over preflight;
   being layered at all means a Tailwind utility on the
   element can still override them per element, which is the
   intended escape hatch. **Never** move the heading scale
   into the preflight's layer position, delete it as
   "redundant with Tailwind", or re-express it as unlayered
   element rules (unlayered rules would beat utilities and
   freeze the scale).
2. **`.yt-*` component classes are unlayered.** Unlayered
   author styles outrank all layered styles at equal
   specificity, so a shared class beats Tailwind's layered
   utilities and preflight. Per-element utility overrides of
   a `.yt-*` class therefore need the utility to be more
   specific or the class to be changed — when a utility
   "doesn't work" on a shared component, this is why.
3. **App stylesheets come after the import.** Same-origin,
   same-layer (unlayered) rules later in source order win at
   equal specificity — that is how app additions extend the
   system. It is also how the pre-UI-1 `.yt-progress`
   duplicates shadowed each other; §6 forbids re-defining a
   shared class in an app stylesheet.
4. **Inline styles beat everything here.** That is precisely
   why inline style values that duplicate a token are defects
   (§6): they bypass the system invisibly.
5. **State rules rely on order inside `global.css`.**
   Modifier classes are defined immediately after the class
   they modify (`.yt-btn-ghost` after `.yt-btn`) so equal-
   specificity overrides resolve by position. Keep that
   grouping when adding modifiers.

## 3. Modes: Utility and Showcase

DESIGN_PRINCIPLES §3 rations decoration by mode; both modes
spend from the tokens above.

- **Utility Mode is the default.** No attribute, no opt-in.
  Every tool page is always Utility Mode: decoration
  suppressed, density allowed, judged on time-to-result.
- **Showcase Mode is opt-in per surface** with
  `data-mode="showcase"` on the surface's root element.
  Stronger decoration (entrance motion, glass, brand gradient
  beyond the primary action) may only be declared inside the
  `[data-mode="showcase"]` scope in `global.css` (or in rules
  explicitly scoped by that attribute). The scope exists in
  the stylesheet from UI-1; the portal hero opted in at UI-3
  (enlarged search field, declared inside the scope) and
  remains the only Showcase surface. Showcase scope never
  licenses a decorative accent line: the hero's former
  gradient accent bar was removed under the Decorative
  Accent Policy (`docs/design/DECORATIVE_ACCENT_POLICY.md`),
  which binds both modes.
- A rule that only makes sense with decoration does not belong
  in the unscoped shared CSS. If a showcase effect is found in
  the global rules, that is a defect against this section.

## 4. Component-state vocabulary

Every interactive component speaks the same states. The words
are fixed; each has one treatment platform-wide. (Component
implementations are catalogued in `COMPONENT_CATALOG.md`.)

| State | Meaning | Treatment |
|---|---|---|
| default | Resting, operable | Token colours, level-1 shadow at most |
| hover | Pointer over an operable control | Border → accent, or `--yt-bg-soft` fill (ghost); ≤ `--yt-motion-base` |
| focus | Keyboard (or equivalent) focus | `--yt-ring` via `:focus-visible` — the single mechanism (§5.1); forced-colors falls back to a real outline |
| active | Being pressed | Slight scale (0.97 buttons, 0.94 icon buttons), shadow removed |
| disabled | Not operable now | `opacity: 0.5`, `cursor: not-allowed`, no hover response |
| loading / processing | Work is running | Measured progress via `.yt-progress` (§5.2) or a truthful indeterminate treatment; `aria-busy` on the region; never a fake percentage |
| success | The action completed | `--yt-success` + text/icon confirmation (CopyButton's "Copied" swap is the model); never colour alone |
| error | The action failed | `--yt-danger` text/border, `role="alert"`, cause + remedy in the copy, user work preserved |
| selected | Current mode / chosen item | Segmented: surface fill + level-1 shadow on the track; lists/palette: `--yt-accent-soft` fill; `aria-selected` / `aria-pressed` / `aria-current` as the pattern requires |

Plus the page-level states from DESIGN_PRINCIPLES §6 — idle,
input-ready, empty, saved, unsaved, restoring, offline,
unsupported — each with one shared visual treatment as the
component layer lands them (UI-2/UI-6). "Saved" is shown only
after the save completed; a cancel control exists only where
cancellation actually works.

## 5. Canonical patterns defined in `global.css`

### 5.1 Focus

`:focus-visible { box-shadow: var(--yt-ring) }` is the one
focus mechanism. Form controls (`.yt-input` / `.yt-select` /
`.yt-textarea`) apply the same `--yt-ring` in their `:focus`
rules so mouse and keyboard arrivals look identical. Two
documented exceptions: the palette input (inset outline —
its overflow-hidden frame would clip an outer shadow) and
forced-colors mode (real `Highlight` outline, because the
mode strips box-shadows). Do not introduce a fourth idiom.

### 5.2 Progress — `.yt-progress`

One class, both idioms in use:

```html
<!-- measured progress, div idiom -->
<div class="yt-progress" role="progressbar"
     aria-valuenow="40" aria-valuemin="0" aria-valuemax="100">
  <div style="width: 40%"></div>
</div>

<!-- measured progress, native idiom -->
<progress class="yt-progress" value="0.4" max="1"
          aria-label="…"></progress>
```

The class styles the track (10px pill, `--yt-bg-soft`,
hairline border). The div idiom's child is the fill; for the
native element, `appearance: none` plus the
`::-webkit-progress-value` / `::-moz-progress-bar`
pseudo-elements make the UA fill the same accent bar. Before
UI-1 the class existed only as duplicated copies in the media
and video app stylesheets, written for the div idiom — the
video tools' native `<progress>` rendered unstyled as a
result. The duplicates are deleted; the definition lives
only here.

### 5.3 Note — `.yt-note`

Caption-tier annotation: hints, caveats, status lines, inline
file-size annotations. `--yt-text-soft` at 0.85rem, block or
inline; margins belong to the caller. (Used 18 times before
it was defined anywhere — UX_AUDIT F3.)

### 5.4 Ghost button — `.yt-btn-ghost`

The quiet button tier, composed as `class="yt-btn
yt-btn-ghost"`: transparent background and border, no shadow,
`--yt-bg-soft` on hover. For secondary in-context actions
(remove, cancel, clear, download-one). The gradient primary
and the bordered default keep their meanings; ghost is for
actions that should read as text until hovered. (Used 10
times before it was defined anywhere — UX_AUDIT F3.)

### 5.5 Segmented control overflow

`.yt-segmented` is capped at `max-width: 100%` with internal
horizontal scrolling and a hidden scrollbar; its buttons are
`flex-shrink: 0` with `white-space: nowrap`. A wide mode bar
(the PDF tools' 8 operations) scrolls inside its own pill on
narrow screens instead of widening the page — it overflowed
a 390px viewport by ~298px before UI-1. On desktop widths the
row fits and renders exactly as before. New tab/segmented
patterns inherit this behaviour by using the shared class.

### 5.6 RTL and logical properties

Layout-affecting positioning in shared CSS uses logical
properties (`inset-inline-start`, `inset-inline-end`,
`margin-inline-start`, …), never physical `left`/`right` —
the repository's standing i18n rule, with teeth: the skip
link's physical `left: -9999px` put it in negative-x space,
the side RTL pages scroll toward, and every Arabic page
exposed a ~10,000px sideways scroll region (the closed
header menus, physically anchored, contributed the same
class of bug). Both are fixed with logical insets: the
inline-start side is the non-scrollable side in both writing
directions, so off-screen-by-design elements stay
unreachable by scroll yet fully focusable, and menus hang
from the correct edge in both directions. The skip link
remains visible on `:focus` at `inset-inline-start: 8px`.

### 5.7 Tool card and personal rail (UI-3)

`.yt-tool-card` (the shared `ToolCard.astro`, plus the React
search/personal surfaces that mirror it) has a fixed hierarchy:
icon chip (`--yt-accent-soft` wash, `--yt-accent-strong`
glyph; icon assigned in `packages/ui/src/tool-icons.ts`),
name, one-line description, category label pinned to the
bottom. It never leads with the hostname — the pre-UI-3 badge
was a technical identifier in user-facing clothing
(DESIGN_PRINCIPLES §9).

`.yt-rail` / `.yt-mini-card` are the personal rail on the
portal home: one fixed-height (72px) horizontal row whose box
cannot depend on how many entries the visitor has, so the
section is server-rendered at final size and hydration is a
same-box swap. Any future "personal" surface follows the same
rule: reserve the final box in SSR, never pop in.

### 5.8 Page templates A / B / C (UI-4)

Tool pages stop being composed ad hoc: every tool page is one
of three templates, assembled from the shared components and
the patterns below. A template is a *composition contract*,
not a new component — it names which shared pieces appear, in
which order, and which states the page must be able to
express.

**State vocabulary (all templates).** Every template page
must be able to express, distinctly: **idle** (no input yet —
placeholder readout or empty result region, never a fake
result), **inputting** (controls live, result follows the
input or waits for an explicit action), **processing**
(shared `Progress` / `Spinner` + `aria-busy` where work is
async; never a fabricated percentage), **done** (result
region populated, copy/save actions adjacent to the result),
**error** (`.yt-error` with `role="alert"`, adjacent to the
control or result it belongs to, in the locale's words).
State is never conveyed by colour or motion alone (§4).

**Wide workbench variant.** `ToolShell` takes
`layout="wide"` and `BaseLayout` the matching `wide` prop;
together they raise the content column from 1080px to
`.yt-container--wide` (1440px). Opt-in per page, for
workbench tools whose panes or tables are squeezed at
1080px (Template C editors, media workbenches). The default
is unchanged — a page that does not ask for it renders
exactly as before.

**Template A — readout + actions (time tools).** One primary
readout (`.yt-big-display`, tabular numerals) dominates the
panel; below it a single `.yt-action-row` (centred flex row,
`--yt-space-3` gap): the primary action is the shared
`Button variant="primary"`, destructive is `danger`, the
rest are default or `ghost` — one dominant action per state,
never two primaries. Mode switching is the shared
`Segmented` (the pre-UI-4 aria-pressed / radio / segmented
idioms are retired in this template). Settings are shared
`Input` / `Select` in a `.yt-row`. Persistence and timing
semantics are the tool's own and are never changed by the
template (Phase U two-pass restore is part of the contract).

**Template B — form → result (calculators, finance).**
Labelled inputs grouped in a `.yt-row` (shared `Input` /
`Select`, labels always visible — never placeholder-only);
mode switches are the shared `Segmented`; the result is a
`.yt-result-panel`: a recessed `--yt-bg-soft` region,
`--yt-radius-card`, `--yt-space-5` above it, holding the
`.yt-big-display` value and/or the breakdown table, with the
copy action inside the panel next to the result it copies
(shared `CopyButton`). Errors render outside the panel, next
to the form. A keypad or instrument surface (the basic
calculator's key grid, a calendar's day grid) is not a form
and keeps its own idiom — the template governs the
form/result frame around it, not the instrument itself.

**Template C — two-pane editor (text / dev tools; adopted
in UI-4 workstream 2).** `.yt-editor` wraps a
`.yt-editor-toolbar` row (actions for both panes, shared
`Button`s) and `.yt-editor-panes`: one column on small
screens, two equal columns from 1024px up; each
`.yt-editor-pane` is a labelled column whose textarea/field
stretches to the pane height. Editor pages use the wide workbench variant. Input
pane is editable, output pane is read-only and announced
(`aria-live` where it updates automatically); processing
state lives in the toolbar, not over the text.

Adopted (WS2) by: JSON formatter, data converter, Base64,
URL encode, HTML entities, code minifier, Unicode tools,
Markdown preview, Mermaid editor, JSON Schema validator,
regex tester and the CSV workbench (dev); text compare,
text counter, text transform and the translator (qr-text).
Per-tool adaptations inside the pattern, all recorded here:
the JSON Schema tool's two panes are both inputs (schema +
data) and its verdict block is the result region below the
panes; the regex tester's panes are input (pattern + flags +
test text) and live results (highlight preview + copy), with
the matches table full-width below; the CSV workbench keeps
its file dropzone above the editor and puts the paste field
in the input pane and the loaded-file summary/actions in the
output pane, table below; the text counter's output pane is
its live stats grid (`aria-live`) plus the target section.
Single-field utilities (hash, UUID, cron, password
generator, browser info, HTTP check, speed test, SEO suite,
UI reference, Excel→HTML, QR generator/scanner) do not fit
two panes and keep their layout — they are Template B/D
shapes, not editors. The dev `CodeArea` stretches inside a
pane via a `.yt-codearea` flex rule in the dev stylesheet.

### 5.9 Template D — media workbench (UI-4 workstream 3)

The file-processing shape (PDF / image / video tools):
file intake first, options below, one run action, then the
result with its download. Composition contract:

- **Intake is the shared `FileDropzone`** — one idiom for
  click, drag and keyboard (the input covers the zone, Tab
  reaches it, the ring shows focus). Each tool keeps its own
  accept rules and file handling exactly; rejections are
  surfaced by name via the zone (`unsupportedMessage` /
  `validate`, localized per tool), never silently dropped.
  Where a tool's accept rule cannot be expressed as an
  accept list (the video tools also accept files whose MIME
  type is empty), the zone takes no `accept` and the tool's
  own intake filter runs unchanged — the trade-off is an
  unfiltered OS picker, recorded per tool below.
- **Processing state is the §5.8 vocabulary**: shared
  `Progress` where the engine reports real progress
  (pdf.js page renders, tesseract, background removal,
  ffmpeg), indeterminate `Spinner` + `aria-busy` where it
  does not (pdf-lib runs, engine load), never a fabricated
  percentage.
- **Outcomes are announced twice, deliberately**: the
  persistent inline record (`.yt-error` with `role="alert"`,
  or the done line / result card with its download action)
  and a `Toast` (success / error) from a per-island
  `ToastProvider` whose dismiss label is the shared
  `action.dismiss` string (all 12 locales). A failed run
  keeps the user's files selected; nothing about a failure
  clears the intake.
- **Mode switches are the shared `Segmented`** (PDF extract
  keep/remove, document-scan enhancement mode, stills
  capture mode, the PDF tools' own operation tabs).
  Option selects that are settings, not modes (angle,
  preset, format), stay selects.
- Workbench pages use the wide variant (1440px) where
  previews, thumbnail grids or tables are squeezed at
  1080px.

Adopted (WS3) by: PDF tools (all eight panels), image
tools, background removal, document scan, image OCR,
table-to-CSV, bulk rename (media); the eight ffmpeg tools,
stills and contact sheet (video). Per-tool notes: the
video dropzones take no `accept` (see above) and the
stills/contact-sheet pickers now apply the same
video-or-empty-type filter the drop path always had;
table-to-CSV previously accepted any dropped file and now
rejects non-images by name at the zone; PDF-to-images
keeps its result grid as the done state (no toast — the
grid is the feedback) and OCR/table runs likewise report
through their persistent per-page states. Background
removal and the closet keep the standard width (previews
are height-capped, single column); the closet's add-item
form field and the subtitle editor's load-file button are
not dropzones and were not converted; the closet's
whole-surface load failure is now the shared `ErrorState`.
The two per-app `use-file-drop` hooks and the
`[data-active]` dropzone rules were deleted once the last
consumers converted (zero references, verified by search).

### 5.10 Templates E and F — instruments and AI (UI-4 workstream 4)

Template E is the canvas / instrument shape (paint, the
color tools, the map, the sensor tools): the working
surface — canvas, dial, map, live readout — is the tool
and keeps its instrument character; the shared layer
adopts only the chrome around it. Composition contract:

- **Toolbars and actions are the shared `Button`**
  (variants carry the semantics the gradient used to:
  primary for the one main action, danger for stop /
  destructive). Multi-button groups that are modes, not
  actions, are the shared `Segmented` (paint's tool
  group, the frequency analyzer's mic/file source).
- **Settings are the shared `Input` / `Select`** wherever
  the field has a visible label of its own. Fields whose
  only name is an `aria-label` by design stay raw, with
  the reason recorded per tool: a shared field would
  print a second visible label over an instrument
  readout (the paint brush-size slider beside its live
  px value, the tone frequency number beside its slider,
  the hex text paired with the native swatch under one
  label, the contrast checker's swatch composites).
- **State vocabulary without disturbing live surfaces**:
  permission / unavailable / failure states keep their
  existing localized copy — the sensors' permission-error
  wording is the platform's best and is preserved
  verbatim — and gain the shared presentation where a
  whole-surface state exists (the map's load failure is
  now `ErrorState`; its loading line carries a `Spinner`).
  Live readouts (heading, dB level, waveform canvas,
  scoreboard digits, vision-test optotypes) are never
  re-wrapped, re-timed or re-rendered by the adoption.
- **Wide layout only where the surface is squeezed**:
  the map page (map + sidebar at 1080px). Paint's canvas
  is intrinsically 960px and the sensor panels are
  single-column instruments, so their pages stay standard
  width — deliberately.

Adopted (WS4) by: paint, color picker, contrast checker,
gradient and palette generators (visual); the map app;
compass, step counter, volume meter, audio recorder,
audio editor, scoreboard, measure tool, metronome, tone
generator, text-to-speech, speech transcription, vision
check, frequency analyzer, sound effects, health
calculators and the BMI calculator (sensors). Per-tool
notes: paint's preset swatches and the palette
generator's swatch cards stay custom buttons (they ARE
color data, not actions); the scoreboard's per-team
steppers keep their compact sizing via style on the
shared button; the audio editor's file input stays raw
(the sensors app has no drag-drop idiom and the input is
one step of a recorder-library picker flow); health and
BMI results keep their aria-live result regions, with
the BMI result now also framed as a Template B
`.yt-result-panel`.

Template F is the AI shape: each tool adopts by its own
form — editor-shaped text tools take the Template C
editor pattern, file/model tools take the Template D
feedback pattern. Contract additions for model work:

- **Model state is explicit**: loading (real download
  progress via the shared `Progress` where the runtime
  reports it — the transformers.js progress events are
  real bytes, shown as a bar with the localized
  "downloading" label), ready, or failed with the actual
  reason in a `role="alert"` region. Never a fabricated
  percentage, never a spinner dressed as progress.
- **Intake is the shared `FileDropzone`** where a
  hand-rolled one existed (image classification, AI
  transcription), with rejections surfaced by name.
- Inference semantics, model choices, pricing data and
  cancellation behavior are untouched by the adoption.

Adopted (WS4) by: summarize, text similarity and prompt
diff (Template C editors); token counter, API cost and
VRAM calculators (Template B fields, mode switches as
`Segmented`); image classification and AI transcription
(Template D intake + download progress); semantic search
and model compare (fields + alert semantics); the model
environment panel's download bar rebuilt on the shared
`Progress`. Deliberate non-adoptions: the translator
stays as built in WS-2's Template C pass; API pricing
keeps its external-link anchors styled as buttons (they
navigate, they are not actions).

CopyButton consolidation completed in WS4: the ai and
sensors local copies became the same thin adapter as
calc / finance / dev / qr-text (locale label table
supplied per app, shared component underneath) — no
byte-identical local implementations remain anywhere.

### 5.11 Templates G, H and I — study, workspace, realtime (UI-4 workstream 5)

Template G is the study shape: drill and calculation
tools whose chrome is forms and results, plus one
instrument surface — the flashcard itself. Contract:

- **Forms and results follow Templates B/C**: fields are
  the shared `Input` / `Select` / `Textarea`, mode
  switches are the shared `Segmented`, and a distinct
  result region is framed as `.yt-result-panel`
  (bibliography, base converter, DOI lookup, GPA).
- **The flashcard review surface is exempt**: the flip
  card is the study instrument (WS-4's §5.10 rule), so
  it stays a raw button; grading, deck actions and the
  edit forms around it are shared `Button`s (Good/know
  is the one primary, delete is danger). Review mode
  carries a shared `Progress` bar (position over deck
  size, localized "Progress" label) because review is a
  finite sequence; free-study mode deliberately has
  none — its navigation is circular and a bar would
  claim an endpoint that does not exist. Loading is
  `Spinner` + `aria-busy`; the load failure stays
  `.yt-error` with `role="alert"` — the localized string
  is one full sentence, and `ErrorState` needs a short
  title plus a retry label that do not exist in the
  12-locale table. The deck-rename input stays raw
  (aria-label only, inline in a card row — the §5.10
  precedent). SM-2 scheduling, CSV import/export and
  the forecast are untouched.
- **Grid instruments stay raw**: matrix grid cells are
  not fields (their heading is a div, not a label);
  circuit resistor-row fields and the function graph's
  colour-coded expression fields keep their styled
  labels. The arithmetic practice countdown — a real,
  measured value — moved from a hand-rolled bar to the
  shared `Progress`.

Adopted (WS5) by: flashcards, GPA calculator, credit
manager, math problems, statistics, probability, circuit
and matrix calculators, LaTeX editor, function graph,
bibliography, base converter, set operations, truth
table, DOI lookup and arithmetic practice (study). A
`mode` label key was added to four study tools' string
tables in all 12 locales (the canonical translations
first set by WS-4's API-cost adoption) to name the new
`Segmented` groups. The shared `Textarea` gained ref
forwarding (React 19 ref-as-prop, mirroring `Input`) —
the LaTeX editor's insert-at-cursor depends on it.

Template H is the workspace shape: the portal's
/workspace page — personal collections plus the
Workflow Studio flagship. Contract:

- **Cards mirror the platform card**: Workspace tool
  cards now render exactly the ToolCard anatomy
  (wrapper, stretched link, icon chip, name, description,
  category label pinned to the bottom; the hostname
  badge is gone), and the star toggle is the portal's
  shared `FavoriteToggle` component, which owns the
  `yt-workspace-favorites` store — the Workspace's
  hand-rolled toggle was deleted rather than kept as a
  second writer. An `onToggle` callback re-reads the
  store so the page's sections stay consistent.
- **Studio controls are shared components**: step
  config fields (`ConfigField`) render through shared
  `Select` / `Input` / `Textarea`; the input-mode and
  text-kind `aria-pressed` groups are `Segmented`; the
  batch-item and running-step native `<progress>`
  elements are the shared `Progress` (an undefined
  value stays indeterminate, matching the native
  no-value behaviour); the final-output region is a
  `.yt-result-panel`. The run-state vocabulary was
  already in place and is now the contract: a per-step
  status badge (waiting / running / done / error /
  cached / blocked, localized), errors as `.yt-error`
  with `role="alert"`, the batch summary in
  `role="status"`.
- **Deliberate keeps**: the boolean config checkbox
  (the wrapping label is the correct idiom; the shared
  layer has no Checkbox), the studio dropzone
  (multi-file artifact intake wired to the batch
  runner — `FileDropzone`'s contract does not cover
  it), the add-step select, workflow-name input and
  input textarea (aria-label-named toolbar fields), and
  the step rows as `li.yt-card`. The workflow engine,
  the `yt-workspace-workflows` storage format and step
  semantics are untouched. Perf after adoption:
  /workspace initial JS is 363,178 B of its 750,000 B
  budget (was 352,225 B before WS5; the delta is the
  studio's newly adopted components).

Template I is the realtime share shape (file, chat,
camera, location). Its connection-state copy is the
platform's best state writing and is preserved verbatim;
the adoption aligns the chrome around it:

- **Entry forms are shared components**: the display
  name, TTL select and room-code input in all four
  tools are shared `Input` / `Select`; the create
  buttons carry `loading` while creating (their labels
  already swap to the creating string). File transfer
  progress — real byte counts — moved from native
  `<progress>` to the shared `Progress` with the
  localized sending/receiving labels.
- **The status region is the live line**: an
  `aria-live="polite"` muted line is this app's uniform
  status presentation, and the state vocabulary is the
  contract — creating / connecting / waiting /
  connected / reconnecting / closed / error
  (`.yt-error`, `role="alert"`). No badge or panel was
  introduced: the line sits inside a metadata row with
  the room code, expiry and peer count, and a second
  idiom would fragment it.
- **Kept raw, with reasons**: the chat composer input
  (a placeholder-named message box, not a form field),
  the file-share picker input (one step of a send flow
  with its own selected-file summary; not a dropzone
  surface), and the received-file download anchor
  styled as a button (it navigates/downloads — the
  WS-4 API-pricing precedent). WebRTC behaviour, room
  codes, TTLs and the live-worker protocol are
  untouched.

The remaining apps adopt at chrome level. **notes**:
memo (search/title `Input`, Markdown `Textarea`),
list (`Input`/`Select`) and counter (`Input`) take
shared fields and buttons; the memo note-list row stays
raw — it is a navigation surface with selected-state
styling, not an action button. **fun**: controls and
feedback align (dice/math/memory/puzzle mode `Select`s,
lunch-picker `Input`, order-picker and roulette
`Textarea`s, random-number fields, team-splitter
fields) while the play surfaces stay exempt —
memory-game cards, puzzle tiles and the fortune draw
are the game, not chrome, and were not converted.
**schedule**: the create form's title/organizer are
shared `Input` and its submit carries
`loading={submitting}`; slot datetime inputs stay raw
(aria-label-named, in flex rows), the created-link
readout stays raw (a monospace share-link field), and
the event view's actions are shared `Button`s.

Housekeeping (WS5): no client island in the touched
apps imports `lt` from the `@yunedia/tool-registry`
barrel — the study, share, notes, fun and schedule
islands do not import `lt` at all, and the portal
islands already resolve it from
`@yunedia/tool-registry/localized` (WS-2.5). Verified
by search; no change was needed.

## 6. Migration rules for later phases

Binding on UI-2 and later work (and on any new tool):

1. **New UI is built from tokens + shared components.**
   Layout spacing from §1.2, radii from §1.3, shadows from
   §1.4, motion from §1.5, stacking from §1.6. A value the
   system does not have is added to the system first (here +
   `global.css`), not written inline.
2. **An inline style value that duplicates a token is a
   defect.** `style={{ gap: 8 }}` where `--yt-space-2`
   exists, a literal `borderRadius: 10` where
   `--yt-radius-button` exists, a hand-rolled z-index — all
   are findings to fix on sight, in the change that touches
   the component. Off-scale values (a radius of 6px, a gap of
   18px) are defects too: either the design moves to the
   scale or the scale gains a step, deliberately, here.
3. **A class used must be a class defined.** If a `yt-*`
   class appears in markup, its definition lives in
   `global.css` or in the owning app's stylesheet, in the
   same change. The phantom classes `.yt-note` and
   `.yt-btn-ghost` (used for a full release cycle while
   defined nowhere) are the standing cautionary example.
4. **A pattern defined in two places is defined in zero.**
   When a second app needs a class an app stylesheet already
   has, the class moves to `global.css` and both apps use
   the shared definition (the `.yt-progress` dedupe is the
   template). App stylesheets hold only genuinely app-local
   presentation.
5. **No visual change smuggled in with a token change.**
   Token adoptions keep the rendered value identical (as the
   radius tiers did); a phase that wants a different value
   says so, measures it, and changes it as its own step.
6. **Contrast-verified tokens are not casually retuned.**
   The colour tokens and the gradient-strong stops carry
   measured contrast ratios (recorded in `global.css`
   comments and `docs/accessibility.md`). Any change re-runs
   the axe/contrast verification and updates the record.
7. **Backward compatibility is the default.** Existing token
   names and shared classes keep working; removals go through
   a usage audit (zero references, verified by search) and
   are recorded here.

## Component adoption status (UI-2 checkpoint, 2026-11-17)

The React component layer exists ahead of its consumers by
design: UI-1 built the foundation, UI-3/UI-4 adopt it surface
by surface. A usage audit at the UI-2 checkpoint found exactly
one production consumer (the Component Gallery) plus the
Astro icon twin (`Icon.astro`, fed by the shared `icons.ts`)
already live in every app's chrome via `BaseLayout.astro`.
No component is deleted: each has a named consuming phase,
and the audit repeats at UI-9 — a component with neither a
consumer nor a plan at that point is removed then.

| Component | Planned consumer |
|---|---|
| Button, IconButton | UI-3 portal surfaces, then UI-4 templates |
| CopyButton | Adopted UI-4 WS1–WS4 — all six per-app copies (calc, finance, dev, qr-text, ai, sensors) are now thin locale-label adapters over the shared component; consolidation complete |
| Input, Textarea, Select | UI-4 B/C templates |
| Segmented | UI-4 templates (mode switching, one idiom) |
| Dialog | Adopted UI-3 by the command palette — via its hooks, not the component: the palette is a combobox surface whose first element is the search input, so Dialog's titled-header shell does not fit, and `useOverlayFocus` + `useExitPresence` give it the focus trap, focus restoration, scroll lock and exit tail directly (imported via the `@yunedia/ui/react/dialog` subpath so palette pages do not pull in the component stylesheet). The Dialog component itself: UI-4 confirmations |
| Drawer | UI-5 mobile sheets/filters |
| Toast | Adopted UI-4 WS3 (Template D run outcomes in the PDF tools and the ffmpeg video tools; per-island `ToastProvider`, dismiss label from the shared `action.dismiss` key) |
| Progress, Spinner | Adopted UI-4 WS3 (Template D processing states: real progress from pdf.js / tesseract / background-removal / ffmpeg via `Progress`; `Spinner` + `aria-busy` for unmeasured waits) |
| Skeleton, EmptyState, ErrorState | EmptyState adopted UI-4 WS3 (image tools idle state, bulk-rename preview); ErrorState adopted UI-4 WS3 (closet load failure). Skeleton: the UI-3 personal rail uses the skeleton *treatment* in global-CSS form (`.yt-mini-skeleton`: same bg/border/1.4s pulse) — importing the React barrel for three placeholder chips would pull the whole component stylesheet onto the portal home, the platform's highest-traffic page. The rail needs no EmptyState: with no personal entries it collapses to the Workspace entry card |
| FileDropzone | Adopted UI-4 WS3 (Template D) — replaced every hand-rolled dropzone in the media and video apps (13 surfaces); the per-app `use-file-drop` hooks were deleted |
| Icon (+ `Icon.astro`) | Chrome adopted UI-2; tool surfaces adopted UI-3 — every tool card and personal-rail card wears an icon from the one assignment map, `packages/ui/src/tool-icons.ts` (per-tool override → category → generic), rendered via `Icon.astro` in Astro and `iconSvgMarkup` in React islands |

**UI-4 workstream 1 update (Templates A + B).** Button,
Input, Select and Segmented are now adopted across the time
app (Template A: clock, stopwatch, multi-timer, pomodoro,
interval, calendar navigation, timezone converter,
business-days mode) and the calc app (Template B: tax,
percentage, split-bill, discount, mortgage, compound
interest, FIRE, unit converter, scientific calculator) plus
the finance app's asset tracker form. CopyButton: the calc
and finance copies of the six identical files are now thin
locale-label adapters over the shared component (same props,
same call sites); the other four copies (ai, dev, qr-text,
sensors) convert when their templates adopt in later UI-4
workstreams. Toast / Progress / Spinner / Dialog remain
planned for the workstreams named above — Templates A and B
are synchronous tools whose feedback is the live result
region itself, so no processing surface was forced in here.

**UI-4 workstream 2 update (Template C + card favourites).**
CopyButton: the dev and qr-text copies are now the same thin
locale-label adapters (the ai and sensors copies remain for
their own templates). Tool cards gained favourite toggling:
the card is a wrapper div (`.yt-tool-card-wrap`) holding a
stretched-link anchor (`.yt-tool-card-link`, `::after`
overlay) and a sibling star toggle (`.yt-fav-toggle`, the
shared `.yt-icon-btn`; outline ↔ filled star from the shared
icon set, `aria-pressed`, localized name from the new
`tool.addFavorite` / `tool.removeFavorite` i18n keys in all
12 locales). A button inside the anchor would be invalid
HTML, hence the restructure; focus shows as the shared ring
on the wrapper (`:focus-within`) for the link and on the
button itself for the toggle. The toggle reads/writes the
Workspace's existing store — localStorage
`yt-workspace-favorites`, a JSON array of tool ids — from a
small script in `ToolCard.astro` (Astro pages) and the
portal's `FavoriteToggle` component (ToolSearch results and
/my cards, which also keep their sections consistent via an
`onToggle` callback). No second store, no migration. The
home personal rail stays a read-only display: it is a
fixed-height 72px quick-launch rail whose zero-layout-shift
contract (UI-3) has no room for a 44px toggle target, and
its filled star is a status marker, not a control —
favourites are changed on cards, in search results, on /my
and in the Workspace, and the rail reflects them on load.

**UI-4 workstream 3 update (Template D — media workbench).**
FileDropzone, Progress, Spinner, Toast, EmptyState,
ErrorState and Segmented are adopted across the media and
video apps per §5.9; sixteen workbench pages moved to the
wide layout. Two findings came out of the adoption. First,
the shared `FileDropzone` input had no accessible name
(the visible label was an unassociated span): axe flagged
`label` on its first real consumer pages, and the component
now names the input via `aria-labelledby` to its label
span — fixed in the component, not per consumer. Second,
media's `/pdf/` initial JS is 364,876 B of its 380,000 B
budget (96%): the PDF island now pulls the shared component
stylesheet and the adopted components; it passes, but the
margin is recorded here so a future addition to that island
budgets for it. The video tools' error paragraphs, which
were colour-only inline styles, are now `.yt-error` with
`role="alert"` per the §5.8 vocabulary.

**UI-4 workstream 4 update (Templates E + F).** Button,
Segmented, Input, Select, Textarea, FileDropzone, Progress,
Spinner and ErrorState are adopted across the visual, map
and sensors apps (Template E, §5.10 — chrome only, live
surfaces untouched) and the ai app (Template F, §5.10 —
editors as Template C, calculators as Template B, model
tools with explicit loading/ready/failed states and real
download progress). CopyButton consolidation is complete:
the ai and sensors adapters were the last two, and no
byte-identical local copy remains. Two new localized keys
were needed by the adoption and added in all 12 locales:
`mode` in the API-cost and summarize tools (the Segmented
aria-label / visible group label) and `unsupported` in
image classification and AI transcription (the dropzone
rejection message). The map page moved to the wide layout;
paint and the sensor pages stay standard width by the
reasoning in §5.10. The sensors' permission-error copy is
unchanged — only its surrounding chrome moved.

**UI-4 workstream 5 update (Templates G + H + I, and the
remaining apps).** Button, Input, Select, Textarea,
Segmented, Progress and Spinner are adopted across the
study app (Template G, §5.11 — flashcards chrome and SRS
review states; the flip card itself is an exempt study
surface), the portal Workspace and Workflow Studio
(Template H, §5.11 — cards mirror ToolCard, the shared
`FavoriteToggle` owns the favourites store on every
surface, studio run states use the shared `Progress`
and the badge vocabulary), and the share app (Template I,
§5.11 — entry forms and transfer progress; the
connection-state live line and its copy are unchanged).
Notes, fun and schedule adopt at chrome level per §5.11,
with the game play surfaces (memory cards, puzzle tiles,
fortune draw) and the memo note-list rows recorded as
exemptions. With WS5, every published tool has an
explicit classification in §§5.8–5.11: an adopted
template (A–I), an instrument/play-surface exemption, or
a deliberate non-adoption with its reason recorded.
Component deltas from this workstream: the shared
`Textarea` gained ref forwarding (LaTeX editor
insert-at-cursor); no component was added or removed.
The `lt` housekeeping check found no barrel imports left
to re-point (§5.11).
