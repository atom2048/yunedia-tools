# AGENTS.md — working rules for this repository

Rules for anyone (human or agent) changing Yunedia Tools. Architecture
is in `ARCHITECTURE.md`; operations and rollback in
`docs/OPERATIONS.md`. When this file and the code disagree, the code
wins — fix this file in the same change.

## Setup and everyday commands

```bash
pnpm install --frozen-lockfile   # pnpm 10.34.9 (packageManager field), Node 24
pnpm -r build                    # build all 17 apps (turbo)
pnpm -r typecheck                # tsc --noEmit in the packages that define it
pnpm -r test                     # Vitest unit tests (packages only)
pnpm --filter @yunedia/app-<app> build   # build one app
pnpm test:e2e                    # Playwright suite (see "E2E" below)
```

Apps define only `build` / `dev` / `preview` scripts; unit tests and
typecheck live in `packages/*`. Lint is `pnpm lint` (ESLint flat config
at the repo root, covering `packages/*/src` and `tests/`; apps are not
covered yet — the config header says so).

Before building the dev app, regenerate its speed-test payload. The
file is gitignored and must be exactly 5,242,880 bytes (5 MiB):

```bash
head -c 5242880 /dev/urandom > apps/dev/public/speed-payload.bin
```

## Generated files — never hand-edit

