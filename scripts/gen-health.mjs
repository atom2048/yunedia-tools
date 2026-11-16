#!/usr/bin/env node
// Generates apps/portal/src/data/health.json for the /status page
// (Product Health Dashboard) from real repository data only:
//   - tool counts by status, from the Tool Registry;
//   - the published URL count, computed with the same rules the
//     sitemap endpoints use (see below);
//   - the performance budgets, parsed from scripts/check-perf-budget.py
//     (budgets, not measurements);
//   - BLOCKED reasons, parsed from docs/BLOCKED.md;
//   - build metadata (generation time, git HEAD when available);
//   - quality checks (Phase S3): the i18n key-parity audit and the
//     curated search-quality suite, both re-executed here so their
//     numbers are as fresh as this file; and the accessibility audit
//     summary (docs/a11y-summary.json), which is produced separately
//     by scripts/a11y-audit.mjs against the built apps and is copied
//     with its own run date — absent when no audit has been recorded.
// Run: node scripts/gen-health.mjs
// Also runs automatically before every portal build (prebuild script).
import { execSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { register } from "node:module";

register("./ts-resolve-loader.mjs", import.meta.url);
const { tools, toolsBySubdomain } = await import(
  "../packages/tool-registry/src/index.ts"
);
const { contractCoverage } = await import(
  "../packages/tool-registry/src/contract.ts"
);
const { releasedLocales } = await import("../packages/i18n/src/index.ts");

const repoRoot = new URL("../", import.meta.url);
const readRepo = (rel) => readFileSync(new URL(rel, repoRoot), "utf8");

// --- Tool counts by status -------------------------------------------------
const STATUSES = [
  "NOT_STARTED",
  "IN_PROGRESS",
  "IMPLEMENTED",
  "VERIFIED",
  "DEPLOYED",
  "BLOCKED",
];
const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
for (const t of tools) byStatus[t.status] = (byStatus[t.status] ?? 0) + 1;
const blockedIds = tools.filter((t) => t.status === "BLOCKED").map((t) => t.id);

// --- Published URL count ---------------------------------------------------
// Mirrors how the sitemaps are actually built:
//   * Portal sitemap (apps/portal/src/pages/sitemap.xml.ts): its
//     STATIC_PATHS plus one /tools/<id> path per tool whose status is in
//     its AVAILABLE set, each in every released locale. Both lists are
//     parsed from that file, the source of truth, so the count follows
//     the sitemap when it changes.
//   * One sitemap per app, fetched once by the link checker. Apps list
//     every tool on their subdomains (toolsBySubdomain); the finance
//     app additionally excludes BLOCKED tools. (The qr-text app used
//     to name its tools explicitly and silently omitted qr-wifi until
//     the Phase T fix made it derive from the registry like the rest;
//     scripts/check-contract.mjs now rejects hardcoded sitemap lists.)
//     APP_SUBDOMAINS mirrors the SUBDOMAINS constants in
//     apps/*/src/pages/sitemap.xml.ts; update it when one changes.
//   * Registry tools on no app subdomain (today: live-directory and
//     trend, both BLOCKED without pages) appear in no sitemap; they are
//     reported as unlistedToolIds instead of being silently dropped.
const portalSitemap = readRepo("apps/portal/src/pages/sitemap.xml.ts");
const staticMatch = portalSitemap.match(/STATIC_PATHS = \[([^\]]*)\]/);
const availableMatch = portalSitemap.match(/AVAILABLE = new Set\(\[([^\]]*)\]\)/);
if (!staticMatch || !availableMatch) {
  throw new Error("could not parse STATIC_PATHS / AVAILABLE from portal sitemap.xml.ts");
}
const quoted = (list) => [...list.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
const staticPaths = quoted(staticMatch[1]);
const availableStatuses = new Set(quoted(availableMatch[1]));
const portalPaths =
  staticPaths.length +
  tools.filter((t) => availableStatuses.has(t.status)).length;

const APP_SUBDOMAINS = {
  time: ["clock", "timer", "stopwatch", "calendar"],
  notes: ["memo", "list", "count"],
  "qr-text": ["qr", "text", "translate"],
  calc: ["calc"],
  dev: ["dev", "speed", "seo"],
  media: ["pdf", "image", "closet"],
  visual: ["color", "paint"],
  study: ["study"],
  fun: ["random", "games", "fortune"],
  sensors: ["audio", "sound", "compass", "measure", "steps", "score", "vision", "health"],
  finance: ["finance"],
  ai: ["ai"],
  schedule: ["schedule"],
  share: ["file", "chat", "camera", "location"],
  map: ["map"],
  // Phase S3: the video app (Phase O1) was missing from this mirror, so
  // its 12 tools x 12 locales were missing from the published count
  // even though apps/video/src/pages/sitemap.xml.ts serves them.
  video: ["video"],
};
const countedIds = new Set();
let appToolCount = 0;
const subdomainToolCounts = {};
for (const [app, subdomains] of Object.entries(APP_SUBDOMAINS)) {
  for (const sub of subdomains) {
    let n = 0;
    for (const t of toolsBySubdomain(sub)) {
      // The finance sitemap excludes BLOCKED tools (no pages exist).
      if (app === "finance" && t.status === "BLOCKED") continue;
      countedIds.add(t.id);
      appToolCount++;
      n++;
    }
    subdomainToolCounts[sub] = n;
  }
}
const unlistedToolIds = tools
  .filter((t) => t.subdomain !== "tools" && !countedIds.has(t.id))
  .map((t) => t.id);

const localeCount = releasedLocales.length;
const portalUrls = portalPaths * localeCount;
const toolUrls = appToolCount * localeCount;
// Per-site URL counts from the same model (Phase S3): the portal plus
// every app subdomain, in the model's order.
const urlsBySite = { "tools.yunedia.com": portalUrls };
for (const [sub, n] of Object.entries(subdomainToolCounts)) {
  urlsBySite[`${sub}.yunedia.com`] = n * localeCount;
}

// --- Performance budgets ---------------------------------------------------
// Parsed from scripts/check-perf-budget.py. These are budgets (upper
// bounds the checks enforce), never measurements.
const perfSource = readRepo("scripts/check-perf-budget.py");
const budgetsBlock = perfSource.match(/APP_BUDGETS = \{([\s\S]*?)\n\}/);
if (!budgetsBlock) throw new Error("could not parse APP_BUDGETS from check-perf-budget.py");
const appBudgets = {};
for (const m of budgetsBlock[1].matchAll(/"([^"]+)":\s*([\d_]+)/g)) {
  appBudgets[m[1]] = Number(m[2].replaceAll("_", ""));
}
const singleBudget = (name) => {
  const m = perfSource.match(new RegExp(`^${name} = ([\\d_]+)`, "m"));
  return m ? Number(m[1].replaceAll("_", "")) : null;
};

