# Component Catalog — Yunedia Tools

The per-component usage reference for the shared component layer
in `packages/ui`. Created in 5.0 Phase UI-9 (2026-11-19) from a
code inventory — everything listed here exists; nothing is
aspirational. The contract layer is `DESIGN_SYSTEM.md` (tokens,
cascade rules, state vocabulary in its §4, page templates in its
§§5.8–5.11, migration rules in its §6); motion behaviour is
`MOTION_SYSTEM.md`; this document is the "which component, when,
and when not" layer between them.

**Living examples:** the Component Gallery at `/design-system/`
on the portal (source: `apps/portal/src/pages/design-system.astro`
+ `apps/portal/src/components/DesignSystemGallery.tsx`, `noindex`)
renders every shared component in its states. Adoption status per
component (which phase/template adopted it where) is tracked in
`DESIGN_SYSTEM.md`, "Component adoption status" — at the UI-4
close every published tool surface is classified as adopted,
exempt (instrument/play surfaces), or deliberately not adopted
with the reason recorded there.

## How components are consumed

- React islands import from the barrel `"@yunedia/ui/react"`,
  which also pulls in the component stylesheet
  (`packages/ui/src/react/components.css`). Tokens come from
  `"@yunedia/ui/global.css"`, which every app's layout already
  loads.
- Exception: overlay *hooks* without the component stylesheet —
  the command palette imports `useOverlayFocus` /
  `useExitPresence` via the `"@yunedia/ui/react/dialog"` subpath
  so palette pages do not pull in the whole component CSS
  (DESIGN_SYSTEM.md, adoption table, Dialog row).
- No component reads app-specific state; the same component
  behaves identically on every subdomain. Localised strings are
  always supplied by the caller (labels, dismiss text, error
  copy) — the shared layer carries no per-app locale tables.
- A component that does not fit is not forced: the templates
  record deliberate non-adoptions with reasons (aria-label-only
  instrument fields, the flashcard flip surface, the studio
  dropzone). Extending a component — or adding one — happens in
  the shared layer first, in the same change (DESIGN_SYSTEM.md
  §6 rule 1).

## React components (`packages/ui/src/react/`)

### Icon
The one icon set. `name` (from the shared `IconName` set),
`size` (default 20; tool surfaces 18–24). Renders the shared SVG
paths (`icons.ts`); the Astro twin is `Icon.astro` (below), and
per-tool card icons are assigned in `tool-icons.ts`, never picked
per page. **Do not** import third-party icon packs or inline
one-off SVGs for UI chrome — a missing glyph is added to the set.

### Button
The action button. `variant`: `primary` (the one task-completing
action per view; the only place the brand gradient lives),
`secondary` (default bordered), `ghost` (low-emphasis, reads as
text until hovered), `danger` (destructive — the label must say
what will happen; colour is never the only signal). `size`:
`sm | md | lg`. `loading` shows a spinner, sets `aria-busy` and
disables the button.
*Use for:* every clickable action. *Not for:* navigation (use an
anchor styled as a link/card — anchors that navigate are not
buttons, cf. the API-pricing precedent in DESIGN_SYSTEM §5.10),
mode switching (that is `Segmented`), or icon-only actions (that
is `IconButton`).

### IconButton
Icon-only action. `aria-label` is **required** by the type (the
icon is the whole visible content). `icon`, `variant`
(`secondary | ghost | danger`), `size`, `pressed` (toggle state —
renders filled emphasis + `aria-pressed`, e.g. the favourite
star), `loading`, `iconSize`. *Not for:* anything whose meaning a
first-time user cannot guess from the glyph; give it a labelled
`Button` instead.

### CopyButton
Copy-to-clipboard with the platform's success idiom: glyph swap
(copy → check) plus label swap, never colour alone. Props:
`text` (static) or `getText` (read lazily at click time, e.g. a
live editor value), `label` and `copiedLabel` supplied localised
by the caller. Per-app copies are thin locale-label adapters over
this component (consolidation completed UI-4 — no byte-identical
local implementations remain). *Not for:* copying anything the
persistence rules forbid putting on a clipboard path (secrets
stay in memory; see `AGENTS.md`).

