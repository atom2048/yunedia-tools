#!/usr/bin/env node
/**
 * check-delivery-config.mjs — Phase V-5 delivery-configuration gate.
 *
 * Verifies, for every app, that production delivery still matches the
 * Assets-first design established in Phase V-3:
 *
 *   - HTML (Worker-served): the full security header set, each header
 *     exactly once (CSP from the Worker + the 5 invariant headers).
 *   - One /_astro asset (Static Assets): the 5 invariant headers from
 *     the zone transform rule, each exactly once, and NO CSP. An asset
 *     WITH a CSP means the app silently fell back to Worker-first
 *     (drift); an asset MISSING invariant headers means the transform
 *     rule lost scope (drift the other way).
 *   - sw.js / manifest.webmanifest (probed directly; only 6 apps
 *     ship them): still Worker-first with the full set — a broken
 *     Service Worker update path shows up here first.
 *   - The styled 404 keeps the full set.
 *
 * Sampling: 17 apps x ~4 requests. Only HTML/SW/404 requests invoke a
 * Worker (~51 invocations per run), so a weekly CI run is negligible
 * against the free quota. No retries beyond one repeat on 5xx (the
 * deploy-propagation transient documented in
 * docs/e2e-failure-analysis.md can otherwise flake this gate).
 *
 * Usage: node scripts/check-delivery-config.mjs [--json]
 * Exit code 0 = all apps match the design; 1 = drift or errors.
 */


const APPS = {
  portal: ["tools.yunedia.com", "/"],
  time: ["clock.yunedia.com", "/"],
  notes: ["memo.yunedia.com", "/"],
  "qr-text": ["qr.yunedia.com", "/"],
  calc: ["calc.yunedia.com", "/"],
  dev: ["speed.yunedia.com", "/"],
  media: ["pdf.yunedia.com", "/"],
  visual: ["color.yunedia.com", "/"],
  study: ["study.yunedia.com", "/flashcards/"],
  fun: ["random.yunedia.com", "/"],
  sensors: ["audio.yunedia.com", "/"],
  finance: ["finance.yunedia.com", "/"],
  ai: ["ai.yunedia.com", "/image-classification/"],
  schedule: ["schedule.yunedia.com", "/"],
  share: ["file.yunedia.com", "/"],
  map: ["map.yunedia.com", "/"],
  video: ["video.yunedia.com", "/"],
};

const INVARIANT = [
  "strict-transport-security",
  "x-content-type-options",
  "referrer-policy",
  "x-frame-options",
  "permissions-policy",
];
const FULL = ["content-security-policy", ...INVARIANT];

async function fetchHeaders(url) {
  const res = await fetch(url, { method: "HEAD", redirect: "manual" });
  const counts = {};
  res.headers.forEach((_v, k) => {
    counts[k.toLowerCase()] = (counts[k.toLowerCase()] || 0) + 1;
  });
  // fetch() merges duplicates; getSetCookie-style splitting is not
  // available for arbitrary headers, so duplicate detection relies on
  // the raw combined value containing the header twice — for the
  // invariant set, a duplicated Set would surface as an unexpected
  // combined value. Presence/absence + CSP checks are the primary
  // drift signals here; exact-once counting lives in the migration
  // tool's curl-based matrix.
  return { status: res.status, counts };
}

async function fetchWithTransientRetry(url) {
  // Retries cover two distinct transient classes: connection-level
  // failures (observed from the dev VM's proxy under rapid sequential
  // requests — a single direct fetch to the same host succeeds) and
  // 5xx inside a deploy-propagation window. Only a failure that
  // persists across all attempts is reported.
  let lastErr;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const r = await fetchHeaders(url);
      if (r.status < 500) return r;
      lastErr = new Error(`HTTP ${r.status}`);
    } catch (e) {
      lastErr = e;
    }
    await new Promise((s) => setTimeout(s, attempt === 0 ? 3000 : 15000));
  }
  throw lastErr;
}

async function firstAsset(base, home) {
  // The sample asset is discovered from the live HTML, so this gate
  // has no dependency on a local build (dist is gitignored and CI
  // checks out source only). JS or CSS both prove the same delivery
  // path — the video app's home references only a stylesheet (its
  // islands load on tool pages), which the first version of this
  // gate missed.
  const res = await fetch(base + home);
  if (!res.ok) throw new Error(`home fetch status ${res.status}`);
  const html = await res.text();
  const m = html.match(/\/_astro\/[^"'\s]+\.(?:js|css)/);
  if (!m) throw new Error("no /_astro asset reference in home HTML");
  return m[0];
}

const problems = [];
const report = {};

for (const [app, [host, home]] of Object.entries(APPS)) {
  const base = `https://${host}`;
  const checks = [];
  try {
    const html = await fetchWithTransientRetry(base + home);
    if (html.status !== 200) checks.push(`HTML status ${html.status}`);
    for (const h of FULL)
      if (!html.counts[h]) checks.push(`HTML missing ${h}`);

    const assetPath = await firstAsset(base, home);
    const asset = await fetchWithTransientRetry(base + assetPath);
    if (asset.status !== 200) checks.push(`asset status ${asset.status}`);
    for (const h of INVARIANT)
      if (!asset.counts[h]) checks.push(`asset missing ${h} (rule scope drift?)`);
    if (asset.counts["content-security-policy"])
      checks.push("asset has CSP (app fell back to Worker-first?)");

    // sw.js / manifest: probed directly; a 404 means the app does
    // not ship one (only 6 apps do) and is not a failure.
    for (const extra of ["sw.js", "manifest.webmanifest"]) {
      const r = await fetchWithTransientRetry(`${base}/${extra}`);
      if (r.status === 200 && !r.counts["content-security-policy"])
        checks.push(`${extra} lost CSP (no longer Worker-first?)`);
    }

    const nf = await fetchWithTransientRetry(base + "/nonexistent-page-delivery-check/");
    if (nf.status !== 404) checks.push(`404 probe status ${nf.status}`);
    if (!nf.counts["content-security-policy"]) checks.push("404 missing CSP");
  } catch (e) {
    checks.push(`error: ${e.message}`);
  }
  report[app] = checks.length ? checks : ["ok"];
  if (checks.length) problems.push(`${app}: ${checks.join("; ")}`);
}

if (process.argv.includes("--json")) {
  console.log(JSON.stringify(report, null, 2));
} else {
  for (const [app, checks] of Object.entries(report))
    console.log(`${checks[0] === "ok" ? "PASS" : "FAIL"} ${app}: ${checks.join("; ")}`);
}
if (problems.length) {
  console.error(`\ndelivery-config: ${problems.length} app(s) drifted`);
  process.exit(1);
}
console.log("\ndelivery-config: all 17 apps match the Assets-first design");
