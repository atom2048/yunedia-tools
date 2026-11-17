# Before / After — Yunedia Tools 5.0

Measured comparisons for the 5.0 design program. Every figure
comes from an executed measurement (local headless Chromium
against locally built dists, production audits, or CI runs);
the method is stated per section. Lab measurements only — no
real-user statistics exist for this product, and none are
claimed. This document grows phase by phase; UI-8 completes
it with the five representative screens.

## Portal home (Phase UI-3, 2026-11-17)

Method: local headless Chromium against the locally built
portal dist, before (UI-2 state, commit c2090fb) and after
(UI-3 state, commit 3d6448f); the search index fetch was
delayed 1.2s to expose pre-hydration geometry; CLS measured
across 6 scenarios (en/ar/ja × new/returning visitor).

| Metric | Before | After |
|---|---|---|
| Page height @390px | 56,531px (new) / 58,350px (returning) | 12,330px (−78%) |
| Page height @1440px | 20,209px / 21,085px | 5,072px (−75%) |
| Layout shift (CLS) | 0.532–0.595 | 0.000 |
| Footer displacement during load | 9,237–29,546px | 0px |
| Home HTML | 69,308 B | 64,546 B (−6.9%) |
| HTML + island JS total | 295,338 B | 291,961 B (−1.1%) |
| Tool cards on home | ~144 (full dump) | 44 (representatives + personal rail) |

What changed: the first view is now a Showcase hero (value
proposition + large search field), followed by a fixed-height
personal rail (Workspace entry + recents + favourites, space
reserved in SSR so hydration cannot shift layout), then 11
category sections with representative tools. The full listing
moved to new server-rendered `/categories/<id>` pages
(11 categories × 12 locales, +132 published URLs; no URL
removed, no canonical changed); category pages list 144/144
tools. Tool cards gained the icon → name → description →
category hierarchy; the hostname badge is gone.

Production confirmation: audit 539 pages, 0 problems;
published URLs 3,456 → 3,588.

## Baseline reference

The UI-0 baseline screenshot set (100 captures, local-only,
indexed in `docs/design/baseline/INDEX.md`) is the visual
"before" record for all phases.
