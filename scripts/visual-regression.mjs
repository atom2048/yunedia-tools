// Visual regression harness (Phase P3): screenshots a fixed page list
// from locally built dist/ output at desktop and mobile widths and
// diffs them against stored baselines, reporting the percentage of
// differing pixels per shot.
//
// Why viewport screenshots against local dists: production is not
// reachable from this VM's Chromium, and full-page captures of the
// portal home (140+ cards) are huge and flaky. The harness is an
// above-the-fold layout/typography regression net; content below the
// fold is covered by the axe audit and unit tests.
//
// Baselines live in tests/visual-baselines/ and are GITIGNORED on
// purpose: pixel output depends on the machine's font stack and
// renderer, so a baseline is only meaningful on the machine that
// generated it. Workflow on any machine:
//   pnpm -r build
//   node scripts/visual-regression.mjs --update   # (re)create baselines
//   node scripts/visual-regression.mjs            # compare, exit 1 on failure
//
// Determinism pins (UI-9): everything that could make the same build
// render differently between two runs is pinned —
//   - animations/transitions: reduced-motion emulation (the site's
//     own CSS collapses them under prefers-reduced-motion);
//   - theme: localStorage "yt-theme" = light + colorScheme light;
//   - datetime: the context timezone is Asia/Tokyo and window.Date
//     is pinned to 2026-01-01T00:00:00+09:00 by an init script, so
//     clocks, calendars and relative-time labels render identically;
//   - randomness: Math.random is replaced by a seeded PRNG
//     (mulberry32) in the same init script, so pages whose initial
//     state samples randomness (random tools, shuffled picks)
//     render the same sample every run;
//   - dynamic data: the dists are static builds (data fixed at
//     build time), storage starts empty except the theme pin, and
//     service workers are blocked so a previous run's SW cache can
//     never serve different bytes.
// Playwright's page.clock was considered and rejected for the
// datetime pin: it also freezes timers, which stalls deferred app
// work (lazy hydration, debounced fetches) and would change what is
// captured. Pinning Date + Math.random removes the nondeterminism
// that actually reaches pixels without touching scheduling.
//
// Options: --threshold <pct> (default 1.0), --app <name>, --update.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { serveDist } from "./local-dist-server.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { chromium } = await import(
  join(root, "node_modules/.pnpm/playwright-core@1.65.1/node_modules/playwright-core/index.mjs")
);
const baselineDir = join(root, "tests/visual-baselines");

// Portal home (en + ja), workspace, /my, and one flagship page per app
// (same picks as scripts/a11y-audit.mjs).
const PAGES = [
  { app: "portal", path: "/", name: "portal-home-en" },
  { app: "portal", path: "/ja/", name: "portal-home-ja" },
  { app: "portal", path: "/workspace/", name: "portal-workspace" },
  { app: "portal", path: "/my/", name: "portal-my" },
  { app: "ai", path: "/token-counter/", name: "ai-token-counter" },
  { app: "calc", path: "/", name: "calc" },
  { app: "dev", path: "/json/", name: "dev-json" },
  { app: "finance", path: "/", name: "finance" },
  { app: "fun", path: "/random/", name: "fun-random" },
  { app: "map", path: "/", name: "map" },
  { app: "media", path: "/pdf/", name: "media-pdf" },
  { app: "notes", path: "/memo/", name: "notes-memo" },
  { app: "qr-text", path: "/qr/", name: "qr" },
  { app: "schedule", path: "/", name: "schedule" },
  { app: "sensors", path: "/sound/", name: "sensors-sound" },
  { app: "share", path: "/file/", name: "share-file" },
  { app: "study", path: "/flashcards/", name: "study-flashcards" },
  { app: "time", path: "/timer/", name: "time-timer" },
  { app: "video", path: "/", name: "video-hub" },
  { app: "visual", path: "/color/", name: "visual-color" },
];
const VIEWPORTS = [
  { name: "desktop", width: 1280, height: 900 },
  { name: "mobile", width: 360, height: 740 },
];

const args = process.argv.slice(2);
const update = args.includes("--update");
const threshold = (() => {
  const i = args.indexOf("--threshold");
  return i >= 0 ? Number.parseFloat(args[i + 1]) : 1.0;
})();
const onlyApp = (() => {
  const i = args.indexOf("--app");
  return i >= 0 ? args[i + 1] : null;
})();

const servers = new Map();
async function originFor(app) {
  if (!servers.has(app)) servers.set(app, await serveDist(join(root, "apps", app, "dist")));
  return servers.get(app).origin;
}

