#!/usr/bin/env node
/**
 * capture-design-baseline.mjs — Yunedia Tools 5.0 Phase UI-0 design baseline.
 *
 * Builds are NOT performed here: run `pnpm -r build` first (and make sure
 * apps/dev/public/speed-payload.bin exists at 5,242,880 bytes before
 * building the dev app). This script serves every app's dist/ on its own
 * local origin, drives headless Chromium (Playwright) through the capture
 * matrix below, and writes PNGs plus a JSON log.
 *
 *   node scripts/capture-design-baseline.mjs [--out docs/design/baseline]
 *                                            [--log /path/to/log.json]
 *                                            [--browser chromium]
 *
 * Determinism measures:
 *  - reduced-motion emulation on every context;
 *  - clock/timer pages get a frozen page.clock at 2026-11-17T10:30:45+09:00;
 *  - theme is set through the app's own "yunedia-tools-prefs" cookie
 *    (the exact value the theme menu persists) AND matching colorScheme
 *    emulation, then verified against documentElement.dataset.theme;
 *    if the cookie path fails, the theme menu button is clicked as a
 *    fallback and the method is recorded per capture;
 *  - service workers are blocked so a stale SW cannot serve old assets.
 *
 * The horizontal-overflow measurement (documentElement.scrollWidth minus
 * innerWidth) is recorded per capture as audit evidence.
 */
import { createServer } from "node:http";
import { readFile, mkdir, writeFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : dflt;
};
const OUT_DIR = resolve(ROOT, opt("--out", "docs/design/baseline"));
const LOG_PATH = opt("--log", join(ROOT, "../.tmp/design-baseline-log.json"));
const BROWSER_KIND = opt("--browser", "chromium");
const ONLY = opt("--only", "");
const FIXED_TIME = new Date("2026-11-17T10:30:45+09:00");

/* ------------------------------------------------------------------ */
/* Playwright resolution (pnpm layout: import from the .pnpm store).   */
/* ------------------------------------------------------------------ */
async function loadPlaywright() {
  const pnpmDir = join(ROOT, "node_modules", ".pnpm");
  const entry = (await readdir(pnpmDir)).find((d) => d.startsWith("playwright-core@"));
  if (!entry) throw new Error("playwright-core not found under node_modules/.pnpm");
  return import(join(pnpmDir, entry, "node_modules", "playwright-core", "index.mjs"));
}

/* ------------------------------------------------------------------ */
/* Static file server for one app's dist.                              */
/* ------------------------------------------------------------------ */
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".xml": "application/xml",
  ".txt": "text/plain",
  ".wasm": "application/wasm",
  ".webmanifest": "application/manifest+json",
  ".bin": "application/octet-stream",
  ".woff2": "font/woff2",
};
function serveDist(distDir) {
  const server = createServer(async (req, res) => {
    try {
      let p = decodeURIComponent(new URL(req.url, "http://local").pathname);
      if (p.endsWith("/")) p += "index.html";
      const file = join(distDir, normalize(p));
      if (!file.startsWith(distDir)) throw new Error("traversal");
      const body = await readFile(file);
      res.writeHead(200, { "content-type": MIME[extname(file)] ?? "application/octet-stream" });
      res.end(body);
    } catch {
      res.writeHead(404, { "content-type": "text/plain" });
      res.end("not found");
    }
  });
  return new Promise((res) => {
    server.listen(0, "127.0.0.1", () => res({ server, origin: `http://127.0.0.1:${server.address().port}` }));
  });
}

