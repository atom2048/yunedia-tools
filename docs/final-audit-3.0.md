# Final independent audit — Yunedia Tools 3.0 (Phase T4, 2026-11-17)

Written as a fresh-eyes, adversarial pass over the platform at HEAD
`eee41ad` plus this phase's changes: production headers/CSP sampled
across all 17 apps, privacy claims traced against code for seven
tools, the BLOCKED reasons re-read, docs checked against reality, and
the Phase S cost claims re-verified against the live worker's code.
Everything below is evidenced in this session; anything not listed as
checked was not checked.

**Headline: two platform-level claims made by earlier phase reports
were model-true but production-incomplete.** The "495 pages, 0
problems" production audit never fetched the video app's sitemap, so
12 tools were outside the audit entirely; and the "3,456 published
URLs" figure counts a tool (qr-wifi) that the live qr sitemap does
not list. Both root causes are fixed in this phase; the details are
F1 and F2.

## Findings

### F1 — High: both production audit scripts omitted the video app

`scripts/audit-production.py` and `scripts/check-all-urls.py` carried
a 16-entry sitemap list that predates the Phase O1 video app. Every
"audit passed" result since then — including the 495-page runs quoted
in Phase P/R/S reports — covered zero video.yunedia.com pages.
Fixed in this phase (`video` added to both lists and to
`audit-production.py`'s SUBDOMAIN_APP map). Re-run evidence:
**517 pages checked, 0 problems**; the full link check now collects
3,444 URLs (see F2 for why it is not 3,456) and all answer 200.
`scripts/check-contract.mjs` now fails if any app's subdomains are
uncovered by either script's list.

### F2 — High: qr-wifi is missing from the live qr sitemap (all 12 locales)

The qr-wifi page is live and works (production-verified in Phase R),
but `apps/qr-text/src/pages/sitemap.xml.ts` hardcoded a six-tool id
list and qr-wifi was never added, so the sitemap published to search
engines omits `qr.yunedia.com/wifi/` in every locale. The published
URL count on /status (3,456) is computed from the registry model and
therefore counts it; the live sitemaps publish 3,444. Fixed at the
source in this phase: the qr-text sitemap now derives from
`toolsBySubdomain` like the other apps (rebuilt sitemap: 84 URLs,
wifi included in en and ja forms). The drift checker now rejects any
hardcoded sitemap list that disagrees with the registry (mutation-
proven against the old file). **Production picks this up on the next
qr-text deploy**; until then the live count is 3,444 and the /status
page's own disclaimer applies ("if a number here disagrees with the
live site, the live site is older than the source").

### F3 — Medium: registry permission metadata was wrong for both transcription tools

`ai-transcription` records from the microphone (`getUserMedia` in
`AiTranscription.tsx`) and `audio-transcription` uses the Web Speech
API (`SpeechRecognition`), but the registry declared **no** permissions
for either and classified both as `dataClass: "public"`. The tool
pages and the Privacy Dashboard disclosed both behaviors correctly —
the registry, the platform's own source of truth, did not. Fixed:
both now declare `microphone` and `user-content`. The drift checker
now scans every tool's import graph for permission APIs and fails on
any mismatch in either direction, so this class of error cannot
silently return.

### F4 — Medium: IMPLEMENTATION_STATUS text contradicted registry status for 20 tools

The free-text `testStatus` of 20 DEPLOYED tools (the video family,
audio-editor, document-scan, password-generator, table-to-csv,
bulk-rename, csv-workbench, qr-wifi, bmi-calculator) still said
"not yet deployed" — text written before their deploys and never
updated. `docs/IMPLEMENTATION_STATUS.md` mirrors that text, so the
public status document understated the platform. Each string was
rewritten in this phase to match the deployment and verification
evidence on record (and nothing beyond it), the status doc was
regenerated, and the drift checker now fails when a DEPLOYED tool's
text claims it is not deployed.

### F5 — Medium: two DEPLOYED tools had no spec docs

`document-scan` and `password-generator` shipped (Phase K) without
the `docs/tools/<id>.md` every other tool has. Both docs were written
in this phase from the implementations (scan math in
`apps/media/src/lib/scan.ts`; password generation in
`packages/core-dev`), including their honest verification limits.
Spec coverage is now 140/140 for non-BLOCKED tools and is
checker-enforced.

### F6 — Low: OPERATIONS.md had drifted

16 apps (now 17), 16 submitted sitemaps (now 18), E2E counts from the
126-tool era (smoke 120, functional 6, offline 4 — now 140/20/6), and
"activates once pushed to GitHub" phrasing that predates the push.
All corrected in this phase against `playwright test --list`
(177 tests/project, 708 total) and the current tree; the T3
improvement loop and the forbidden-automation list were added.

### F7 — Low: e2e-coverage.md numbers are from the 126-tool era

The doc is explicitly dated 2026-11-16 and reads as a point-in-time
reconciliation, but its counts (126 tools, 159 tests/project) no
longer describe the suite. A superseded-numbers note now heads the
file; the durable guard is the mechanical index↔registry comparison
in the drift checker, not the document.

### F8 — Low: Permissions-Policy is uniform, not per-app

Every app serves `camera=(self), microphone=(self),
geolocation=(self)` — including apps whose tools never use them
(clock, calc, …). The CSP *is* generated per app (Phase Q3); the
Permissions-Policy is not tailored. Risk is bounded (same-origin code
only, and the CSP still constrains scripts), but the header grants
more than most pages need. Recorded for a future hardening pass; not
changed here — header generation lives in `infra/deploy.py`, and
changing security policy requires the operator's approval (see the
forbidden-automation list in `docs/OPERATIONS.md`).

