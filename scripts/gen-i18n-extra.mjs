#!/usr/bin/env node
// Regenerates packages/tool-registry/src/i18n-extra.ts from the translation
// JSONs in .i18n-work/ (batch*-result.json + categories.json).
import { readFileSync, writeFileSync } from "node:fs";

const names = {};
const descriptions = {};
for (const n of [1, 2, 3, 4]) {
  const data = JSON.parse(readFileSync(`.i18n-work/batch${n}-result.json`, "utf8"));
  for (const [id, entry] of Object.entries(data)) {
    names[id] = entry.name;
    descriptions[id] = entry.description;
  }
}
const categories = JSON.parse(readFileSync(".i18n-work/categories.json", "utf8"));

const header = `/**
 * Generated locale overlays for tool and category names/descriptions
 * (es, fr, de, pt-BR, ko, zh-Hans, zh-Hant, hi, ar, id).
 * Source JSONs live in .i18n-work/; regenerate with scripts/gen-i18n-extra.mjs.
 * This overlay covers catalog names and descriptions only. Tool guides
 * (how-to / notes / FAQ) are localized separately in the portal content
 * module (apps/portal/src/i18n/content.ts).
 */
import type { LocalizedText } from "./index.js";

type Overlay = Record<string, Partial<LocalizedText>>;
`;
const body =
  header +
  `\nexport const namesI18n: Overlay = ${JSON.stringify(names, null, 1)};\n` +
  `\nexport const descriptionsI18n: Overlay = ${JSON.stringify(descriptions, null, 1)};\n` +
  `\nexport const categoriesI18n: Overlay = ${JSON.stringify(categories, null, 1)};\n`;
writeFileSync("packages/tool-registry/src/i18n-extra.ts", body);
console.log(`wrote i18n-extra.ts: ${Object.keys(names).length} tools, ${Object.keys(categories).length} categories`);
