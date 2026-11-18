# Decorative Accent Audit — Yunedia Tools

Written 2026-11-19, under the operator's goal "remove
meaningless AI-style accent lines and prevent them from
reappearing". Scope: all 17 apps, `packages/ui` (shared CSS,
Astro components, React components), the page templates
(ToolShell, BaseLayout, Templates A–I as implemented through
the shared layer), Portal (home, Workspace, category pages)
and the shared stylesheets of every app.

Method: source scan for the naming family (`accent-bar`,
`heading-line`, `hero-line`, `gradient-line`,
`decorative-divider`, `glow`, `neon`, `ornament`,
`*-accent` classes), for pseudo-element bands (`::before` /
`::after` with a painted background), for gradient
backgrounds, for thick coloured borders (≥3 px) and for
inline-style bars in TSX. Every hit was read in context and
classified below. The companion policy is
`docs/design/DECORATIVE_ACCENT_POLICY.md`; the regression
gate is `scripts/check-decorative-accents.mjs`.

## Verdict summary

- **Removed: 1** — the portal hero accent bar (F-1). It was
  the only element in the entire surface that matched the
  removal definition.
- **Out of scope by definition: 5 groups** — coloured
  *surfaces* that are not lines or strips (primary-action
  gradient, brand logo tile, tool/game content).
- **Kept as meaningful: 11 groups** — lines and colour that
  encode state, structure, data or focus (the policy's
  permitted list). Each is recorded with its reason so a
  future audit does not have to re-derive it.

## F-1 — REMOVED: portal hero accent bar