| File | Generator |
|---|---|
| `docs/IMPLEMENTATION_STATUS.md` | `node scripts/gen-status.mjs` |
| `apps/portal/public/search-index.json` | `node scripts/gen-search-index.mjs` |
| `apps/portal/src/data/health.json` | `node scripts/gen-health.mjs` (also runs as the portal's `prebuild`) |
| `packages/ui/src/recents-map.ts` | `node scripts/gen-recents-map.mjs` |
| `apps/*/public/llms.txt` | `node scripts/gen-llms-txt.mjs` |
| Per-locale page wrappers (es…id) | `node scripts/gen-locale-pages.mjs` (`--check` verifies) |

After changing the registry, rerun the first three generators and
commit the outputs together with the source change.

## Tool status vocabulary

Every tool's status lives in its registry row
(`packages/tool-registry/src/index.ts`) and is one of:

- `NOT_STARTED` — registered only.
- `IN_PROGRESS` — implementation underway.
- `IMPLEMENTED` — code complete, not yet verified in a browser.
- `VERIFIED` — behavior confirmed in a real browser.
- `DEPLOYED` — live in production.
- `BLOCKED` — cannot proceed for an external reason; the reason and
  the unblock condition must be recorded in `docs/BLOCKED.md`.

Never present IMPLEMENTED as VERIFIED, or written tests as executed
tests. A status change is a registry edit plus a `gen-status.mjs` run.

## i18n rules

- 12 locales: en (source, root path), ja, es, fr, de, pt-BR, ko,
  zh-Hans, zh-Hant, hi, ar, id. Only locales listed in
  `releasedLocales` (`packages/i18n`) may appear in hreflang/sitemaps.
- No untranslated UI strings. Every user-visible string ships in all
  12 locales in the same change; the English fallback in `lt()` /
  `createTranslator()` is a safety net, not a substitute for
  translating. Tool names/descriptions live in the registry; shared UI
  strings in `packages/i18n`; page content in the app's i18n content.
- `ja` page wrappers are hand-maintained; the other ten locales'
  wrappers are generated from them (see the table above).
- Arabic is RTL: layout must come from the shared CSS logical
  properties, never from per-locale hacks.

## Persistence rules

Working state is saved with `@yunedia/state` (versioned envelope,
`yt-state:` keys, schema version + migration or discard). Choose the
backend by data lifetime: sessionStorage for form-like input,
localStorage for settings and resumable work, IndexedDB for blobs.

**Never persist, in any backend:**

- JWTs, tokens, passwords or credential hashes (JWT tool, hash tool
  inputs stay in memory only).
- Shared file contents, or files received from another person.
- Camera or microphone data, location data.
- Wi-Fi passwords — not even in sessionStorage (the QR generator
  excludes the password field from its saved state).
- Health/body measurements and vision-check results.
- Transcription audio.

File bodies are never persisted. Tools that hold unsavable work
(PDF/image/OCR/background-removal with files loaded) must warn on
leave via `guardUnsaved` / `useUnsavedGuard`. Secrets must also never
appear in handoff fragments (`#h=`), URLs, logs or analytics.

## Deploy

```bash
pnpm -r build
python3 infra/deploy.py --name yunedia-tools-<app> --dist apps/<app>/dist [--prefixes a,b,c] [--speed-upload]
python3 infra/deploy-live.py   # live worker only
```

Prefix sets per app: time=clock,timer,stopwatch,calendar;
notes=memo,list,count; qr-text=qr,text,translate; dev=speed,seo (plus
`--speed-upload`); media=pdf,image,closet; visual=color,paint;
fun=random,games,fortune;
sensors=audio,sound,compass,measure,steps,score,vision,health;
share=file,chat,camera,location. Portal, calc, study, finance, ai,
schedule and map take no prefixes.

Warning: a plain deploy updates the app's production script, so the
workers.dev URL and the production custom domains change at once.
For a staging-only deploy use `--staging` (deploys to
`yunedia-tools-<app>-staging`, workers.dev only, production
untouched), smoke it with `scripts/smoke-staging.mjs`, and only
then deploy to production — see the flow in
`docs/quality-gates.md` §3. After any production deploy, run the
production checks below before calling the work done.

## Production checks

```bash
python3 scripts/audit-production.py   # sampled audit: every English URL + locale samples;
                                      # status, title, canonical, hreflang >= 12, and each
                                      # page's own stylesheet loading from its own origin
python3 scripts/check-all-urls.py     # every published sitemap URL (~2,940) must answer a
                                      # direct 200; redirects are NOT followed on purpose
python3 scripts/check-perf-budget.py  # dist budgets: portal home HTML <= 150,000 B;
                                      # token-counter initial JS <= 400,000 B
```

The same checks run weekly in `.github/workflows/audit.yml`; the
Playwright suite runs in `.github/workflows/e2e.yml` and in the weekly
audit. A failing check is a defect to fix, not a threshold to relax.

## E2E

`tests/e2e/` runs against the **production** URLs on purpose — the
behaviors under test (cross-subdomain cookies, service workers,
IndexedDB) only exist on the real domains. Specs: `prefs.spec.ts`
(language/theme), `state.spec.ts` (state persistence),
`tools-smoke.spec.ts` (one smoke test per DEPLOYED tool, generated
from the search index), `functional.spec.ts` (deep interaction),
`offline.spec.ts` (service-worker apps under `setOffline`).

## Known environment quirks (development VM)

- **pnpm EPERM**: updating an existing `pnpm-lock.yaml` fails with a
  chown EPERM. When dependencies change, delete `node_modules` (root
  and per-package) and `pnpm-lock.yaml`, then `pnpm install`.
- **npm audit** is unreachable from the VM (the egress proxy returns
  403). Dependency audit runs in CI (`audit.yml`, dependencies job).
- **Local Playwright cannot reach production**: Chromium launched
  from the VM fails the proxy tunnel (`ERR_TUNNEL_CONNECTION_FAILED`).
  E2E verification happens in GitHub Actions or the cloud browser —
  never claim a local Playwright pass.
- **The sandbox browser cannot do WebRTC** and cannot download large
  model files from the Hugging Face CDN. WebRTC tools and on-device
  model tools therefore stay at most IMPLEMENTED (browser-unverified)
  until a real-device check; say so instead of upgrading the status.
- `/tmp` is a small tmpfs: point `TMPDIR` at `~/workspace/.tmp` for
  large pip installs.

## GitHub

- Canonical repo: `atom2048/yunedia-tools` (private). Git over SSH
  does not work from the VM (the proxy resets it); source is synced
  through the Muse GitHub App's snapshot push (`push_files`), which
  requires the repo to be selected in the App installation — a 403
  "Resource not accessible by integration" means it is not selected.
- The sync record (`yunedia-tools.muse-github-snapshot-sync.json`)
  lives **outside** the repository, next to it in `~/workspace/`, and
  must never be committed (snapshot manifests exclude
  `*.muse-github-snapshot-sync.json*`).
- Never commit secrets, the Cloudflare token, or generated junk
  (`node_modules`, `dist`, `apps/dev/public/speed-payload.bin`,
  `__pycache__`).

## Hard rules

- Never modify or reuse the pre-existing Yunedia Network / Connect
  Workers, D1 databases, R2 buckets or DNS records. Never delete the
  `google-site-verification` TXT record.
- No dummy implementations, dead buttons, fake data, or placeholder
  ad units. Ads stay disabled until a real AdSense Publisher ID
  exists; never invent one.
- Operating cost stays ¥0/month: Cloudflare free allowances only, no
  paid APIs or contracts without the operator's explicit approval.
- QR code URLs are never auto-opened. Camera/mic/location are used
  only after explicit permission and must stop reliably.
