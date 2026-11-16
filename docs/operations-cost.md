# Operating Cost — Verified (Phase S2) and AdSense Disabled-State Audit (Phase S1)

Measured 2026-11-17 (JST) against the live Cloudflare account via the
API (token "Muse", read-only calls) and against Cloudflare's official
pricing documentation (accessed 2026-11-17; the Workers pricing page
was last updated 2026-11-13). This document replaces the earlier
unmeasured "¥0/month" assertion with evidence, and states plainly
where the evidence runs out.

**Verdict: Yunedia Tools costs ¥0/month, and the mechanism that keeps
it at ¥0 is structural, not luck.** The account holds **no Workers
Paid subscription** (verified in the subscription list below), so
Cloudflare has no plan to bill Workers / Durable Objects / D1 usage
against: when a free allowance is exceeded, requests fail with errors
instead of accruing charges. The real risk on this account is
**availability** (hitting a free daily cap), not money. The one
usage-based subscription on the account (R2) belongs to the
pre-existing Connect project; Tools holds no R2 bucket and no R2
binding, so no R2 charge can originate from Tools.

## What the account actually holds (API inventory, 2026-11-17)

| Item | Count / state | Source |
|---|---|---|
| Zone `yunedia.com` plan | Free Website, active | `GET /zones/<id>` |
| Workers scripts, account total | 23 | `GET /accounts/<id>/workers/scripts` |
| …of which `yunedia-tools-*` | 18 (17 app workers + `yunedia-tools-live`) | same |
| Custom domains → tools services | 42 (of 45 account-wide) | `GET /accounts/<id>/workers/domains` |
| Account subscriptions | `r2_paid` (usage-based, $0 base) and `calls_paid` / Cloudflare Realtime (usage-based, $0 base) — both pre-date Tools and belong to Connect. **No Workers Paid, no D1 paid plan.** | `GET /accounts/<id>/subscriptions` |
| D1 databases | 6, all pre-existing (Connect / Yunedia Network / agentbid), ≈4.6 MB total. **Tools uses no D1**: no app worker has a D1 binding (portal settings show `ASSETS` only; the live worker binds only Durable Objects + one secret). | `GET /accounts/<id>/d1/database`, script settings |
| R2 buckets | 3, all pre-existing `connect-social-*`. Tools uses none. | `GET /accounts/<id>/r2/buckets` |
| KV namespaces | 0 account-wide | `GET /accounts/<id>/storage/kv/namespaces` |
| Pages projects | 0 (apps deploy as Workers Static Assets, not Pages) | `GET /accounts/<id>/pages/projects` |
| Live worker bindings | Durable Object namespaces `Guard`, `Room`, `ScheduleEvent` (SQLite-backed) + `GUARD_IP_SALT` secret | `GET …/workers/scripts/yunedia-tools-live/settings` |

## Per-resource cost table

Free allowances are quoted from
<https://developers.cloudflare.com/workers/platform/pricing/>
(accessed 2026-11-17). Usage figures are from the GraphQL Analytics
API for the windows stated; the GraphQL schema and the token's access
decide what is measurable — gaps are listed under "Not verified".

