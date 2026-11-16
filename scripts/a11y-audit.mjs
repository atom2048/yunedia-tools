// Local accessibility audit (Phase P3): runs axe-core against locally
// built dist/ output for a representative page of every app, in light
// and dark themes, and reports WCAG 2.x A/AA violations grouped by rule.
//
// Why local dists: Playwright/Chromium in the dev VM cannot reach
// production (proxy), and axe must run in a real browser. The dists are
// the exact bytes that deploy, so findings transfer; the doc
// (docs/accessibility.md) records what this does NOT cover.
//
// Usage:
//   node scripts/a11y-audit.mjs [--json out.json] [--summary docs/a11y-summary.json] [--app portal] [--theme light|dark|both]
//
// Requires axe-core (root devDependency) and a prior `pnpm -r build`.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { serveDist } from "./local-dist-server.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { chromium } = await import(
  join(root, "node_modules/.pnpm/playwright-core@1.65.1/node_modules/playwright-core/index.mjs")
);
const axeSource = readFileSync(join(root, "node_modules/axe-core/axe.min.js"), "utf8");

// One representative page per app (the app's flagship tool), plus the
// four portal pages the phase brief names explicitly.
export const AUDIT_PAGES = [
  { app: "portal", path: "/", label: "portal home" },
  { app: "portal", path: "/workspace/", label: "portal workspace" },
  { app: "portal", path: "/my/", label: "portal my" },
  { app: "portal", path: "/status/", label: "portal status" },
  { app: "ai", path: "/token-counter/", label: "ai token-counter" },
  { app: "calc", path: "/", label: "calc calculator" },
  { app: "dev", path: "/json/", label: "dev json" },
  { app: "finance", path: "/", label: "finance" },
  { app: "fun", path: "/random/", label: "fun random" },
  { app: "map", path: "/", label: "map" },
  { app: "media", path: "/pdf/", label: "media pdf" },
  { app: "notes", path: "/memo/", label: "notes memo" },
  { app: "qr-text", path: "/qr/", label: "qr-text qr" },
  { app: "schedule", path: "/", label: "schedule" },
  { app: "sensors", path: "/sound/", label: "sensors sound" },
  { app: "share", path: "/file/", label: "share file" },
  { app: "study", path: "/flashcards/", label: "study flashcards" },
  { app: "time", path: "/timer/", label: "time timer" },
  { app: "video", path: "/", label: "video hub" },
  { app: "visual", path: "/color/", label: "visual color" },
];

const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : null;
};
const onlyApp = opt("--app");
const themeArg = opt("--theme") ?? "both";
const themes = themeArg === "both" ? ["light", "dark"] : [themeArg];
const pages = AUDIT_PAGES.filter((p) => !onlyApp || p.app === onlyApp);

const servers = new Map();
async function originFor(app) {
  if (!servers.has(app)) servers.set(app, await serveDist(join(root, "apps", app, "dist")));
  return servers.get(app).origin;
}

const browser = await chromium.launch();
const results = [];
try {
  for (const theme of themes) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    // The pre-paint script in BaseLayout reads the prefs cookie first and
    // localStorage "yt-theme" as fallback; no cookie exists on 127.0.0.1,
    // so the init script pins the theme before first paint.
    await context.addInitScript((t) => {
      try {
        localStorage.setItem("yt-theme", t);
      } catch {
        /* storage unavailable */
      }
    }, theme);
    const page = await context.newPage();
    for (const entry of pages) {
      const origin = await originFor(entry.app);
      const url = origin + entry.path;
      try {
        await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
        await page.waitForTimeout(900);
      } catch (err) {
        results.push({ ...entry, theme, error: `navigation failed: ${err.message}` });
        continue;
      }
      const appliedTheme = await page.evaluate(() => document.documentElement.dataset.theme);
      await page.addScriptTag({ content: axeSource });
      const axeResult = await page.evaluate(async () => {
        const r = await window.axe.run(document, {
          runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
          resultTypes: ["violations", "incomplete"],
        });
        const slim = (list) =>
          list.map((v) => ({
            id: v.id,
            impact: v.impact,
            help: v.help,
            nodes: v.nodes.map((n) => ({ target: n.target.join(" "), html: (n.html ?? "").slice(0, 160) })),
          }));
        return { violations: slim(r.violations), incomplete: slim(r.incomplete) };
      });
      results.push({ ...entry, theme, appliedTheme, ...axeResult });
    }
    await context.close();
  }
} finally {
  await browser.close();
  for (const s of servers.values()) await s.close();
}

