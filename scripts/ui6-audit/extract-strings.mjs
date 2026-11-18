#!/usr/bin/env node
/**
 * UI-6 audit extractor: dump every (file, line, keypath, locale, value)
 * string instance from locale dictionaries in the Yunedia Tools source,
 * plus the registry/visual JSON overlays. Output: JSONL on stdout.
 *
 * Patterns covered:
 *  A. Inline locale dicts: { en: {...}, ja: {...}, ... } object literals.
 *  B. Per-locale const objects in one file: const en = {...}, const ptBR = {...}
 *     (packages/i18n style), grouped when >=3 locale consts share >=50% keys.
 *  C. JSON overlays: .i18n-work/batch*-result.json + categories.json
 *     (values only; en counterparts come from the registry dump below),
 *     apps/visual/.i18n-work/result-<locale>.json vs source.json {en,ja} leaves.
 */
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = "/home/hatch/workspace/yunedia-tools";
const LOCALES = ["en", "ja", "es", "fr", "de", "pt-BR", "ko", "zh-Hans", "zh-Hant", "hi", "ar", "id"];

function skipString(src, i) {
  const q = src[i];
  if (q === "`") {
    i++;
    while (i < src.length) {
      if (src[i] === "\\") { i += 2; continue; }
      if (src[i] === "`") return i + 1;
      if (src[i] === "$" && src[i + 1] === "{") { i = skipBalanced(src, i + 1); continue; }
      i++;
    }
    return i;
  }
  i++;
  while (i < src.length) {
    if (src[i] === "\\") { i += 2; continue; }
    if (src[i] === q) return i + 1;
    if (src[i] === "\n" && q !== "`") return i;
    i++;
  }
  return i;
}
function skipComment(src, i) {
  if (src[i + 1] === "/") {
    const nl = src.indexOf("\n", i);
    return nl === -1 ? src.length : nl + 1;
  }
  const end = src.indexOf("*/", i + 2);
  return end === -1 ? src.length : end + 2;
}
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
function splitTopLevel(inner) {
  const parts = [];
  let depth = 0, start = 0, i = 0;
  while (i < inner.length) {
    const ch = inner[i];
    if (ch === '"' || ch === "'" || ch === "`") { i = skipString(inner, i); continue; }
    if (ch === "/" && (inner[i + 1] === "/" || inner[i + 1] === "*")) { i = skipComment(inner, i); continue; }
    if (ch === "{" || ch === "[" || ch === "(") depth++;
    else if (ch === "}" || ch === "]" || ch === ")") depth--;
    else if (ch === "," && depth === 0) { parts.push(inner.slice(start, i)); start = i + 1; }
    i++;
  }
  const tail = inner.slice(start).trim();
  if (tail) parts.push(inner.slice(start));
  return parts;
}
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
function allObjectSpans(src) {
  const spans = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === '"' || ch === "'" || ch === "`") { i = skipString(src, i); continue; }
    if (ch === "/" && (src[i + 1] === "/" || src[i + 1] === "*")) { i = skipComment(src, i); continue; }
    if (ch === "{") { const end = skipBalanced(src, i); spans.push([i, end]); i++; continue; }
    i++;
  }
  return spans;
}
function unquote(vt) {
  const q = vt[0];
  if (q !== '"' && q !== "'" && q !== "`") return null;
  const end = skipString(vt, 0);
  let body = vt.slice(1, end - 1);
  if (q === "`" && body.includes("${")) return null; // interpolated; skip
  try {
    return JSON.parse(`"${body.replace(/\\'/g, "'").replace(/"/g, '\\"').replace(/\\"/g, '"')}"`);
  } catch {
    return body
      .replace(/\\n/g, "\n").replace(/\\t/g, "\t")
      .replace(/\\'/g, "'").replace(/\\"/g, '"').replace(/\\\\/g, "\\");
  }
}

const out = [];
function emit(file, line, dict, keypath, locale, value) {
  out.push({ file, line, dict, keypath, locale, value });
}

/** Recursively emit string leaves of a locale entry value. */
function walkValue(file, line, dict, keypath, locale, vt, depth = 0) {
  if (depth > 4) return;
  const t = vt.trim();
  if (t.startsWith('"') || t.startsWith("'") || t.startsWith("`")) {
    const v = unquote(t);
    if (v !== null) emit(file, line, dict, keypath, locale, v);
    return;
  }
  if (t.startsWith("{")) {
    for (const e of objectEntries(t)) {
      if (e.key === "...spread" || e.shorthand) continue;
      walkValue(file, line, dict, keypath ? `${keypath}.${e.key}` : e.key, locale, e.valueText, depth + 1);
    }
    return;
  }
  if (t.startsWith("[")) {
    const inner = t.slice(1, -1).trim();
    if (!inner) return;
    splitTopLevel(inner).forEach((el, i) => {
      walkValue(file, line, dict, `${keypath}[${i}]`, locale, el, depth + 1);
    });
  }
}

function walk(dir, acc = []) {
  if (!existsSync(dir)) return acc;
  for (const e of readdirSync(dir)) {
    if (e === "node_modules" || e === "dist") continue;
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, acc);
    else acc.push(p);
  }
  return acc;
}

const SKIP_FILES = new Set([
  "packages/tool-registry/src/i18n-extra.ts",
  "apps/visual/src/lib/i18n-extra.ts",
  "packages/ui/src/recents-map.ts",
]);
const sourceFiles = [...walk(join(ROOT, "apps")), ...walk(join(ROOT, "packages"))].filter(
  (f) => /\.(ts|tsx|astro)$/.test(f) && !/\.test\.(ts|tsx)$/.test(f) && !SKIP_FILES.has(relative(ROOT, f)),
);

