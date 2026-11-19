# Indexing audit — Yunedia Tools 6.0, Phase G2 (2026-11-19)

Full-census structural audit of all **3,588 published URLs** and
the fixes shipped in this phase. The opportunity classification
that prioritised the work is `docs/growth/SEO_OPPORTUNITIES.md`.

Method, and its limits, stated plainly:

- The URL list is the live production sitemap set (17 sitemaps,
  fetched 2026-11-19; 3,588 unique URLs = 299 pages × 12
  locales).
- Content checks (title, description, canonical, hreflang,
  structured data, H1, internal links) ran as a **census over
  the local dists** with the new `scripts/seo-census.py`, which
  maps every dist page to its URL through the page's own
  canonical link. Dists are what production serves (Workers
  Static Assets direct upload), and dist == production for the
  changed apps was re-verified on the live origins after the
  rollout (§6). Production itself was checked with the
  established sampled audit (`audit-production.py`, 539 pages)
  and the full status check (`check-all-urls.py`, all 3,588).
- **Indexing itself is not observable from here.** Whether
  Google has indexed a URL, and why not, exists only in the GSC
  Pages report, which remains 未取得 (owner account;
  `BASELINE.md` §2). This audit therefore verifies everything
  that decides indexability from the serving side — status,
  canonical, robots, sitemap consistency, hreflang, internal
  reachability — and claims nothing about the indexed count.
  Sitemap-submitted (3,588) is not indexed, and the two numbers
  must never be conflated.

## 1. What was already correct (census, before changes)

Measured on the pre-change dists (the 5.0/accent-rollout
generation):

- **HTTP status**: `check-all-urls.py` baseline run —
  3,588 / 3,588 direct 200, 0 anomalies.
- **Title**: present on 3,588 / 3,588. **Meta description**:
  present on 3,588 / 3,588.
- **Canonical**: every sitemap URL is served by a page whose
  canonical is the URL itself (0 mismatches, 0 sitemap URLs
  without a page).
- **hreflang**: complete and exact on 3,588 / 3,588 — all 12
  released locales plus x-default, every alternate target is
  the correct locale variant and is itself in the sitemap.
- **robots**: no sitemap URL carries noindex. All 40 hostnames'
  `robots.txt` allow crawling and name the app sitemap;
  `schedule.yunedia.com` additionally disallows the `/view`
  capability pages, which are noindex and outside the sitemap —
  correct by design.
- **H1**: exactly one per page on 3,588 / 3,588.
- **Sitemap ↔ site consistency**: the 78 dist pages absent from
  the sitemaps are exactly the ones that should be absent —
  per-app 404 pages, the schedule `/view` capability pages, the
  noindex `/design-system/` gallery, and the directory pages of
  the 4 BLOCKED tools (correctly unpublished).
- **Tool-page content**: 139 of 151 page components render
  how-to steps, notes and FAQ in all 12 locales (the contract
  check's one registered gap is the Workspace page's FAQ slot);
  tool pages open with H1 + description + the tool panel
  itself, so the tool is in the first view by construction.

A hypothesis checked and **rejected** during this phase: the
registry's fallback description template ("…on Yunedia Tools.
Free, no sign-up…") does **not** appear as any published page's
meta description — every DEPLOYED tool has a real description
(141 description entries for 144 registry rows; the template
survives only in portal-embedded search data for the 4 BLOCKED
tools). Recorded here so the suspicion is not re-investigated
from scratch.

## 2. Defects found (census, before changes)

1. **Duplicated meta descriptions — 1,680 duplicate groups.**
   Every tool's registry description was used verbatim as the
   meta description on *both* the tool's own page and the
   portal's `/tools/<id>/` directory page: 140 tools × 12
   locales = 1,680 same-locale duplicate pairs.
