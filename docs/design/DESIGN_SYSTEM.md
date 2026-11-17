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

There is deliberately no warning colour token yet; states that
need one use text + icon, not an invented colour (audit F2
backlog — add the token here first if a phase ever needs it).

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
  (gradient accent bar + enlarged search field, both declared
  inside the scope) and remains the only Showcase surface.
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
| CopyButton | UI-4 C/D templates — replaces the 6 byte-identical per-app copies |
| Input, Textarea, Select | UI-4 B/C templates |
| Segmented | UI-4 templates (mode switching, one idiom) |
| Dialog | Adopted UI-3 by the command palette — via its hooks, not the component: the palette is a combobox surface whose first element is the search input, so Dialog's titled-header shell does not fit, and `useOverlayFocus` + `useExitPresence` give it the focus trap, focus restoration, scroll lock and exit tail directly (imported via the `@yunedia/ui/react/dialog` subpath so palette pages do not pull in the component stylesheet). The Dialog component itself: UI-4 confirmations |
| Drawer | UI-5 mobile sheets/filters |
| Toast | UI-4 processing feedback (save/copy/download outcomes) |
| Progress, Spinner | UI-4 D/H processing states |
| Skeleton, EmptyState, ErrorState | UI-4 templates. The UI-3 personal rail uses the skeleton *treatment* in global-CSS form (`.yt-mini-skeleton`: same bg/border/1.4s pulse) — importing the React barrel for three placeholder chips would pull the whole component stylesheet onto the portal home, the platform's highest-traffic page. The rail needs no EmptyState: with no personal entries it collapses to the Workspace entry card |
| FileDropzone | UI-4 D template — replaces 3 hand-rolled dropzones |
| Icon (+ `Icon.astro`) | Chrome adopted UI-2; tool surfaces adopted UI-3 — every tool card and personal-rail card wears an icon from the one assignment map, `packages/ui/src/tool-icons.ts` (per-tool override → category → generic), rendered via `Icon.astro` in Astro and `iconSvgMarkup` in React islands |
