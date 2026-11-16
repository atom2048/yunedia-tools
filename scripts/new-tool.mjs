#!/usr/bin/env node
// Tool scaffolding (Phase T2).
//
// Creates the starting artifacts for a new tool and nothing more:
//   1. a registry row in packages/tool-registry/src/index.ts, inserted
//      after the last row of the same category, with status
//      NOT_STARTED (the row is verified by importing the registry
//      before anything else is written);
//   2. a spec doc skeleton at docs/tools/<id>.md with the standard
//      sections every other spec doc uses;
//   3. an i18n stub at .i18n-work/scaffold-<id>.json in the batch
//      format scripts/gen-i18n-extra.mjs consumes — name/description
//      placeholders for the 10 overlay locales (en/ja live in the
//      registry row itself). The stub is NOT merged into the shipped
//      overlays: untranslated placeholders must never reach the
//      catalog. Translate it, merge it into a batch file, then run
//      gen-i18n-extra.mjs.
//   4. a wiring test stub at packages/tool-registry/src/<id>.test.ts
//      asserting the registry row, the contract entry and the spec
//      doc exist.
//
// The script refuses to overwrite anything: if the id is already
// registered or any target file exists, it aborts before writing.
//
// A NOT_STARTED row is not inert: app sitemaps list every non-BLOCKED
// registry tool on their subdomains, so a row without a page would
// publish a dead URL on the next deploy. Scaffold only when the
// implementation starts in the same change, and remove the row if the
// tool is abandoned before it ships.
//
// Usage:
//   node scripts/new-tool.mjs --id my-tool --name-en "My Tool" \
//     --name-ja "マイツール" --category dev --subdomain dev [--path /my-tool]
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { register } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const id = opt("id");
const nameEn = opt("name-en");
const nameJa = opt("name-ja");
const category = opt("category");
const subdomain = opt("subdomain");
const toolPath = opt("path") ?? (id ? `/${id}` : undefined);

function abort(msg) {
  console.error(`new-tool: ${msg}`);
  process.exit(1);
}
if (!id || !/^[a-z0-9][a-z0-9-]*$/.test(id)) abort("--id is required and must be kebab-case");
if (!nameEn) abort("--name-en is required");
if (!nameJa) abort("--name-ja is required");
if (!category) abort("--category is required");
if (!subdomain) abort("--subdomain is required");

register("./ts-resolve-loader.mjs", import.meta.url);
const { tools, categories } = await import("../packages/tool-registry/src/index.ts");
const { SUBDOMAIN_APP } = await import("../packages/tool-registry/src/contract.ts");

if (tools.some((t) => t.id === id)) abort(`tool "${id}" is already registered — refusing to overwrite`);
if (!categories.some((c) => c.id === category)) {
  abort(`unknown category "${category}" (known: ${categories.map((c) => c.id).join(", ")})`);
}
if (!(subdomain in SUBDOMAIN_APP) && subdomain !== "tools") {
  abort(`unknown subdomain "${subdomain}" (see SUBDOMAIN_APP in packages/tool-registry/src/contract.ts)`);
}

const specPath = path.join(repoRoot, `docs/tools/${id}.md`);
const i18nPath = path.join(repoRoot, `.i18n-work/scaffold-${id}.json`);
const testPath = path.join(repoRoot, `packages/tool-registry/src/${id}.test.ts`);
for (const p of [specPath, i18nPath, testPath]) {
  if (existsSync(p)) abort(`${path.relative(repoRoot, p)} already exists — refusing to overwrite`);
}

// --- 1. Registry row ---------------------------------------------------------
const indexPath = path.join(repoRoot, "packages/tool-registry/src/index.ts");
const indexSrc = readFileSync(indexPath, "utf8");
const rowLine = `  ["${id}", "${category}", "${subdomain}", "${toolPath}", ${JSON.stringify(nameEn)}, ${JSON.stringify(nameJa)}, C, N, false, "NOT_STARTED"],`;
const rowRe = new RegExp(`^.*\\["[a-z0-9-]+", "${category}",.*$`, "gm");
const matches = [...indexSrc.matchAll(rowRe)];
if (matches.length === 0) abort(`no existing rows for category "${category}" to anchor the insertion`);
const last = matches[matches.length - 1];
const insertAt = last.index + last[0].length;
const newIndexSrc = indexSrc.slice(0, insertAt) + "\n" + rowLine + indexSrc.slice(insertAt);
writeFileSync(indexPath, newIndexSrc);