2. **Orphaned directory pages — 1,056 URLs with no inbound
   content link.** Per locale, 84 of the 144 `/tools/<id>/`
   directory pages received no link from any page's `<main>`
   content: category pages link their cards straight to the
   tool subdomains, and directory pages were reachable only
   from other directory pages' related lists (60 of 144) or the
   JS-driven search palette. (48 of the 1,056 are the portal's
   /my/, /privacy/, /status/, /terms/ pages, which are linked
   from every page's footer — reachable, but not from content.)
3. **No structured data on 84 URLs.** The portal's seven
   informational pages (about, contact, my, privacy,
   privacy-data, status, terms × 12 locales) were the only
   published pages with no JSON-LD at all. All other pages
   carry WebApplication (3,360), ItemList (132, category pages)
   or WebSite (12, portal homes).
4. **Exact title collisions — 26 duplicate groups.** Two were
   structural (the directory page for the Workspace tool vs the
   /workspace/ page itself; the video category page vs the
   video-tools directory page — the directory title pattern
   collided whenever a portal page shares the tool's name). The
   rest were one genuine naming collision repeated across
   locales: two different tools (ai-transcription,
   audio-transcription) shared the single Japanese name
   「音声文字起こし」, so their ja titles — and, via the
   template in fix 1, their ja directory descriptions — were
   identical.
5. **Long descriptions (informational, not a defect class).**
   274 URLs carry a meta description over 200 characters (33 in
   English; the longest is the BMI calculator's at 290). These
   are factual and front-loaded; search engines truncate the
   display, they do not penalise the page. See §5 for the
   deliberate deferral.

## 3. Opportunity classification

See `docs/growth/SEO_OPPORTUNITIES.md`: A 20 / B 47 / C 38 /
D 24 / E 9 / F 2 across the 140 DEPLOYED tools, inferred from
the structure of search demand (GSC data remains 未取得 and is
never implied).

## 4. Fixes shipped in this phase

All changes are in the portal app, the ai app, and the shared
registry; dist comparison confirmed **only portal and ai
changed** (the other 15 apps' dists are byte-identical).

1. **Directory pages have their own meta description and title
   pattern** (`ToolDetailPage.astro`, labels in
   `apps/portal/src/i18n/content.ts`, all 12 locales). Title:
   `{name} ({category}) — Yunedia Tools`. Description: a
   directory-specific template — "About {name}: what it does
   and how to use it…" — with the on-device claim ("runs in
   your browser, nothing you enter is uploaded") used only for
   tools whose registry runtime is `client`; hybrid tools
   (schedule, chat, map) get the neutral variant. The page body
   still shows the tool's real description; only the meta
   layer changed.
2. **Category pages link to every directory page**
   (`CategoryPage.astro`): a new "About each tool" section
   lists every available tool in the category with a link to
   its `/tools/<id>/` page and its description, server-rendered
   in all 12 locales.
3. **WebPage JSON-LD on the seven informational pages**
   (About, Contact, My, PrivacyData, Privacy, Status, Terms
   components), with name, description, URL and inLanguage.
4. **Distinct Japanese tool name**: ai-transcription is now
   「音声文字起こし（Whisper）」 (it is the on-device Whisper
   tool; audio-transcription keeps 「音声文字起こし」 for the
   browser-speech-recognition tool). Registry generators
   re-run (search index, health data; IMPLEMENTATION_STATUS
   regenerated byte-identical).

Census after the fixes (same script, rebuilt dists):

| Check | Before | After |
|---|---|---|
| Duplicate meta descriptions (same-locale groups) | 1,680 | **0** |
| Duplicate titles (same-locale groups) | 26 | **0** |
| Orphan URLs (no inbound `<main>` link) | 1,056 | **48** (footer-linked utility pages only; directory-page orphans 1,008 → **0**) |
| Pages with structured data | 3,504 / 3,588 | **3,588 / 3,588** |
| hreflang / canonical / noindex / H1 problems | 0 | 0 |

First-view check for priority pages: unchanged by design —
ToolShell renders H1, description and the tool panel before
any content section on every tool page, and the layout gate
(80 page×width checks, 0 overflow) re-passed on the new dists.

## 5. Deferred, with reasons

- **FAQPage structured data** for the tool pages' existing FAQ
  sections: not added. Since August 2023 Google restricts FAQ
  rich results to authoritative government and health sites, so
  the markup's expected value is low; the FAQ content itself
  remains on the pages for users and for passage indexing.
- **Trimming the ~16 longest registry descriptions** (>200
  chars): display truncation only, no correctness issue.
  Rewriting means coordinated 12-locale edits per tool; queued
  behind GSC data showing which pages actually earn
  impressions, so effort lands where demand is proven.
- **Indexed-count verification**: impossible until the owner
  reads the GSC Pages report or grants API access
  (`BASELINE.md` §6). Everything serving-side that decides
  indexability is verified above; the count itself stays
  未取得 and must not be estimated from the sitemap total.

## 6. Verification and rollout

Gates on the changed tree: unit tests **660/660**; typecheck
clean; lint 0 errors (1 registered warning); contract check no
drift; i18n audit no gaps; decorative-accents gate PASS;
performance budgets all PASS; layout gate 80 checks, 0
overflow; a11y gate PASS (0 violations; incomplete nodes are
the UI-7-measured color-contrast class only); hydration gate
0 signals; search quality 390/390 Top-1 and Top-3.

Rollout (2026-11-19, portal + ai only): staging first
(`--staging --assets-first`), staging smoke **8/8** (portal 5
paths, ai 3 paths), staging content verified on the live
staging origins. Workers usage before the production deploy:
26,159 / 100,000 (26%) — remaining ≈73,800, far above the 8,000
hold floor. Production deploy with `--assets-first` for both
apps; no rollback; no bare-500 transient observed.

Post-deploy production verification: sampled audit **539 pages,
0 problems**; full status check **3,588 / 3,588 direct 200**
(post-deploy run); delivery config **17/17** apps match the
Assets-first design; live-origin spot checks show the new
directory description on tools.yunedia.com, the new details
section (14 links on the time category page), and the renamed
Japanese title on ai.yunedia.com.

E2E state: the GitHub sync for this phase touches none of
`e2e.yml`'s push-filter paths (no `tests/**`, `packages/ui/**`,
`packages/state/**`, package.json or lockfile changes), so no
Production E2E run is triggered by it; production behaviour is
evidenced by the audits above instead. CI on the synced commit
is **未確認** from this environment (the connector exposes no
Actions listing); the local gate suite above is the documented
local equivalent per `docs/quality-gates.md` §4 practice.