const VARMAP = { en: "en", ja: "ja", es: "es", fr: "fr", de: "de", ptBR: "pt-BR", pt: "pt-BR", ko: "ko", zhHans: "zh-Hans", zhHant: "zh-Hant", zh: "zh-Hans", hi: "hi", ar: "ar", idn: "id", ind: "id" };

for (const file of sourceFiles) {
  const src = readFileSync(file, "utf8");
  const rel = relative(ROOT, file);
  const spans = allObjectSpans(src);
  // Pattern A: inline locale dicts
  for (const [start, end] of spans) {
    const text = src.slice(start, end);
    const entries = objectEntries(text);
    const localeEntries = entries.filter((e) => LOCALES.includes(e.key));
    if (localeEntries.length < 3) continue;
    const nonLocale = entries.filter((e) => !LOCALES.includes(e.key) && e.key !== "...spread");
    if (localeEntries.length / (localeEntries.length + nonLocale.length) < 0.6) continue;
    const line = src.slice(0, start).split("\n").length;
    const dictId = `A@${line}`;
    for (const e of localeEntries) walkValue(rel, line, dictId, "", e.key, e.valueText);
  }
  // Pattern B: per-locale const objects
  const consts = new Map(); // varName -> {braceAt, entries}
  for (const m of src.matchAll(/(?:^|\n)\s*(?:export\s+)?const\s+([A-Za-z_$][\w$]*)\s*(?::[^=\n{]+)?=\s*\{/g)) {
    const varName = m[1];
    if (!(varName in VARMAP)) continue;
    const braceAt = m.index + m[0].length - 1;
    const end = skipBalanced(src, braceAt);
    consts.set(varName, { braceAt, entries: objectEntries(src.slice(braceAt, end)) });
  }
  const localeConsts = [...consts.entries()].filter(([v]) => v in VARMAP);
  if (localeConsts.length >= 3) {
    const enC = consts.get("en");
    if (enC) {
      const enKeys = new Set(enC.entries.map((e) => e.key));
      const line = src.slice(0, enC.braceAt).split("\n").length;
      for (const [varName, c] of localeConsts) {
        const keys = new Set(c.entries.map((e) => e.key));
        const overlap = [...keys].filter((k) => enKeys.has(k)).length;
        if (overlap / Math.max(1, enKeys.size) < 0.5) continue;
        const locale = VARMAP[varName];
        for (const e of c.entries) {
          if (e.key === "...spread" || e.shorthand) continue;
          walkValue(rel, line, `B@${varName}`, e.key, locale, e.valueText);
        }
      }
    }
  }
}

/* Pattern C: JSON overlays */
for (const n of [1, 2, 3, 4]) {
  const label = `.i18n-work/batch${n}-result.json`;
  const f = join(ROOT, label);
  if (!existsSync(f)) continue;
  const data = JSON.parse(readFileSync(f, "utf8"));
  for (const [id, entry] of Object.entries(data)) {
    for (const field of ["name", "description"]) {
      const per = entry?.[field];
      if (!per || typeof per !== "object") continue;
      for (const [loc, v] of Object.entries(per)) {
        if (typeof v === "string") emit(label, 0, "overlay", `${id}.${field}`, loc, v);
      }
    }
  }
}
{
  const label = ".i18n-work/categories.json";
  const f = join(ROOT, label);
  if (existsSync(f)) {
    const data = JSON.parse(readFileSync(f, "utf8"));
    for (const [id, per] of Object.entries(data)) {
      for (const [loc, v] of Object.entries(per)) {
        if (typeof v === "string") emit(label, 0, "overlay", `category.${id}`, loc, v);
      }
    }
  }
}
{
  const dir = join(ROOT, "apps/visual/.i18n-work");
  if (existsSync(dir)) {
    const source = JSON.parse(readFileSync(join(dir, "source.json"), "utf8"));
    const leaves = new Map();
    (function leafPairs(value, prefix = "") {
      if (value && typeof value === "object" && !Array.isArray(value)) {
        const ks = Object.keys(value);
        if (ks.length === 2 && ks.includes("en") && ks.includes("ja")) {
          leaves.set(prefix, value);
          return;
        }
        for (const [k, v] of Object.entries(value)) leafPairs(v, prefix ? `${prefix}.${k}` : k);
      }
    })(source);
    for (const [p, pair] of leaves) {
      emit("apps/visual/.i18n-work/source.json", 0, "visual", p, "en", Array.isArray(pair.en) ? pair.en.join("\n") : pair.en);
      emit("apps/visual/.i18n-work/source.json", 0, "visual", p, "ja", Array.isArray(pair.ja) ? pair.ja.join("\n") : pair.ja);
    }
    for (const loc of LOCALES.filter((l) => l !== "en" && l !== "ja")) {
      const f = join(dir, `result-${loc}.json`);
      if (!existsSync(f)) continue;
      const data = JSON.parse(readFileSync(f, "utf8"));
      for (const [p] of leaves) {
        const got = p.split(".").reduce((o, k) => (o && typeof o === "object" ? o[k] : undefined), data);
        if (typeof got === "string") emit(`apps/visual/.i18n-work/result-${loc}.json`, 0, "visual", p, loc, got);
        else if (Array.isArray(got)) emit(`apps/visual/.i18n-work/result-${loc}.json`, 0, "visual", p, loc, got.join("\n"));
      }
    }
  }
}

for (const r of out) console.log(JSON.stringify(r));
console.error(`extracted ${out.length} string instances from ${sourceFiles.length} files`);
