#!/usr/bin/env node
// Tool Contract drift checker (Phase T1).
//
// Verifies that the Tool Registry, the Tool Contract
// (packages/tool-registry/src/contract.ts), the spec docs, the sitemap
// model, the generated portal search index, the E2E smoke list and the
// app sources all describe the same platform. Exits 1 with a readable
// report when anything has drifted; warnings (exit 0) cover gaps that
// are known and accepted, listed as such.
//
// Checks:
//   1. contract completeness — IO kinds for every implemented tool,
//      none for BLOCKED tools; related ids resolve; spec doc path
//      convention.
//   2. spec docs — docs/tools/<id>.md exists for every non-BLOCKED
//      tool; every BLOCKED tool has a docs/BLOCKED.md section; no
//      orphan spec docs (docs/tools/portal.md is the portal site's own
//      doc, whitelisted below). Also computes each spec's last
//      git-commit date (the contract's "updated" field).
//   3. sitemap model — every DEPLOYED tool is counted exactly once by
//      the sitemap rules (mirrored from scripts/gen-health.mjs); the
//      unlisted set is exactly the BLOCKED set; the two production
//      audit scripts' sitemap lists cover every app (this is the
//      guard for the Phase T finding that both omitted `video`); and
//      no app sitemap source hardcodes a tool list that disagrees
//      with the registry (the guard for the qr-wifi omission).
//   4. search index — apps/portal/public/search-index.json matches the
//      registry on ids, status, subdomain, path and category (the
//      Phase M2 stale-index incident, as a permanent check).
//   5. E2E smoke list — the DEPLOYED set the smoke spec will generate
//      from the search index equals the registry DEPLOYED set, and the
//      spec still reads the index.
//   6. permissions — an import-graph walk from each tool's page
//      components scans the reachable sources for permission APIs
//      (getUserMedia, SpeechRecognition, geolocation,
//      DeviceOrientation/MotionEvent) and compares the attributed set
//      with the registry's declared permissions, both directions.
//   7. FAQ presence — each DEPLOYED tool's page renders the shared FAQ
//      slot (warning only; the Workflow Studio page is the known gap).
//   8. testStatus honesty — a DEPLOYED tool whose free-text test
//      status still claims it is not deployed is drift.
//   9. service workers — the contract's SW app set matches the
//      apps/*/public/sw.js files actually present.
//
// Run: node scripts/check-contract.mjs [--json]
import { execSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { register } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

register("./ts-resolve-loader.mjs", import.meta.url);
const { tools, getTool } = await import(
  "../packages/tool-registry/src/index.ts"
);
const {
  toolContracts,
  getToolContract,
  contractCoverage,
  SUBDOMAIN_APP,
  SERVICE_WORKER_APPS,
} = await import("../packages/tool-registry/src/contract.ts");

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const readRepo = (rel) => readFileSync(path.join(repoRoot, rel), "utf8");
const repoPath = (rel) => path.join(repoRoot, rel);

const failures = [];
const warnings = [];
const fail = (check, msg) => failures.push({ check, msg });
const warn = (check, msg) => warnings.push({ check, msg });

const byId = new Map(tools.map((t) => [t.id, t]));
const DEPLOYED = tools.filter((t) => t.status === "DEPLOYED");
const BLOCKED = tools.filter((t) => t.status === "BLOCKED");

// ---------------------------------------------------------------------------
// 1. Contract completeness
// ---------------------------------------------------------------------------
if (toolContracts.length !== tools.length) {
  fail("contract", `contract has ${toolContracts.length} entries, registry has ${tools.length} tools`);
}
for (const t of tools) {
  const c = getToolContract(t.id);
  if (!c) {
    fail("contract", `${t.id}: no contract entry`);
    continue;
  }
  if (t.status === "BLOCKED") {
    if (c.inputs !== undefined || c.outputs !== undefined) {
      fail("contract", `${t.id}: BLOCKED tool must not declare IO kinds (nothing is implemented)`);
    }
    if (c.fileLimit !== undefined) {
      fail("contract", `${t.id}: BLOCKED tool must not declare a file limit`);
    }
  } else if (t.status !== "NOT_STARTED") {
    if (!c.inputs?.length || !c.outputs?.length) {
      fail("contract", `${t.id}: implemented tool must declare input/output kinds`);
    }
  }
  for (const rel of c.related) {
    if (!byId.has(rel)) fail("contract", `${t.id}: related tool "${rel}" does not exist`);
    if (rel === t.id) fail("contract", `${t.id}: related list contains itself`);
  }
  if (c.specDoc !== `docs/tools/${t.id}.md`) {
    fail("contract", `${t.id}: specDoc path ${c.specDoc} breaks the docs/tools/<id>.md convention`);
  }
}

// ---------------------------------------------------------------------------
// 2. Spec docs (+ last-commit dates = the contract's "updated" field)
// ---------------------------------------------------------------------------
const SPEC_DOC_WHITELIST = new Set(["portal"]); // the portal site's own doc
const specFiles = new Set(
  readdirSync(repoPath("docs/tools"))
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.slice(0, -3)),
);
for (const t of tools) {
  if (t.status === "BLOCKED") continue;
  if (!specFiles.has(t.id)) {
    fail("spec-docs", `${t.id}: missing spec doc docs/tools/${t.id}.md`);
  }
}
for (const name of specFiles) {
  if (!byId.has(name) && !SPEC_DOC_WHITELIST.has(name)) {
    fail("spec-docs", `docs/tools/${name}.md: no registry tool with this id (orphan spec doc)`);
  }
}
const blockedDoc = readRepo("docs/BLOCKED.md");
const blockedSections = new Set(
  blockedDoc.split(/^## /m).slice(1).map((s) => s.trim().split(/\s+/)[0]),
);
for (const t of BLOCKED) {
  if (!blockedSections.has(t.id)) {
    fail("spec-docs", `${t.id}: BLOCKED tool has no section in docs/BLOCKED.md`);
  }
}
const specUpdated = {};
try {
  const log = execSync(
    "git log --format=COMMIT%x20%cs --name-only -- docs/tools/ docs/BLOCKED.md",
    { cwd: repoRoot, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 },
  );
  let date = null;
  for (const line of log.split("\n")) {
    if (line.startsWith("COMMIT ")) date = line.slice(7).trim();
    else if (line.startsWith("docs/tools/") && line.endsWith(".md")) {
      const id = path.basename(line, ".md");
      if (specUpdated[id] === undefined && date) specUpdated[id] = date;
    }
  }
} catch {
  warn("spec-docs", "git history unavailable; spec 'updated' dates not computed");
}

// ---------------------------------------------------------------------------
// 3. Sitemap model (mirrors scripts/gen-health.mjs) + audit-script coverage
// ---------------------------------------------------------------------------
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
  video: ["video"],
};
// The contract's subdomain→app map must agree with this model.
for (const [app, subs] of Object.entries(APP_SUBDOMAINS)) {
  for (const sub of subs) {
    if (SUBDOMAIN_APP[sub] !== app) {
      fail("sitemap-model", `contract SUBDOMAIN_APP[${sub}] = ${SUBDOMAIN_APP[sub]}, model says ${app}`);
    }
  }
}
for (const sub of Object.keys(SUBDOMAIN_APP)) {
  if (sub === "tools") continue;
  if (!Object.values(APP_SUBDOMAINS).flat().includes(sub)) {
    fail("sitemap-model", `contract SUBDOMAIN_APP has "${sub}" but the sitemap model has no such subdomain`);
  }
}
const portalSitemapSrc = readRepo("apps/portal/src/pages/sitemap.xml.ts");
const availableMatch = portalSitemapSrc.match(/AVAILABLE = new Set\(\[([^\]]*)\]\)/);
const portalAvailable = new Set(
  availableMatch ? [...availableMatch[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]) : [],
);
if (!availableMatch) fail("sitemap-model", "could not parse AVAILABLE set from portal sitemap.xml.ts");

