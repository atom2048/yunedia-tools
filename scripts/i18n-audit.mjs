#!/usr/bin/env node
/**
 * i18n completeness audit (Phase R3).
 *
 * Verifies, without running the apps:
 *  1. Source dictionaries — every locale-keyed object literal in
 *     apps/*\/src and packages/*\/src carries the same first-level keys
 *     in every locale as it does in English (and the same array lengths
 *     for list-valued entries such as howto/faq). Objects completed by
 *     a spread (e.g. ...(PAGE_EXTRA[id] ?? {})) are excused from the
 *     missing-locale check; their overlays are audited as JSON below.
 *  2. packages/i18n — the twelve per-locale `Dict` consts share one
 *     key set.
 *  3. Translation overlays — .i18n-work/batch*-result.json (registry
 *     names/descriptions), .i18n-work/categories.json and
 *     apps/visual/.i18n-work/result-<locale>.json carry every key of
 *     their source in every locale.
 *
 * Usage: node scripts/i18n-audit.mjs [--json]
 * Exit code 1 when any gap is found.
 */
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const LOCALES = ["en", "ja", "es", "fr", "de", "pt-BR", "ko", "zh-Hans", "zh-Hant", "hi", "ar", "id"];
const OVERLAY_LOCALES = LOCALES.filter((l) => l !== "en" && l !== "ja");
const problems = [];
const notes = [];

/**
 * Justified exemptions — data tables that are not parallel translations.
 * Each entry names the exact file and finding kind it excuses.
 */
const EXEMPTIONS = [
  {
    file: "apps/portal/src/lib/search-synonyms.ts",
    kind: "length-mismatch",
    why: "per-language synonym inventories for search; counts differ by design",
  },
  {
    file: "packages/engine/src/language.ts",
    kind: "missing-locales",
    why: "STOPWORDS is keyed by language-detection codes (en/es/fr/de/it/pt), not UI locales",
  },
  {
    file: "apps/portal/src/i18n/content.ts",
    kind: "missing-locales",
    missing: ["en", "ja"],
    why: "notFoundLines is Partial<Record<Locale>> by design: the 404 page keeps its en/ja blocks and adds one line per other locale",
  },
  {
    file: "packages/tool-registry/src/keywords-i18n.ts",
    kind: "missing-locales",
    missing: ["en", "ja"],
    why: "Phase G6 keyword overlay by design: en/ja keywords live in keywordsMap (tool-registry index.ts); this file adds only the other ten locales and is merged over the base at registry construction",
  },
];
function exempt(p) {
  return EXEMPTIONS.some(
    (e) =>
      e.file === p.file &&
      e.kind === p.kind &&
      (e.missing === undefined || JSON.stringify(e.missing) === JSON.stringify(p.missing)),
  );
}

/* ---------------- generic source scanning ---------------- */

/** Skip a string starting at i (quote char at i); returns index past it. */
function skipString(src, i) {
  const q = src[i];
  if (q === "`") {
    i++;
    while (i < src.length) {
      if (src[i] === "\\") { i += 2; continue; }
      if (src[i] === "`") return i + 1;
      if (src[i] === "$" && src[i + 1] === "{") {
        i = skipBalanced(src, i + 1);
        continue;
      }
      i++;
    }
    return i;
  }
  i++;
  while (i < src.length) {
    if (src[i] === "\\") { i += 2; continue; }
    if (src[i] === q) return i + 1;
    if (src[i] === "\n" && q !== "`") return i; // unterminated; bail
    i++;
  }
  return i;
}

/** Skip a // or /* comment starting at i; returns index past it. */
function skipComment(src, i) {
  if (src[i + 1] === "/") {
    const nl = src.indexOf("\n", i);
    return nl === -1 ? src.length : nl + 1;
  }
  const end = src.indexOf("*/", i + 2);
  return end === -1 ? src.length : end + 2;
}

/** Given src[i] === '{' or '[', return index just past the matching close. */
function skipBalanced(src, i) {
  const open = src[i];
  const close = open === "{" ? "}" : "]";
  let depth = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === '"' || ch === "'" || ch === "`") { i = skipString(src, i); continue; }
    if (ch === "/" && (src[i + 1] === "/" || src[i + 1] === "*")) { i = skipComment(src, i); continue; }
    if (ch === open) depth++;
    else if (ch === close) { depth--; if (depth === 0) return i + 1; }
    i++;
  }
  return i;
}

