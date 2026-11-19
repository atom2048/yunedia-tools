# Final audit — Yunedia Tools 6.0 (Phase G10, 2026-11-19)

The closing audit of the 6.0 programme: what each phase
actually delivered and in what state, the final quality gate
run against the current production and the current tree, the
complete list of what is unfinished or unverified, and an
honest evaluation of the programme's success criteria.

**Headline, stated before everything else: 6.0 built the
platform, the instrumentation and the operating loop for
organic growth — and measured growth itself remains
unmeasured, because the measurement activation is an owner
decision that is still pending.** Nothing in this audit
converts "unmeasured" into a number. Where a figure appears,
its source and window are named; where none appears, the
reason is named instead.

## 1. Phase-by-phase state

State vocabulary is the programme's own: DEPLOYED (live in
production), VERIFIED (behaviour confirmed by the stated
evidence), 文書化完了 (documented, nothing to deploy),
未完了 (not done, with the blocker named).

| Phase | Deliverable | State |
|---|---|---|
| G0 Baseline | `BASELINE.md`, `METRICS_DEFINITIONS.md` | 文書化完了. Production quality and the sitemap offering (3,588 URLs) measured; every growth figure that could not be obtained recorded as 未取得 with its unblock |
| G1 Analytics | `ANALYTICS_PRIVACY.md`; client instrumentation in 5 apps | Client **IMPLEMENTED + VERIFIED** (staging deploy, local harness 13/13, payload allowlist enforced by construction). Collection **未完了 — owner approval pending** (§8, five items, §4 of this audit). Production state is exactly as designed: instrumentation present, collection off |
| G2 SEO | `INDEXING_AUDIT.md`, `SEO_OPPORTUNITIES.md` | **DEPLOYED + VERIFIED** (portal + ai only; production audit 539 pages / 0 problems, 3,588/3,588 URLs). 1,680 duplicate description pairs → 0, duplicate titles 26 groups → 0, directory orphans 1,008 → 0, JSON-LD 3,504 → 3,588/3,588 |
| G3+G4 Priority tools & retention | `TOOL_PRIORITIES.md`, `TASK_COMPLETION_AUDIT.md` | **DEPLOYED + VERIFIED** (real-operation harness 52/52 audit mode, 63/63 analytics mode; production audit 0 problems). Six real defects found and fixed, incl. the JSON error-position failure on current Chrome and the buried Workspace Studio. Completion signals added to 10 more tools |
| G5 Sharing | `SHARING_DESIGN.md` | **DEPLOYED + VERIFIED** (harness 19/19: state links reproduce configuration on a fresh page, fragment stripped, no beacon on shared load; plain links byte-equal). Nothing is uploaded, posted or auto-sent anywhere in the design |
| G6 Localization | `LOCALIZATION_AUDIT.md` | **DEPLOYED + VERIFIED**. The one real gap (search keywords en/ja only, 144/144 tools × 10 locales) closed for the 25 priority tools; an Arabic folding defect found by the new cases and fixed. Search suite 390 → 640 cases |
| G7 Outreach | `OUTREACH.md` + 2 drafts in `outreach/` | Portal Guides section **DEPLOYED + VERIFIED** (4 pages × 12 locales = 48 URLs, footer-linked from every app; published total 3,588 → 3,636). External posting **未完了 — owner task** (no authenticated publishing path exists; nothing was submitted) |
| G8 Monetization | `MONETIZATION.md` | 文書化完了. AdSense verified **off** from every site-side source reachable (no publisher ID anywhere, 0 ad strings in production HTML, ads.txt 404). Account-side approval state **未取得**. Nothing enabled; placement principles and the ToolShell tension recorded as an owner decision |
| G9 Experiment loop | `EXPERIMENT_BACKLOG.md`, `GROWTH_LOOP.md` | 文書化完了. 12 scored entries, judging rules that prohibit zero-denominator rates and small-sample CTR verdicts, a 30/60/90 framework anchored to Day 0 (activation day). Detection (existing Monday cron) is live; the decision loop is stood up and idle by design, because Day 0 has not occurred |
| G10 Final gate | This document | The gate results are §2; the push of this phase is docs-only and ships no app code, so no staging/production deploy applies |

## 2. Final quality gate (run 2026-11-19, this phase)

Run against the current tree (local HEAD ≙ GitHub main
`765ae26c`, the G7+G8 generation) and the current production.
No app code changed in this phase; the dists audited are the
shipped G7+G8 build (the only commits since are deploy-log
documentation).

### 2.1 Local gates

