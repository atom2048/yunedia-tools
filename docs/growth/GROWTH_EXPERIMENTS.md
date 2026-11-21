# Growth Experiments — Yunedia Tools 7.0 Growth Breakthrough

A ledger of shipped growth changes and how each will be judged. An
entry is written when the change ships; the effect columns are filled
only from measured data (Google Search Console / Bing Webmaster /
the anonymous analytics), never from expectation. Until an effect is
measured, it is recorded as **not yet measured**.

Conventions: "Change date" is the production deploy date (JST).
Baselines are the first real search data (GSC property
sc-domain:yunedia.com, 2026-11-14…19, read 2026-11-22; Bing
2026-11-19…20) plus a production capture of the affected pages
taken immediately before the change (2026-11-22).

---

## EXP-2026-11-22-1 — Portal detail pages: tool-specific meta descriptions (SEO_PRIORITY_20 X1)

- **Problem**: every portal tool-detail page (144 tools × 12
  locales) shared one generic template ("…what it does and how to
  use it…") that named no function, so the snippet candidate gave a
  searcher no reason to pick the page.
- **Evidence**: Phase 2 pre-implementation inspection (2026-11-21)
  confirmed all 144 detail pages used the function-free template;
  GSC baseline shows the portal's pages earn impressions with a
  0.1% overall CTR (6 clicks / 10,418 impressions).
- **Implementation**: the two portal templates (`metaDescLocal` /
  `metaDescOnline`, all 12 locales) now embed `{desc}`, filled with
  the first sentence of the tool's own localised registry
  description (the method SEO_PRIORITY_20 X1 prescribes:
  compose the registry's concrete description into the template).
  The portal text stays distinct from the tool page's own full
  description.
- **Commit**: GitHub `atom2048/yunedia-tools` main
  `b0fee3de232d27f23286708f265c7c307434ec11` (files:
  `apps/portal/src/i18n/content.ts`,
  `apps/portal/src/components/pages/ToolDetailPage.astro`).
- **Production state**: DEPLOYED 2026-11-22 (portal, staging smoke
  5/5 → production, `--assets-first`). Verified live, e.g.
  tools.yunedia.com/tools/qr-scanner/ now reads "About QR Code
  Scanner Online: Scan QR codes online with your camera or from an
  image file — no app to install. …" and the qr-generator and
  color-picker detail pages carry their own function text.
  Production audit after deploy: 546 pages, 0 problems; published
  URLs unchanged at 3,636.
- **Measurement plan**: at the Day 7 evaluation (2026-11-28) and
  the 4-week evaluation (2026-12-21), compare in GSC (Pages =
  tools.yunedia.com/tools/… and /tools/… locale variants):
  impressions, clicks, CTR against the 2026-11-14…19 baseline
  (site-wide CTR 0.1%). Success = measurable CTR movement on
  detail pages that already had impressions; no claim is made
  before those reads.
- **Not yet verified**: the effect itself (needs post-change GSC
  accumulation); whether Google re-crawls and re-renders the new
  snippets for the long tail of detail pages; per-locale snippet
  rendering quality beyond the sampled en/es/hi/ja/ar pages.

## EXP-2026-11-22-2 — Portal title: internal category name replaced for color-picker (SEO_PRIORITY_20 X2 / #8–#9)

- **Problem**: the portal title's parenthesised slot carried the
  internal app category, so the color picker's portal title read
  "Color Picker & Converter (PDF & Image)" — a category the tool
  does not belong to in any user-facing sense — in all 12 locales.
- **Evidence**: production capture 2026-11-22:
  tools.yunedia.com/tools/color-picker/ title "…(PDF & Image)…";
  the Hindi page showed the same defect ("(PDF और छवि)").
  Color-picker pages are among the few that already earn clicks
  (GSC baseline), so a misleading title risks an existing earner.
- **Implementation**: a per-tool title-parenthesis override in the
  portal detail component: color-picker now shows its conversion
  formats, "(HEX, RGB, HSL)", in every locale; all other tools
  keep the (correct) category name. No URL, canonical or hreflang
  change.
- **Commit**: `b0fee3de232d27f23286708f265c7c307434ec11`
  (`apps/portal/src/components/pages/ToolDetailPage.astro`).
- **Production state**: DEPLOYED 2026-11-22 with the portal app.
  Verified live in en and hi: "(HEX, RGB, HSL)".
- **Measurement plan**: GSC Pages = the 12 locale color-picker
  detail pages; compare clicks/CTR at Day 7 (2026-11-28) and
  4 weeks (2026-12-21) against the baseline period, watching that
  an existing click-earner does not regress.
- **Not yet verified**: the effect itself; whether the same
  internal-name defect matters for other visual/pdf tools (the
  documented audit found the category factually wrong only for
  color-picker; other categories describe their tools correctly).

## EXP-2026-11-22-3 — percentage, Traditional Chinese name: 百分比計算器 → 百分比計算機 (SEO_PRIORITY_20 #2)

- **Problem**: the zh-Hant display name used 計算器 (mainland
  usage); Taiwan usage is 計算機， so the title/H1 mismatched the
  term the audience searches with.
- **Evidence**: GSC baseline — calc zh-Hant percentage page: 387
  impressions, 0 clicks (a top-3 zero-click page). The Korean
  percentage page is a proven earner and is the control: it was
  **not** touched, and neither was zh-Hans (百分比计算器 is correct
  simplified usage).
- **Implementation**: one display-name string changed, in
  `namesI18n["percentage"]["zh-Hant"]` only. URL, slug and all
  other locales unchanged.
- **Commit**: `b0fee3de232d27f23286708f265c7c307434ec11`
  (`packages/tool-registry/src/i18n-extra.ts`).
- **Production state**: DEPLOYED 2026-11-22 (calc app; staging
  smoke 3/3 → production, `--assets-first`). Verified live:
  calc.yunedia.com/zh-Hant/percentage/ title and H1 now
  百分比計算機； ko and zh-Hans titles verified unchanged.
- **Measurement plan**: GSC Page = calc.yunedia.com/zh-Hant/percentage/
  and Queries containing 計算機 / 百分比： compare impressions,
  clicks, average position at Day 7 (2026-11-28) and 4 weeks
  (2026-12-21) against the 387-impressions / 0-clicks baseline.
- **Not yet verified**: the effect itself; Bing zh-Hant behaviour
  (Bing baseline had only 2 impressions site-wide).

## EXP-2026-11-22-4 — qr-scanner: "online" in the name and a rewritten English description (SEO_PRIORITY_20 #5)

- **Problem**: the head query "qr code scanner online" earns
  large impressions with zero clicks, while the tool's title said
  only "QR Code Scanner" and its description did not carry the
  "online / no app to install" qualifiers the query expresses.
- **Evidence**: GSC baseline — query "qr code scanner online":
  724 impressions, 0 clicks (the single largest zero-click query);
  production capture 2026-11-22: qr.yunedia.com/scan title
  "QR Code Scanner – Yunedia Tools", description without
  "online" or the no-install point.
- **Implementation**: per the document's draft text — the English
  (and Spanish, which the document also drafts) display name
  becomes "QR Code Scanner Online" / "Escáner de códigos QR
  online", which flows into the tool-page title/H1/JSON-LD and
  the portal title; the English registry description is replaced
  with the document's text ("Scan QR codes online with your
  camera or from an image file — no app to install. The decoded
  content is shown as text and is never auto-opened or sent
  anywhere."). Other locales' names/descriptions unchanged.
- **Commit**: `b0fee3de232d27f23286708f265c7c307434ec11`
  (`packages/tool-registry/src/index.ts`,
  `packages/tool-registry/src/i18n-extra.ts`).
- **Production state**: DEPLOYED 2026-11-22 (qr-text app; staging
  smoke 3/3 after a re-smoke → production, `--assets-first`;
  portal side deployed with EXP-1). Verified live:
  qr.yunedia.com/scan title "QR Code Scanner Online – Yunedia
  Tools" with the new description; /es/scan title carries
  "online"; portal titles updated on both.
- **Measurement plan**: GSC Queries = "qr code scanner online"
  and Pages = qr.yunedia.com/scan + tools.yunedia.com/tools/qr-scanner/;
  compare impressions/clicks/CTR/position at Day 7 (2026-11-28)
  and 4 weeks (2026-12-21) against 724 impressions / 0 clicks.
  Also watch the neighbouring "qr code generator" family (285
  impressions, 0 clicks) for cannibalisation shifts.
- **Not yet verified**: the effect itself; whether the longer
  name changes on-site search behaviour (portal search quality
  re-measured after the change: 640 cases, Top-1 631, Top-3 640 —
  identical to the pre-change baseline, so no measured on-site
  regression).

## EXP-2026-11-22-5 — study/visual JSON-LD descriptions + bibliography related-tools links (SEO_PRIORITY_20 X3/X4)

- **Problem**: (a) all 16 study and all 5 visual tool pages
  emitted WebApplication JSON-LD without a `description`, unlike
  the other apps; (b) the bibliography page — the site's largest
  zero-click page — rendered no related-tools section at all,
  because the registry had no related entry for it, leaving a
  dead end.
- **Evidence**: GSC baseline — study.yunedia.com/bibliography:
  861 impressions, 0 clicks (the top zero-click page). A source
  survey on 2026-11-22 confirmed 21/21 study+visual page
  components lacked the JSON-LD description while the apps'
  meta descriptions existed; the registry `relatedMap` had no
  `bibliography` key.
- **Implementation**: (a) `description` added to the JSON-LD of
  all 21 study/visual page components (the value is the page's
  existing localised meta description — no new copy invented);
  (b) `bibliography: ["doi-lookup", "latex-editor"]` added to
  the registry related map (the neighbours SEO_PRIORITY_20 X4
  names), which renders the standard related-tools section.
  Bibliography's title/description copy itself was **not**
  rewritten (out of the approved scope for this phase).
- **Commit**: `b0fee3de232d27f23286708f265c7c307434ec11`
  (21 page components under `apps/study/src/components/pages/`
  and `apps/visual/src/components/pages/`;
  `packages/tool-registry/src/index.ts`).
- **Production state**: DEPLOYED 2026-11-22 (study and visual
  apps; staging smokes 3/3 and 2/2 after a re-smoke → production,
  `--assets-first`). Verified live: bibliography JSON-LD carries
  the description and the page renders a Related tools section
  linking the DOI lookup; color.yunedia.com JSON-LD carries the
  description. Production audit: 546 pages, 0 problems.
- **Measurement plan**: GSC Page = study.yunedia.com/bibliography/:
  impressions/clicks/CTR at Day 7 (2026-11-28) and 4 weeks
  (2026-12-21) against 861 / 0. Analytics (Phase 7A counters):
  watch bibliography tool_started → tool_completed and any
  movement to doi-lookup / latex-editor starts in the same
  window. Rich-result eligibility changes, if any, read from
  GSC's enhancement reports at the same checkpoints.
- **Not yet verified**: the effect itself; whether search engines
  consume the added JSON-LD field at all (no rich result is
  promised by it); click-through from the new related section
  (needs analytics accumulation).

---

## Rollout record (all five experiments)

- Changed 2026-11-22; pre-change production baseline captured the
  same day (titles/descriptions of the 10 affected URLs).
- Gates before deploy: unit tests 678 (the parallel run lost only
  the pre-existing load-sensitive core-dev distribution test,
  which passes standalone 24/24 — the same class recorded at the
  pre-change baseline, where the engine PDF test also timed out
  under parallel load and passes standalone), typecheck, lint
  (0 errors), contract check (related-linked 54 → 55), i18n
  audit (662 dictionaries, 0 problems), perf budget, layout
  (80/80), a11y (0 violations), hydration (0 signals),
  decorative-accents (0 findings), SEO census (only the known 48
  footer-linked orphans; no duplicate titles/descriptions),
  search quality unchanged (Top-1 631/640, Top-3 640/640).
- Deploys: portal, qr-text, calc, study, visual — staging →
  smoke → production, `--assets-first` on every deploy; Workers
  usage checked before the rollout (38,130 / 100,000 on
  2026-11-21 UTC).
- Post-deploy production audit: 546 pages, 0 problems; total
  published URLs 3,636 (unchanged); no URL, canonical or
  hreflang structure was modified; percentage ko untouched.