### Input / Textarea / Select
The field anatomy, one per control kind. All three take a
**visible** `label` (placeholder text is never a label
substitute), optional `hint` (shown under the field and announced
with it), `error` (sets `aria-invalid`, replaces any success
state), `successText`, and forward refs (React 19 ref-as-prop —
the LaTeX editor's insert-at-cursor depends on it). `Select` is a
native `<select>` with the shared anatomy — native on purpose,
for platform pickers and accessibility.
*Not for:* fields whose only name is an `aria-label` by design on
instrument surfaces (the paint brush-size slider beside its live
value, the hex field paired with its swatch) — those stay raw
with the reason recorded per tool in DESIGN_SYSTEM §5.10; and
never for a mode switch that deserves `Segmented`.

### Segmented
The one mode-switch control: `options`, `value`, `onChange`,
required `aria-label` (a tablist without a name is unannounced),
`size` (`sm | md`). Renders the `.yt-segmented` behaviour —
internal horizontal scroll on narrow screens, never page overflow
(DESIGN_SYSTEM §5.5). This replaced the four pre-UI-4 idioms
(tablist / aria-pressed rows / radio groups / gradient pills);
*do not* reintroduce a local mode-switch idiom.

### Dialog
Modal dialog: `open`, `onClose`, `title` (visible heading and
the dialog's accessible name), `closeLabel`, children. Owns the
focus trap, focus restoration to the opener, scroll lock and the
exit-presence tail under the MOTION_SYSTEM §4 contract (close is
effective immediately; the ≤200 ms tail is inert).
*Not for:* combobox-style surfaces whose first element is an
input (the command palette) — those compose the exported hooks
`useOverlayFocus` + `useExitPresence` directly (via the
`react/dialog` subpath) instead of the titled shell. Non-modal
popovers/menus are not Dialogs either; they use the chrome
patterns in `global.css`.

### Drawer
Edge panel: `open`, `onClose`, `title`, `closeLabel`, `side`
(`"end" | "start"` — logical on purpose: the panel attaches to
the correct edge and slides from it in both LTR and RTL). Same
exit contract as Dialog. Adopted for mobile sheets/filters
(UI-5). *Not for:* permanent sidebars or in-flow columns — a
Drawer is a transient layer above the page, with a backdrop.

### Toast (ToastProvider + useToast)
Transient outcome messages. Wrap the island in
`<ToastProvider closeLabel={…}>` (dismiss label from the shared
`action.dismiss` string, all 12 locales) and call
`useToast()(options)` with `title`, optional `description`,
`variant` (`success | error | info | warning`), and an optional
`action` (the Undo path for destructive actions lives here).
In Template D the toast is the *second* announcement of an
outcome, deliberately: the persistent inline record (result card
/ `.yt-error`) stays, the toast confirms. *Not for:* errors the
user must act on after the moment passes (those belong inline,
next to the control), or as the only record of a failure.

### Progress
Measured progress, named: `label` is required (an unnamed
progressbar is unannounced — the UI-7 defect class), `value`
clamped to `[0, max]`, omit `value` / set `indeterminate` for
unmeasured work (sliding fill, no `aria-valuenow`). Renders the
`.yt-progress` pattern (DESIGN_SYSTEM §5.2). *Never* fabricate a
percentage for work that does not report one — use indeterminate,
or `Spinner` where no bar fits.

### Spinner
`role="status"` loading indicator: `size` (default 18), `label`.
**Spins only while the work it represents is actually running**
(MOTION_SYSTEM §5): never rendered in an idle/completed layout,
never left mounted after its request settles, never decorative.
Pair it with visible text wherever the wait is more than
momentary (`aria-busy` on the region belongs to the caller /
`Button loading`).

### Skeleton / SkeletonText
Content-shaped loading placeholders (`width`, `height`,
`radius`; `SkeletonText` for text lines). Purely decorative
(`aria-hidden`) — the loading state itself belongs in a status
region. *Not for:* waits shorter than the 1.4 s pulse itself
(MOTION_SYSTEM §8), and not as a React import on surfaces where
the CSS treatment (`.yt-mini-skeleton`, portal rail) avoids
pulling the component stylesheet onto a high-traffic page —
that trade-off is recorded in DESIGN_SYSTEM's adoption table.

### EmptyState
The "nothing here yet" panel: `icon` (names the kind of thing
missing, not decoration), `title`, optional `description`, and
`action` — the way out, usually one primary action. *Not for:*
error conditions (that is `ErrorState`) or search-no-results
inside a tool's own results region, which keeps its local idiom.

### ErrorState
Whole-surface failure panel: `title` (what failed, plainly),
`description` carrying cause **and** remedy ("something went
wrong" alone is not an error message), `onRetry` +
`retryLabel`. The user's work stays intact behind it.
*Not for:* inline field/run errors — those render as `.yt-error`
with `role="alert"` adjacent to the control or result
(DESIGN_SYSTEM §5.8 state vocabulary); ErrorState is for when a
whole surface failed to load or run.

### FileDropzone
The one file-intake idiom (click, drag and keyboard — the input
covers the zone, Tab reaches it, the ring shows focus):
`onFiles` (accepted files only), `accept`, `multiple`,
`disabled`, `label`, `hint` (constraints line), `error`,
plus a `validate` / `unsupportedMessage` path so rejections are
surfaced by name, never silently dropped. The input is named via
`aria-labelledby` to its label (fixed in the component after axe
flagged its first consumers).
*Not for:* intake whose rule cannot be expressed as an accept
list plus validation (the video tools' empty-MIME case takes no
`accept` and keeps the tool's own filter — recorded per tool in
DESIGN_SYSTEM §5.9), multi-file artifact intake wired to a batch
runner (the Workflow Studio dropzone, §5.11), or single-step
picker flows that are not drop surfaces (the audio editor's file
input, §5.10).

### FieldShell / useFieldIds (internal)
The shared field anatomy underneath Input/Textarea/Select
(label, hint, error wiring, id generation). Exported for the
field components and their tests; app code should use the three
field components, not compose FieldShell directly.

## Astro components (`packages/ui/src/`)

### BaseLayout.astro
Every page's shell: `title`, `description`, `locale`, `path`
(without locale prefix), `site` (the app origin), optional
`jsonLd`, `robots`, and the `wide` prop paired with ToolShell's
`layout="wide"` (1440 px workbench column instead of 1080 px).
Owns the chrome: header, language menu, theme, skip link, the
pre-paint preference script. No page builds its own shell.

### ToolShell.astro
The tool page frame inside BaseLayout: `tool` (registry entry),
`locale`, `layout` (`"standard" | "wide"`). Renders the h1, the
localised name/description, related tools and the
how-to/notes/FAQ slots around the tool island. Every tool page
uses it; the templates in DESIGN_SYSTEM §§5.8–5.11 compose
inside it.

### ToolCard.astro
The tool card (portal grids, category pages): `tool`, `locale`,
optional `href` override, `statusLabel` (renders a disabled card
for an unavailable tool). Fixed anatomy — icon chip, name,
one-line description, category label pinned to the bottom; never
leads with the hostname. The favourite star toggle and its store
contract are part of this surface (DESIGN_SYSTEM, UI-4 WS2
update).

### Icon.astro
The Astro twin of the React `Icon`: same `icons.ts` path data,
`name`, `size` (default 20), `class`, `style`. Use this in
`.astro` markup and the React `Icon` in islands — never a second
SVG copy of a glyph.

### AdSlot.astro
The AdSense slot with privacy gating (`tool` prop). Renders a
real ad only when **all** hold: the registry `ads` flag allows it
for the tool, `PUBLIC_ADS_ENABLED` is `"true"`, a real approved
publisher ID is configured, and the visitor is outside EEA/UK/CH
(the loader asks the region endpoint first and loads no ad code
at all there). Ads are currently disabled platform-wide (no
publisher ID exists); never invent an ID or a placeholder unit
(`AGENTS.md` hard rules).

## Heading, Hero and Section Header — usage rules

Headings are patterns, not components (the portal hero
`.yt-hero`, ToolShell's `<h1>` + description, `.yt-section-head`),
and they share one rule set, from the Decorative Accent Policy
(`docs/design/DECORATIVE_ACCENT_POLICY.md`):

- **No decorative line ships with a heading.** No accent bar
  above or below a hero or section heading, no coloured strip
  beside a title, no gradient underline, no pseudo-element
  band. Heading, Hero and Section Header patterns do not offer
  an accent slot, and adding one is a policy violation, not a
  styling choice (the gate is
  `scripts/check-decorative-accents.mjs`).
- **Emphasis is typographic and spatial**: heading size and
  weight, the description line under the heading, the margins
  around the section, and — in a hero — the search field or CTA
  the heading introduces. If a heading feels weak, adjust
  those; never compensate with a strip of colour.
- The one Showcase surface (portal hero, `data-mode="showcase"`)
  follows the same rule: its emphasis is the enlarged search
  field and the heading scale. Its former gradient accent bar
  was removed in 2026-11 (audit finding F-1).
- Lines that *mean* something near a heading are unaffected:
  the hairline under the site header, a tab/segmented
  indicator, a progress bar — see the policy's permitted list.

## Shared CSS patterns (not components)

Several catalogued behaviours are classes in `global.css`, not
React components — the canonical patterns (`.yt-progress`,
`.yt-note`, `.yt-segmented`, focus ring, result panel, editor
panes) are defined and specified in DESIGN_SYSTEM.md §5. A class
used must be a class defined, in `global.css` or the owning app's
stylesheet, in the same change (DESIGN_SYSTEM §6 rule 3).

## Adding or changing a component

1. Check this catalog and the gallery first — the component or
   pattern usually exists.
2. Build from tokens (DESIGN_SYSTEM §1); a value the system does
   not have is added to the system first, not written inline.
3. Speak the state vocabulary (DESIGN_SYSTEM §4) and the motion
   contract (MOTION_SYSTEM): name which reduced-motion gate
   stills any new animation.
4. Ship every user-visible string in all 12 locales in the same
   change; shared action words follow
   `docs/design/I18N_GLOSSARY.md`.
5. Add the component to the gallery and to this catalog in the
   same change, and run the design quality gates
   (`docs/design/DESIGN_QUALITY_GATES.md`) before calling it done.
