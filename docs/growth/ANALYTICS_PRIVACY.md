# Yunedia Tools 6.0 — G1: Privacy-Preserving Growth Analytics

Status (2026-11-19): **client IMPLEMENTED and VERIFIED on
staging in the disabled state; the collector is NOT built —
it is an owner-approval item (§8). The North Star is still not
measured.** Nothing in this phase sends a single event from
production: the shipped code is a permanent no-op until the
operator approves the collector and builds with the opt-in
flags (§4.1).

This document is the design contract for the measurement
defined in `docs/growth/METRICS_DEFINITIONS.md` (the metric
definitions live there; this file covers event selection,
data minimisation, architecture, and the implementation
record). It follows the 6.0 absolute conditions: no user
content is ever collected, no third-party analytics, no added
charges, Cloudflare only.

## 1. Event selection — the minimum set

The North Star (Successful Tool Sessions) and its two rates
need exactly four events. Every candidate from the G1 brief
was judged against one question: *is this event required to
compute Successful Tool Sessions, Tool Completion Rate, or
Failure Rate as defined?*

| Candidate | Verdict | Reason |
| --- | --- | --- |
| `tool_open` | **Rejected** | A page view, and §1.2 of the definitions: a page view alone never counts as a session. Traffic questions belong to Cloudflare Web Analytics (§3). Firing it would also roughly double request volume for zero North Star value. |
| `tool_started` | **Selected** | Opens an episode and is the denominator of both rates. |
| `tool_completed` | **Selected** | The North Star signal itself (§1.1 per-tool completion definitions). |
| `tool_failed` | **Selected** | Required for Failure Rate; also the platform's only systematic quality signal. |
| `tool_cancelled` | **Selected** | The rates' denominators exclude cancellations (§2, §3.3); without the event they cannot be computed as defined. |
| `result_copied` | Rejected (later phase) | A diagnostic (§1.3), not needed for any G1 metric. A completion already implies a result existed to copy. |
| `result_downloaded` | Rejected (later phase) | Same as above. For download-tools the download *is* the completion signal and is already counted there. |
| `workflow_completed` | Rejected as a distinct event | It is `tool_completed` for the tool `workspace` (§1.3). A separate type would fork the semantics of the same fact. |
| `internal_tool_navigation` | Rejected (later phase) | A discovery/retention metric. No G1 metric consumes it; navigation questions can be approximated from Web Analytics paths if they ever become urgent. |
| `share_action` | Rejected (later phase) | A distribution metric for the growth phases that work on sharing; nothing in G1 consumes it. |
| `favorite_added` | Rejected (later phase) | A retention metric; favorites state is local and adding an event now buys nothing for the North Star. |

The selected set is exactly the minimum set already named in
METRICS_DEFINITIONS §1.3. No event was added beyond it.

## 2. Data minimisation

### 2.1 What is recorded

One envelope per flush, containing only:

- `v` — payload version (1).
- `ep` — the ephemeral episode key (§2.2).
- `locale` — the page's language as rendered (`<html lang>`);
  the collector normalises it to the primary language subtag
  and validates it against the 12 site locales (an `en-US`
  document language aggregates as `en`).
- `device` — a coarse class derived from viewport width:
  `mobile` (<640px), `tablet` (<1024px), `desktop`. No exact
  dimensions, no user-agent string.
- `events[]` — each exactly `{tool, event}`: a registry tool
  ID and one of the four event types.

Aggregation is **daily only**: the collector folds envelopes
into per-day counters (§4.2). There is no per-event log, no
timeline, and no way to reconstruct a journey.

The `app` dimension from §1.3 is **not** sent: it is a pure
function of the tool ID in the registry, and the collector
derives it server-side. The timestamp is likewise not sent —
the collector stamps the UTC day at receipt, because client
clocks are untrusted and a day bucket is all the definitions
require.

### 2.2 The ephemeral episode key (and the §1.3 amendment)

The North Star's unit is the episode — one page view. Raw
event counts cannot distinguish "three completions in one
episode" from "three episodes with one completion each", so
Successful Tool Sessions is not computable from counters
alone. The payload therefore carries one extra field, with
the definitions amended in the same change (METRICS_DEFINITIONS
§1.3 amendment, §7 change log):

- a random 128-bit value generated **in memory** at page load
  (Web Crypto), shared by all trackers on that page;
