// Accessibility regression gate (Phase UI-9): runs the P3 axe audit
// (scripts/a11y-audit.mjs) over its representative page set — one
// flagship page per app plus the four portal pages, light and dark
// themes (40 runs) — and turns the report into a pass/fail gate.
//
// Thresholds and their grounds:
// - Any axe violation node fails. Ground: the UI-7 fix and completion
//   passes brought this page set to 0 violations and resolved every
//   finding by measurement, so any violation is by definition a new
//   regression, not inherited noise.
// - A page that fails to load fails the gate (an unmeasured page is
//   not a passing page).
// - axe "incomplete" results are never a pass (the UI-7 rule). The
//   one standing exception is the `color-contrast` class: axe
//   structurally cannot judge text over the primary button's
//   gradient or over placeholder styling, and every node of that
//   class was individually resolved by direct measurement in the
//   UI-7 completion pass (docs/design/ACCESSIBILITY.md, minimum
//   measured ratio 5.70:1). The gate therefore tolerates the
//   recorded baseline of 19 nodes per theme on this page set and
//   FAILS on growth past it — new nodes are unmeasured nodes. Any
//   incomplete rule other than color-contrast fails outright: it
//   has no measurement resolution on record.
//
// The audit script itself stays a reporting tool; this wrapper is
// the gate. Usage:
//   node scripts/check-a11y.mjs [--app <name>] [--theme light|dark|both]
// Requires a prior `pnpm -r build` (via the audit script).
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const COLOR_CONTRAST_BASELINE_PER_THEME = 19;

const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : null;
};
const auditArgs = ["scripts/a11y-audit.mjs"];
if (opt("--app")) auditArgs.push("--app", opt("--app"));
if (opt("--theme")) auditArgs.push("--theme", opt("--theme"));

const dir = mkdtempSync(join(tmpdir(), "yt-a11y-gate-"));
const jsonPath = join(dir, "audit.json");
try {
  execFileSync("node", [...auditArgs, "--json", jsonPath], {
    cwd: root,
    stdio: ["ignore", "inherit", "inherit"],
  });
} finally {
  // The audit script exits 0 even with violations (it is a report);
  // the JSON it wrote is the gate's input. If it crashed, the file
  // is missing and readFileSync below fails the gate loudly.
}
const results = JSON.parse(readFileSync(jsonPath, "utf8"));
rmSync(dir, { recursive: true, force: true });

const failures = [];
const notes = [];
let violationNodes = 0;
const incompleteByRuleTheme = new Map();

for (const r of results) {
  if (r.error) {
    failures.push(`${r.label} (${r.theme}): page failed to load — ${r.error}`);
    continue;
  }
  for (const v of r.violations ?? []) {
    violationNodes += v.nodes.length;
    failures.push(
      `${r.label} (${r.theme}): axe violation ${v.id} [${v.impact}] — ${v.nodes.length} node(s), first: ${v.nodes[0]?.target ?? "?"}`,
    );
  }
  for (const v of r.incomplete ?? []) {
    const key = `${v.id} / ${r.theme}`;
    incompleteByRuleTheme.set(key, (incompleteByRuleTheme.get(key) ?? 0) + v.nodes.length);
  }
}

for (const [key, count] of [...incompleteByRuleTheme.entries()].sort()) {
  const [rule, theme] = key.split(" / ");
  if (rule !== "color-contrast") {
    failures.push(
      `incomplete ${rule} (${theme}): ${count} node(s) axe could not judge and no measurement resolution is on record — resolve per docs/design/ACCESSIBILITY.md before this gate can pass`,
    );
  } else if (count > COLOR_CONTRAST_BASELINE_PER_THEME) {
    failures.push(
      `incomplete color-contrast (${theme}): ${count} nodes exceeds the UI-9 recorded baseline of ${COLOR_CONTRAST_BASELINE_PER_THEME}/theme — the excess nodes are unmeasured; resolve them by direct measurement (ACCESSIBILITY.md procedure) and update the baseline here in the same change`,
    );
  } else {
    notes.push(
      `incomplete color-contrast (${theme}): ${count} node(s) — within the measured baseline (every node of this class resolved by direct measurement in the UI-7 completion pass; not an axe pass)`,
    );
  }
}

console.log(`\n=== a11y gate: ${results.length} runs, ${violationNodes} violation nodes ===`);
for (const n of notes) console.log(`  NOTE ${n}`);
if (failures.length > 0) {
  for (const f of failures) console.log(`  FAIL ${f}`);
  console.log(`\nFAIL: ${failures.length} failing condition(s)`);
  process.exit(1);
}
console.log("\nPASS: no axe violations; incomplete nodes are the measured color-contrast class only");