// Aggregate: rule -> { pages: Set, nodes: total } per theme.
function aggregate(list) {
  const byRule = new Map();
  let nodeTotal = 0;
  for (const r of list) {
    for (const v of r.violations ?? []) {
      const cur = byRule.get(v.id) ?? { impact: v.impact, pages: new Set(), nodes: 0 };
      cur.pages.add(r.label);
      cur.nodes += v.nodes.length;
      nodeTotal += v.nodes.length;
      byRule.set(v.id, cur);
    }
  }
  return { byRule, nodeTotal };
}

for (const theme of themes) {
  const list = results.filter((r) => r.theme === theme);
  const { byRule, nodeTotal } = aggregate(list);
  console.log(`\n=== theme: ${theme} — ${list.length} pages, ${nodeTotal} violation nodes ===`);
  for (const r of list) {
    if (r.error) console.log(`  ERROR ${r.label}: ${r.error}`);
    else if (r.appliedTheme !== theme) console.log(`  WARN ${r.label}: applied theme is ${r.appliedTheme}`);
  }
  if (byRule.size === 0) console.log("  no violations");
  for (const [id, v] of [...byRule.entries()].sort((a, b) => b[1].nodes - a[1].nodes)) {
    console.log(`  ${id} [${v.impact}] nodes=${v.nodes} pages=${v.pages.size}: ${[...v.pages].join(", ")}`);
  }
  const incompleteRules = new Map();
  for (const r of list) {
    for (const v of r.incomplete ?? []) {
      incompleteRules.set(v.id, (incompleteRules.get(v.id) ?? 0) + v.nodes.length);
    }
  }
  if (incompleteRules.size > 0) {
    console.log("  incomplete (needs manual review):");
    for (const [id, n] of [...incompleteRules.entries()].sort((a, b) => b[1] - a[1])) {
      console.log(`    ${id} nodes=${n}`);
    }
  }
}

if (opt("--json")) {
  const { writeFileSync } = await import("node:fs");
  writeFileSync(opt("--json"), JSON.stringify(results, null, 2));
  console.log(`\nwrote ${opt("--json")}`);
}

// Machine-readable summary for the /status page (Phase S3):
// scripts/gen-health.mjs copies these totals into health.json with
// this run's date, so the public page can show the audit result
// without the generator itself needing a browser. The full per-page
// detail stays in the --json output and docs/accessibility.md.
if (opt("--summary")) {
  const { writeFileSync } = await import("node:fs");
  let violationNodes = 0;
  let incompleteNodes = 0;
  const violationsByRule = {};
  for (const r of results) {
    for (const v of r.violations ?? []) {
      violationNodes += v.nodes.length;
      violationsByRule[v.id] = (violationsByRule[v.id] ?? 0) + v.nodes.length;
    }
    for (const v of r.incomplete ?? []) incompleteNodes += v.nodes.length;
  }
  const summary = {
    generatedAt: new Date().toISOString(),
    tool: "axe-core via scripts/a11y-audit.mjs (WCAG 2.0/2.1/2.2 A + AA tags), local built apps",
    checks: results.length,
    pages: [...new Set(results.map((r) => r.label))].length,
    themes: [...new Set(results.map((r) => r.theme))],
    errors: results
      .filter((r) => r.error)
      .map((r) => `${r.label} (${r.theme}): ${r.error}`),
    violationNodes,
    violationsByRule,
    incompleteNodes,
  };
  writeFileSync(opt("--summary"), JSON.stringify(summary, null, 2) + "\n");
  console.log(`\nwrote ${opt("--summary")}`);
}
