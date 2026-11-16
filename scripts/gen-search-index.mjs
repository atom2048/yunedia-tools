#!/usr/bin/env node
// Generates apps/portal/public/search-index.json from the Tool Registry.
// Run: node scripts/gen-search-index.mjs
//
// The portal command palette fetches this static file on first open and
// caches it in memory. URLs are locale-independent on purpose: entries
// carry subdomain + path and the palette builds the localized URL.
import { writeFileSync } from "node:fs";
import { register } from "node:module";

register("./ts-resolve-loader.mjs", import.meta.url);
const { categories, tools } = await import(
  "../packages/tool-registry/src/index.ts"
);

const AVAILABLE = new Set(["IMPLEMENTED", "VERIFIED", "DEPLOYED"]);

const categoryNames = Object.fromEntries(categories.map((c) => [c.id, c.name]));

const index = tools.map((t) => ({
  id: t.id,
  category: t.category,
  categoryName: categoryNames[t.category] ?? { en: t.category },
  subdomain: t.subdomain,
  path: t.path,
  name: t.name,
  description: t.description,
  ...(t.keywords ? { keywords: t.keywords } : {}),
  available: AVAILABLE.has(t.status),
  status: t.status,
}));

writeFileSync(
  new URL("../apps/portal/public/search-index.json", import.meta.url),
  JSON.stringify(index) + "\n",
);
console.log(`wrote search-index.json: ${index.length} tools`);
