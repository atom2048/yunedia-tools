// Layout regression gate (Phase UI-9): loads the representative page
// set (the same flagship pages as scripts/a11y-audit.mjs) from locally
// built dist/ output at four widths and fails on any document-level
// horizontal overflow.
//
// Threshold: 0 px of document overflow, at every width. Grounds: the
// UI-5 harness measured 0 px across 94 surfaces × widths after its
// fix pass, and the UI-7 zoom/reflow pass measured 0 document-level
// overflow in 24 checks at the WCAG 1.4.10 reference widths (320 CSS
// px = 400% at 1280, 640 = 200%). The design system's contract
// (DESIGN_SYSTEM.md §5.5) is that wide content scrolls inside its own
// component (segmented controls, tables, the map surface), never the
// page — so a document-level overflow is a major layout break by
// definition, not a style preference. Element-internal scrollers are
// not measured here and are not failures.
//
// The offending element (largest right-edge overshoot) is reported
// per failure so the break can be found without re-measuring.
//
// Usage:
//   node scripts/check-layout.mjs [--app <name>] [--widths 320,390]
// Requires a prior `pnpm -r build`.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { serveDist } from "./local-dist-server.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { chromium } = await import(
  join(root, "node_modules/.pnpm/playwright-core@1.65.1/node_modules/playwright-core/index.mjs")
);

// Same representative set as scripts/a11y-audit.mjs (kept in step
// manually, as scripts/visual-regression.mjs already does).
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
// Width/height pairs follow the design-baseline capture conventions
// (docs/design/baseline/INDEX.md); 320 and 640-class widths are the
// WCAG reflow reference points, 390 the primary phone width, 1280
// the desktop reference.
const ALL_WIDTHS = [
  { width: 320, height: 700 },
  { width: 390, height: 844 },
  { width: 640, height: 900 },
  { width: 1280, height: 900 },
];

const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : null;
};
const onlyApp = opt("--app");
const widths = opt("--widths")
  ? ALL_WIDTHS.filter((w) => opt("--widths").split(",").map(Number).includes(w.width))
  : ALL_WIDTHS;
const pages = PAGES.filter((p) => !onlyApp || p.app === onlyApp);

const servers = new Map();
async function originFor(app) {
  if (!servers.has(app)) servers.set(app, await serveDist(join(root, "apps", app, "dist")));
  return servers.get(app).origin;
}

const browser = await chromium.launch();
const failures = [];
let checks = 0;
try {
  for (const vp of widths) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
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
    for (const entry of pages) {
      const origin = await originFor(entry.app);
      try {
        await page.goto(origin + entry.path, { waitUntil: "domcontentloaded", timeout: 30000 });
        await page.waitForTimeout(800);
      } catch (err) {
        failures.push(`${entry.label} @${vp.width}: navigation failed — ${err.message}`);
        continue;
      }
      const m = await page.evaluate(() => {
        const doc = document.documentElement;
        const overflow = Math.max(doc.scrollWidth, document.body?.scrollWidth ?? 0) - window.innerWidth;
        let offender = null;
        if (overflow > 0) {
          let worst = window.innerWidth;
          for (const el of document.querySelectorAll("*")) {
            const r = el.getBoundingClientRect();
            if (r.width > 0 && r.right > worst && r.left >= -1) {
              worst = r.right;
              offender =
                el.tagName.toLowerCase() +
                (el.id ? `#${el.id}` : "") +
                (typeof el.className === "string" && el.className
                  ? `.${el.className.trim().split(/\s+/).slice(0, 2).join(".")}`
                  : "") +
                ` right=${Math.round(r.right)}px`;
            }
          }
        }
        return { overflow, offender };
      });
      checks += 1;
      if (m.overflow > 0) {
        failures.push(
          `${entry.label} @${vp.width}: document overflow ${m.overflow}px${m.offender ? ` — widest offender: ${m.offender}` : ""}`,
        );
        console.log(`  FAIL ${entry.label} @${vp.width}: ${m.overflow}px overflow`);
      }
    }
    await context.close();
  }
} finally {
  await browser.close();
  for (const s of servers.values()) await s.close();
}

console.log(`\n=== layout gate: ${checks} page×width checks, threshold 0px document overflow ===`);
if (failures.length > 0) {
  console.log(`FAIL: ${failures.length} failing check(s)`);
  process.exit(1);
}
console.log("PASS: no document-level horizontal overflow anywhere in the set");