// Verify the edit by importing the registry fresh (cache-busting query).
try {
  const fresh = await import(`../packages/tool-registry/src/index.ts?scaffold=${Date.now()}`);
  const created = fresh.getTool(id);
  if (!created || created.status !== "NOT_STARTED") {
    throw new Error("inserted row not found after import");
  }
} catch (err) {
  writeFileSync(indexPath, indexSrc); // roll back the registry edit
  abort(`registry edit failed verification (${err.message}); index.ts was restored and nothing else was written`);
}

// --- 2. Spec doc skeleton ------------------------------------------------------
const site = `https://${subdomain}.yunedia.com`;
writeFileSync(
  specPath,
  `# ${nameEn}

- **URL**: ${site}${toolPath === "/" ? "/" : toolPath + ""} (ja: /ja${toolPath === "/" ? "/" : toolPath})
- **Purpose**: TODO — one paragraph: what the tool does, for whom, and what makes it different from the closest existing tool.
- **Inputs**: TODO — every input, its format and its limits.
- **Processing**: TODO — the libraries/functions used and where the logic lives (pure, unit-tested helpers first).
- **Limits**: TODO — enforced caps (file size, counts, lengths) with the enforcing constant named, or "none enforced".
- **Storage**: TODO — one of the registry storage kinds, and why; remember the persistence rules in AGENTS.md (never persist credentials, file bodies, camera/mic data, location, health measurements).
- **Privacy**: TODO — what leaves the device, if anything (model downloads, API calls), stated exactly as the page will state it.
- **Ads**: TODO — registry \`ads\` flag and the reason (sensitive/fullscreen/recording pages stay false).

\`\`\`mermaid
flowchart LR
  A[Input] --> B[Processing]
  B --> C[Result]
\`\`\`
`,
);

// --- 3. i18n stub ---------------------------------------------------------------
const OVERLAY_LOCALES = ["es", "fr", "de", "pt-BR", "ko", "zh-Hans", "zh-Hant", "hi", "ar", "id"];
const stub = {
  [id]: {
    name: Object.fromEntries(OVERLAY_LOCALES.map((l) => [l, `TODO(${l}): ${nameEn}`])),
    description: Object.fromEntries(
      OVERLAY_LOCALES.map((l) => [l, `TODO(${l}): one-line factual description of ${nameEn}`]),
    ),
  },
};
writeFileSync(i18nPath, JSON.stringify(stub, null, 2) + "\n");

// --- 4. Wiring test stub ---------------------------------------------------------
writeFileSync(
  testPath,
  `import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { getTool } from "./index.js";
import { getToolContract } from "./contract.js";

// Wiring stub generated by scripts/new-tool.mjs for "${id}".
// It asserts the scaffold landed; extend it with real behavior tests
// in the package that owns the tool's logic when implementation starts.
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

describe("${id} wiring", () => {
  it("is registered", () => {
    const tool = getTool("${id}");
    expect(tool).toBeDefined();
    expect(tool!.category).toBe("${category}");
    expect(tool!.subdomain).toBe("${subdomain}");
  });
  it("has a contract entry pointing at its spec doc", () => {
    const contract = getToolContract("${id}");
    expect(contract).toBeDefined();
    expect(contract!.specDoc).toBe("docs/tools/${id}.md");
  });
  it("has a spec doc with the standard sections", () => {
    const spec = path.join(repoRoot, "docs/tools/${id}.md");
    expect(existsSync(spec)).toBe(true);
    const text = readFileSync(spec, "utf8");
    for (const section of ["Purpose", "Inputs", "Processing", "Storage", "Privacy"]) {
      expect(text).toContain(section);
    }
  });
});
`,
);

console.log(`scaffolded "${id}":`);
console.log(`  registry row inserted in packages/tool-registry/src/index.ts (status NOT_STARTED)`);
console.log(`  spec doc skeleton: docs/tools/${id}.md`);
console.log(`  i18n stub (untranslated, NOT merged): .i18n-work/scaffold-${id}.json`);
console.log(`  wiring test stub: packages/tool-registry/src/${id}.test.ts`);
console.log("next steps: implement the page in the owning app, fill the spec doc,");
console.log("declare IO kinds in contract.ts, translate the i18n stub, then flip");
console.log("the registry status through IMPLEMENTED -> VERIFIED -> DEPLOYED,");
console.log("re-running scripts/gen-status.mjs, gen-search-index.mjs and gen-health.mjs.");