/* ------------------------------------------------------------------ */
/* Capture matrix.                                                     */
/* ------------------------------------------------------------------ */
const HEIGHTS = { 320: 700, 360: 740, 390: 844, 768: 1024, 1024: 768, 1440: 900 };
const PAGES = [
  { slug: "portal-home", app: "portal", path: (l) => (l === "en" ? "/" : `/${l}/`), fullPageAt: [390, 1440], widths: { en: [320, 360, 390, 768, 1024, 1440], ja: [390, 1440], ar: [390, 1440] } },
  { slug: "portal-my", app: "portal", path: "/my/", fullPageAt: [390, 1440], widths: { en: [390, 1440] } },
  { slug: "portal-workspace", app: "portal", path: "/workspace/", fullPageAt: [390, 1440], widths: { en: [390, 1440] } },
  { slug: "clock", app: "time", path: (l) => (l === "en" ? "/clock/" : `/clock/${l}/`), widths: { en: [390, 1440], ja: [390, 1440], ar: [390, 1440] }, freezeClock: true },
  { slug: "timer", app: "time", path: () => "/timer/", widths: { en: [390, 1440] }, freezeClock: true },
  { slug: "calculator", app: "calc", path: (l) => (l === "en" ? "/" : `/${l}/`), widths: { en: [390, 1440], ja: [390, 1440], ar: [390, 1440] } },
  { slug: "unit-converter", app: "calc", path: () => "/unit-converter/", widths: { en: [390, 1440] } },
  { slug: "text-counter", app: "qr-text", path: () => "/text/", widths: { en: [390, 1440] } },
  { slug: "json-formatter", app: "dev", path: () => "/json/", widths: { en: [390, 1440] } },
  { slug: "pdf-tools", app: "media", path: () => "/pdf/", widths: { en: [390, 1440] } },
  { slug: "image-tools", app: "media", path: () => "/image/", widths: { en: [390, 1440] } },
  { slug: "video-trim", app: "video", path: () => "/trim/", widths: { en: [390, 1440] } },
  { slug: "audio-editor", app: "sensors", path: () => "/audio/editor/", widths: { en: [390, 1440] } },
  { slug: "ai-image-classification", app: "ai", path: () => "/image-classification/", widths: { en: [390, 1440] } },
  { slug: "flashcards", app: "study", path: () => "/flashcards/", widths: { en: [390, 1440] } },
  { slug: "map", app: "map", path: () => "/", widths: { en: [390, 1440] } },
  { slug: "file-share", app: "share", path: () => "/file/", widths: { en: [390, 1440] } },
];
const THEMES = ["light", "dark"];
const CTX_LOCALE = { en: "en-US", ja: "ja-JP", ar: "ar-EG" };