### F9 — Info: ai.yunedia.com root returns 404

Consistent with the registry: no tool lives at the ai subdomain root;
all 10 AI tools sit at subpaths, are in the sitemap, and answer 200.
Not a defect, but a bare-domain visit looks like breakage; giving the
ai app a root index page is a product decision for the operator.

### F10 — Low: engine PDF tests intermittently time out under CPU load

Twice in this phase, a full unit-test run lost tests in
`packages/engine`'s PDF suite to the default 5,000 ms test timeout:
3 tests in the first improvement-loop run, and 1 test in the final
sweep (`pdf.pageNumbers > stamps "n / N" on every page`, itself
timed out at 5,818 ms; that run's totals were 607 passed / 1 failed
of 608, all 17 suites executed). The other three full runs passed
608/608, and three engine-only runs passed 177/177. The failures are
timeouts, not assertion failures, and they cluster in the suite that
renders PDFs on a VM with 1.5 shared CPUs — but they are real: the
suite is not reliably green in this environment. Recorded, not
hidden, and not "fixed" by raising the timeout, which would be
relaxing a threshold to mask a defect (AGENTS.md forbids exactly
that). The improvement loop was hardened regardless (`--no-bail` plus
summary-line parsing), so any recurrence is reported with complete
counts. Whether to raise the engine suite's timeout, split the PDF
tests, or accept the flake rate is an operator decision.

### Verified clean (no finding)

- **Headers/CSP**: the production audit asserts all six security
  headers, hash-based `script-src` (no `'unsafe-inline'`), explicit
  `frame-src` and per-app `connect-src` breadth on every one of the
  517 checked pages (now including video); manual samples of portal,
  video, clock, ai and share confirm the shape, including the share
  app's OSM `frame-src` exception.
- **Phase S cost claims vs code**: every constant in the S2 worst-case
  analysis was re-read in `infra/live-worker.js` — Guard caps
  2,000 schedule / 5,000 rooms per day, 50/day per IP, signal limit
  120/min with close on the third trip, chat 30 messages/min, history
  capped at 100, schedule TTL 90 days, 64 KB body/WS caps. All match.
  The structural claim (no Workers Paid subscription → overages error
  instead of billing) rests on the Phase S API inventory of
  2026-11-17; it was not re-measured in this phase.
- **BLOCKED reasons**: re-read against the current tree. All four
  tools still have no implementation, no page and no spec doc (the
  drift checker confirms), and no unblock condition in
  `docs/BLOCKED.md` has been met: no licensed market-data source
  (market-charts), no platform chosen (live-directory), no approved
  trend source (trend), no operator-registered MLIT API key
  (real-estate-stats). The reasons remain accurate.
