#!/usr/bin/env node
/**
 * UI-6 layout + RTL measurement: loads sampled tool pages from local
 * dists at 390px and 320px in en (control), de, pt-BR, ar and records
 * per-element geometry for buttons / tabs / labels / headings, plus
 * page-level horizontal overflow and ar-specific RTL signals.
 */
import { existsSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = "/home/hatch/workspace/yunedia-tools";
const { serveDist } = await import(join(root, "scripts/local-dist-server.mjs"));
const { chromium } = await import(
  join(root, "node_modules/.pnpm/playwright-core@1.65.1/node_modules/playwright-core/index.mjs")
);

// [app, subdomainPrefix|null, restPath, label]
const PAGES = [
  ["portal", null, "", "portal-home"],
  ["portal", null, "workspace", "portal-workspace"],
  ["time", "clock", "", "clock"],
  ["time", "stopwatch", "", "stopwatch"],
  ["calc", null, "", "calc-home"],
  ["calc", null, "tax", "tax-calculator"],
  ["dev", null, "json", "json-formatter"],
  ["media", null, "pdf", "pdf-tools"],
  ["qr-text", "qr", "", "qr-generator"],
  ["study", null, "flashcards", "flashcards"],
  ["share", "file", "", "file-share"],
  ["sensors", "sound", "", "sound-tools"],
  ["ai", null, "token-counter", "token-counter"],
  ["finance", null, "", "finance-home"],
  ["visual", "paint", "", "paint"],
];
const LOCALES = ["en", "de", "pt-BR", "ar"];
const WIDTHS = [390, 320];

function urlFor(app, sub, rest, locale) {
  const seg = [];
  if (sub) seg.push(sub);
  if (locale !== "en") seg.push(locale);
  if (rest) seg.push(rest);
  return "/" + seg.join("/") + (seg.length ? "/" : "");
}
function fileFor(app, sub, rest, locale) {
  const seg = [];
  if (sub) seg.push(sub);
  if (locale !== "en") seg.push(locale);
  if (rest) seg.push(rest);
  return join(root, "apps", app, "dist", ...seg, "index.html");
}

const MEASURE = () => {
  const els = [];
  const sel = 'button, [role="tab"], label, select, h1, h2, h3, legend, summary, .yt-segmented > *';
  const pathOf = (el) => {
    const parts = [];
    let n = el;
    while (n && n !== document.body) {
      const p = n.parentElement;
      if (!p) break;
      parts.unshift([...p.children].indexOf(n));
      n = p;
    }
    return parts.join("/");
  };
  const lineCount = (el) => {
    // only for elements whose children are inline/text only
    for (const c of el.children) {
      const d = getComputedStyle(c).display;
      if (!["inline", "inline-block", "inline-flex", "contents"].includes(d)) return null;
    }
    try {
      const range = document.createRange();
      range.selectNodeContents(el);
      const rects = [...range.getClientRects()].filter((r) => r.width > 0 && r.height > 0);
      const tops = new Set(rects.map((r) => Math.round(r.top / 2)));
      return tops.size || null;
    } catch { return null; }
  };
  for (const el of document.querySelectorAll(sel)) {
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    els.push({
      path: pathOf(el),
      tag: el.tagName.toLowerCase(),
      role: el.getAttribute("role") || "",
      cls: (el.getAttribute("class") || "").slice(0, 40),
      text: (el.innerText || el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 60),
      cw: el.clientWidth, sw: el.scrollWidth, ch: el.clientHeight, sh: el.scrollHeight,
      lines: lineCount(el),
      ws: cs.whiteSpace, ox: cs.overflowX,
    });
  }
  const rtl = { dir: document.documentElement.dir || "", lang: document.documentElement.lang || "" };
  return {
    els,
    docOverflowX: document.documentElement.scrollWidth - window.innerWidth,
    rtl,
  };
};

const RTL_MEASURE = () => {
  const out = { ltrText: [], arrows: [], outOfViewport: [], skipLink: null, leftAligned: [] };
  const arabic = /[؀-ۿ]/;
  for (const el of document.querySelectorAll("body *")) {
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") continue;
    const ownText = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(" ").trim();
    if (ownText && arabic.test(ownText) && cs.direction === "ltr") {
      out.ltrText.push({ tag: el.tagName.toLowerCase(), cls: (el.getAttribute("class") || "").slice(0, 30), text: ownText.slice(0, 50) });
    }
    if (ownText && /[←→↑↓‹›«»➜➔]/.test(ownText)) {
      out.arrows.push({ tag: el.tagName.toLowerCase(), text: ownText.slice(0, 50) });
    }
    if ((cs.textAlign === "left") && ownText && arabic.test(ownText)) {
      out.leftAligned.push({ tag: el.tagName.toLowerCase(), cls: (el.getAttribute("class") || "").slice(0, 30), text: ownText.slice(0, 40) });
    }
  }
  const skip = document.querySelector(".yt-skip-link");
  if (skip) {
    const r = skip.getBoundingClientRect();
    out.skipLink = { left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width) };
  }
  for (const el of document.querySelectorAll("body *")) {
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.position === "absolute" || cs.position === "fixed") continue;
    const r = el.getBoundingClientRect();
    if (r.width > 0 && (r.left < -2 || r.right > window.innerWidth + 2)) {
      out.outOfViewport.push({
        tag: el.tagName.toLowerCase(), cls: (el.getAttribute("class") || "").slice(0, 30),
        left: Math.round(r.left), right: Math.round(r.right),
        text: (el.innerText || "").trim().replace(/\s+/g, " ").slice(0, 40),
      });
      if (out.outOfViewport.length >= 12) break;
    }
  }
  out.ltrText = out.ltrText.slice(0, 15);
  out.leftAligned = out.leftAligned.slice(0, 10);
  return out;
};

const results = [];
const browser = await chromium.launch();
for (const [app, sub, rest, label] of PAGES) {
  const { origin, close } = await serveDist(join(root, "apps", app, "dist"));
  for (const width of WIDTHS) {
    for (const locale of LOCALES) {
      const file = fileFor(app, sub, rest, locale);
      if (!existsSync(file)) { results.push({ label, app, locale, width, missing: file }); continue; }
      const page = await browser.newPage({ viewport: { width, height: 844 } });
      const url = origin + urlFor(app, sub, rest, locale);
      try {
        await page.goto(url, { waitUntil: "networkidle", timeout: 30000 });
      } catch {
        await page.goto(url, { waitUntil: "load", timeout: 30000 }).catch(() => {});
      }
      await page.waitForTimeout(700);
      const data = await page.evaluate(MEASURE);
      const rec = { label, app, locale, width, ...data };
      if (locale === "ar") rec.rtlDetail = await page.evaluate(RTL_MEASURE);
      results.push(rec);
      await page.close();
    }
  }
  await close();
  console.error(`done ${app}/${label}`);
}
await browser.close();
writeFileSync("/home/hatch/workspace/.tmp/ui6-i18n-audit/layout-raw.json", JSON.stringify(results, null, 1));
console.error(`records: ${results.length}`);