| Resource | Free allowance | Measured usage (source, window) | Headroom | What would trigger cost |
|---|---|---|---|---|
| Workers requests (account-wide, all 23 scripts) | 100,000 requests/day; static-asset responses are free and unlimited, **but see the `run_worker_first` note below** | Zone worker invocations: 12,800 on 2026-11-15 and **59,616 on 2026-11-16** (GraphQL `workersZoneInvocationsAdaptiveGroups`). Static-asset requests on tools hosts: ≈118,000 over the same 2 days (`workersAssetsRequestsAdaptiveGroups`). | ≈40% on the peak measured day — and that peak was our own full-site production audits (`check-all-urls.py` + `audit-production.py` crawl every URL and its assets). Organic traffic is currently negligible (Search Console showed 0 impressions on 2026-11-17). | Nothing bills: there is no Workers Paid plan. Past 100,000/day, requests error (429) — an availability limit, not a charge. Cost appears only if the operator subscribes to Workers Paid ($5/month minimum). |
| Workers CPU | 10 ms CPU per invocation (free) | Not measurable per script with the token-readable datasets (see "Not verified"). The app routing workers are a header/lookup shim in front of static assets; the live worker does small JSON/WebSocket work. | Not measured; no symptom (no CPU-limit errors observed in audits). | Same as requests: errors, not charges, on the free plan. |
| Durable Objects — requests (live worker) | 100,000 requests/day (HTTP + RPC + alarms; incoming WebSocket messages count at a 20:1 ratio for billing) | **419 requests in 7 days** (2026-11-10 → 11-17): Guard 20, Room 387, ScheduleEvent 12 (GraphQL `durableObjectsInvocationsAdaptiveGroups`) ≈ 60/day. | ≈99.94% of the daily allowance unused on measured days. Worst case analysed below. | Errors past the cap, not charges (no paid plan). |
| Durable Objects — duration | 13,000 GB-s/day (free) | Not exposed by the token-readable datasets (see "Not verified"). Bounded by design: `Room` uses the WebSocket **Hibernation API** (`state.acceptWebSocket`), so idle connections do not accrue duration; objects are active only while handling events. | Design-bounded; not measured. | Errors past the cap, not charges. |
| Durable Objects — SQLite storage | 5 GB stored total; 5M rows read/day; 100,000 rows written/day (free). SQLite-backed classes are the only kind the free plan can create — the live worker's classes are SQLite-backed (they run on this account). | The storage analytics dataset returned **no rows** for 2026-11-15 → 11-17, so stored bytes are not measured; bounded from the code instead: schedule events expire by alarm at 90 days, rooms expire within 24 h, chat history keeps the last 100 messages, Guard counters are purged at UTC day rollover. | Code-bounded to a small fraction of 5 GB (see worst case). | Errors past the caps, not charges. |
| D1 | 5 GB total storage, 10 databases, 5M rows read/day, 100,000 rows written/day (free) | Tools: **zero** (no database, no binding, no queries). The account's 6 pre-existing databases are other projects' consumption of the shared account pool. | Entire Tools share unused. | Tools cannot trigger D1 cost without a code change that adds a database. |
| R2 | Free tier: 10 GB-month storage, 1M Class A + 10M Class B operations/month | Tools: **zero** (no bucket, no binding). The account's `r2_paid` subscription is usage-based and pre-existing; any R2 charge would come from the Connect buckets, not Tools. | Entire Tools share unused. | Tools cannot trigger R2 cost without a code change that adds a bucket. |
| Workers Logs | 200,000 log events/day (free) | Not counted; deploys and audits are far below this. Logpush is not enabled (it is a paid-plan feature). | Large. | — |
| Domain registration | — | `yunedia.com` registration predates this project and is excluded, as `docs/OPERATIONS.md` already stated. | — | Renewal is an operator expense outside Tools. |

### The `run_worker_first` note (the one real constraint)

Every app worker deploys with `run_worker_first: true`
(`infra/deploy.py`) because, under the Direct Upload flow, the worker
is the only enforcement point for the security headers (uploaded
`_headers` files are ignored — verified in Phase L / Q3). Per
Cloudflare's Static Assets billing doc
(<https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/>,
accessed 2026-11-17): requests to static assets are free and
unlimited, **but with `run_worker_first` the matching requests always
invoke the Worker script**, and if the free request limit is exceeded
they receive a 429 instead of falling back to asset serving. So in
practice each page view's HTML/CSS/JS requests count toward the
account's 100,000 Worker requests/day. That is the allowance to
watch as traffic grows — at roughly 20 asset requests per page view,
the cap corresponds to ≈5,000 full page loads/day across the whole
account (including the pre-existing Yunedia Network / Connect
workers, which share the same account allowance). If sustained
traffic approaches it, the mitigations, in order of preference, are:
negative `run_worker_first` patterns for pure asset paths (keeps the
worker on HTML routes where headers matter most), Workers Caching,
or Workers Paid — each is an operator decision; none is taken here.

## Live worker worst case (from its own caps)

The live worker's Guard Durable Object caps creation at 2,000
schedule events/day and 5,000 rooms/day globally, and 50/day per IP
(salted IP hash) for each kind. Bounding every Durable Object cost
driver from those caps and the per-room limits in
`infra/live-worker.js`:

- **Creation**: ≤7,000 creations/day × 2 DO requests (Guard check +
  object init) ≈ 14,000 requests/day.
- **Connections**: rooms must exist before anyone can connect, and
  peer caps are file 2 / camera 5 / location 10 / chat 20. The
  constructed extreme — all 5,000 daily rooms are chat rooms filled
  to 20 peers — is 100,000 WebSocket connects = 100,000 DO requests,
  which together with creation traffic would reach the 100,000/day
  DO allowance and the 100,000/day Workers allowance. Reaching it
  requires ≥100 distinct IPs just for the room creations (per-IP cap)
  plus 100,000 successful connects in one day; per-connection signal
  rate limiting (120 messages/min, close on the third trip) bounds
  message-driven load, and WebSocket messages bill at 20:1.
- **Storage writes**: chat messages persist the rolling 100-message
  history (one storage write per message batch); alarms are set on
  creation and expiry. Even the flood case stays orders of magnitude
  under 100,000 rows written/day for schedules, and chat writes are
  bounded by connected peers × the 30 messages/min/connection chat
  limit — a deliberate, sustained flood could pressure the rows-
  written allowance before the request allowance; the failure mode
  is still errors, not charges.
- **Stored bytes**: schedule event ≈ a few KB worst case (title
  ≤100 chars, ≤50 slots, ≤200 responses), 90-day expiry; room state
  ≈ ≤200 KB worst case (100 messages × ≤2,000 chars), ≤24 h expiry.
  Even 7,000 creations/day retained for their full TTL stays well
  under the 5 GB total.