const browser = await chromium.launch();
const results = [];
try {
  for (const vp of VIEWPORTS) {
    // Reduced motion: the site's own CSS kills animations/transitions
    // under prefers-reduced-motion, which makes captures deterministic.
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      reducedMotion: "reduce",
      colorScheme: "light",
      timezoneId: "Asia/Tokyo",
      locale: "en-US",
      serviceWorkers: "block",
    });
    await context.addInitScript(() => {
      try {
        localStorage.setItem("yt-theme", "light");
      } catch {
        /* ignore */
      }
      // Datetime pin: no-arg Date construction and Date.now() return
      // one fixed instant; dated constructions keep working.
      const RealDate = window.Date;
      const FIXED = RealDate.parse("2026-01-01T00:00:00+09:00");
      class PinnedDate extends RealDate {
        constructor(...args) {
          super(...(args.length ? args : [FIXED]));
        }
        static now() {
          return FIXED;
        }
      }
      window.Date = PinnedDate;
      // Randomness pin: mulberry32 seeded PRNG. The seed resets per
      // document, and the harness visits pages in a fixed order, so
      // the sampled sequence is identical on every run.
      let seed = 0x2f6e2b1;
      Math.random = () => {
        seed |= 0;
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    });
    const page = await context.newPage();
    for (const entry of PAGES.filter((p) => !onlyApp || p.app === onlyApp)) {
      const origin = await originFor(entry.app);
      await page.goto(origin + entry.path, { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(800);
      const shot = await page.screenshot({ type: "png" });
      const file = join(baselineDir, `${entry.name}-${vp.name}.png`);
      if (update) {
        mkdirSync(baselineDir, { recursive: true });
        writeFileSync(file, shot);
        results.push({ name: entry.name, vp: vp.name, status: "baseline written" });
        continue;
      }
      if (!existsSync(file)) {
        results.push({ name: entry.name, vp: vp.name, status: "NO BASELINE", diffPct: null });
        continue;
      }
      const baseline = readFileSync(file);
      if (baseline.equals(shot)) {
        results.push({ name: entry.name, vp: vp.name, status: "identical", diffPct: 0 });
        continue;
      }
      // Pixel-diff inside the browser: draw both PNGs to canvases and
      // count pixels whose channels differ by more than 10/255.
      const diffPct = await page.evaluate(
        async ([a, b]) => {
          const load = (src) =>
            new Promise((resolve, reject) => {
              const img = new Image();
              img.onload = () => resolve(img);
              img.onerror = reject;
              img.src = src;
            });
          const [ia, ib] = await Promise.all([load(a), load(b)]);
          const w = Math.max(ia.width, ib.width);
          const h = Math.max(ia.height, ib.height);
          const draw = (img) => {
            const c = document.createElement("canvas");
            c.width = w;
            c.height = h;
            c.getContext("2d").drawImage(img, 0, 0);
            return c.getContext("2d").getImageData(0, 0, w, h).data;
          };
          const da = draw(ia);
          const db = draw(ib);
          let diff = 0;
          for (let i = 0; i < da.length; i += 4) {
            if (
              Math.abs(da[i] - db[i]) > 10 ||
              Math.abs(da[i + 1] - db[i + 1]) > 10 ||
              Math.abs(da[i + 2] - db[i + 2]) > 10 ||
              Math.abs(da[i + 3] - db[i + 3]) > 10
            ) {
              diff += 1;
            }
          }
          return (diff / (w * h)) * 100;
        },
        [`data:image/png;base64,${baseline.toString("base64")}`, `data:image/png;base64,${shot.toString("base64")}`],
      );
      results.push({
        name: entry.name,
        vp: vp.name,
        status: diffPct <= threshold ? "ok" : "DIFF",
        diffPct: Math.round(diffPct * 1000) / 1000,
      });
    }
    await context.close();
  }
} finally {
  await browser.close();
  for (const s of servers.values()) await s.close();
}

for (const r of results) {
  console.log(`${r.vp.padEnd(7)} ${r.name.padEnd(20)} ${r.status}${r.diffPct != null ? ` ${r.diffPct}%` : ""}`);
}
const failed = results.filter((r) => r.status === "DIFF" || r.status === "NO BASELINE");
if (!update) {
  console.log(`\n${results.length} shots, threshold ${threshold}% — ${failed.length} failing`);
  process.exit(failed.length > 0 ? 1 : 0);
} else {
  console.log(`\n${results.length} baselines written to tests/visual-baselines/`);
}