| Gate | Result |
|---|---|
| Unit tests | **676/676 pass** across all 18 test-bearing workspace projects (11 packages + 7 apps), run per project. Two combined `pnpm -r test` attempts each lost exactly one test to the 5,000 ms timeout under this VM's parallel load — core-dev's password-distribution test and the engine's `pdf.pageNumbers` test, the registered-timeout shape of `docs/quality-gates.md` §5(b); each passed on isolated re-run (24/24 in 2.86 s; 194/194) and the full per-project run is green. **No assertion failure occurred in any run** |
| Typecheck | Clean (exit 0) |
| Lint | 0 errors (1 registered warning, §5(a)) |
| Registry / contract drift | None |
| i18n parity | No gaps (12 locales) |
| Locale page wrappers | `gen-locale-pages --check`: 0 problems |
| Performance budgets | All PASS |
| Layout overflow | PASS — 0 px on the flagship set |
| Accessibility | PASS — 0 axe violations (incomplete = the UI-7-measured color-contrast class only, unchanged) |
| Hydration | PASS — 0 signals |
| Decorative accents | PASS — 0 findings |
| Search quality | 640 cases: **Top-1 631 (98.6%), Top-3 640 (100%)** — identical to the shipped G6 state; the sub-100% Top-1 is entirely the documented generated keyword-case class (`docs/search-quality.md`) |
| SEO census (shipped dists, live sitemap list) | 3,636 URLs; JSON-LD on **3,636/3,636** (WebApplication 3,360, ItemList 132, WebPage 96, Article 36, WebSite 12); exactly one H1 on every page; no missing titles/descriptions, no canonical mismatches, no hreflang breaks, no noindex leakage. The only problem class is the known **48 orphans** (footer-linked utility pages). The 78 dist pages absent from sitemaps are all intentional: 17 per-app 404 pages, the schedule shared-view page × 12, the noindex design-system gallery, and the 48 directory pages of the 4 BLOCKED tools |

### 2.2 Production checks (this session, read-only)

Workers usage was read before the checks: **68,149
invocations (68%)** for 2026-11-19 UTC — remaining ≈ 31,900,
above the 8,000 hold floor throughout.

| Check | Result |
|---|---|
| Sampled production audit (`audit-production.py`) | **546 pages checked, 0 problems** |
| Full URL check (`check-all-urls.py`) | **3,636 / 3,636 direct 200, anomalies 0** |
| Delivery configuration (`check-delivery-config.mjs`) | First run flagged 1 app as drifted; the immediate re-run showed **17/17 match** — the propagation-window pattern recorded in earlier phases (UI-7, G5+G6). The re-run result is the recorded one; the first run is not hidden |
| Workers usage after all checks | **73,273 (73%)**; operating cost remains **¥0/month** (no Paid plan exists; overage would produce 429s, not charges) |

### 2.3 CI and Production E2E — the verified ledger

CI/E2E results are not readable from the VM (the connector
exposes no Actions listing); the owner confirmed the
following by direct visual check, and this audit records
them on that basis:

| Push | CI | Production E2E |
|---|---|---|
| G3+G4 (`f360e7bb`) | #66 (on the log commit `59c2e5f8`) **failed** — the snapshot lacked `packages/ui/package.json`, so the GitHub tree missed the `./analytics/react` export. **Resolved by the G5+G6 push**, which synced the whole `packages/ui` subtree gap | #23: firefox **187/187**, webkit **181 + 6 skipped** — all green; **chromium was cancelled mid-job with 0 failures** (153 passed at interruption). Recorded as partial, not green |
| G5+G6 (`4fcf493c`, `75fed1df`) | #67, #68 **both success** (verify, incl. Build all apps) | #24: **all three browsers green** — chromium 187/187, firefox 187/187, webkit 181 + 6 skipped, flaky 0 |
| G7+G8 (`31ad3595`, `765ae26c`) | #69, #70 **both success** | #25: **all three browsers green** — chromium 187/187, firefox 187/187, webkit 181 + 6 skipped, flaky 0 |

**Conclusion: at the current main (`765ae26c`), the tree is
confirmed CI-green and E2E-green.** The only runs that remain
未確認 after this audit are any triggered by this phase's
own docs-only push (§4, item 5).

## 3. Document inventory — the 16 deliverables

`docs/growth/` holds 14 programme documents plus 2 outreach
drafts = the 16 deliverables of the 6.0 set:

BASELINE · METRICS_DEFINITIONS · ANALYTICS_PRIVACY ·
INDEXING_AUDIT · SEO_OPPORTUNITIES · TOOL_PRIORITIES ·
TASK_COMPLETION_AUDIT · SHARING_DESIGN · LOCALIZATION_AUDIT ·
OUTREACH · MONETIZATION · EXPERIMENT_BACKLOG · GROWTH_LOOP ·
FINAL_AUDIT_6.0 (this document) · outreach/
zenn-json-error-position.md · outreach/devto-on-device-tools.md

## 4. Unfinished and unverified — the complete list

1. **G1 activation — owner approval, 5 items**
   (`ANALYTICS_PRIVACY.md` §8): (1) enable Cloudflare Web
   Analytics; (2) create D1 `yunedia-tools-analytics`;
   (3) deploy the collector Worker `yunedia-tools-collect`
   + `collect.yunedia.com` route (with a same-day Workers
   usage re-check before deploying); (4) enable collection
   in builds (`PUBLIC_ANALYTICS_*`), staging first;
   (5) publish the privacy-policy addition (§9 drafts) in
   the same change as production enablement. Until then the
   North Star is not measured and the G9 clocks have not
   started.
2. **External posting — owner task**: the two outreach
   drafts (Zenn/Qiita, dev.to) are unposted; no authenticated
   publishing path exists for Muse (OUTREACH.md).