- **Privacy traces** (storage + transmission vs the Privacy Dashboard
  and page copy): qr-wifi (password in component state only, never
  persisted — verified in `QrGenerator.tsx`), chat (messages relayed
  by the Room DO, last 100 stored server-side until room expiry,
  not-E2EE disclosed on the page and in the app), location-share
  (signaling relayed in memory only; the worker stores no position
  data), ai-transcription (audio processed on-device; only model
  files download; mic mode now declared — F3), audio-transcription
  (Web Speech → browser maker's servers, disclosed on the tool page
  and as a dedicated Privacy Dashboard row), jwt (input never leaves
  memory; no storage or fetch calls in the component), map (saved
  places in IndexedDB only; Nominatim/OSM transmissions disclosed
  verbatim on the page).

## Verdicts on the 3.0 completion conditions

| # | Condition | Verdict |
|---|---|---|
| 1 | All tools work in production on current browsers | **Partially met** |
| 2 | State is never lost on reload / navigation / reorder / backgrounding | **Partially met** |
| 3 | Studio pipelines run end-to-end, incl. batch | **Partially met** |
| 4 | Portal search succeeds in 12 languages incl. typo / natural phrasing | **Met** |
| 5 | Performance budgets pass on all apps | **Met** |
| 6 | Offline behavior implemented + verified as far as this environment allows | **Partially met** |
| 7 | Security headers + input validation + permission handling pass | **Met** |
| 8 | Privacy inventory matches implementation | **Met** |
| 9 | SEO foundations (indexable, canonical, hreflang, sitemap, OGP) complete | **Partially met** |
| 10 | AdSense activates only with a real ID + approval (currently disabled by design) | **Met** |
| 11 | Operating cost ¥0 verified structurally | **Met** |
| 12 | CI/E2E actually green | **Not met** |
| 13 | Unverified items listed honestly with closing conditions | **Met** |
| 14 | Yunedia Network / Connect untouched | **Met** |

Reasons, per condition:

1. **Partially met.** Every published URL answers 200 (3,444/3,444 in
   the full link check) and 517 sampled pages pass status/title/
   canonical/hreflang/header checks. Deep browser interaction is
   verified for a subset of tools (docs/VERIFICATION.md and the phase
   records) — the suite that would prove the rest has never run
   green (condition 12), and WebRTC/model tools are blocked by the
   checking environments (condition 13). "All tools work" is
   therefore evidenced at page level for 140/140 and at interaction
   level for a subset.
2. **Partially met.** The design is sound (@yunedia/state versioned
   envelopes, absolute-time restore for timers, per-tool storage
   kinds audited in Phase Q4) and `state.spec.ts` covers stopwatch,
   JSON input, paint canvas and memo persistence — but that spec has
   never executed, so "never lost" rests on unit tests, the storage
   audit and spot checks, not on the persistence suite.
3. **Partially met.** Text/data/media preset pipelines were run
   end-to-end in production (Phase F3/N records: JSON schema chain,
   summarize-to-memo, images→PDF, PDF→OCR-text); the batch runner is
   unit-tested (engine, 177 tests) and used by the batch-capable
   steps. The exception is the audio-to-memo preset: its
   transcription step cannot be exercised where the model cannot
   download (VERIFICATION.md states this). Everything else in the
   condition is evidenced.
4. **Met.** The curated 390-case regression suite (12 locales,
   including typo and natural-phrasing queries) measured in this
   phase: Top-1 390/390, Top-3 390/390, run through the production
   search implementation against the real registry.
5. **Met.** `scripts/check-perf-budget.py` passes on the current
   all-app build (and in the improvement loop). These are budgets on
   shipped bytes enforced by the checker — not field measurements;
   no real-user monitoring exists, which is a measurement gap, not a
   budget failure.
6. **Partially met.** Implemented for the 6 service-worker apps (51
   tools), with per-app SW presence now drift-checked against the
   contract. Verification is limited to the written
   `offline.spec.ts` (6 tests, one per SW app) that has never run,
   because local Playwright cannot reach production through the VM
   proxy and no real device was available. That is the limit of this
   environment, stated plainly.
7. **Met.** Headers/CSP per the audit above; input validation is
   enforced in code (live-worker caps and size limits, the media
   50 MB and base64 10 MB caps, the CSV formula-injection guard from
   Phase Q3); permission handling now matches declarations after F3,
   with a permanent source-scan guard.