const counted = new Map(); // tool id -> where it is counted
for (const [app, subs] of Object.entries(APP_SUBDOMAINS)) {
  for (const sub of subs) {
    for (const t of tools.filter((x) => x.subdomain === sub)) {
      if (app === "finance" && t.status === "BLOCKED") continue;
      counted.set(t.id, `app sitemap (${sub})`);
    }
  }
}
for (const t of tools) {
  if (t.subdomain === "tools" && portalAvailable.has(t.status)) {
    counted.set(t.id, "portal sitemap");
  }
}
for (const t of DEPLOYED) {
  if (!counted.has(t.id)) fail("sitemap-model", `${t.id}: DEPLOYED but counted in no sitemap`);
}
const unlisted = tools.filter((t) => t.subdomain !== "tools" && !counted.has(t.id)).map((t) => t.id);
for (const id of unlisted) {
  if (byId.get(id)?.status !== "BLOCKED") {
    fail("sitemap-model", `${id}: absent from every sitemap but status is ${byId.get(id)?.status}, not BLOCKED`);
  }
}
for (const t of BLOCKED) {
  if (counted.has(t.id)) fail("sitemap-model", `${t.id}: BLOCKED but counted in ${counted.get(t.id)}`);
}
// No app sitemap may hardcode a tool list that disagrees with the
// registry (the qr-wifi omission: apps/qr-text's sitemap listed 6 tools
// explicitly and the seventh shipped without ever being added).
for (const [app, subs] of Object.entries(APP_SUBDOMAINS)) {
  const sitemapFile = repoPath(`apps/${app}/src/pages/sitemap.xml.ts`);
  if (!existsSync(sitemapFile)) {
    fail("sitemap-model", `apps/${app}/src/pages/sitemap.xml.ts does not exist`);
    continue;
  }
  const src = readFileSync(sitemapFile, "utf8");
  const listMatch = src.match(/toolIds\s*=\s*\[([^\]]*)\]/);
  if (listMatch) {
    const listed = new Set([...listMatch[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]));
    const expected = new Set(
      tools.filter((t) => subs.includes(t.subdomain) && t.status !== "BLOCKED").map((t) => t.id),
    );
    for (const id of expected) {
      if (!listed.has(id)) fail("sitemap-model", `apps/${app} sitemap hardcodes its tool list and omits "${id}"`);
    }
    for (const id of listed) {
      if (!expected.has(id)) fail("sitemap-model", `apps/${app} sitemap hardcodes "${id}", which is not a non-BLOCKED tool on its subdomains`);
    }
  }
}
// The production audit scripts must fetch at least one sitemap per app,
// and audit-production.py's SUBDOMAIN_APP must know every subdomain.
for (const script of ["scripts/audit-production.py", "scripts/check-all-urls.py"]) {
  const src = readRepo(script);
  const listMatch = src.match(/SITEMAPS = \[([^\]]*)\]/);
  const listed = new Set(listMatch ? [...listMatch[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]) : []);
  if (!listed.has("tools")) fail("sitemap-model", `${script}: SITEMAPS lacks the portal ("tools")`);
  for (const [app, subs] of Object.entries(APP_SUBDOMAINS)) {
    if (!subs.some((s) => listed.has(s))) {
      fail("sitemap-model", `${script}: SITEMAPS covers no subdomain of app "${app}" — its pages escape the production audit`);
    }
  }
  if (script.endsWith("audit-production.py")) {
    const mapMatch = src.match(/SUBDOMAIN_APP = \{([\s\S]*?)\n\}/);
    const known = new Set(mapMatch ? [...mapMatch[1].matchAll(/"([^"]+)":/g)].map((m) => m[1]) : []);
    for (const sub of Object.keys(SUBDOMAIN_APP)) {
      if (!known.has(sub)) {
        fail("sitemap-model", `${script}: SUBDOMAIN_APP has no entry for "${sub}" (CSP profile checks would misclassify it)`);
      }
    }
  }
}