3. **AdSense account state — 未取得**: approval can neither
   be confirmed nor ruled out from here; the enablement
   package (real Publisher ID, ads.txt, the placement change
   resolving the ToolShell tension, privacy-policy update)
   is an owner decision (MONETIZATION.md). Ads remain off.
4. **Search data — 未取得**: all GSC and Bing figures
   (clicks, impressions, CTR, position, indexed count,
   exclusion reasons) remain unread since the literal-zero
   reading of 2026-11-17; the properties live in the owner's
   accounts (BASELINE §2/§6). Every search-side backlog entry
   (E-05, E-11, the field half of E-06) waits on this.
5. **CI for this phase's push — 未確認**: the G9+G10 sync is
   documentation-only (outside `e2e.yml`'s path filters, so
   no E2E run is expected); the CI run it triggers is not
   readable from the VM and is left to the owner's visual
   check, as in G2. The tree it lands on is the confirmed-
   green `765ae26c` tree plus these documents.
6. **Two priority tools verified to intake only**:
   image-ocr and background-remove fetch their engines/models
   from public CDNs at runtime, so their completions are not
   locally verifiable (G3/G4 audit limits); their landing and
   file intake are verified, their end-to-end completion in a
   real browser remains unverified — the same class as the
   WebRTC/model tools in `AGENTS.md`.
7. **Returning Usage is untestable as designed**: its
   definition is provisional and the shipped privacy design
   (per-view ephemeral keys, no persistent identifier) cannot
   compute it. Recorded as backlog E-07, an owner-level
   privacy decision — not a defect to engineer around.
8. **Pre-existing, outside 6.0 scope, unchanged**: the 4
   BLOCKED tools (market-charts, live-directory, trend,
   real-estate-stats — the last awaits the owner's own MLIT
   API-key registration); the 5.0 owner tasks (audit.yml
   snippet paste via Web UI, the copyleft decision on
   @ffmpeg/core and @imgly/background-removal, the V-4
   clean-day entry due 2026-11-20). Listed so they are not
   confused with 6.0 residue; 6.0 neither closed nor worsened
   them.

## 5. Evaluation against the 6.0 success criteria

The goal defined five outcomes as one loop, plus the North
Star. The honest evaluation, criterion by criterion:

- **North Star — Successful Tool Sessions**: *Defined and
  instrumented; not measured.* The definition is precise
  (including the reactive-tool rule and the ephemeral-episode
  mechanism), the signals are implemented and
  harness-verified for the priority set, and not one real
  session has been counted, because collection is off. Any
  number quoted here would be fabrication.
- **Acquisition**: *The discoverability defects that could
  be found without search data were found and fixed* —
  duplicate titles/descriptions eliminated, directory pages
  de-orphaned, structured data complete, keywords localized
  beyond en/ja, a guides surface shipped and internally
  linked from everywhere. *Whether anyone arrives is
  未計測*: search was zero on 2026-11-17 and unreadable
  since; referral counting awaits Web Analytics.
- **Activation**: *Verified in the lab, unmeasured in the
  field.* The real-operation audit proved the priority tools
  complete their tasks in as few steps as their design
  allows, and removed six frictions that demonstrably broke
  or buried completion. Field completion rates await G1
  activation (backlog E-01/E-02/E-08 are the standing
  questions).
- **Retention**: *Mechanisms verified, behaviour
  unmeasured.* Favorites, recents (now including the dominant
  direct-landing path) and workspace restore all pass
  real-operation checks; whether they change return behaviour
  is untestable under the shipped privacy design (E-07) and
  is recorded as such rather than assumed.
- **Referral**: *Mechanisms shipped, usage unmeasured by
  design.* Share-state links work end-to-end with the
  privacy rules enforced in code; `share_action` was
  deliberately excluded from the event set, so no share
  figure exists or may be quoted. The external articles that
  would feed referral are drafted and unposted (owner task).
- **Sustainability**: *The one criterion with current,
  measured evidence.* Operating cost is ¥0/month
  structurally; the free Workers allowance was managed
  through five full rollouts and this audit without a
  production 429 incident (the day's counter ends at 73%,
  and the 8,000-remaining hold rule was observed whenever it
  applied); the E-12 monthly watch now guards the trend. No
  paid service, plan change or dark pattern was introduced
  at any point in the programme.

**Programme verdict.** 6.0's buildable work is complete and
deployed: the platform's discoverability structure, task
completion, sharing mechanics, localized search and operating
loop are in their best verified state, and every claim in
this audit traces to a measurement, a harness run, a gate
result or an owner's visual confirmation named alongside it.
6.0's *growth* is not claimed, because it cannot be: the
programme ends, as its baseline began, with growth
**unmeasured rather than zero** — and with the exact,
five-item owner decision (§4.1) that would start the
measurement, and with it the experiment clocks, identified
and waiting.

## Change log

- 2026-11-19 (Phase G10): final audit written; final gate
  results in §2 measured in this session; CI/E2E ledger in
  §2.3 recorded from the owner's visual confirmation.
