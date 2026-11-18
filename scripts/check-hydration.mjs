// Hydration-mismatch gate (Phase UI-9): loads the representative
// page set from locally built dist/ output, lets every island
// hydrate (including a full scroll pass so client:visible islands
// mount), and fails on any console signal of an SSR/client render
// divergence — React's minified errors #418 (text mismatch),
// #423 / #425 and the hydration wording of the unminified builds.
//
// Grounds: the React #418 family was a real production defect class
// here — 16 tools in Phase U (docs/hydration-audit.md) — caused by
// components reading storage during their first render. The fix
// (two-pass restore in @yunedia/state) makes the first client render
// byte-identical to SSR by construction; this gate is the regression
// net for that construction on the flagship page set.
//
// Scope, stated plainly: this is a fresh-profile, first-load scan.
// Divergence that only appears with a returning user's saved
// non-default state is covered by the two-pass restore design
// itself and by the production E2E state suite (tests/e2e), not by
// this gate. Other console errors (asset 404s on the local server,
// browser feature warnings) are reported as warnings, never
// silently dropped, but do not fail the gate.
//
// Usage:
//   node scripts/check-hydration.mjs [--app <name>]
// Requires a prior `pnpm -r build`.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { serveDist } from "./local-dist-server.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { chromium } = await import(
  join(root, "node_modules/.pnpm/playwright-core@1.65.1/node_modules/playwright-core/index.mjs")
);

// Same representative set as scripts/a11y-audit.mjs.
const PAGES = [
  { app: "portal", path: "/", label: "portal home" },
  { app: "portal", path: "/workspace/", label: "portal workspace" },
  { app: "portal", path: "/my/", label: "portal my" },
  { app: "portal", path: "/status/", label: "portal status" },
  { app: "ai", path: "/token-counter/", label: "ai token-counter" },
  { app: "calc", path: "/", label: "calc calculator" },
  { app: "dev", path: "/json/", label: "dev json" },
  { app: "finance", path: "/", label: "finance" },
  { app: "fun", path: "/random/", label: "fun random" },
  { app: "map", path: "/", label: "map" },
  { app: "media", path: "/pdf/", label: "media pdf" },
  { app: "notes", path: "/memo/", label: "notes memo" },
  { app: "qr-text", path: "/qr/", label: "qr-text qr" },
  { app: "schedule", path: "/", label: "schedule" },
  { app: "sensors", path: "/sound/", label: "sensors sound" },
  { app: "share", path: "/file/", label: "share file" },
  { app: "study", path: "/flashcards/", label: "study flashcards" },
  { app: "time", path: "/timer/", label: "time timer" },
  { app: "video", path: "/", label: "video hub" },
  { app: "visual", path: "/color/", label: "visual color" },
];

const HYDRATION_SIGNATURES = [
  /react.*#\s?41[89]\b/i,
  /react.*#\s?42[35]\b/i,
  /errors\/41[89]\b/,
  /errors\/42[35]\b/,
  /hydrat/i,
  /did not match.*server|server.*did not match/i,
  /text content does not match/i,
];

const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : null;
};
const onlyApp = opt("--app");
const pages = PAGES.filter((p) => !onlyApp || p.app === onlyApp);

const servers = new Map();
async function originFor(app) {
  if (!servers.has(app)) servers.set(app, await serveDist(join(root, "apps", app, "dist")));
  return servers.get(app).origin;
}

const browser = await chromium.launch();
const failures = [];
const warnings = [];
try {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    reducedMotion: "reduce",
  });
  await context.addInitScript(() => {
    try {
      localStorage.setItem("yt-theme", "light");
    } catch {
      /* storage unavailable */
    }
  });
  const page = await context.newPage();
  let current = "(none)";
  const onConsole = (msg) => {
    if (msg.type() !== "error") return;
    const text = msg.text();
    if (HYDRATION_SIGNATURES.some((re) => re.test(text))) {
      failures.push(`${current}: console — ${text.slice(0, 240)}`);
    } else {
      warnings.push(`${current}: console — ${text.slice(0, 160)}`);
    }
  };
  const onPageError = (err) => {
    const text = String(err?.message ?? err);
    if (HYDRATION_SIGNATURES.some((re) => re.test(text))) {
      failures.push(`${current}: pageerror — ${text.slice(0, 240)}`);
    } else {
      warnings.push(`${current}: pageerror — ${text.slice(0, 160)}`);
    }
  };
  page.on("console", onConsole);
  page.on("pageerror", onPageError);

  for (const entry of pages) {
    current = entry.label;
    const origin = await originFor(entry.app);
    try {
      await page.goto(origin + entry.path, { waitUntil: "domcontentloaded", timeout: 30000 });
    } catch (err) {
      failures.push(`${entry.label}: navigation failed — ${err.message}`);
      continue;
    }
    // Let load-time islands hydrate, then walk the page so
    // visibility-triggered islands mount too, then settle again.
    await page.waitForTimeout(1200);
    await page.evaluate(async () => {
      const step = Math.max(300, window.innerHeight * 0.9);
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(1200);
  }
  await context.close();
} finally {
  await browser.close();
  for (const s of servers.values()) await s.close();
}

console.log(`\n=== hydration gate: ${pages.length} pages scanned (fresh profile, first load + scroll pass) ===`);
const warningCounts = new Map();
for (const w of warnings) warningCounts.set(w, (warningCounts.get(w) ?? 0) + 1);
for (const [w, n] of warningCounts) console.log(`  WARN ${w}${n > 1 ? ` (×${n})` : ""}`);
if (failures.length > 0) {
  for (const f of failures) console.log(`  FAIL ${f}`);
  console.log(`\nFAIL: ${failures.length} hydration signal(s)`);
  process.exit(1);
}
console.log("PASS: no hydration-mismatch signals on any scanned page");