// ---------------------------------------------------------------------------
// 4. Search index vs registry
// ---------------------------------------------------------------------------
let searchIndex = null;
try {
  searchIndex = JSON.parse(readRepo("apps/portal/public/search-index.json"));
} catch {
  fail("search-index", "apps/portal/public/search-index.json is missing or invalid — run node scripts/gen-search-index.mjs");
}
if (searchIndex) {
  const indexById = new Map(searchIndex.map((e) => [e.id, e]));
  if (indexById.size !== tools.length) {
    fail("search-index", `search index has ${indexById.size} entries, registry has ${tools.length} tools`);
  }
  for (const t of tools) {
    const e = indexById.get(t.id);
    if (!e) {
      fail("search-index", `${t.id}: missing from the search index (stale generation?)`);
      continue;
    }
    for (const field of ["status", "subdomain", "path", "category"]) {
      if (e[field] !== t[field]) {
        fail("search-index", `${t.id}: search index ${field} = ${JSON.stringify(e[field])}, registry says ${JSON.stringify(t[field])}`);
      }
    }
  }
  for (const id of indexById.keys()) {
    if (!byId.has(id)) fail("search-index", `search index contains unknown tool "${id}"`);
  }

  // -------------------------------------------------------------------------
  // 5. E2E smoke list (generated by the smoke spec from the search index)
  // -------------------------------------------------------------------------
  const smokeIds = searchIndex.filter((e) => e.status === "DEPLOYED").map((e) => e.id).sort();
  const registryDeployed = DEPLOYED.map((t) => t.id).sort();
  if (JSON.stringify(smokeIds) !== JSON.stringify(registryDeployed)) {
    fail(
      "e2e-smoke",
      `smoke list from the search index (${smokeIds.length}) != registry DEPLOYED set (${registryDeployed.length}): ` +
        `only in index: [${smokeIds.filter((i) => !registryDeployed.includes(i))}], ` +
        `only in registry: [${registryDeployed.filter((i) => !smokeIds.includes(i))}]`,
    );
  }
  const smokeSpec = readRepo("tests/e2e/tools-smoke.spec.ts");
  if (!smokeSpec.includes("search-index.json")) {
    fail("e2e-smoke", "tests/e2e/tools-smoke.spec.ts no longer reads the search index — the smoke list source changed without updating this checker");
  }
}

