# Tool Contract

The Tool Contract is a descriptive layer on top of the Tool Registry,
introduced in Phase T1 (2026-11-17). The registry
(`packages/tool-registry/src/index.ts`) remains the single source of
truth for tool identity, URLs, status and policy flags; the contract
(`packages/tool-registry/src/contract.ts`) adds the fields the registry
does not carry and derives the rest, so everything known about a tool
can be read — and machine-checked — from one place.

## Fields and their sources of truth

| Field | Source of truth | Notes |
|---|---|---|
| id, category, subdomain, path, languages | Registry row | `languages` is the 12 released locales for every tool. |
| runtime, storage, dataClass | Registry row (+ overrides) | Storage follows the persistence rules in AGENTS.md. |
| permissions | Registry overrides, **verified against the app sources** | `scripts/check-contract.mjs` walks each tool's import graph from its page components and scans for `getUserMedia`, `SpeechRecognition`, geolocation and device-orientation/motion APIs. A curated attribution covers library-mediated access (`@zxing/browser` video decode → camera). Both directions are checked: code must not use an undeclared permission, and a declared permission must be used. |
| ads | Registry row | Enforced by the AdSlot triple gate; see `docs/ADSENSE.md`. |
| status, testStatus | Registry row | `testStatus` is free text mirrored into `docs/IMPLEMENTATION_STATUS.md`; the checker fails if a DEPLOYED tool's text still claims it is not deployed. |
| related | Registry `relatedMap` | Curated. Coverage is partial by design (50 of 144 tools at introduction); the count is published on /status rather than padded with generated links. |
| keywords | Registry `keywordsMap` | All 144 tools carry en/ja search keywords. |
| inputs, outputs | Contract `IO` map (curated) | Coarse kinds (`text`, `number`, `date`, `file`, `image`, `audio`, `video`, `pdf`, `url`, `color`, `microphone`, `camera`, `geolocation`, `sensors`, `none`), written from each tool's spec doc and page component. Required for every implemented tool; forbidden for BLOCKED tools (nothing is implemented to describe). `"none"` means no data input beyond interaction and settings. |
| offline | Derived in the contract | `"service-worker"` when the owning app ships `apps/<app>/public/sw.js`, else `"none"`. The subdomain→app map in the contract is checked against the sitemap model and both production audit scripts. |
| fileLimit | Contract `FILE_LIMITS` map (curated) | Only where the implementation enforces a cap, quoted from the enforcing constant. At introduction exactly 3 tools qualify: pdf-tools and document-scan (50 MB, `MAX_TOTAL_BYTES`) and base64 (10 MB, `MAX_FILE_BYTES`). The video tools' 100 MB figure is a warning threshold, not a cap, and is deliberately excluded. |
| specDoc | Convention: `docs/tools/<id>.md` | Existence is checker-verified for every non-BLOCKED tool. BLOCKED tools are documented in `docs/BLOCKED.md` instead. `docs/tools/portal.md` describes the portal site itself and is whitelisted. |
| faq | Computed, not stored | Whether the tool's page components render the shared FAQ slot. Computed identically by the checker and by `scripts/gen-health.mjs`. 139 of 140 DEPLOYED tools at introduction; the Workflow Studio page is the known gap (checker warning, not failure). |
| updated | Computed, not stored | The spec doc's last git-commit date, computed by the checker from `git log` and emitted in its `--json` output as `specUpdated`. Coarse (phase-sized commits share dates) but factual. |

## Who consumes the contract

- **`scripts/check-contract.mjs`** — the drift checker. Verifies
  registry ↔ contract consistency, spec doc existence, the sitemap
  model (every DEPLOYED tool counted exactly once; the unlisted set is
  exactly the BLOCKED set; both production audit scripts cover every
  app — the guard for the Phase T finding that they omitted the video
  app's sitemap), search-index freshness (ids/status/subdomain/path/
  category per entry), the E2E smoke list derived from the index, the
  permission source scan, FAQ presence, testStatus honesty, and the
  service-worker app set. Exits non-zero with a readable report.
  Proven non-vacuous by mutation tests (Phase T): a stale search-index
  status, a deleted spec doc, and a removed permission override each
  produced the expected failure, and restoring each returned exit 0.
- **`scripts/gen-health.mjs` → `apps/portal/src/data/health.json` →
  /status** — publishes contract coverage (IO kinds declared, spec
  docs present, FAQ presence, offline-capable tools, plus file-limit /
  permission / related counts in the JSON) in the Automated quality
  checks table, in all 12 locales. A failed computation records `null`
  and the page omits the rows rather than showing stale numbers.
- **The generators that predate the contract** — search index
  (`gen-search-index.mjs`), sitemaps (per-app `sitemap.xml.ts` +
  portal), implementation status (`gen-status.mjs`), Product Health
  and the E2E smoke list — still read the registry directly. The
  contract does not sit in their path; the drift checker is what keeps
  their inputs and outputs consistent with it. Claiming otherwise
  would be wiring that does not exist.
- **`scripts/improvement-check.mjs`** — runs the drift checker as one
  of its sequenced verifications and republishes its coverage line in
  the dated triage report.

## Adding a tool

`node scripts/new-tool.mjs` scaffolds the registry row (NOT_STARTED),
the spec doc skeleton, the i18n stub and a wiring test. The contract
then requires, before the tool can be called implemented: IO kinds in
the contract `IO` map, permissions declared in the registry (the
source scan will fail the drift check otherwise), a filled-in spec
doc, and the generated files re-run (`gen-status`, `gen-search-index`,
`gen-health`). See `docs/OPERATIONS.md` for the operational rules.