- **never written to any storage** — no cookie, no
  localStorage, no sessionStorage; a new page view always
  generates a new key;
- sent **only** to the first-party collector, in the beacon
  body (never in a URL, so it cannot leak into logs,
  referrers, or third-party requests);
- the collector stores **only** `SHA-256(UTC day ‖ key)` in a
  transient table used to count distinct episodes and
  successful episodes for that day, **purged within 48
  hours**. The key itself is never stored anywhere.

It identifies one page view, never a person, a device, or a
browser. It is not a persistent identifier, and the §1.3
prohibition on persistent identifiers stands unchanged.

### 2.3 What is never recorded — enforced by construction

Input text, file names or contents, QR contents, passwords,
JWTs, images, audio, search text, health data, IP addresses,
persistent identifiers. This is not a policy promise layered
on a general-purpose pipeline; the client API has **no
parameter that could carry such data** — a tracker accepts
only a tool ID (validated against
`/^[a-z0-9][a-z0-9-]{0,63}$/`), an event type from the closed
four-value set, and an optional operation key that never
leaves the browser. Every event is re-validated when the
envelope is built; anything outside the allowlist is dropped.
Unit tests assert the exact key sets of the envelope and of
each event, including with hostile caller input (§6.3). The
collector repeats the same allowlist validation server-side
and discards anything else.

The collector never reads or stores the client IP (no
`CF-Connecting-IP` access, no request metadata columns).
Cloudflare's edge necessarily processes the IP to deliver
the request — as it does for every page view of the site —
but this system retains nothing from it.

## 3. Architecture comparison

Three candidate architectures were compared on free-tier
fit, legal/privacy properties, and implementation cost.
Facts below were checked on 2026-11-19 against Cloudflare's
official documentation; anything not confirmed is marked
unconfirmed rather than assumed.

### 3.1 Option A — Cloudflare Web Analytics alone

Free, cookieless, first-party-friendly: page views,
referrers, countries, and **field** Core Web Vitals — which
the platform currently lacks entirely (all vitals so far are
lab values). But per Cloudflare's documentation it supports
**no custom events**, so it cannot express `tool_started` /
`tool_completed` at all. Retention on the free offer is
about six months, with recent data unsampled and older data
sampled. **Verdict: adopt for traffic and field CWV
(owner-approval item §8.1), but it cannot be the event
pipeline.**

### 3.2 Option B — First-party beacon + dedicated collector Worker + D1 daily aggregates (RECOMMENDED)

A tiny client module (implemented in this phase) batches the
four events and beacons them to a dedicated collector Worker
on a first-party subdomain; the Worker validates against the
allowlists and folds events into daily aggregate rows in D1,
plus the transient episode-hash table of §2.2.

Free-tier facts (official sources, checked 2026-11-19):