| Field | Value |
|---|---|
| Location | Portal home, hero section, directly above the `<h1>` |
| Source (markup) | `apps/portal/src/components/pages/HomePage.astro` — `<div class="yt-hero-accent" aria-hidden="true"></div>` |
| Source (style) | `packages/ui/src/global.css` — `[data-mode="showcase"] .yt-hero-accent { width: 56px; height: 4px; border-radius: 999px; background: var(--yt-accent-grad); margin-bottom: var(--yt-space-4); }` |
| What it was | A 56 × 4 px purple gradient pill (indigo → violet → fuchsia, `--yt-accent-grad`) rendered above the "Yunedia Tools" heading on the platform's only Showcase surface. |
| Role check | Not clickable; encodes no state and no progress; separates nothing (the heading follows it directly, and the hero's own margin already separates the section); `aria-hidden` because it carried no information. Pure "AI-flavoured" decoration — the exact pattern the goal names. |
| Action | **Removed** — the element and the CSS rule are both deleted. The hero keeps its Showcase scope (enlarged search field) and its emphasis now comes from heading size, weight and spacing only. No compensating decoration was added. |
| Doc corrections in the same change | The `global.css` hero comment and `DESIGN_SYSTEM.md` §3 no longer describe a "gradient accent bar" as a hero feature. |

## Out of scope — surfaces, not lines (recorded, untouched)

| # | Element | Location | Why out of scope |
|---|---|---|---|
| O-1 | Primary button gradient (`--yt-accent-grad-strong` background) | `.yt-btn-primary` in `packages/ui/src/global.css`; `.ytui-btn--primary` in `packages/ui/src/react/components.css` | The goal explicitly excludes surface fills such as the primary button's background gradient. It is also the state vocabulary's one primary action per view (DESIGN_SYSTEM §4). |
| O-2 | Brand logo tile: 22 × 22 px gradient square before the wordmark | `.yt-brand::before` in `packages/ui/src/global.css` | A logo mark — a surface that *is* the brand identifier inside the header's home link, not a strip placed near a heading. Removing or keeping logo artwork is a branding decision, not part of this goal. |
| O-3 | Transparency checkerboard (four `linear-gradient` layers) | `apps/media/src/styles.css` | Functional: it is how transparency in an edited image is visualised. Not decoration. |
| O-4 | Gradient *tool content*: GradientGenerator output, Fortune card back, PuzzleGame tile fills | `apps/visual`, `apps/fun` | The gradient is the tool's output or the game's play surface (instrument/play surfaces are exempt by design), not UI chrome around content. |
| O-5 | `--yt-accent-grad` / `--yt-accent-grad-strong` token definitions | `packages/ui/src/global.css` §1 | Tokens stay: after F-1 they are consumed only by O-1/O-2. Deleting the token would break the permitted surfaces. |

## Kept — lines and colour with a meaning (the permitted set)

| # | Element | Location | Meaning it carries |
|---|---|---|---|
| K-1 | Progress fill (`.yt-progress` track + fill, incl. the native `<progress>` pseudo-elements) | `packages/ui/src/global.css` §5.2 | Measured progress. Permitted: progress bar. |
| K-2 | Focus ring (`--yt-ring` on `:focus-visible`, form `:focus`, `.yt-codearea:focus-within`) | shared CSS; `apps/dev/src/styles.css` | Keyboard focus visibility. Permitted: focus ring. |
| K-3 | Segmented / selected treatments (`--yt-accent-soft` fill, surface + shadow) | `packages/ui` Segmented and list/palette selected states | Selected state. The component source already records the rule "selection is never shown by the brand gradient — a filter is not a primary action". Permitted: selected state. |
| K-4 | Toast edge bar: 3 px `border-inline-start`, recoloured by `--success` / `--error` variants | `.ytui-toast` in `packages/ui/src/react/components.css` | Toast/alert state colour. Permitted: toast/alert state. (Colour is never the only signal — the toast also carries text and an icon; DESIGN_SYSTEM §4.) |
| K-5 | Hairline dividers: 1 px `var(--yt-border)` header, footer, section and card borders | `packages/ui/src/global.css` | Structural section dividers and table/card borders in the neutral border token — not coloured, not accent. Permitted: section divider / table border. |
| K-6 | Markdown blockquote bar: 3 px `border-left` in `--yt-border` (neutral) | `apps/notes/src/styles.css` (`.yt-md-preview blockquote`) | Content typography: marks quoted content inside rendered Markdown — structure of the *content*, in the neutral token. |
| K-7 | Map pins: accent = current result, amber = saved, green = "you" | `.yt-map-pin*` in `apps/map/src/styles.css` | Data markers on a map; colour encodes pin category. Permitted: chart/graph class. |
| K-8 | Score bars in AI results: 8 px filled bars whose width is the score | `apps/ai` ImageClassification, TextSimilarity | Data visualisation — bar length *is* the value. Permitted: chart/graph. |
| K-9 | Scoreboard player colour: 6 px top border in the player's own colour + leader outline | `apps/sensors` Scoreboard | Per-player identity encoding — each player's colour is assigned in the player list and reused across the scoreboard; the strip says *whose* card this is. Not a brand strip: it differs per card and carries data. |
| K-10 | Roulette pointer triangle (`border-top` triangle in `--yt-danger`) | `apps/fun` Roulette | A functional indicator: it points at the winning segment. Removing it would remove information. |
| K-11 | Stretched-link overlay (`.yt-tool-card-link::after`) and Skeleton shimmer | `packages/ui/src/global.css`; `Skeleton.tsx` | The overlay is invisible (it extends the click target); the skeleton is the loading state. Neither paints a visible decorative band. |

## Negative results (scanned, nothing found)

- No class named `accent-bar`, `heading-line`, `hero-line`,
  `gradient-line`, `decorative-divider`, `glow-*`, `neon-*`
  or `ornament-*` exists anywhere in apps or packages.
- No `box-shadow` glow treatment (large coloured blur) on any
  heading, card or section. The only coloured shadows are the
  primary button's elevation shadow (O-1's surface).
- No card-top colour strip in the shared card layer
  (`ToolCard.astro`, `.yt-card`) or in any app stylesheet,
  other than K-9's per-player encoding.
- ToolShell headings (`<h1>` + muted description) and
  Templates A–I carry no heading ornament; BaseLayout's
  header/footer use only the K-5 hairlines.
- The portal Workspace and category pages reuse the same
  shared heading treatments; no second hero-style accent
  exists. The portal hero was the only `data-mode="showcase"`
  surface and F-1 was its only decorative line.

## Follow-through

- The removal is gated against regression by
  `scripts/check-decorative-accents.mjs` (registered in
  `docs/design/DESIGN_QUALITY_GATES.md` and
  `docs/quality-gates.md` §1), with the K/O items above as
  its reviewed allowlist.
- Remaining exception on the books: **none** for decorative
  lines. O-2 (logo tile) is recorded as out of scope, not as
  an exception; if the operator later wants the logo mark
  reviewed, that is a separate branding decision.
