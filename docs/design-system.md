# Design system — tokens, scale, and the Phase P3 consistency pass

The visual language lives in `packages/ui/src/global.css` (plain CSS
custom properties + component classes, no utility scanning across
packages). Apps import Tailwind v4 first and this file second. This
document records the intended scale and what the P3 audit measured
and changed. It is a description of the system as it stands, not a
redesign proposal.

## Tokens and scale (as measured after P3)

- **Colour**: `--yt-bg / --yt-bg-soft / --yt-surface / --yt-border /
  --yt-text / --yt-text-soft / --yt-accent / --yt-accent-strong /
  --yt-accent-soft`, semantic `--yt-danger / --yt-success`, each with
  a `[data-theme="dark"]` counterpart. Accent gradients:
  `--yt-accent-grad` (decorative only) and `--yt-accent-grad-strong`
  (behind white text; see docs/accessibility.md §3).
- **Radius**: one token `--yt-radius: 14px` for cards, panels and
  frames; 10px for buttons/inputs (smaller elements, smaller radius);
  999px for pills (nav, segmented, badge); 16px palette, 12px menus.
  This stepped scale is deliberate and is now the documented rule.
- **Spacing**: `.yt-card` padding 16px, `.yt-tool-panel` 22px,
  `.yt-section` margin 32px 0, grid gap 12px.
- **Type**: body 16px/1.6 system stack; heading scale below;
  `.yt-section h2` 1.25rem, `.yt-card h3` 1rem (class-level sizes),
  `.yt-big-display` clamp(2.4rem, 9vw, 4.5rem) mono for timers.
- **Interactive standard**: 44px minimum target height for buttons
  and nav links (`.yt-btn`, `.yt-nav a`, `.yt-lang-menu a`,
  `.yt-palette-item`).

## Heading scale — the main P3 fix

Every app imports Tailwind v4 before `global.css`, and Tailwind's
preflight (`@layer base`) resets headings to `font-size: inherit;
font-weight: inherit`. The shared CSS never set heading sizes, so
**every page's h1 rendered at 16px regular weight** — measured on
portal, time, calc, visual and sensors pages — visually
indistinguishable from body text, with section h2s at weight 400 too.

Fix (`global.css`, in `@layer base` so it lands after the preflight
in the same layer while Tailwind utilities can still override):

| Element | Before | After |
|---|---|---|
| h1 | 16px / 400 | clamp(1.55rem, 1.2rem + 2vw, 2.05rem) / 700 |
| h2 | 16px / 400 (1.25rem in `.yt-section`) | 1.3rem / 650 |
| h3 | 16px / 400 (1rem in `.yt-card`) | 1.08rem / 650 |

Class-level sizes (`.yt-section h2`, `.yt-card h3`) are unlayered and
keep their sizes; the new weights apply to them because those rules
never set font-weight. No app styles its h1/h2 with utility classes
(verified by grep), so nothing overrides the scale unintentionally.
Measured after the fix: h1 = 32.8px / 700 at a 1280px viewport.

## Other consistency fixes in P3

| Issue (measured) | Fix |
|---|---|
| Footer nav links 23px tall — below the WCAG 2.2 AA 24px target minimum and inconsistent with the 44px header nav | `.yt-footer nav a` is now an inline-flex item with `min-height: 44px` (measured 44px after) |
| `.yt-icon-btn` ~37px tall from padding alone | `min-width/min-height: 44px`, glyph centred; its only use is the workspace favourite toggle |
| `::selection` text was white in both themes; on the dark theme's light-lavender accent that is ~2.2:1 | Selection colour is now `var(--yt-bg)`: white on indigo in light, near-black on lavender in dark |
| Sensors tools used `.yt-card` as a content surface with inline `padding: 12px 14px` overrides (Compass, Health Calculators) while sibling tools used the shared 16px | Inline padding overrides removed; all `.yt-card` surfaces share 16px |
| Health Calculators warning border hard-coded `#dc2626` (the light-theme danger colour, wrong in dark mode) | Now `var(--yt-danger)`, which follows the theme |

## Measured and deliberately left alone

- **Segmented controls**: the button measures 36px, but with the
  control's 3px padding and borders the component is 44px overall —
  it already aligns with 44px buttons in `.yt-toolbar`. No change.
- **Radius steps** (14 / 10 / 999 / 16 / 12): consistent by element
  size, documented above rather than flattened to one value.
- **Card vs panel padding** (16px vs 22px): panels host dense tool
  UIs and read as a different depth level; the difference is uniform
  across all 17 apps.

## Visual regression

`scripts/visual-regression.mjs` screenshots 20 pages (portal home en
+ ja, /workspace, /my, one flagship page per app) at 1280×900 and
360×740 against locally built dists, and diffs them against baselines
in `tests/visual-baselines/` (gitignored: pixel output depends on the
machine's font stack, so baselines are regenerated per machine with
`--update`). Captures use `prefers-reduced-motion` so the site's own
CSS disables animations, and a fresh browser profile so personal
sections render their deterministic empty states.

Baseline + stability run for this phase (2026-11-17, this VM, after
the fixes above): 40 baselines written; two consecutive compare runs
reported **40/40 byte-identical (0.000% differing pixels)**. The
default failure threshold is 1% of pixels differing by more than
10/255 per channel.