- **Workers Free: 100,000 requests/day, account-wide**,
  resetting 00:00 UTC. The account has **no Workers Paid
  subscription**, so exceeding the cap produces errors, never
  charges. This budget is shared with every Worker on the
  account (including Yunedia Network's) and was exhausted
  once, on 2026-11-18 (104,462 invocations) — headroom must
  be re-checked before enablement, as with any production
  change on this account.
- **D1 on the free plan** (Cloudflare Workers pricing page):
  5,000,000 rows read/day, **100,000 rows written/day**,
  5 GB total storage, up to 10 databases; queries fail when
  a daily cap is hit.
- The production CSP already allows the beacon without any
  policy change: `connect-src 'self' https:` (verified by
  fetching `https://tools.yunedia.com/` response headers on
  2026-11-19).

Estimated consumption at the current organic scale
(BASELINE: on the order of 100 unique visitors/day; treat as
an order of magnitude, not a measurement):

- Episodes/day ≈ a few hundred. Batching (§4.1) makes one
  episode cost **1–2 beacon requests** → **≤ ~1,000 Worker
  invocations/day ≈ 1% of the free budget**. At 10× growth
  this is ~10% — the design stays free far beyond the
  planning horizon, and §5's automation filtering keeps
  verification traffic out of it.
- D1 writes: aggregate UPSERTs are bounded by the distinct
  (tool × event × locale × device) combinations actually
  hit — realistically a few hundred rows/day — plus one
  transient episode row per beacon (≤ ~1,000/day, purged
  within 48 h, ~100 B/row). Total is **two orders of
  magnitude under** the 100,000 rows-written/day cap, and
  storage stays under a few MB per year of daily aggregates.

Legal/privacy: no cookies and no storage access (no consent
banner mechanics introduced), no personal data retained by
design (§2), data stays in the operator's own Cloudflare
account. Implementation cost: the client is done in this
phase; the collector is a small single-purpose Worker plus
one D1 database (§4.2), gated on owner approval (§8).

### 3.3 Option C — Workers Analytics Engine instead of D1

Analytics Engine is purpose-built for event data points and,
per Cloudflare's official pricing page, the Workers Free
plan includes 100,000 data points written/day and 10,000
read queries/day. (One secondary source claims it requires
Workers Paid; the official pricing page lists free-plan
inclusion, so it is treated as available — flagged here
because the sources conflict.) Two reasons it is **not**
recommended now: retention is only **3 months**, which is
too short for the year-over-year baselines a growth
programme needs (daily aggregates in D1 are effectively
permanent at this size), and reads go through its SQL API,
a second query surface to learn and to secure. Revisit if
event volume ever outgrows D1's write cap — the envelope
format would not need to change.

### 3.4 Rejected outright

Third-party analytics SaaS (any vendor): sends user-adjacent
data off-platform, typically wants a persistent client ID,
adds a third-party script to every page, and several free
tiers are sampling-based. Incompatible with the 6.0 privacy
conditions. Storing raw events in KV or a log stream:
retains more than the definitions allow and costs more
writes than aggregates.

**Recommendation: Option B for events + Option A for page
views and field CWV.** One system per question, each the
simplest that can answer it.

## 4. The recommended architecture in detail

### 4.1 Client (IMPLEMENTED in this phase)

- `packages/ui/src/analytics.ts` — framework-free core:
  config resolution, payload validation, the episode key,
  and the tracker. `packages/ui/src/react/analytics.ts` —
  the `useToolTracker(toolId)` hook. New package exports
  `./analytics` and `./analytics/react`. Components import
  the hook directly from `@yunedia/ui/analytics/react` (not
  the `@yunedia/ui/react` barrel, which also pulls the
  component CSS).
- **Opt-in by build, off by default.** `BaseLayout.astro`
  emits `window.__YT_ANALYTICS__ = { endpoint }` only when
  the build sets `PUBLIC_ANALYTICS_ENABLED=true` **and** an
  https `PUBLIC_ANALYTICS_ENDPOINT`. No current build sets
  them, so shipped pages contain no analytics configuration
  at all and every tracker is a no-op. The client
  additionally refuses non-https endpoints and any host that
  is not `*.yunedia.com` or `*.workers.dev`, so a
  misconfigured build cannot ship events to a third party.
- **Counting rules are structural**, implemented in the
  tracker (METRICS_DEFINITIONS §3): `tool_started` at most
  once per page view; a terminal event fires only while an
  operation is open (`started()` opens, a terminal event
  closes), so restored state and passive re-renders cannot
  produce completions, and a double-submit inside one
  operation collapses to one event. Tools with concurrent
  operations pass an operation key (the multi-timer does).
- **Transport**: events buffer in memory and flush as one
  envelope — immediately on a terminal event, after 1 s for
  a lone `tool_started`, and on `pagehide` — via
  `navigator.sendBeacon` (text/plain, no CORS preflight)
  with a `fetch(keepalive)` fallback. One episode = 1–2
  requests.
- **Automation never emits** (§5): `navigator.webdriver`
  or a project check-script user agent makes the tracker a
  no-op.
- Analytics can never break a tool: every send path is
  wrapped so failures are swallowed silently.

### 4.2 Collector (SPECIFICATION — not built; owner approval §8)

- A new, dedicated Worker `yunedia-tools-collect` accepting
  `POST https://collect.yunedia.com/e` only. Separate from
  the site router Workers so its deploy lifecycle and its
  (small) share of the invocation budget are independent.
- A new D1 database `yunedia-tools-analytics`:
  - `daily_events(day, tool, app, event, locale, device,
    count)` — primary key over all dimensions; one UPSERT
    (+1) per event.
  - `episode_days(day, ep_hash, successful)` — primary key
    `(day, ep_hash)`; insert-or-ignore per episode, set
    `successful=1` when the episode contains a
    `tool_completed`. Purged daily for rows older than
    48 hours (a scheduled trigger on the same Worker).
- Request handling: reject bodies > 4 KB and non-`text/plain`
  posts; parse and validate with exactly the client's
  allowlists (tool ID must exist in the registry, event in
  the four-value set, locale normalised and in the 12,
  device in the three, `ep` a 32-hex string, ≤ 20 events per
  envelope); apply the §5 user-agent filter again
  server-side; **always answer 204** (invalid input is
  dropped silently — the endpoint offers no oracle). No IP
  is read or stored; nothing is logged per request.
- Reads: the operator queries D1 directly (console or API)
  for the weekly growth review; no public read endpoint is
  created.
- Rollback: remove the route or the build flags; the client
  no-ops and the site is untouched.

## 5. Separating bots, CI, and internal verification

METRICS_DEFINITIONS §4, implemented at three layers:

1. **Client**: no emission when `navigator.webdriver` is
   true (Playwright/Puppeteer defaults, and the repository's
   own E2E) or when the user agent contains a project
   check-script token (`yunedia-tools-link-check`,
   `yunedia-tools-audit`, …) or `Playwright`. Verified in a
   real browser in this phase: with `navigator.webdriver`
   true, a full calculator session produced **zero** requests
   (§6.4).
2. **Collector**: the same user-agent rules re-applied
   server-side, plus the registry allowlist (unknown tool
   IDs are dropped) — defence in depth if a client is ever
   bypassed.
3. **Reading discipline** (unchanged from §4 of the
   definitions): internal verification days are annotated,
   never silently included; figures are reported with their
   exclusions named.

Known residual error, stated plainly: beacon loss (a browser
killed mid-flush, an aggressive content blocker) loses some
episodes, and there is no sampling to correct with — counts
are **lower bounds**. Because started and completed travel
in the same envelope in the common case, the *rates* are
far less sensitive to loss than the raw counts. JavaScript-
disabled visits are invisible, which is acceptable: the
tools themselves require JavaScript. Day boundaries are UTC
(the collector's receipt day), so a JST evening session can
land in the "next" UTC day — consistent for every figure,
and named here so nobody is surprised by it later.

## 6. Implementation record (this phase)

### 6.1 Code

- `packages/ui/src/analytics.ts` (new) — core module, §4.1.
- `packages/ui/src/react/analytics.ts` (new) — React hook.
- `packages/ui/src/analytics.test.ts` (new) — 18 unit tests.
- `packages/ui/package.json` — `./analytics`,
  `./analytics/react` exports.
- `packages/ui/tsconfig.json` — new files in the typecheck
  include.
- `packages/ui/src/BaseLayout.astro` — the opt-in config
  script of §4.1 (emits nothing unless both env vars are
  set at build time).
- `docs/growth/METRICS_DEFINITIONS.md` — the §1.3 episode-key
  amendment and §7 change log entry, in the same change as
  the instrumentation, as §7 requires.

### 6.2 Instrumented tools (representative set)

One tool per representative category, hooked at the tool's
own completion signal (§1.1 of the definitions):

| Tool | File | started | completed | failed | cancelled |
| --- | --- | --- | --- | --- | --- |
| `calculator` | `apps/calc/src/components/Calculator.tsx` | first key input | a result is computed and displayed (`runEquals` success) | the error state is set (e.g. division by zero) | — (no abort concept) |
| `qr-generator`, `qr-wifi` | `apps/qr-text/src/components/QrGenerator.tsx` | first generation after a real user interaction | a QR image is generated and displayed | generation error is shown | — (reactive tool) |
| `timer` | `apps/time/src/components/MultiTimer.tsx` | a timer is added or resumed (keyed per timer) | that timer reaches zero | — (no error state) | a running timer is deleted |
| `pdf-tools` | `apps/media/src/components/PdfTools.tsx` (all 7 panels) | an operation's Run is pressed | the output is produced (download starts / pages render) | an error state/toast is shown, incl. the split "no pages left" and organize invalid-order paths | — (operations are short; no abort control) |
| `workspace` | `apps/portal/src/components/WorkflowStudio.tsx` | a chain run starts | the runner finishes with status `done` | status `error` | status `cancelled` (the runner's own AbortController result) |

Deliberate exclusions within these files, and why:

- **QR mount generation**: the generator renders once on
  mount from session-restored inputs. That is passive
  (§3.4 of the definitions) and must not count, so QR events
  are gated on a real interaction having occurred in the
  component. The same logic is why restored timers that
  expire untouched never complete: the tracker latch is only
  opened by add/resume in this session.
- **Workflow Studio batch runs**: not instrumented. Their
  success unit is per file, not per run; forcing them into
  the run-level events would corrupt the definitions.
  Follow-up once a per-item counting rule is written down.
- **PDF file-load errors** (a corrupt file rejected at
  intake): not instrumented in G1; the Run-path errors are.
  Follow-up candidate for the Failure Rate's sake.
- The other calculators in the calc app (`scientific`,
  `tax`, …) are separate registry tools and are **not**
  covered by the `calculator` hook; they follow the §7
  procedure.

### 6.3 Tests

- 18 new unit tests (`packages/ui/src/analytics.test.ts`):
  config resolution (disabled by default; http and
  third-party endpoints rejected), the payload allowlist
  (exact envelope/event key sets; hostile extra fields and
  content smuggled through the tool ID are dropped — the
  serialized wire payload provably contains nothing beyond
  the allowlist), automation user-agent detection, device
  bucketing, and the tracker counting rules (started-once,
  latch drop of unopened completions, double-submit
  collapse, per-operation keying, batching, pagehide flush).
- Whole-repo state after the change: **660 unit tests pass**
  (642 before + 18 new), `pnpm -r typecheck` clean, lint
  0 errors (1 pre-existing warning in `core-dev`),
  `scripts/check-perf-budget.py` **PASS** for every app.

### 6.4 Verification (staging + local harness)

- **Added bytes, measured** (minified island chunk, before →
  after the change, same build settings): Calculator
  13,225 → 16,059 B (**+2,834**), QrGenerator 56,458 →
  59,495 B (**+3,037**), MultiTimer 11,416 → 14,361 B
  (**+2,945**), PdfTools 119,956 → 123,206 B (**+3,250**),
  WorkflowStudio 34,897 → 37,839 B (**+2,942**). Roughly
  +3 KB per instrumented island (about a third of that
  gzipped); every app stays inside the performance budget
  (media is the tightest: 368,126 / 380,000 B initial JS).
- **Local harness** (the built dists served locally,
  Playwright Chromium, the collector host intercepted at
  the network layer, real operations performed): **13/13
  checks pass** — calculator completion and failure, QR
  generation, timer start and finish, PDF merge (with a
  real download), and a Workflow Studio run each produced
  exactly the designed envelope(s); the wire payloads were
  asserted to contain no QR content, no file names, and no
  input text; with the opt-in absent, a full calculator
  session produced **zero** requests; with
  `navigator.webdriver` true (automation), likewise zero.
- **Enabled-build path**: a calc build made with the two
  env vars emits the config script, and the same session
  fired a real beacon with exactly the designed payload —
  the full BaseLayout → config → tracker → transport chain
  works as built, not just as injected.
- **Staging**: the five apps were deployed to staging only
  (`deploy.py --staging --assets-first`); smoke 12/12 paths
  pass; staging HTML contains **no** analytics configuration
  (disabled by default confirmed on the deployed artifact),
  and the deployed island chunks are byte-identical to the
  locally verified builds.
- **Honest limit**: firing against a *live* collector over
  the real network cannot be verified until the collector
  exists (§8). The harness intercepts the exact production
  bundles at the network layer, which covers everything
  except the collector itself.

## 7. Rollout procedure for the remaining tools

Per tool, in small batches, never all at once:

1. Name the tool's completion signal in the style of
   METRICS_DEFINITIONS §1.1 (one sentence: the state change
   a user would call success) and add the sentence to that
   file if the tool is not covered yet.
2. Add `useToolTracker("<tool-id>")` and call `started()` at
   the first meaningful input, `completed()` where the
   success state is set, `failed()` where an error state is
   shown, `cancelled()` on a user-initiated abort — nothing
   else. If the tool restores state, check the §3.4 passive
   cases against the latch semantics before adding calls.
3. Extend the local harness with one scenario for the tool
   (a real completion and, where one exists, a failure) and
   run it; run unit tests, typecheck, and the perf budget.
4. Deploy that app to staging, smoke it, and only then let
   it ride the next regular production promotion.
5. Tools whose "completion" is genuinely ambiguous
   (continuous displays like clock/stopwatch, reference
   tables) get a definitions decision first — do not
   improvise a signal at the keyboard.

## 8. Owner-approval items (NOT executed in this phase)

Each item below changes Cloudflare state and needs the
operator's explicit approval, in this order:

1. **Enable Cloudflare Web Analytics** for `tools.yunedia.com`
   (dashboard → Analytics & Logs → Web Analytics → add site).
   Gives page views, referrers, and field Core Web Vitals;
   free; no code change (zone-injected beacon). Impact: one
   additional lightweight script from Cloudflare's domain on
   page views; check the CSP admits it at enablement time.
   No quota interaction with the Workers budget.
2. **Create the D1 database** `yunedia-tools-analytics`
   (one database of the free plan's 10; check current
   database count first — Yunedia Business planning also
   assumes D1 capacity on this account). One-time schema
   application from §4.2.
3. **Create and deploy the collector Worker**
   `yunedia-tools-collect` with the §4.2 behaviour, plus its
   DNS/route for `collect.yunedia.com`. Impact: a new public
   POST endpoint (204-always, allowlist-validated, no stored
   request metadata); consumes an estimated ≤ ~1,000
   invocations/day from the shared 100,000/day Workers
   budget at current scale (§3.2) — **re-check the day's
   Workers usage before deploying**, per the standing rule
   from the 2026-11-18 exhaustion. Deploy to a staging
   hostname first and re-run the §6.4 harness against it
   end-to-end.
4. **Enable collection in builds**: set
   `PUBLIC_ANALYTICS_ENABLED=true` and
   `PUBLIC_ANALYTICS_ENDPOINT=https://collect.yunedia.com/e`
   for a staging build of the five instrumented apps, verify
   real aggregates land in D1 for a few days, then repeat
   for production builds through the usual staging → gates →
   production path.
5. **Publish the privacy-policy addition** (§9) in the same
   change as item 4's production step — the policy must
   describe the collection before (or at latest when) it
   starts, never after.

Until items 2–4 are done, the correct production state is
exactly what this phase ships: instrumentation present,
collection off.

## 9. Privacy policy addition (draft, for §8 item 5)

Add to the portal privacy page (`/privacy/`), in the site's
existing style, when collection is enabled:

**English**

> **Anonymous usage counts.** To learn which tools are
> useful, this site counts anonymous usage events: which
> tool was used, whether it completed successfully, the
> page language, and a coarse device type (mobile, tablet,
> or desktop). Events are counted per page view using a
> random number generated in your browser's memory for that
> view only; it is never stored on your device and cannot
> identify you. We never collect the text you type, the
> files you open, QR code contents, passwords, or any
> account information — your content never leaves your
> device, and usage events contain none of it. Individual
> events are folded into daily totals; the per-view random
> numbers are kept, hashed, for at most 48 hours so that
> repeat actions within one view are counted once. Our own
> testing and automated checks are excluded from the counts.

**Japanese**

> **匿名の利用状況カウントについて。** どのツールが役に立って
> いるかを知るため、本サイトは匿名の利用イベントを数えます。
> 対象は「どのツールが使われたか」「正常に完了したか」
> 「ページの言語」「大まかなデバイス種別（モバイル／
> タブレット／デスクトップ）」だけです。イベントはページ
> 表示ごとに、ブラウザのメモリ上でのみ生成されるランダムな
> 番号で数えます。この番号が端末に保存されることはなく、
> 個人を特定できません。入力した文字列、開いたファイル、
> QRコードの内容、パスワード、アカウント情報は一切収集
> しません。コンテンツが端末の外に出ることはなく、利用
> イベントにも含まれません。個別のイベントは日次合計に
> 集計され、表示ごとの番号はハッシュ化したうえで最大48時間
> だけ保持します（同じ表示内の繰り返しを1回に数えるため）。
> 運営者自身のテストや自動チェックはカウントから除外
> されます。

## 10. Limitations and open items

- The North Star remains **not measured** until §8 items
  2–4 complete; this phase deliberately ships the off state.
- The collector's server-side behaviour (§4.2) is a
  specification, not tested code.
- Free-tier figures in §3 are as documented by Cloudflare
  on 2026-11-19; the Analytics Engine free-plan inclusion
  rests on the official pricing page against one conflicting
  secondary source (§3.3).
- Counts are lower bounds (beacon loss, §5); rates are the
  primary figures to read.
- Batch workflow runs and PDF intake errors are known
  instrumentation gaps (§6.2), recorded rather than hidden.

## 11. G3 addendum — priority-tool instrumentation (2026-11-19)

Phase G3 extended the §6 pattern to the priority tools that
were still uninstrumented. Same module, same payload allowlist,
same default-off behaviour; nothing in §§2–5 changes. Each
tool's completion signal, per `METRICS_DEFINITIONS.md` §1.1
(including the G3 reactive-tools amendment):

| Tool | started | completed | failed / cancelled |
|---|---|---|---|
| json-formatter | a run (format/minify/validate) on non-empty input | the run succeeds | the run reports invalid JSON |
| data-convert | a conversion run (button or the automatic conversion of handed-off input) | output produced | conversion throws (incl. handed-off JSON errors, now with position) |
| csv-workbench | a CSV load (file, paste, sample) | a CSV or JSON download of the edited table | the load fails to parse |
| base64 | an encode/decode run | output produced | the run errors (incl. oversized file) |
| password-generator | a **user-caused** generation (Generate button or an option change) | the same generation | — (the initial on-mount generation is the page displaying a default and counts nothing, §3.4) |
| text-counter | — (reactive rule) | first counts computed in the session from text the user entered in this session (typed/pasted or applied from a handoff); restored text alone counts nothing | — |
| unit-converter | — (reactive rule) | first valid conversion result that follows the user's own interaction with a control | — |
| percentage | — (reactive rule) | first valid section result that follows the user's own edit | — |
| stopwatch | Start pressed (including an episode that restores a running stopwatch — the measurement is in progress in that episode, and without this a long measurement could never complete) | Stop pressed with elapsed > 0 (§1.1: a recorded result exists) | Reset while running = cancelled |
| image-tools | a file loaded by the user (picker or drop; explicitly-saved-work restore is passive, §3.4) | the first successful encode that produces the downloadable result for that file (once per file; later re-encodes are the reactive preview) | the file cannot be opened as an image |

For the reactive tools the tracker emits `tool_started`
immediately before `tool_completed` at the moment the rule
fires, so the episode accounting of §1.3 works unchanged.

Verification: the local harness (real built dists, analytics
opt-in injected, beacons intercepted before any network) —
63/63 checks including one event-sequence check per tool
above; full record in `TASK_COMPLETION_AUDIT.md`. As with G1,
no live collector exists yet, so no real-network firing is
claimed; enablement remains the §8 owner-approval package,
unchanged.

## 12. Phase 7A activation addendum (2026-11-21)

The §8 owner-approval items were approved by the operator on
2026-11-21 (all five items, as packaged in the 7.0 Phase 7A
approval package) and executed the same day:

- Item 1 (Web Analytics): no change. The zone registration
  from 2026-10-14 was already serving Tools subdomains; it is
  now formally the traffic/CWV source. §8 item 1's "enable"
  was superseded by that finding.
- Item 2: D1 `yunedia-tools-analytics` created; the §4.2
  schema applied unchanged.
- Item 3: the collector was implemented to §4.2 in
  `infra/collect/` (worker, generated tool→app map, unit
  tests) and deployed as `yunedia-tools-collect`; production
  route `collect.yunedia.com` enabled after a workers.dev
  staging deployment passed an end-to-end aggregation check
  over the real network. One deliberate refinement: the
  episode purge runs hourly and deletes rows stamped before
  the current UTC day, which bounds retention to under ~25
  hours (inside the 48-hour limit) and is safe because
  receipt-day stamping makes cross-day dedup unnecessary.
- Item 4: the five instrumented apps were built with the
  opt-in flags, staging-verified, and enabled in production —
  calculator first (Day 0 = 2026-11-21), then qr-text, time,
  media and portal after the A2 checklist passed on staging
  evidence.
- Item 5: the §9 addition was published in English and
  Japanese in the same release as the calculator enablement.
  The other ten locales do not carry the section yet; that
  expansion is an open item, not silently skipped.

Verification data used for activation was synthetic,
identifiable, and fully purged from D1 before Day 0, so the
production aggregates start clean. The full record —
operations, timestamps, checklist verdicts with evidence,
usage figures and rollback steps — lives in the Phase 7A
activation record (ANALYTICS_ACTIVATION.md in the 7.0 goal
workspace).

## 13. Phase B addendum — §9 published in all 12 locales (2026-11-21)

The §9 "Anonymous usage counts" section was translated from
the canonical English/Japanese text and added to the
remaining ten locales (es, fr, de, pt-BR, ko, zh-Hans,
zh-Hant, hi, ar, id) in `apps/portal/src/i18n/content.ts`,
at the same position in every locale (after the cross-site
tracking section, before the advertising section). The
privacy page exists only in the portal app — every other
app links to it — so portal was the only app rebuilt and
redeployed (staging → smoke → production, `--assets-first`).
The i18n parity audit went from 10 problems (exactly this
missing section, one per locale) to 0, and the production
audit passed with 546 pages and 0 problems.

Retention-wording reconciliation: the published text says
the hashed per-view numbers are kept "for at most 48
hours". The collector as built purges hourly, deleting
every `episode_days` row stamped before the current UTC
day (`DELETE FROM episode_days WHERE day < date('now')`),
which bounds actual retention to under ~25 hours. The
published figure is a maximum, and the implementation
retains strictly less than that maximum, so the statement
is accurate as published and was not changed; the EN/JA
canonical text is untouched. (The §2.2/§4.2 wording
"purged within 48 hours" is likewise satisfied.)

Two limits, stated plainly: the translations were produced
for this change from the canonical text — they preserve its
meaning and add no guarantees — but translation alone does
not establish legal conformity in any jurisdiction, and
per-jurisdiction professional review remains an open item.
And the Arabic page's RTL rendering was verified at the
served-HTML level (`<html lang="ar" dir="rtl">`, layout from
the shared logical-property CSS); a real-browser visual
layout check was not possible from the development VM
(local Playwright cannot reach production) and remains
unverified.

## 14. Collector rate limiting (2026-11-21, Phase A follow-up)

Phase A (§A3 of the verification record) left one residual
risk open: the collector had no rate limiting, so forged
events could inflate the daily counts and consume the
shared Workers free quota. The collector still never reads
the client IP — that is a design property, not an oversight
— so per-source limits are impossible; instead, three
layers now bound what can be *stored*, none of which stores
anything new and none of which changes the §4.2 schema:

1. **Per-(episode, tool) daily cap: 8 stored events**
   (in-memory). A real client emits at most one
   `tool_started` per episode and tool (the tracker latches
   it) plus one terminal event per operation, and flushes
   immediately on a terminal event, so a legitimate page
   view stores a handful of events per tool; 8 is four full
   started+terminal operation pairs. A replayed or looping
   envelope with a fixed episode key stops adding counts
   once the budget is spent.
2. **Per-tool surge cap: 600 stored events per minute**
   (in-memory). Legitimate volume is a few hundred events
   per day across all 144 tools; this only clips floods and
   bounds the D1 rows one tool can write per minute.
3. **Per-dimension daily ceiling: 1,000 stored events**
   (D1 read-before-write). Before writing, the collector
   reads today's count for each (tool, app, event, locale,
   device) dimension an envelope would increment and drops
   events at or over the ceiling. The hottest legitimate
   dimension is at most a few hundred events/day at the
   current scale, so 1,000 leaves an order of magnitude of
   headroom while making the bound independent of isolate
   state. Concurrent envelopes can both pass just below the
   ceiling, so it is soft by a few events.

Honest limits, measured rather than assumed: layers 1–2
live in isolate memory, and a post-deployment burst test
(36 identical envelopes over the real network) stored 35 —
a low-traffic Worker's requests land on a fresh isolate
almost every time, so the in-memory layers alone do not
bind in production today; they remain as a zero-cost first
filter that does bind when traffic concentrates on warm
isolates. Layer 3 is the effective production guard and was
verified over the real network on an isolated verification
dimension (seeded to 999: the next event stored, reaching
1,000; the following one dropped; a different dimension in
the same envelopes unaffected; all verification rows
deleted afterwards). None of the layers stops an attacker
who mints a fresh episode key per request, and no in-Worker
logic can protect the Workers invocation quota — the
invocation is already spent when the code runs; that would
take a zone-level rate-limit rule, which remains an open
operator decision. Unit tests: 18/18 (13 pre-existing plus
5 for the three layers). Counts remain lower bounds (§5).