// ---------------------------------------------------------------------------
// 6. Permissions: import-graph walk from each tool's page components
// ---------------------------------------------------------------------------
const SRC_EXTS = [".astro", ".tsx", ".ts", ".js", ".mjs"];
const fileCache = new Map();
function readCached(abs) {
  if (!fileCache.has(abs)) {
    try {
      fileCache.set(abs, readFileSync(abs, "utf8"));
    } catch {
      fileCache.set(abs, null);
    }
  }
  return fileCache.get(abs);
}
function* walkSourceFiles(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walkSourceFiles(p);
    else if (SRC_EXTS.includes(path.extname(entry.name))) yield p;
  }
}
// Root page files per tool: any app source file that names the tool.
const pageRoots = new Map(); // tool id -> Set<abs path>
for (const appDir of readdirSync(repoPath("apps"))) {
  const srcDir = repoPath(`apps/${appDir}/src`);
  if (!existsSync(srcDir)) continue;
  for (const file of walkSourceFiles(srcDir)) {
    const src = readCached(file);
    if (!src || !src.includes("getTool(")) continue;
    for (const m of src.matchAll(/getTool\("([a-z0-9-]+)"\)/g)) {
      if (!pageRoots.has(m[1])) pageRoots.set(m[1], new Set());
      pageRoots.get(m[1]).add(file);
    }
  }
}
function resolveImport(spec, fromFile) {
  let base = null;
  if (spec.startsWith(".")) {
    base = path.resolve(path.dirname(fromFile), spec);
  } else if (spec.startsWith("@yunedia/")) {
    const rest = spec.slice("@yunedia/".length);
    const [pkg, ...tail] = rest.split("/");
    base = repoPath(path.join("packages", pkg, "src", ...tail));
  } else {
    return null; // bare dependency or framework import: stop
  }
  const candidates = [
    base,
    ...SRC_EXTS.map((e) => base + e),
    ...SRC_EXTS.map((e) => path.join(base, `index${e}`)),
  ];
  for (const c of candidates) if (existsSync(c) && !c.endsWith(".map")) return c;
  return null;
}
const API_PATTERNS = [
  { name: "geolocation", re: /navigator\.geolocation|\.geolocation\.(?:getCurrentPosition|watchPosition)/ },
  { name: "deviceorientation", re: /DeviceOrientationEvent/ },
  { name: "devicemotion", re: /DeviceMotionEvent/ },
  { name: "microphone", re: /SpeechRecognition/ },
  // Library-mediated camera access: @zxing/browser's video decode path
  // calls getUserMedia inside the library, so no getUserMedia call is
  // visible in our sources. Attributed explicitly here rather than
  // pretending the scan sees through node_modules.
  { name: "camera", re: /decodeFromVideoDevice|decodeFromVideoElement|BrowserQRCodeReader/ },
];
function scanFileForApis(abs) {
  const src = readCached(abs);
  if (!src) return [];
  const found = new Set();
  for (const m of src.matchAll(/getUserMedia\s*\(/g)) {
    const window = src.slice(m.index, m.index + 300);
    if (/audio\s*:\s*true/.test(window)) found.add("microphone");
    if (/video\s*:\s*true/.test(window)) found.add("camera");
    if (!/audio\s*:\s*true/.test(window) && !/video\s*:\s*true/.test(window)) {
      found.add("unknown-media");
    }
  }
  for (const p of API_PATTERNS) if (p.re.test(src)) found.add(p.name);
  return [...found];
}
function attributedPermissions(rootFiles) {
  const visited = new Set();
  const queue = [...rootFiles].map((f) => ({ file: f, depth: 0 }));
  const found = new Map(); // permission -> example file
  while (queue.length) {
    const { file, depth } = queue.shift();
    if (visited.has(file)) continue;
    visited.add(file);
    for (const perm of scanFileForApis(file)) {
      if (!found.has(perm)) found.set(perm, file);
    }
    if (depth >= 8) continue;
    const src = readCached(file);
    if (!src) continue;
    for (const m of src.matchAll(/(?:from\s+|import\s*\(?\s*)["']([^"']+)["']/g)) {
      const resolved = resolveImport(m[1], file);
      if (resolved && !visited.has(resolved)) queue.push({ file: resolved, depth: depth + 1 });
    }
  }
  return found;
}
for (const t of DEPLOYED) {
  const roots = pageRoots.get(t.id);
  if (!roots || roots.size === 0) {
    fail("permissions", `${t.id}: no page component found (no getTool("${t.id}") in any app source)`);
    continue;
  }
  const found = attributedPermissions(roots);
  if (found.has("unknown-media")) {
    warn("permissions", `${t.id}: getUserMedia call whose constraints could not be attributed (${path.relative(repoRoot, found.get("unknown-media"))})`);
    found.delete("unknown-media");
  }
  const declared = new Set(t.permissions);
  for (const perm of found.keys()) {
    if (!declared.has(perm)) {
      fail("permissions", `${t.id}: code uses "${perm}" (e.g. ${path.relative(repoRoot, found.get(perm))}) but the registry declares [${[...declared]}]`);
    }
  }
  for (const perm of declared) {
    if (!found.has(perm)) {
      fail("permissions", `${t.id}: registry declares "${perm}" but no reachable source uses it`);
    }
  }
}

// ---------------------------------------------------------------------------
// 7. FAQ presence (warning only) + page existence already proven above
// ---------------------------------------------------------------------------
const faqMissing = [];
for (const t of DEPLOYED) {
  const roots = pageRoots.get(t.id);
  if (!roots) continue;
  const hasFaq = [...roots].some((f) => (readCached(f) ?? "").includes('slot="faq"'));
  if (!hasFaq) faqMissing.push(t.id);
}
for (const id of faqMissing) {
  warn("faq", `${id}: page renders no FAQ slot (known gap for "workspace"; anything else is new)`);
}

// ---------------------------------------------------------------------------
// 8. testStatus honesty
// ---------------------------------------------------------------------------
for (const t of DEPLOYED) {
  if (/not yet deployed|not deployed|stay IMPLEMENTED/i.test(t.testStatus)) {
    fail("test-status", `${t.id}: status is DEPLOYED but testStatus still says "${t.testStatus.match(/[^;]*?(not yet deployed|not deployed|stay IMPLEMENTED)[^;]*/i)?.[0]?.trim()}"`);
  }
}

// ---------------------------------------------------------------------------
// 9. Service-worker apps: contract set vs the tree
// ---------------------------------------------------------------------------
const actualSwApps = new Set(
  readdirSync(repoPath("apps")).filter((app) => existsSync(repoPath(`apps/${app}/public/sw.js`))),
);
for (const app of SERVICE_WORKER_APPS) {
  if (!actualSwApps.has(app)) fail("offline", `contract lists "${app}" as a service-worker app but apps/${app}/public/sw.js does not exist`);
}
for (const app of actualSwApps) {
  if (!SERVICE_WORKER_APPS.has(app)) fail("offline", `apps/${app}/public/sw.js exists but the contract's SERVICE_WORKER_APPS does not list "${app}"`);
}

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------
const coverage = {
  ...contractCoverage(),
  specDocs: {
    present: tools.filter((t) => t.status !== "BLOCKED" && specFiles.has(t.id)).length,
    required: tools.filter((t) => t.status !== "BLOCKED").length,
  },
  faq: { withFaq: DEPLOYED.length - faqMissing.length, deployed: DEPLOYED.length, missing: faqMissing },
  permissionsAttributed: DEPLOYED.filter((t) => pageRoots.has(t.id)).length,
};
const result = {
  ok: failures.length === 0,
  tools: tools.length,
  deployed: DEPLOYED.length,
  blocked: BLOCKED.length,
  coverage,
  specUpdated,
  failures,
  warnings,
};
if (process.argv.includes("--json")) {
  console.log(JSON.stringify(result, null, 2));
} else {
  console.log(`Tool contract drift check — ${tools.length} tools (${DEPLOYED.length} DEPLOYED, ${BLOCKED.length} BLOCKED)`);
  console.log(
    `coverage: IO kinds ${coverage.ioDeclared}/${coverage.ioExpected}, spec docs ${coverage.specDocs.present}/${coverage.specDocs.required}, ` +
      `FAQ ${coverage.faq.withFaq}/${coverage.faq.deployed}, file limits ${coverage.fileLimitsDeclared}, ` +
      `permission-bearing tools ${coverage.permissionsDeclared}, offline-capable ${coverage.offlineCapable}, related-linked ${coverage.relatedLinked}`,
  );
  for (const w of warnings) console.log(`  warning [${w.check}] ${w.msg}`);
  if (failures.length === 0) {
    console.log("no drift found");
  } else {
    console.log(`\nDRIFT — ${failures.length} problem(s):`);
    for (const f of failures) console.log(`  [${f.check}] ${f.msg}`);
  }
}
process.exit(failures.length === 0 ? 0 : 1);