/** Split the inside of a balanced span into top-level comma-separated parts. */
function splitTopLevel(inner) {
  const parts = [];
  let depth = 0;
  let start = 0;
  let i = 0;
  while (i < inner.length) {
    const ch = inner[i];
    if (ch === '"' || ch === "'" || ch === "`") { i = skipString(inner, i); continue; }
    if (ch === "/" && (inner[i + 1] === "/" || inner[i + 1] === "*")) { i = skipComment(inner, i); continue; }
    if (ch === "{" || ch === "[" || ch === "(") depth++;
    else if (ch === "}" || ch === "]" || ch === ")") depth--;
    else if (ch === "," && depth === 0) {
      parts.push(inner.slice(start, i));
      start = i + 1;
    }
    i++;
  }
  const tail = inner.slice(start).trim();
  if (tail) parts.push(inner.slice(start));
  return parts;
}

/** Parse an object literal's top-level entries: [{key, valueText}] */
function objectEntries(objText) {
  const inner = objText.slice(1, -1);
  const entries = [];
  for (const part of splitTopLevel(inner)) {
    const m = part.match(/^\s*(?:([A-Za-z_$][\w$-]*)|"([^"]*)"|'([^']*)')\s*:/);
    if (m) entries.push({ key: m[1] ?? m[2] ?? m[3], valueText: part.slice(m[0].length).trim() });
    else if (part.trim().startsWith("...")) entries.push({ key: "...spread", valueText: part.trim() });
    else {
      const sh = part.trim().match(/^([A-Za-z_$][\w$]*)$/);
      if (sh) entries.push({ key: sh[1], valueText: sh[1], shorthand: true });
    }
  }
  return entries;
}

function arrayLength(arrText) {
  const inner = arrText.slice(1, -1).trim();
  if (!inner) return 0;
  return splitTopLevel(inner).length;
}

/** Find every balanced {...} span in the file (outermost-first). */
function allObjectSpans(src) {
  const spans = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === '"' || ch === "'" || ch === "`") { i = skipString(src, i); continue; }
    if (ch === "/" && (src[i + 1] === "/" || src[i + 1] === "*")) { i = skipComment(src, i); continue; }
    if (ch === "{") {
      const end = skipBalanced(src, i);
      spans.push([i, end]);
      i++; // also descend, nested dicts matter (e.g. content inside other objects)
      continue;
    }
    i++;
  }
  return spans;
}

/** Summarize a locale entry's value: {kind, keys?, lengths?} */
function summarizeValue(vt) {
  if (vt.startsWith("{")) {
    const keys = {};
    for (const e of objectEntries(vt)) {
      if (e.key === "...spread") continue;
      keys[e.key] = e.valueText.startsWith("[") ? `array:${arrayLength(e.valueText)}` : "v";
    }
    return { kind: "object", keys };
  }
  if (vt.startsWith("[")) return { kind: `array:${arrayLength(vt)}` };
  return { kind: "scalar" };
}

