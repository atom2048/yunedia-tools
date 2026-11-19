# Monetization status — Yunedia Tools 6.0, Phase G8 (2026-11-19)

The AdSense position, verified from the site side as far as
verification can reach, and the placement principles that bind
any future enablement. **Verdict: ads are off, AdSense approval
cannot be confirmed from any source accessible here, and
nothing was enabled.** No revenue figure appears in this
document, because no revenue data exists to report.

## Evidence (all checked 2026-11-19)

### 1. Implementation — the slot exists, gated three ways

`packages/ui/src/AdSlot.astro`, mounted from `ToolShell.astro`
on tool pages, renders **nothing** unless all of these hold:

- the tool's registry row allows ads (`ads` flag),
- the build sets `PUBLIC_ADS_ENABLED` to exactly `"true"`,
- the build sets `PUBLIC_ADSENSE_PUBLISHER_ID` to a value
  starting with `ca-pub-`.

Even then, the loader first asks the region endpoint and loads
no ad code at all for EEA / UK / Switzerland visitors, failing
closed when the region cannot be determined (the site shows no
consent banner by design). There are no placeholder or fake ad
units anywhere — the repo's hard rule (AGENTS.md) forbids them.

### 2. Configuration — no publisher ID exists anywhere

Searched the repository, CI workflows, infra scripts and env
files for `PUBLIC_ADS_ENABLED` / `PUBLIC_ADSENSE_PUBLISHER_ID`:
the only occurrences are the reads inside `AdSlot.astro`
itself. No assignment exists, and the deploy flow
(`infra/deploy.py`) sets neither variable. A production build
therefore cannot contain a publisher ID. This matches the
standing record (Publisher ID unset, ads off) — now verified
rather than assumed.

### 3. Production — measured directly

Fetched 2026-11-19 from this session:

| Check | Result |
|---|---|
| `tools.yunedia.com/` HTML | 0 occurrences of `adsbygoogle` / `googlesyndication` / `ca-pub-` |
| `tools.yunedia.com/about/` HTML | 0 |
| `pdf.yunedia.com/` HTML | 0 |
| `json.yunedia.com/` HTML | 0 |
| `tools.yunedia.com/ads.txt` | **404** — no ads.txt published |
| `pdf.yunedia.com/ads.txt` | **404** |

### 4. Account state — 未取得 (owner account)

The AdSense console lives in the owner's Google account. No
connector, API grant or credential available here can read it —
the same situation as Search Console (`BASELINE.md` §6). So
the approval state inside the account is **未取得**: the
site-side evidence is fully consistent with "not approved /
not configured", but this document does not claim the account
was rejected, either. What is established is narrower and
sufficient: **no approval has been presented to the site, no
publisher ID is configured, and no ad can render.**

### 5. Registry inventory — permission, not enablement

Row-level census of `packages/tool-registry` (2026-11-19):
140 DEPLOYED tools, of which **84 carry `ads: true` and 56
`ads: false`**. A unit test enforces `ads: false` for every
sensitive-data tool. The flag is a per-tool permission
inventory prepared in earlier phases; with the build-time
gates above unsatisfied, it changes nothing a visitor sees.

## Placement principles (binding for any future enablement)

Recorded now so that a later approval is not followed by an
improvised layout:

1. **Informational pages only.** Ads may appear where the
   reader's task is reading — the about / guides / status
   class of surfaces. Tool pages are task surfaces.
2. **Never inside a task flow.** No ad between a tool's input
   and its result, none adjacent to primary actions, none that
   delays, covers or reflows a result.
3. **Sensitive tools are excluded absolutely** — health,
   passwords, Wi-Fi, location, other people's files —
   regardless of any flag.
4. **No consent-less tracking regions.** The existing
   fail-closed EEA / UK / Switzerland behaviour is kept: no ad
   code loads there without a consent mechanism.
5. **Revenue is reported only from the AdSense console's own
   figures.** Estimates, RPM guesses and projected income are
   not revenue and are never reported as such.

**Tension to resolve before enablement (owner decision):**
the current `AdSlot` mount point is `ToolShell` — tool pages —
which conflicts with principle 1. Enabling ads is therefore
not a configuration flip: it requires a placement change
(restricting the slot to informational surfaces) as part of
the owner-approved enablement package below.

## Owner tasks (only if the owner wants monetization)

1. In the owner's Google account: check the AdSense
   application's state; complete it if pending; obtain the
   real Publisher ID. (This is also the only way the
   未取得 in §4 closes.)
2. Approve an enablement package consisting of: the real
   Publisher ID in the build environment
   (`PUBLIC_ADSENSE_PUBLISHER_ID`, `PUBLIC_ADS_ENABLED`),
   an `ads.txt` carrying that ID, the placement change in the
   tension note above, and any privacy-policy update the
   approval requires.
3. Until both are done, the standing state holds: **ads off,
   no ads.txt, no configuration change** — and per the repo
   hard rule, no invented publisher ID, ever.
