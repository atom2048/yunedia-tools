#!/usr/bin/env node
/**
 * i18n dist scan (Phase R3): verifies the BUILT pages, not just sources.
 *
 * For every app dist and every released locale it checks a sample of pages:
 *  1. Leakage — a non-English page must not contain long sentences copied
 *     verbatim from its English counterpart (the page's own howto/notes/
 *     prose), excluding the documented by-design residuals: the shared
 *     static 404 page, KaTeX error text, CSV format headers and sample /
 *     demo data. The shared chrome is checked separately: the skip link
 *     must be localized (it was hardcoded English until Phase R3).
 *  2. hreflang / canonical — canonical is self-referential, the hreflang
 *     set covers all 12 released locales + x-default, <html lang> matches
 *     the page locale, and og:image is present.
 *
 * Usage: node scripts/i18n-dist-scan.mjs [--apps portal,qr-text] [--per-locale 3]
 * Exit code 1 when any problem is found.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const LOCALES = ["en", "ja", "es", "fr", "de", "pt-BR", "ko", "zh-Hans", "zh-Hant", "hi", "ar", "id"];

const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : dflt;
};
const perLocale = Number(opt("--per-locale", "3"));
const onlyApps = opt("--apps", "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (e.name === "index.html") yield p;
  }
}

function stripTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Long prose sentences (>= 40 chars, at least 6 words, and at least two
 *  real alphabetic words — symbol clusters like a calculator keypad are
 *  not prose) from a page's text. */
function sentences(text) {
  return text
    .split(/(?<=[.!?。])\s+/)
    .map((s) => s.trim())
    .filter(
      (s) =>
        s.length >= 40 &&
        s.split(/\s+/).length >= 6 &&
        (s.match(/[A-Za-z]{3,}/g) ?? []).length >= 2,
    );
}

// Sentences that are legitimately identical across locales: the brand /
// structured-data boilerplate and numeric or formula content. A leak is a
// full English prose sentence reappearing in a non-English page.
function isBoilerplate(s) {
  return (
    /Yunedia Tools|schema\.org|WebApplication|UtilitiesApplication/.test(s) ||
    /^[\d\s.,:%+\-/()×=<>–—]+$/.test(s)
  );
}

const problems = [];
const stats = { pages: 0, leakPages: 0, hreflangPages: 0, ogPages: 0, skipChecked: 0 };

const appsDir = path.join(root, "apps");
const apps = fs
  .readdirSync(appsDir)
  .filter((a) => fs.existsSync(path.join(appsDir, a, "dist")))
  .filter((a) => onlyApps.length === 0 || onlyApps.includes(a));

for (const app of apps) {
  const dist = path.join(appsDir, app, "dist");
  const pages = [...walk(dist)];
  // group by (subdomain dir, page path without locale)
  const byKey = new Map();
  for (const p of pages) {
    const rel = path.relative(dist, p).split(path.sep);
    // Two dist layouts exist: prefixed apps nest pages under a subdomain
    // directory ([subdomain, (locale)?, ...rest, index.html]); unprefixed
    // apps serve from their root ([(locale)?, ...rest, index.html]).
    let locale = "en";
    let sub = "";
    let rest = rel.slice(0, -1);
    if (LOCALES.includes(rest[0])) {
      locale = rest[0];
      rest = rest.slice(1);
    } else if (rest.length > 1 && LOCALES.includes(rest[1])) {
      sub = rest[0];
      locale = rest[1];
      rest = rest.slice(2);
    } else {
      sub = rest[0] ?? "";
      rest = rest.slice(1);
    }
    const key = `${sub}/${rest.join("/")}`;
    if (!byKey.has(key)) byKey.set(key, new Map());
    byKey.get(key).set(locale, p);
  }
  // sample: per locale, up to perLocale page keys that exist in en + locale
  const keys = [...byKey.keys()].filter((k) => byKey.get(k).has("en"));
  const sampled = new Set();
  for (const locale of LOCALES) {
    let n = 0;
    for (const key of keys) {
      if (n >= perLocale) break;
      if (!byKey.get(key).has(locale)) continue;
      sampled.add(`${key}|${locale}`);
      n++;
    }
  }
  for (const item of sampled) {
    const [key, locale] = item.split("|");
    const file = byKey.get(key).get(locale);
    const html = fs.readFileSync(file, "utf8");
    stats.pages++;
    // html lang (must equal packages/i18n localeTag for the page locale)
    const lang = html.match(/<html lang="([^"]+)"/)?.[1];
    const expectedLang = {
      en: "en-US", ja: "ja-JP", es: "es-ES", fr: "fr-FR", de: "de-DE",
      "pt-BR": "pt-BR", ko: "ko-KR", "zh-Hans": "zh-CN", "zh-Hant": "zh-TW",
      hi: "hi-IN", ar: "ar", id: "id-ID",
    }[locale];
    if (lang !== expectedLang) {
      problems.push({ app, key, locale, kind: "html-lang", detail: `lang=${lang} expected ${expectedLang}` });
    }
    // canonical self-reference + hreflang set. The key is
    // "<subdomain>/<path-without-locale>"; the canonical must be the
    // page's own URL: origin + (locale prefix unless en) + path.
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    const hreflangs = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)"/g)].map((m) => m[1]);
    const [sub, ...pathParts] = key.split("/");
    const pagePath = pathParts.filter(Boolean).join("/");
    const expectedSuffix =
      (locale === "en" ? "" : `/${locale}`) + (pagePath ? `/${pagePath}/` : "/");
    if (!canonical || !canonical.endsWith(expectedSuffix)) {
      problems.push({ app, key, locale, kind: "canonical", detail: `canonical=${canonical} expected suffix ${expectedSuffix}` });
    }
    if (hreflangs.length >= 12) stats.hreflangPages++;
    else problems.push({ app, key, locale, kind: "hreflang-set", detail: `${hreflangs.length} alternates` });
    if (!html.includes('rel="alternate" hreflang="x-default"')) {
      problems.push({ app, key, locale, kind: "hreflang-x-default", detail: "missing" });
    }
    // og:image
    if (html.includes('property="og:image"')) stats.ogPages++;
    else problems.push({ app, key, locale, kind: "og-image", detail: "missing" });
    // localized skip link (chrome)
    if (locale !== "en") {
      stats.skipChecked++;
      if (html.includes(">Skip to content<")) {
        problems.push({ app, key, locale, kind: "skip-link-english", detail: "hardcoded English skip link" });
      }
    }
    // leakage: English prose sentences reappearing verbatim
    if (locale !== "en") {
      const enFile = byKey.get(key).get("en");
      const enText = stripTags(fs.readFileSync(enFile, "utf8"));
      const locText = stripTags(html);
      const leaks = sentences(enText).filter((s) => !isBoilerplate(s) && locText.includes(s));
      if (leaks.length > 0) {
        stats.leakPages++;
        problems.push({ app, key, locale, kind: "leak", detail: leaks.slice(0, 3) });
      }
    }
  }
}

console.log(JSON.stringify({ stats, problems: problems.slice(0, 60), problemCount: problems.length }, null, 2));
process.exit(problems.length > 0 ? 1 : 0);