function auditLocaleDict(file, objText, at) {
  const entries = objectEntries(objText);
  const localeEntries = entries.filter((e) => LOCALES.includes(e.key));
  if (localeEntries.length < 3) return;
  const nonLocale = entries.filter((e) => !LOCALES.includes(e.key) && e.key !== "...spread");
  if (localeEntries.length / (localeEntries.length + nonLocale.length) < 0.6) return;
  const hasSpread = entries.some((e) => e.key === "...spread");
  const present = localeEntries.map((e) => e.key);
  const summaries = {};
  for (const e of localeEntries) summaries[e.key] = summarizeValue(e.valueText);

  if (!hasSpread) {
    const missing = LOCALES.filter((l) => !present.includes(l));
    if (missing.length) {
      const p = { file, at, kind: "missing-locales", missing };
      if (exempt(p)) notes.push(`${file}:${at} exempted missing-locales (${missing.join(",")})`);
      else problems.push(p);
      return; // key comparison is meaningless without all locales
    }
  }
  const base = summaries.en ?? summaries[present[0]];
  if (!base || base.kind !== "object") {
    // array/scalar-valued dict (e.g. howto: Record<Locale, string[]>):
    // compare array lengths across locales.
    for (const loc of present) {
      if (loc === "en") continue;
      const s = summaries[loc];
      if (s.kind !== base.kind) {
        const p = { file, at, kind: "length-mismatch", locale: loc, en: base.kind, got: s.kind };
        if (exempt(p)) notes.push(`${file}:${at} exempted length-mismatch (${loc})`);
        else problems.push(p);
      }
    }
    return;
  }
  for (const loc of present) {
    if (loc === "en") continue;
    const s = summaries[loc];
    if (s.kind !== "object") {
      problems.push({ file, at, kind: "shape-mismatch", locale: loc });
      continue;
    }
    const missingKeys = Object.keys(base.keys).filter((k) => !(k in s.keys));
    const extraKeys = Object.keys(s.keys).filter((k) => !(k in base.keys));
    if (missingKeys.length) problems.push({ file, at, kind: "missing-keys", locale: loc, keys: missingKeys });
    if (extraKeys.length) problems.push({ file, at, kind: "extra-keys", locale: loc, keys: extraKeys });
    for (const k of Object.keys(base.keys)) {
      if (k in s.keys && base.keys[k].startsWith("array:") && s.keys[k] !== base.keys[k]) {
        problems.push({ file, at, kind: "array-length", locale: loc, key: k, en: base.keys[k], got: s.keys[k] });
      }
    }
  }
}

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir)) {
    if (e === "node_modules" || e === "dist") continue;
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const SKIP_FILES = new Set([
  "packages/tool-registry/src/i18n-extra.ts", // generated; JSON sources audited instead
  "apps/visual/src/lib/i18n-extra.ts", // generated; JSON sources audited instead
  "packages/ui/src/recents-map.ts", // generated
]);
let dictsChecked = 0;
const sourceFiles = [
  ...walk(join(ROOT, "apps")),
  ...walk(join(ROOT, "packages")),
].filter((f) => /\.(ts|tsx|astro)$/.test(f) && !/\.test\.(ts|tsx)$/.test(f) && !SKIP_FILES.has(relative(ROOT, f)));

for (const file of sourceFiles) {
  const src = readFileSync(file, "utf8");
  const rel = relative(ROOT, file);
  const spans = allObjectSpans(src);
  for (const [start, end] of spans) {
    const text = src.slice(start, end);
    auditLocaleDict(rel, text, src.slice(0, start).split("\n").length);
    // count dicts that qualified
    const entries = objectEntries(text);
    const le = entries.filter((e) => LOCALES.includes(e.key));
    if (le.length >= 3 && le.length / Math.max(1, entries.length) >= 0.6) dictsChecked++;
  }
  // Assembly records: { en, ja, "pt-BR": ptBR, ... } referencing per-locale
  // consts declared in the same file — compare the resolved consts' keys.
  if (rel !== "packages/i18n/src/index.ts") {
    const consts = new Map();
    for (const m of src.matchAll(/(?:^|\n)\s*(?:export\s+)?const\s+([A-Za-z_$][\w$]*)\s*(?::[^=\n]+)?=\s*\{/g)) {
      const braceAt = m.index + m[0].length - 1;
      const end = skipBalanced(src, braceAt);
      consts.set(m[1], new Set(objectEntries(src.slice(braceAt, end)).map((e) => e.key)));
    }
    for (const [start, end] of spans) {
      const entries = objectEntries(src.slice(start, end));
      const localeRefs = entries.filter(
        (e) => LOCALES.includes(e.key) && /^[A-Za-z_$][\w$]*$/.test(e.valueText) && consts.has(e.valueText),
      );
      if (localeRefs.length < 3 || localeRefs.length / Math.max(1, entries.length) < 0.6) continue;
      const at = src.slice(0, start).split("\n").length;
      const enRef = localeRefs.find((e) => e.key === "en");
      if (!enRef) continue;
      const enKeys = consts.get(enRef.valueText);
      const present = new Set(localeRefs.map((e) => e.key));
      const missingLocales = LOCALES.filter((l) => !present.has(l));
      if (missingLocales.length) {
        problems.push({ file: rel, at, kind: "assembly-missing-locales", missing: missingLocales });
      }
      for (const e of localeRefs) {
        if (e.key === "en") continue;
        const keys = consts.get(e.valueText);
        const missing = [...enKeys].filter((k) => !keys.has(k));
        const extra = [...keys].filter((k) => !enKeys.has(k));
        if (missing.length) problems.push({ file: rel, at, kind: "assembly-missing-keys", locale: e.key, keys: missing });
        if (extra.length) problems.push({ file: rel, at, kind: "assembly-extra-keys", locale: e.key, keys: extra });
      }
    }
  }
}

/* ---------------- packages/i18n per-locale consts ---------------- */
{
  const file = "packages/i18n/src/index.ts";
  const src = readFileSync(join(ROOT, file), "utf8");
  const varToLocale = { en: "en", ja: "ja", es: "es", fr: "fr", de: "de", ptBR: "pt-BR", ko: "ko", zhHans: "zh-Hans", zhHant: "zh-Hant", hi: "hi", ar: "ar", idn: "id" };
  const keySets = {};
  for (const [varName, loc] of Object.entries(varToLocale)) {
    const m = src.match(new RegExp(`const ${varName}: Dict = \\{`));
    if (!m) { problems.push({ file, kind: "missing-dict-const", locale: loc }); continue; }
    const start = m.index + m[0].length - 1;
    const end = skipBalanced(src, start);
    keySets[loc] = new Set(objectEntries(src.slice(start, end)).map((e) => e.key));
  }
  const enKeys = keySets.en ?? new Set();
  for (const loc of LOCALES) {
    if (loc === "en" || !keySets[loc]) continue;
    const missing = [...enKeys].filter((k) => !keySets[loc].has(k));
    const extra = [...keySets[loc]].filter((k) => !enKeys.has(k));
    if (missing.length) problems.push({ file, kind: "missing-keys", locale: loc, keys: missing });
    if (extra.length) problems.push({ file, kind: "extra-keys", locale: loc, keys: extra });
  }
  notes.push(`packages/i18n: ${enKeys.size} keys in en`);
}

/* ---------------- JSON overlays ---------------- */
function checkJsonDict(label, obj, locales) {
  for (const [id, entry] of Object.entries(obj)) {
    for (const field of ["name", "description"]) {
      if (entry && typeof entry === "object" && field in entry) {
        const per = entry[field];
        for (const loc of locales) {
          if (!per[loc] || typeof per[loc] !== "string" || per[loc].trim() === "") {
            problems.push({ file: label, kind: "overlay-missing", id, field, locale: loc });
          }
        }
      }
    }
  }
}
for (const n of [1, 2, 3, 4]) {
  const label = `.i18n-work/batch${n}-result.json`;
  const data = JSON.parse(readFileSync(join(ROOT, label), "utf8"));
  checkJsonDict(label, data, OVERLAY_LOCALES);
  notes.push(`${label}: ${Object.keys(data).length} tools`);
}
{
  const label = ".i18n-work/categories.json";
  const data = JSON.parse(readFileSync(join(ROOT, label), "utf8"));
  for (const [id, per] of Object.entries(data)) {
    for (const loc of OVERLAY_LOCALES) {
      if (!per[loc]) problems.push({ file: label, kind: "overlay-missing", id, locale: loc });
    }
  }
  notes.push(`${label}: ${Object.keys(data).length} categories`);
}
/**
 * Visual-app overlay parity. The source JSON stores every string as an
 * {en, ja} leaf pair (scalar, or array for howto/faq); each result file
 * must carry the same path with a scalar, or an array of equal length.
 */
function leafPairs(value, prefix = "", out = new Map()) {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const ks = Object.keys(value);
    if (ks.length === 2 && ks.includes("en") && ks.includes("ja")) {
      const v = value.en;
      out.set(prefix, Array.isArray(v) ? `array:${v.length}` : "scalar");
      return out;
    }
    for (const [k, v] of Object.entries(value)) leafPairs(v, prefix ? `${prefix}.${k}` : k, out);
  }
  return out;
}
function getPath(obj, path) {
  return path.split(".").reduce((o, k) => (o && typeof o === "object" ? o[k] : undefined), obj);
}
{
  const dir = join(ROOT, "apps/visual/.i18n-work");
  if (existsSync(dir)) {
    const source = JSON.parse(readFileSync(join(dir, "source.json"), "utf8"));
    const leaves = leafPairs(source);
    for (const loc of OVERLAY_LOCALES) {
      const label = `apps/visual/.i18n-work/result-${loc}.json`;
      const f = join(dir, `result-${loc}.json`);
      if (!existsSync(f)) { problems.push({ file: label, kind: "overlay-file-missing" }); continue; }
      const data = JSON.parse(readFileSync(f, "utf8"));
      for (const [p, kind] of leaves) {
        const got = getPath(data, p);
        if (got === undefined) problems.push({ file: label, kind: "overlay-missing-path", path: p });
        else if (kind.startsWith("array:") && (!Array.isArray(got) || `array:${got.length}` !== kind)) {
          problems.push({ file: label, kind: "overlay-array-length", path: p, en: kind, got: Array.isArray(got) ? `array:${got.length}` : typeof got });
        } else if (kind === "scalar" && typeof got !== "string") {
          problems.push({ file: label, kind: "overlay-shape", path: p });
        }
      }
    }
    notes.push(`apps/visual/.i18n-work: ${leaves.size} leaf strings`);
  }
}

/* ---------------- report ---------------- */
if (process.argv.includes("--json")) {
  console.log(JSON.stringify({ dictsChecked, notes, problems }, null, 2));
} else {
  console.log(`i18n audit: ${dictsChecked} locale dictionaries checked in ${sourceFiles.length} source files`);
  for (const n of notes) console.log(`  ${n}`);
  if (problems.length === 0) {
    console.log("no gaps found");
  } else {
    console.log(`${problems.length} problem(s):`);
    for (const p of problems) console.log("  " + JSON.stringify(p));
  }
}
process.exit(problems.length ? 1 : 0);