8. **Met.** Seven tools traced end-to-end in this phase (see
   "Verified clean"); the Q4 inventory (82 storage items) stands,
   and the only mismatches found were the registry metadata fixed in
   F3 — the dashboard's own claims were accurate throughout.
9. **Partially met.** Foundations verified on all 517 sampled pages:
   indexable 200s, self-canonical, hreflang ×12 + x-default, OGP
   with og:image platform-wide (Phase R). The exception is F2: one
   tool is absent from the *live* sitemap until the qr-text redeploy,
   so live sitemap completeness is 3,444 of the modeled 3,456 today.
   In source, the foundations are complete.
10. **Met.** Triple gate in AdSlot (registry flag AND
    `PUBLIC_ADS_ENABLED==="true"` AND a real `ca-pub-` id), no
    enabling env anywhere, zero ad-network strings across all 17
    dists, no ads.txt, EEA/UK/CH region gate intact (Phase S1,
    re-confirmed unchanged by this phase — no ad code was touched).
11. **Met.** Structural, per Phase S: no Workers Paid subscription
    on the account (API-verified 2026-11-17), Tools holds no D1/R2/KV,
    and the live worker's worst case is bounded by its own caps
    (re-verified against the code in this phase). The residual risk
    is availability at the 100,000 requests/day free allowance
    (≈59,616 on the peak measured day, driven by our own audits),
    not charges.
12. **Not met — stated plainly.** The three workflows are registered
    on GitHub with the broken pnpm version pin (all four initial runs
    failed in ~10 seconds with "Multiple versions of pnpm
    specified"); the corrected files await the operator's replacement
    via the GitHub web UI, and **no green CI or E2E run exists**.
    Local substitutes — the Phase M clean-checkout reproduction and
    this phase's full local sweep plus improvement loop — are
    evidence about the code, not about CI. This condition closes
    when the operator replaces the files and the runs go green.
13. **Met.** The unverified set, with what closes each item:
    WebRTC file/camera/location transfer between real peers (a real
    device with two endpoints — the checking browsers cannot do
    WebRTC at all); on-device AI model inference in a real browser
    (a browser that can fetch the HF CDN, or CI with network access);
    offline behavior under a real network drop (device, or the CI
    Playwright run); Wake Lock (real device); restart restore
    (the E2E state spec run); document-scan accuracy on real
    photographs (real device + paper documents); location map embed
    rendering on a real device; the audio-editor's full flow in the
    production browser (verified in local headless Chromium, which
    has Web Audio; the cloud browser has none — a real device is the
    final confirmation). Each is recorded in the registry's
    testStatus text and docs/VERIFICATION.md without upgrades.
14. **Met.** This phase performed **no Cloudflare writes at all** —
    no deploys, no API mutations; production contact was read-only
    HTTP audits of public URLs. The latest account inventory (Phase
    S, 2026-11-17, API) shows the pre-existing resources unchanged in
    kind: 23 Workers of which 18 belong to Tools, the 6 pre-existing
    D1 databases and 3 pre-existing R2 buckets (all Connect / Yunedia
    Network), zero KV namespaces, and Tools holding no D1/R2/KV of
    its own. What was *not* re-checked in this phase: a fresh
    Cloudflare API inventory and a DNS record enumeration — neither
    was needed, because nothing in this phase can write to either,
    but the statement "untouched" rests on the Phase S inventory plus
    the absence of any write path in this phase's work, not on a
    same-day re-inventory.

## Numbers from this audit's own runs

608 unit tests (601 at phase start + 7 new contract tests), green in
three of five full runs in this phase — the two exceptions are the
engine PDF timeouts recorded as F10; typecheck clean; lint 0 errors
/ 1 known warning; i18n audit 636 dictionaries, 0 problems; contract
drift check green (IO 140/140, spec docs 140/140, FAQ 139/140, file
limits 3, permission-bearing tools 11, offline-capable 51,
related-linked 50); production audit 517 pages, 0 problems; full
link check 3,444 URLs, 0 anomalies; search quality 390/390 Top-1 and
Top-3; performance budgets PASS on all 17 apps; all-app build green.
First improvement-loop report:
`docs/improvement-reports/2026-11-17.md` (all 8 checks PASS).
