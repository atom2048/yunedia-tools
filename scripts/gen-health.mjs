#!/usr/bin/env node
// Generates apps/portal/src/data/health.json for the /status page
// (Product Health Dashboard) from real repository data only:
//   - tool counts by status, from the Tool Registry;
//   - the published URL count, computed with the same rules the
//     sitemap endpoints use (see below);
//   - the performance budgets, parsed from scripts/check-perf-budget.py
//     (budgets, not measurements);
//   - BLOCKED reasons, parsed from docs/BLOCKED.md;
//   - build metadata (generation time, git HEAD when available).
// Run: node scripts/gen-health.mjs
// Also runs automatically before every portal build (prebuild script).
import { execSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { register } from "node:module";

register("./ts-resolve-loader.mjs", import.meta.url);
const { tools, toolsBySubdomain } = await import(
  "../packages/tool-registry/src/index.ts"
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
//   * One sitemap per app, fetched once by the link checker. Most apps
//     list every tool on their subdomains (toolsBySubdomain); the
//     finance app excludes BLOCKED tools, and the notes / qr-text apps
//     name their tools explicitly — the subdomain groups below give the
//     same sets, because each of those tools is alone on its subdomain.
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
};
const countedIds = new Set();
let appToolCount = 0;
for (const [app, subdomains] of Object.entries(APP_SUBDOMAINS)) {
  for (const sub of subdomains) {
    for (const t of toolsBySubdomain(sub)) {
      // The finance sitemap excludes BLOCKED tools (no pages exist).
      if (app === "finance" && t.status === "BLOCKED") continue;
      countedIds.add(t.id);
      appToolCount++;
    }
  }
}
const unlistedToolIds = tools
  .filter((t) => t.subdomain !== "tools" && !countedIds.has(t.id))
  .map((t) => t.id);

const localeCount = releasedLocales.length;
const portalUrls = portalPaths * localeCount;
const toolUrls = appToolCount * localeCount;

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
    "Generated by scripts/gen-health.mjs from the Tool Registry, docs/BLOCKED.md and scripts/check-perf-budget.py. Do not edit by hand.",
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
  },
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
