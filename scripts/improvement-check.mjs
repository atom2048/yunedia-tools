#!/usr/bin/env node
// Autonomous improvement loop — local runner (Phase T3).
//
// Runs the platform's existing verifications in sequence and writes a
// dated triage report to docs/improvement-reports/YYYY-MM-DD.md with
// pass/fail per check, deltas against the previous report, and a
// "needs human decision" section.
//
// REPORT-AND-PREPARE ONLY. This script never modifies source, never
// deploys, and never touches auth, billing, DNS, security settings or
// data. The commands it runs are read-only with respect to the repo:
// unit tests / typecheck / lint (no writes outside node_modules
// caches), the i18n audit and contract checker in --json mode, the
// performance budget check (reads dist/), the production audit
// (writes only /tmp/prod-audit.json) and an in-process search-quality
// measurement (the same imports scripts/gen-health.mjs uses, without
// writing health.json). The Playwright E2E suite is deliberately NOT
// part of the loop: it has never had a green run, and local execution
// cannot reach production through the development VM's proxy — the
// report states this instead of pretending to run it.
//
// Exit code: 0 when every check passes, 1 otherwise. The report is
// written either way. Re-running on the same day overwrites that day's
// report (the summary block of the previous same-day report is not
// used as a delta baseline; the newest earlier date is).
//
// Run: node scripts/improvement-check.mjs
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { register } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const reportsDir = path.join(repoRoot, "docs/improvement-reports");
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tokyo" }).format(new Date());

function run(command, args, { timeout = 20 * 60 * 1000 } = {}) {
  const res = spawnSync(command, args, {
    cwd: repoRoot,
    encoding: "utf8",
    maxBuffer: 256 * 1024 * 1024,
    timeout,
    env: { ...process.env },
  });
  return {
    code: res.status ?? (res.error ? 1 : 0),
    out: `${res.stdout ?? ""}\n${res.stderr ?? ""}`,
    error: res.error ? String(res.error) : null,
  };
}