**Conclusion: the live worker cannot produce a bill on this account.
Its worst case is a day of failed requests under a deliberate flood.**

## Not verified (stated plainly)

- **Per-script Worker invocation counts.** The zone dataset groups by
  an opaque `constantScriptId` with no REST mapping the token can
  read, and the account-level `workersInvocationsByOwnerAndScriptGroups`
  dataset returned no rows for the measured window. Zone totals are
  exact; per-script attribution is not available.
- **Durable Object stored bytes and GB-s duration.**
  `durableObjectsStorageGroups` returned no rows for 2026-11-15 →
  11-17 (the objects demonstrably store data, so this reads as a
  reporting gap, not zero usage). Both quantities are therefore
  bounded from the code (above), not measured.
- **Billing invoices.** The API surface used here exposes
  subscriptions, not invoices; "no charge" is inferred from the
  verified absence of a Workers Paid plan plus the free-plan error-
  instead-of-bill behaviour documented by Cloudflare — the operator
  can confirm on the dashboard's Billing page.
- **Future pricing.** Allowances above are as published on
  2026-11-13/17; Cloudflare can change free-plan terms. The weekly
  monitoring below is what catches a change becoming material.

## Monitoring the operator can actually run

Weekly (two minutes, read-only, same token):

```bash
CF=~/workspace/custom-connectors/custom.cloudflare/bin/cf.py
# Zone worker invocations per day (watch against 100,000/day):
python3 $CF POST /graphql --json '{"query":"query{viewer{zones(filter:{zoneTag:\"96015ab5e625d07d8f2c9c5c88b737e9\"}){workersZoneInvocationsAdaptiveGroups(limit:200,filter:{datetime_geq:\"<YYYY-MM-DDT00:00:00Z>\",datetime_leq:\"<YYYY-MM-DDT00:00:00Z>\"}){sum{requests}dimensions{date}}}}}"}'
# Durable Object requests per namespace (watch against 100,000/day):
python3 $CF POST /graphql --json '{"query":"query{viewer{accounts(filter:{accountTag:\"bcfe08aa0c948734fe28c1b99e977b43\"}){durableObjectsInvocationsAdaptiveGroups(limit:100,filter:{datetime_geq:\"<YYYY-MM-DDT00:00:00Z>\",datetime_leq:\"<YYYY-MM-DDT00:00:00Z>\"}){sum{requests}dimensions{namespaceId}}}}}"}'
```

Act when: zone worker invocations sustain above ≈50,000/day (half
the free allowance) — that is the point to pick a mitigation from the
`run_worker_first` note. Also recommended, as a dashboard-only step
only the operator can take: enable Cloudflare's billing/usage alerts
for the account so a plan or pricing change is seen when it happens.

## AdSense disabled-state audit (Phase S1, 2026-11-17)

No Publisher ID exists, so ads must be impossible to render — not
merely off. Re-verified against the current code and build output:

- [x] **Triple gate in the only ad component**
  (`packages/ui/src/AdSlot.astro`): it renders only when the tool's
  registry `ads` flag is true **and** `PUBLIC_ADS_ENABLED` is exactly
  `"true"` **and** `PUBLIC_ADSENSE_PUBLISHER_ID` is a string starting
  with `ca-pub-`. No other component loads ad code.
- [x] **No enabling configuration exists**: no `.env` file at the repo
  root or in any app sets `PUBLIC_ADS_ENABLED` or
  `PUBLIC_ADSENSE_PUBLISHER_ID` (scanned 2026-11-17), so every current
  build has the gate closed.
- [x] **Built output is clean**: across all 17 app `dist/` trees,
  zero files contain `adsbygoogle` or `googlesyndication`. The loader
  URL exists only inside the gated source block, which is not emitted
  while disabled.
- [x] **No ads.txt anywhere**: no `ads.txt` in any `apps/*/public/` or
  `apps/*/dist/` — correct for a site serving no ads, and the file
  must only ever be published with the real ID (see
  `docs/ADSENSE.md`).
- [x] **Region gate intact**: `GET /api/region` in the live worker
  returns `adsAllowed: false` for the EEA-27 plus IS/LI/NO/GB/CH,
  and the AdSlot loader fails closed (2.5 s timeout; anything other
  than an explicit `adsAllowed: true` loads nothing).
- [x] **Sensitive tools stay ad-free by registry flag** (health,
  credentials, file/camera/location sharing, recording, fullscreen
  clocks, …) — the full list and the activation procedure live in
  `docs/ADSENSE.md`, which remains the single source for AdSense
  mechanics; this section is only the dated verification record.

**Conclusion: in the current build configuration ads cannot render.
Activation requires a real Publisher ID, an env change, and a
rebuild — all operator actions, per `docs/ADSENSE.md`.**
