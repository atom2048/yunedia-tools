# Accessibility — WCAG 2.2 AA baseline (Phase P3, 2026-11-17)

Target: **WCAG 2.2 AA**. This document records a measured baseline,
not a conformance claim: automated checks cover only part of AA, the
audit ran on locally built output (not production), and interactive
states (menus open, tools mid-task, error states) were not audited.
What was measured, fixed, and left open is stated exactly below.

## Method

- `scripts/a11y-audit.mjs` serves each app's built `dist/` locally and
  runs axe-core 4.10.2 (root devDependency) in Chromium over 20 pages:
  portal home, `/workspace`, `/my`, `/status`, and one flagship tool
  page for each of the other 16 apps — in both light and dark themes
  (40 runs). Rule set: `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`,
  `wcag22aa`.
- Local dists are used because this VM's Chromium cannot reach
  production through the proxy; the dists are the exact bytes that
  deploy, so findings transfer. Re-run after any build with
  `node scripts/a11y-audit.mjs` (add `--json out.json` for detail).
- Contrast pairs axe cannot evaluate (gradients, translucent or
  absolutely-positioned overlays) were checked numerically from the
  design tokens instead; the figures are quoted below.

## Results: violations before → after

| Rule | Severity | Before (nodes, per theme) | After | Where |
|---|---|---|---|---|
| `link-in-text-block` | serious | 29 | **0** | portal /workspace, /my, video hub |
| `label` | critical | 1 | **0** | portal /workspace |
| **Total** | | **30** | **0** | both themes identical |

### Fixes applied

1. **`link-in-text-block` (SC 1.4.1 Use of Color)** — links inside
   prose were accent-coloured with no underline, so colour was the
   only cue. `packages/ui/src/global.css` now underlines links inside
   paragraphs, list items, table cells and description lists
   (`p a, li a, td a, dd a`). Component links (cards, buttons, nav,
   palette rows) are not in prose containers and are unchanged; the
   command-palette row (`li > a`) opts out explicitly.
2. **`label` (SC 4.1.2 / 3.3.2)** — the Workflow Studio text-input
   `<textarea>` had no accessible name. It now carries
   `aria-label={strings.inputLabel}` (existing i18n string, all
   locales) in `apps/portal/src/components/WorkflowStudio.tsx`.
3. **Primary-button contrast (SC 1.4.3)** — axe reports gradient
   backgrounds as "incomplete", but hand computation showed a real
   failure: white 16px button text on `--yt-accent-grad` measured
   4.47:1 / 4.23:1 / 3.46:1 across the stops. A new token
   `--yt-accent-grad-strong` (#4f46e5 → #7c3aed → #a21caf; white text
   6.29:1 / 5.70:1 / 6.32:1) now backs `.yt-btn-primary` in both
   themes. The bright gradient remains only where no text sits on it
   (the brand mark).
4. **`aria-prohibited-attr` (needs-review, resolved)** — two items:
   the calculator panel `<div>` carried `aria-label` with no role
   (now `role="group"`, which supports naming, in
   `apps/calc/src/components/Calculator.tsx`); the map container
   carried `aria-label={mapLoading}` — a generic div, and the label
   was wrong after load anyway (attribute removed in
   `apps/map/src/components/MapApp.tsx`; the visible loading text
   inside remains).

## Remaining "incomplete" items — reviewed by hand

After the fixes, axe reports **zero violations** and one incomplete
rule, `color-contrast` (162 nodes light / 182 dark). Every cluster
was traced to an element whose background axe cannot compute, and
each underlying colour pair was verified numerically:

| Elements | Why axe cannot decide | Verified pair |
|---|---|---|
| Favourite-star `.yt-icon-btn` on /workspace (284 nodes, both themes) | Absolutely positioned over tool cards | `--yt-text` on `--yt-surface`: 18.08:1 light, 14.65:1 dark |
| `.yt-btn-primary` (28) | Gradient background | grad-strong stops: ≥ 5.70:1 (above) |
| Header theme icon, misc `.yt-btn` / glyphs (26) | Translucent header (`backdrop-filter`) behind the glyph | `--yt-text` on `--yt-bg`: ≈ 18:1 |
| Quick-memo textarea placeholder (6) | Textarea background resolution | `--yt-text-soft` on `--yt-bg`: 5.98:1 light, 7.53:1 dark |

## Not covered / known limits

- **Keyboard and screen-reader passes were not performed.** Landmarks,
  skip link, focus-visible ring and labelled controls are in place,
  but no manual keyboard walkthrough or AT check backs this baseline.
- **Interactive states** (open menus, dialogs, in-progress tool
  states, validation errors) are outside the audited page set.
- **Live regions and sensor tools** (sound meter, camera, WebRTC
  share tools) need a real device and are not represented here.
- axe "incomplete" counts will keep appearing for the gradient and
  overlay cases above; treat a *change* in those counts, or any new
  violation, as the regression signal.
- The visual side of this phase is in `docs/design-system.md`;
  screenshots are covered by `scripts/visual-regression.mjs`.