const checks = [];
function record(name, ok, evidence, detail) {
  checks.push({ name, ok, evidence, ...(detail ? { detail } : {}) });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name} — ${evidence}`);
}

// --- 1. Unit tests -------------------------------------------------------------
{
  // --no-bail: one package's failure must not hide the remaining suites,
  // and the counts are parsed from each Vitest summary line (which reads
  // "Tests  3 failed | 174 passed (177)" when something fails).
  const r = run("pnpm", ["-r", "--no-bail", "test"]);
  let total = 0;
  let failed = 0;
  for (const m of r.out.matchAll(/Tests\s+([^\n]*)/g)) {
    const passed = m[1].match(/(\d+) passed/);
    const failedMatch = m[1].match(/(\d+) failed/);
    if (passed) total += Number(passed[1]);
    if (failedMatch) failed += Number(failedMatch[1]);
  }
  record(
    "unit-tests",
    r.code === 0 && failed === 0,
    `${total} tests passed${failed ? `, ${failed} failed` : ""} (pnpm -r --no-bail test, exit ${r.code})`,
  );
}

// --- 2. Typecheck ----------------------------------------------------------------
{
  const r = run("pnpm", ["-r", "typecheck"]);
  record("typecheck", r.code === 0, `pnpm -r typecheck exit ${r.code}`);
}

// --- 3. Lint ----------------------------------------------------------------------
{
  const r = run("pnpm", ["lint"]);
  const summary = r.out.match(/(\d+) errors?,\s*(\d+) warnings?/);
  record(
    "lint",
    r.code === 0,
    summary ? `${summary[1]} errors, ${summary[2]} warnings` : `pnpm lint exit ${r.code}`,
  );
}

// --- 4. i18n audit ------------------------------------------------------------------
let i18n = null;
{
  const r = run("node", ["scripts/i18n-audit.mjs", "--json"]);
  try {
    const parsed = JSON.parse(r.out.slice(r.out.indexOf("{")));
    i18n = { dicts: parsed.dictsChecked, problems: parsed.problems.length };
    record("i18n-audit", i18n.problems === 0, `${i18n.dicts} dictionaries checked, ${i18n.problems} problems`);
  } catch {
    record("i18n-audit", false, `could not parse i18n audit output (exit ${r.code})`);
  }
}

// --- 5. Contract drift ----------------------------------------------------------------
let contract = null;
{
  const r = run("node", ["scripts/check-contract.mjs", "--json"]);
  try {
    const parsed = JSON.parse(r.out.slice(r.out.indexOf("{")));
    contract = parsed;
    record(
      "contract-drift",
      parsed.ok,
      parsed.ok
        ? `no drift; IO ${parsed.coverage.ioDeclared}/${parsed.coverage.ioExpected}, spec docs ${parsed.coverage.specDocs.present}/${parsed.coverage.specDocs.required}, FAQ ${parsed.coverage.faq.withFaq}/${parsed.coverage.faq.deployed}`
        : `${parsed.failures.length} drift problem(s)`,
      parsed.failures.map((f) => `[${f.check}] ${f.msg}`),
    );
    for (const w of parsed.warnings) {
      console.log(`  warning [${w.check}] ${w.msg}`);
    }
  } catch {
    record("contract-drift", false, `could not parse contract checker output (exit ${r.code})`);
  }
}

// --- 6. Performance budgets ------------------------------------------------------------
{
  const r = run("python3", ["scripts/check-perf-budget.py"]);
  const passLine = r.out.split("\n").filter((l) => /PASS|FAIL/.test(l)).slice(-1)[0]?.trim();
  record("perf-budget", r.code === 0, passLine || `check-perf-budget.py exit ${r.code} (requires built apps in dist/)`);
}

// --- 7. Production audit ------------------------------------------------------------------
let audit = null;
{
  const r = run("python3", ["scripts/audit-production.py"], { timeout: 30 * 60 * 1000 });
  const m = r.out.match(/checked (\d+) pages; problems: (\d+)/);
  if (m) {
    audit = { checked: Number(m[1]), problems: Number(m[2]) };
    record("production-audit", audit.problems === 0, `${audit.checked} pages checked, ${audit.problems} problems`);
  } else {
    record("production-audit", false, `audit did not complete (exit ${r.code}) — network or script failure; see raw output tail: ${r.out.trim().split("\n").slice(-2).join(" | ")}`);
  }
}

// --- 8. Search quality (in-process, same method as gen-health) ------------------------------
let search = null;
{
  try {
    register("./ts-resolve-loader.mjs", import.meta.url);
    const { tools } = await import("../packages/tool-registry/src/index.ts");
    const { buildQualityCases } = await import("../apps/portal/src/lib/search-quality-cases.ts");
    const { searchTools } = await import("../apps/portal/src/lib/search.ts");
    const cases = buildQualityCases(tools);
    let top1 = 0;
    let top3 = 0;
    for (const c of cases) {
      const rank = searchTools(tools, c.query, c.locale).findIndex((tool) => tool.id === c.expect);
      if (rank === 0) top1++;
      if (rank >= 0 && rank < 3) top3++;
    }
    search = { cases: cases.length, top1, top3 };
    record("search-quality", top1 === cases.length, `${cases.length} cases, Top-1 ${top1}, Top-3 ${top3}`);
  } catch (err) {
    record("search-quality", false, `measurement failed: ${err.message}`);
  }
}

// --- Deltas vs the previous report ---------------------------------------------------------
function previousSummary() {
  if (!existsSync(reportsDir)) return null;
  const files = readdirSync(reportsDir)
    .filter((f) => /^\d{4}-\d{2}-\d{2}\.md$/.test(f) && f.slice(0, 10) < today)
    .sort();
  if (files.length === 0) return null;
  const text = readFileSync(path.join(reportsDir, files[files.length - 1]), "utf8");
  const m = text.match(/<!-- improvement-summary\n([\s\S]*?)\n-->/);
  if (!m) return null;
  try {
    return { date: files[files.length - 1].slice(0, 10), summary: JSON.parse(m[1]) };
  } catch {
    return null;
  }
}
const summary = {
  date: today,
  checks: Object.fromEntries(checks.map((c) => [c.name, c.ok])),
  metrics: {
    unitTests: checks.find((c) => c.name === "unit-tests")?.evidence ?? null,
    auditProblems: audit?.problems ?? null,
    auditChecked: audit?.checked ?? null,
    searchTop1: search ? `${search.top1}/${search.cases}` : null,
    i18nProblems: i18n?.problems ?? null,
    contractFailures: contract?.failures.length ?? null,
  },
};
const prev = previousSummary();
const deltaLines = [];
if (!prev) {
  deltaLines.push("First report from this loop — no earlier baseline exists, so no deltas are shown.");
} else {
  deltaLines.push(`Baseline: ${prev.date}.`);
  for (const c of checks) {
    const was = prev.summary.checks[c.name];
    if (was === undefined) deltaLines.push(`- ${c.name}: new check (no baseline).`);
    else if (was !== c.ok) deltaLines.push(`- ${c.name}: ${was ? "PASS" : "FAIL"} → ${c.ok ? "PASS" : "FAIL"} (changed).`);
  }
  const pm = prev.summary.metrics;
  const cm = summary.metrics;
  for (const key of Object.keys(cm)) {
    if (pm[key] !== undefined && pm[key] !== cm[key]) {
      deltaLines.push(`- metric ${key}: ${JSON.stringify(pm[key])} → ${JSON.stringify(cm[key])}.`);
    }
  }
  if (deltaLines.length === 1) deltaLines.push("- No changes in check results or headline metrics.");
}

// --- Needs human decision ---------------------------------------------------------------------
const decisions = [];
for (const c of checks) {
  if (!c.ok) decisions.push(`Fix or explicitly accept the failing check **${c.name}** (${c.evidence}).`);
}
if (contract) {
  for (const w of contract.warnings) {
    decisions.push(`Known warning from the contract checker — accept or fix: [${w.check}] ${w.msg}`);
  }
}
try {
  const blockedDoc = readFileSync(path.join(repoRoot, "docs/BLOCKED.md"), "utf8");
  for (const section of blockedDoc.split(/^## /m).slice(1)) {
    const id = section.trim().split(/\s+/)[0];
    const unblock = section.match(/- Unblock: ([\s\S]*?)$/);
    if (id && unblock) {
      decisions.push(`BLOCKED tool **${id}** stays blocked until the operator acts: ${unblock[1].replace(/\s+/g, " ").trim()}`);
    }
  }
} catch {
  decisions.push("docs/BLOCKED.md could not be read; BLOCKED-tool decisions are not listed.");
}
decisions.push(
  "CI/E2E: the GitHub workflows are registered but no green run exists yet (the corrected workflow files await the operator's replacement via the GitHub web UI). Only the operator can close this; this loop does not run the Playwright suite and does not claim its results.",
);

// --- Write the report ----------------------------------------------------------------------------
mkdirSync(reportsDir, { recursive: true });
const failed = checks.filter((c) => !c.ok);
const lines = [
  `# Improvement check — ${today}`,
  "",
  `Generated by \`scripts/improvement-check.mjs\` at ${new Date().toISOString()}.`,
  "Report-and-prepare only: this run modified no source, deployed nothing, and",
  "touched no auth, billing, DNS, security or data settings. It runs the",
  "platform's existing checks and records what they said.",
  "",
  `Result: **${failed.length === 0 ? "all checks passed" : `${failed.length} of ${checks.length} checks FAILED`}**.`,
  "",
  "## Checks",
  "",
  "| Check | Result | Evidence |",
  "|---|---|---|",
  ...checks.map((c) => `| ${c.name} | ${c.ok ? "PASS" : "FAIL"} | ${c.evidence} |`),
  "",
  "## Deltas vs the previous report",
  "",
  ...deltaLines,
  "",
];
const detailChecks = checks.filter((c) => c.detail?.length);
if (detailChecks.length) {
  lines.push("## Findings", "");
  for (const c of detailChecks) {
    lines.push(`### ${c.name}`, "", ...c.detail.map((d) => `- ${d}`), "");
  }
}
lines.push(
  "## Needs human decision",
  "",
  ...decisions.map((d) => `- ${d}`),
  "",
  "## Not covered by this loop",
  "",
  "- Playwright E2E (never run green; local execution cannot reach production",
  "  through the development VM's proxy — see docs/e2e-coverage.md).",
  "- Real-device verification: WebRTC transfers, on-device AI model inference,",
  "  offline behavior under a real network drop, Wake Lock, restart restore,",
  "  document-scan accuracy on real photographs (see docs/final-audit-3.0.md).",
  "- Anything behind an operator account: Search Console / Bing data,",
  "  Cloudflare billing page, AdSense (disabled until a real Publisher ID).",
  "",
  "<!-- improvement-summary",
  JSON.stringify(summary, null, 2),
  "-->",
  "",
);
const reportPath = path.join(reportsDir, `${today}.md`);
writeFileSync(reportPath, lines.join("\n"));
console.log(`\nwrote ${path.relative(repoRoot, reportPath)} — ${failed.length === 0 ? "all checks passed" : `${failed.length} check(s) failed`}`);
process.exit(failed.length === 0 ? 0 : 1);
