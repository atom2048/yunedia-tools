// Generates docs/IMPLEMENTATION_STATUS.md from the Tool Registry.
// Run: node scripts/gen-status.mjs
import { writeFileSync } from "node:fs";
import { register } from "node:module";

register("./ts-resolve-loader.mjs", import.meta.url);
const { categories, tools } = await import(
  "../packages/tool-registry/src/index.ts"
);

const counts = {};
for (const t of tools) counts[t.status] = (counts[t.status] ?? 0) + 1;

const lines = [];
lines.push("# Implementation Status");
lines.push("");
lines.push("Generated from `packages/tool-registry` by `scripts/gen-status.mjs`. Do not edit by hand.");
lines.push("");
lines.push(`Total tools: ${tools.length}`);
lines.push("");
lines.push("| Status | Count |");
lines.push("|---|---|");
for (const s of ["NOT_STARTED", "IN_PROGRESS", "IMPLEMENTED", "VERIFIED", "DEPLOYED", "BLOCKED"]) {
  lines.push(`| ${s} | ${counts[s] ?? 0} |`);
}
lines.push("");
for (const cat of categories) {
  const inCat = tools.filter((t) => t.category === cat.id);
  if (inCat.length === 0) continue;
  lines.push(`## ${cat.name.en} (Phase ${cat.phase})`);
  lines.push("");
  lines.push("| Tool | URL | Status | Test |");
  lines.push("|---|---|---|---|");
  for (const t of inCat) {
    const url = `https://${t.subdomain}.yunedia.com${t.path === "/" ? "/" : t.path}`;
    lines.push(`| ${t.name.en} | ${url} | ${t.status} | ${t.testStatus} |`);
  }
  lines.push("");
}
writeFileSync(new URL("../docs/IMPLEMENTATION_STATUS.md", import.meta.url), lines.join("\n"));
console.log(`wrote docs/IMPLEMENTATION_STATUS.md with ${tools.length} tools`);
