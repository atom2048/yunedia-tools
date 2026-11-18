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

## UI-4 templates A–I (Phase UI-4, 2026-11-17–18)

Method: initial-JS figures from `scripts/check-perf-budget.py`
(island refs + static-import closure, dynamic imports
excluded), run against the deployed dists; the before figure
(758,929 B) is the pre-split measurement recorded in commit
`4bf9500`; template scope and component adoption are as
recorded in `docs/design/DESIGN_SYSTEM.md` §§5.8–5.11.
Production confirmation is the 2026-11-18 rollout below.

| Metric | Before (UI-3) | After (UI-4) |
|---|---|---|
| Portal `/workspace` initial JS | 758,929 B | 363,178 B (−52%, budget 750,000 B) |
| CopyButton implementations | 6 per-app copies (calc, finance, dev, qr-text, ai, sensors) | 1 shared component; the six are thin locale-label adapters |
| UI templates | ad-hoc per tool | A–I adopted across all 17 apps; every published tool has an explicit classification (adopted template, instrument/play-surface exemption, or recorded non-adoption) |
| File dropzones | hand-rolled per tool | shared `FileDropzone` on 13 surfaces (media + video apps); per-app `use-file-drop` hooks deleted |
| Tool-card favourites | no toggle on cards | star toggle on cards, search results, `/my` and Workspace, all on the one `yt-workspace-favorites` store |

What changed: the `lt()` localizer was split out of the main
bundle into `@yunedia/tool-registry/localized`, which is the
bulk of the `/workspace` JS reduction; templates A (time
readouts: clock, stopwatch, multi-timer, pomodoro, interval,
calendar, timezone converter, business-days) and B (form →
result: tax, percentage, split-bill, discount, mortgage,
compound interest, FIRE, unit converter, scientific
calculator, finance asset tracker) share Button / Input /
Select / Segmented; template C (two-pane editors: JSON,
Base64, regex, Markdown, Mermaid, text tools, translator);
template D (media workbench: PDF / image / video tools with
`FileDropzone`, real `Progress`, `Toast` outcomes);
templates E (canvas / instruments: paint, sensors, map —
chrome only) and F (AI tools: editors as C, calculators as
B, model tools with loading/ready/failed states); template G
(study: flashcards, SRS review); template H (Workspace cards
mirroring ToolCard, shared `FavoriteToggle`, Workflow Studio
on shared components); template I (share: entry forms and
transfer progress on shared components, connection-state copy
unchanged). No published URL, canonical, hreflang entry or
saved-data format changed.

429 incident and resume: on 2026-11-17 the rollout's
verification traffic pushed Cloudflare Workers past the
free-tier daily limit (100,000/day; measured 189,661), and
every Worker hostname returned 429 / Error 1027, so the
production deploy was held with the code already pushed
(local `4bf9500`, GitHub `a7c33da`) and staging already
smoked. After the limit reset at 2026-11-18 00:00 UTC
(09:00 JST), the staging smoke was re-run (portal 6/6, all
other apps 2/2 — 38/38 paths), the dev app was rebuilt with
a regenerated speed payload (exactly 5,242,880 B) and its
staging re-deployed and re-smoked, then all 17 apps were
deployed to production. Operating rule added from the
incident: check Workers consumption before production-load
verification, and thin out or stop the verification when the
budget is tight.

Production confirmation: audit 539 pages, 0 problems;
published URLs 3,588 (unchanged); portal home 200 with
exactly 44 `yt-tool-card` anchors; `/categories/time/` 200;
one tool per template A–I (clock, tax, JSON formatter, PDF,
paint, image classification, flashcards, Workspace, file
share) 200 with CSP + HSTS; `/workspace/` 200; all
performance budgets pass (portal home HTML 113,184 B of
150,000 B; portal max initial JS 363,178 B at `/workspace/`).

## Baseline reference

The UI-0 baseline screenshot set (100 captures, local-only,
indexed in `docs/design/baseline/INDEX.md`) is the visual
"before" record for all phases.