// --- BLOCKED reasons ---------------------------------------------------------
// docs/BLOCKED.md sections: "## <id> (<name>)" followed by "- Reason:"
// and "- Unblock:" bullets (each may wrap over several lines).
const blockedDoc = readRepo("docs/BLOCKED.md");
const blockedSections = {};
for (const section of blockedDoc.split(/^## /m).slice(1)) {
  const id = section.trim().split(/\s+/)[0];
  const collapse = (text) => text.replace(/\s+/g, " ").trim();
  const reason = section.match(/- Reason: ([\s\S]*?)(?=\n- Unblock:)/);
  const unblock = section.match(/- Unblock: ([\s\S]*?)$/);
  blockedSections[id] = {
    reason: reason ? collapse(reason[1]) : null,
    unblock: unblock ? collapse(unblock[1]) : null,
  };
}
const blocked = tools
  .filter((t) => t.status === "BLOCKED")
  .map((t) => ({
    id: t.id,
    name: t.name.en,
    reason: blockedSections[t.id]?.reason ?? null,
    unblock: blockedSections[t.id]?.unblock ?? null,
  }));

// --- Quality checks (Phase S3) ----------------------------------------------
// Each entry is produced mechanically and labelled on the page with
// what it measures. A check that cannot run here records null instead
// of a stale or invented number, and the page omits its rows.
//   * i18n parity — scripts/i18n-audit.mjs re-run as a subprocess
//     (it exits 1 when it finds gaps, so read its JSON either way).
//   * search quality — the curated regression suite from Phase P1,
//     executed against the real registry through the production
//     search implementation, exactly as search-quality.test.ts does.
//   * accessibility — NOT run here (it needs a browser and the built
//     apps); the summary written by scripts/a11y-audit.mjs
//     (docs/a11y-summary.json) is copied with its own run date.
const quality = { i18nParity: null, searchQuality: null, accessibility: null };
try {
  const run = spawnSync(
    process.execPath,
    ["scripts/i18n-audit.mjs", "--json"],
    {
      cwd: new URL(".", repoRoot).pathname,
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
    },
  );
  const parsed = JSON.parse(run.stdout);
  quality.i18nParity = {
    dictionariesChecked: parsed.dictsChecked,
    problems: parsed.problems.length,
  };
} catch {
  quality.i18nParity = null;
}
try {
  const { buildQualityCases } = await import(
    "../apps/portal/src/lib/search-quality-cases.ts"
  );
  const { searchTools } = await import("../apps/portal/src/lib/search.ts");
  const cases = buildQualityCases(tools);
  let top1 = 0;
  let top3 = 0;
  for (const c of cases) {
    const rank = searchTools(tools, c.query, c.locale).findIndex(
      (tool) => tool.id === c.expect,
    );
    if (rank === 0) top1++;
    if (rank >= 0 && rank < 3) top3++;
  }
  quality.searchQuality = { cases: cases.length, top1, top3 };
} catch {
  quality.searchQuality = null;
}
try {
  const summaryPath = new URL("docs/a11y-summary.json", repoRoot);
  if (existsSync(summaryPath)) {
    const s = JSON.parse(readFileSync(summaryPath, "utf8"));
    quality.accessibility = {
      runAt: s.generatedAt,
      checks: s.checks,
      violationNodes: s.violationNodes,
      incompleteNodes: s.incompleteNodes,
    };
  }
} catch {
  quality.accessibility = null;
}

// --- Tool contract coverage (Phase T1) ---------------------------------------
// Counts computed from the Tool Contract module plus two filesystem
// facts the contract deliberately does not store: spec doc existence
// (docs/tools/<id>.md) and FAQ presence (the shared FAQ slot in each
// tool's page component). scripts/check-contract.mjs verifies the same
// facts as drift; here they are republished as coverage. Any failure
// records null and the page omits the rows — never a stale number.
let contract = null;
try {
  const cov = contractCoverage();
  const specFiles = new Set(
    readdirSync(new URL("docs/tools/", repoRoot))
      .filter((f) => f.endsWith(".md"))
      .map((f) => f.slice(0, -3)),
  );
  const specRequired = tools.filter((t) => t.status !== "BLOCKED");
  // FAQ presence: scan app page sources for getTool("<id>") roots and
  // check whether any root renders the shared faq slot.
  const faqRoots = new Map();
  const walk = function* (dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const p = new URL(entry.name + (entry.isDirectory() ? "/" : ""), dir);
      if (entry.isDirectory()) yield* walk(p);
      else if (/\.(astro|tsx|ts)$/.test(entry.name)) yield p;
    }
  };
  for (const app of readdirSync(new URL("apps/", repoRoot))) {
    const srcDir = new URL(`apps/${app}/src/`, repoRoot);
    if (!existsSync(srcDir)) continue;
    for (const file of walk(srcDir)) {
      const src = readFileSync(file, "utf8");
      if (!src.includes("getTool(")) continue;
      for (const m of src.matchAll(/getTool\("([a-z0-9-]+)"\)/g)) {
        if (!faqRoots.has(m[1])) faqRoots.set(m[1], false);
        if (src.includes('slot="faq"')) faqRoots.set(m[1], true);
      }
    }
  }
  const deployedTools = tools.filter((t) => t.status === "DEPLOYED");
  contract = {
    ioDeclared: cov.ioDeclared,
    ioExpected: cov.ioExpected,
    fileLimitsDeclared: cov.fileLimitsDeclared,
    permissionsDeclared: cov.permissionsDeclared,
    offlineCapable: cov.offlineCapable,
    relatedLinked: cov.relatedLinked,
    specDocsPresent: specRequired.filter((t) => specFiles.has(t.id)).length,
    specDocsRequired: specRequired.length,
    faqPresent: deployedTools.filter((t) => faqRoots.get(t.id) === true).length,
    faqDeployed: deployedTools.length,
  };
} catch {
  contract = null;
}

