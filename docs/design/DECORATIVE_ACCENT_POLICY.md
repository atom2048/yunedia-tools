# Decorative Accent Policy — Yunedia Tools

Written 2026-11-19. Binding on all 17 apps, on
`packages/ui`, and on both design modes (Utility and
Showcase — `DESIGN_SYSTEM.md` §3; Showcase scope does not
license anything this policy forbids). The audit that
motivated it is `docs/design/DECORATIVE_ACCENT_AUDIT.md`;
the enforcement gate is
`scripts/check-decorative-accents.mjs`.

## 1. The position

Yunedia Tools is a tool, and its UI is designed to be one:
calm, practical, centred on information design, comfortable
for long sessions, and trustworthy the way a well-made
instrument is trustworthy. Quality is produced by spacing,
typography, alignment, information hierarchy, contrast and
operability — never by decoration that performs an
"AI-flavoured" impression.

**A line or a colour is used only when it means something.**
If an element carries no information, encodes no state and
marks no structure, it does not ship — however small, however
"brand-like" it feels.

## 2. Forbidden

The following are prohibited in product UI (shared layer,
app styles, page templates, components):

- A short accent line above or below a hero or section
  heading (the removed `.yt-hero-accent` is the canonical
  example).
- A coloured line beside or under a title with no meaning.
- A mystery gradient bar or strip anywhere it does not
  encode data.
- Neon-style glowing lines, glow shadows or luminous edges.
- Decorative rules/dividers that are unrelated to the
  information structure (a divider that separates nothing).
- Aurora, light-bloom or science-fiction ornament.
- Brand-coloured sticks, pills, ribbons or card-top strips
  placed "for brand feel" rather than for meaning.
- Pseudo-element bands (`::before` / `::after`) painted only
  to decorate a heading, card or section.

Naming is part of the rule: classes or tokens named
`accent-bar`, `heading-line`, `hero-line`, `gradient-line`,
`decorative-divider`, `glow`, `neon`, `ornament` (or close
variants) are presumed violations until proven meaningful —
the gate in §5 scans for them.

## 3. Permitted — lines and colour with a clear meaning

A line or colour is permitted when, and only when, it does
one of these jobs:

- **Tabs / segmented active indicator** — shows the current
  selection.
- **Progress bar** — shows measured progress (`.yt-progress`).
- **Focus ring** — shows keyboard focus (`--yt-ring`).
- **Form validation state** — error/success borders and text.
- **Selected state** — the shared selected treatments
  (DESIGN_SYSTEM §4).
- **Section divider** — a hairline in the neutral border
  token that actually separates two sections.
- **Table border** — structure of tabular content.
- **Chart / graph / data encoding** — bar lengths, map pins,
  per-entity colour coding: the colour or length *is* data.
- **Drag-and-drop target highlight** — shows where a drop
  will land.
- **Keyboard focus visibility** — see focus ring.
- **Toast / alert state colour** — success/error/warning,
  never as the only signal (text or icon accompanies it).
- **Link underline** — where it identifies a link.

Surfaces are a different question from lines: the primary
action's gradient fill and the brand logo mark are surface
treatments, reviewed as branding, not under this policy's
line rules (recorded as O-1/O-2 in the audit).

## 4. What to do instead

When a heading or section feels weak after a decorative
line is removed, strengthen it with the permitted means
only:

- Spacing: optimise the margin between heading, description
  and the content that follows; adjust the section's own
  vertical rhythm.
- Typography: heading size and weight; a better section
  label or description line.
- Layout: alignment and grid discipline; the distance
  between a heading and its card group; the relationship
  between the heading, the search field and the CTA.

Explicitly not permitted as reasoning: "it looks empty, add
a line", "add colour so it reads as an AI service", "add a
short strip for brand feel".

## 5. Enforcement

1. **Gate** — `node scripts/check-decorative-accents.mjs`
   scans the source of `packages/ui` and all apps for the
   forbidden naming family and for pseudo-element band
   patterns, against a reviewed allowlist of the meaningful
   uses on record (the audit's K/O items). It runs with the
   other design gates (see `DESIGN_QUALITY_GATES.md`).
2. **Component rule** — Heading, Hero and Section Header
   components do not ship with a decorative line. Emphasis
   is done with spacing, type size, weight, description
   copy and CTA placement (see `COMPONENT_CATALOG.md`,
   "Heading, Hero and Section Header").
3. **Review checklist** — every UI change is reviewed
   against four questions:
   - Does this line mean anything?
   - Does it explain a state, an operation or a structure?
   - Is it anything more than decoration?
   - If removing it changes no information structure, it is
     removed — that is the default verdict, not a debate.
4. **Visual review** — portal and representative screens are
   screenshot-checked (visual regression harness) for
   ornament creeping back around headings after changes
   that touch shared CSS or heading components.

An exception needs a written reason in the audit document
and an allowlist entry naming the exact file and pattern —
"it looks better" is not a reason.
