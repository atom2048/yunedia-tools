#!/usr/bin/env node
// Generates per-locale page wrappers for the Phase 7 locales by mirroring
// each app's existing src/pages/**/ja/** wrappers, replacing locale="ja"
// with the target locale. English stays at the root; Japanese wrappers are
// hand-maintained; the generated wrappers are committed like the ja ones.
// Usage: node scripts/gen-locale-pages.mjs [--check]
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

const LOCALES = ["es", "fr", "de", "pt-BR", "ko", "zh-Hans", "zh-Hant", "hi", "ar", "id"];
const checkOnly = process.argv.includes("--check");

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (entry.name.endsWith(".astro")) out.push(full);
  }
  return out;
}

const apps = readdirSync("apps", { withFileTypes: true })
  .filter((e) => e.isDirectory())
  .map((e) => e.name);

let created = 0;
let stale = 0;
for (const app of apps) {
  const pagesDir = join("apps", app, "src", "pages");
  if (!existsSync(pagesDir)) continue;
  const jaFiles = walk(pagesDir).filter((f) =>
    relative(pagesDir, f).split("/").includes("ja"),
  );
  for (const jaFile of jaFiles) {
    const rel = relative(pagesDir, jaFile);
    const parts = rel.split("/");
    const jaIdx = parts.indexOf("ja");
    const content = readFileSync(jaFile, "utf8");
    if (!content.includes('locale="ja"')) {
      console.error(`wrapper without locale="ja": ${jaFile}`);
      stale++;
      continue;
    }
    for (const locale of LOCALES) {
      const targetParts = [...parts];
      targetParts[jaIdx] = locale;
      const target = join(pagesDir, ...targetParts);
      const expected = content.replaceAll('locale="ja"', `locale="${locale}"`);
      if (existsSync(target)) {
        if (readFileSync(target, "utf8") !== expected) {
          console.error(`out of date: ${target}`);
          stale++;
        }
        continue;
      }
      if (checkOnly) {
        console.error(`missing: ${target}`);
        stale++;
        continue;
      }
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, expected);
      created++;
    }
  }
}
console.log(`gen-locale-pages: created ${created}, problems ${stale}`);
process.exit(stale > 0 ? 1 : 0);