/* ------------------------------------------------------------------ */
async function main() {
  const pw = await loadPlaywright();
  const launcher = pw[BROWSER_KIND];
  if (!launcher) throw new Error(`unknown browser kind: ${BROWSER_KIND}`);

  const apps = [...new Set(PAGES.map((p) => p.app))];
  const servers = {};
  for (const app of apps) {
    const dist = join(ROOT, "apps", app, "dist");
    // Some apps (dev, time, …) have no root index.html by design — their
    // pages live under tool paths — so presence of the dist tree itself
    // (marked by 404.html) is the build check.
    if (!existsSync(join(dist, "404.html"))) {
      throw new Error(`dist missing for ${app} — run pnpm -r build first`);
    }
    servers[app] = await serveDist(dist);
  }
  await mkdir(OUT_DIR, { recursive: true });

  const browser = await launcher.launch();
  const log = [];
  const cookieSeenFor = new Set();

  async function ensurePrefsCookie(context, origin, theme) {
    const key = `${origin}|${theme}`;
    if (cookieSeenFor.has(key)) return;
    cookieSeenFor.add(key);
    const value = encodeURIComponent(JSON.stringify({ v: 1, theme }));
    await context.addCookies([{ name: "yunedia-tools-prefs", value, url: origin }]);
  }

  for (const theme of THEMES) {
    for (const locale of ["en", "ja", "ar"]) {
      const context = await browser.newContext({
        colorScheme: theme,
        reducedMotion: "reduce",
        locale: CTX_LOCALE[locale],
        serviceWorkers: "block",
        viewport: { width: 1440, height: 900 },
      });
      for (const pageDef of PAGES) {
        const widths = pageDef.widths[locale];
        if (!widths) continue;
        const { origin } = servers[pageDef.app];
        await ensurePrefsCookie(context, origin, theme);
        for (const width of widths) {
          const relPath = typeof pageDef.path === "function" ? pageDef.path(locale) : pageDef.path;
          const url = origin + relPath;
          const file = `${pageDef.slug}-w${width}-${theme}-${locale}.png`;
          if (ONLY && !file.includes(ONLY)) continue;
          const entry = { file, page: pageDef.slug, app: pageDef.app, path: relPath, width, theme, locale, fullPage: (pageDef.fullPageAt ?? []).includes(width) };
          const page = await context.newPage();
          try {
            if (pageDef.freezeClock) {
              await page.clock.install({ time: FIXED_TIME });
              await page.clock.pauseAt(FIXED_TIME);
              entry.clockFrozen = FIXED_TIME.toISOString();
            }
            await page.setViewportSize({ width, height: HEIGHTS[width] ?? 900 });
            const resp = await page.goto(url, { waitUntil: "load", timeout: 30000 });
            entry.httpStatus = resp?.status() ?? null;
            // Hydration settle: wait for a React container key anywhere,
            // tolerate pages that never hydrate.
            await page
              .waitForFunction(
                () => {
                  for (const el of document.querySelectorAll("*")) {
                    if (Object.keys(el).some((k) => k.startsWith("__reactContainer"))) return true;
                  }
                  return false;
                },
                null,
                { timeout: 8000 },
              )
              .catch(() => {});
            await page.evaluate(() => document.fonts?.ready).catch(() => {});
            await page.waitForTimeout(350);
            // Theme verification against the app's own applied state.
            entry.themeMethod = "cookie+colorScheme";
            let applied = await page.evaluate(() => document.documentElement.dataset.theme).catch(() => null);
            if (applied !== theme) {
              const clicked = await page
                .evaluate((t) => {
                  const b = document.querySelector(`[data-yt-theme-mode="${t}"]`);
                  if (b) { b.click(); return true; }
                  return false;
                }, theme)
                .catch(() => false);
              if (clicked) {
                await page.waitForTimeout(200);
                applied = await page.evaluate(() => document.documentElement.dataset.theme).catch(() => null);
                entry.themeMethod = "ui-fallback";
              }
            }
            entry.themeApplied = applied;
            entry.themeVerified = applied === theme;
            entry.dir = await page.evaluate(() => document.documentElement.dir || "ltr").catch(() => null);
            entry.overflowX = await page
              .evaluate(() => {
                const de = document.documentElement;
                return Math.max(de.scrollWidth, document.body?.scrollWidth ?? 0) - window.innerWidth;
              })
              .catch(() => null);
            if (entry.dir === "rtl") {
              // In RTL, Chromium extends the scrollable area to cover
              // the off-screen skip link (.yt-skip-link, left:-9999px)
              // and the closed header menus, giving scrollWidth ≈
              // 10,389px. Playwright then captures from that empty
              // off-screen region: viewport screenshots come out blank
              // and full-page canvases come out ~11,000px wide. Both
              // elements are invisible in this state (off-screen /
              // closed), so hiding them changes no visible pixel; the
              // fact is recorded here and in INDEX.md. (The underlying
              // RTL sideways-scroll exposure is a product finding of
              // the UI-0 audit, not something this script fixes.)
              await page
                .addStyleTag({ content: ".yt-skip-link,.yt-lang-menu{display:none!important}" })
                .catch(() => {});
              entry.offscreenHiddenForCapture = true;
            }
            await page.screenshot({ path: join(OUT_DIR, file), fullPage: entry.fullPage });
            entry.ok = true;
          } catch (e) {
            entry.ok = false;
            entry.error = String(e).split("\n")[0];
          }
          log.push(entry);
          console.log(`${entry.ok ? "OK " : "FAIL"} ${file} status=${entry.httpStatus} theme=${entry.themeApplied}/${entry.themeMethod} overflowX=${entry.overflowX}${entry.error ? " err=" + entry.error : ""}`);
          await page.close().catch(() => {});
        }
      }
      await context.close().catch(() => {});
    }
  }

  await browser.close().catch(() => {});
  for (const { server } of Object.values(servers)) server.close();
  await mkdir(resolve(LOG_PATH, ".."), { recursive: true }).catch(() => {});
  const finalLogPath = ONLY ? LOG_PATH.replace(/\.json$/, `.only.json`) : LOG_PATH;
  await writeFile(finalLogPath, JSON.stringify({ browser: BROWSER_KIND, fixedTime: FIXED_TIME.toISOString(), captures: log }, null, 2));
  const ok = log.filter((e) => e.ok).length;
  console.log(`\n${ok}/${log.length} captures OK`);
  if (ok !== log.length) process.exitCode = 1;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