// --- Build metadata ----------------------------------------------------------
let gitHead = null;
try {
  gitHead =
    execSync("git rev-parse --short HEAD", {
      cwd: new URL(".", repoRoot),
      stdio: ["ignore", "pipe", "ignore"],
    })
      .toString()
      .trim() || null;
} catch {
  gitHead = null;
}

const health = {
  $generated:
    "Generated by scripts/gen-health.mjs from the Tool Registry, the Tool Contract, docs/BLOCKED.md, scripts/check-perf-budget.py, scripts/i18n-audit.mjs, the portal search-quality suite and docs/a11y-summary.json. Do not edit by hand.",
  generatedAt: new Date().toISOString(),
  gitHead,
  tools: {
    total: tools.length,
    byStatus,
    blockedIds,
  },
  publishedUrls: {
    total: portalUrls + toolUrls,
    portal: portalUrls,
    toolSubdomains: toolUrls,
    locales: localeCount,
    unlistedToolIds,
    bySite: urlsBySite,
  },
  quality,
  contract,
  performanceBudgets: {
    kind: "budgets-not-measurements",
    unit: "bytes",
    apps: appBudgets,
    portalHomeHtml: singleBudget("PORTAL_BUDGET"),
    tokenCounterInitialJs: singleBudget("TOKEN_COUNTER_BUDGET"),
  },
  blocked,
};

const outDir = new URL("../apps/portal/src/data/", import.meta.url);
mkdirSync(outDir, { recursive: true });
writeFileSync(new URL("health.json", outDir), JSON.stringify(health, null, 2) + "\n");
console.log(
  `wrote apps/portal/src/data/health.json: ${health.tools.total} tools ` +
    `(${byStatus.DEPLOYED} DEPLOYED, ${byStatus.BLOCKED} BLOCKED), ` +
    `${health.publishedUrls.total} published URLs`,
);
