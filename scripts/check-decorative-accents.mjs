// Decorative accent gate: scans the source of packages/ui and all
// apps for meaningless "AI-style" accent lines — short coloured
// strips, gradient bars, glow/neon ornaments and pseudo-element
// bands that carry no information, encode no state and mark no
// structure — and fails if any appear outside the reviewed
// allowlist.
//
// The rule (docs/design/DECORATIVE_ACCENT_POLICY.md): a line or a
// colour is used only when it means something — tab/segmented
// indicator, progress, focus ring, validation or selected state,
// a structural divider, a table border, a chart/data encoding, a
// drop-target highlight, a toast/alert state colour, a link
// underline. The canonical violation is the portal hero accent
// bar removed in 2026-11 (audit:
// docs/design/DECORATIVE_ACCENT_AUDIT.md, finding F-1): a
// 56 x 4 px gradient pill above the home <h1>, aria-hidden
// because it carried no information.
//
// What is scanned (source, not dist — this gate guards the code
// that ships, and it must also fire on a change that is never
// built locally):
//   1. Forbidden naming: any class name / CSS identifier / class
//      string token matching the accent-bar family (accent-bar,
//      heading-line, hero-line, hero-accent, gradient-line,
//      decorative-*, glow, neon, ornament, accent-strip,
//      accent-line, title-line, *-accent combined with
//      bar/line/strip).
//   2. Pseudo-element bands: a ::before/::after rule that paints
//      a gradient (var(--yt-accent-grad*) or linear-gradient).
//      Pseudo-elements are how an invisible-to-reviewers band
//      usually sneaks back; the one legitimate gradient pseudo
//      (the brand logo tile) is allowlisted below.
//   3. Gradient bands: any rule that combines a gradient
//      background with an explicit height of 8 px or less —
//      the geometric signature of a strip, whatever it is
//      named.
//
// Allowlist entries name the exact file and a pattern for the
// matched construct, with the reason. An entry is a reviewed
// judgement recorded in the audit document, not a shrug: adding
// one requires the same written reason there. Comments and prose
// are not scanned (the word "decorative" in a comment about
// aria-hidden icons is not a class).
//
// Usage:
//   node scripts/check-decorative-accents.mjs [--root <dir>]
// Exit 0 = clean. Exit 1 = at least one unallowlisted finding.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const scriptRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const rootFlag = args.indexOf("--root");
const root = rootFlag >= 0 ? args[rootFlag + 1] : scriptRoot;

const SCAN_DIRS = ["packages/ui/src", ...readdirSync(join(root, "apps"))
  .filter((d) => statSync(join(root, "apps", d)).isDirectory())
  .map((d) => `apps/${d}/src`)];
const EXTENSIONS = new Set([".css", ".tsx", ".ts", ".astro"]);

// Reviewed allowlist: { file (repo-relative), pattern (RegExp
// tested against the matched construct's text), reason }.
const ALLOWLIST = [
  {
    file: "packages/ui/src/global.css",
    pattern: /\.yt-brand::before/,
    reason:
      "O-2 in the audit: the 22x22 brand logo tile — a surface that is the brand identifier inside the header home link, not a strip near a heading.",
  },
  {
    file: "apps/media/src/styles.css",
    pattern: /\.yt-checkerboard/,
    reason:
      "O-3 in the audit: the transparency checkerboard — gradients are the functional visualisation of alpha, on a full-size preview surface (no band geometry).",
  },
];

const NAME_PATTERNS = [
  /accent-bar/,
  /accent-strip/,
  /accent-line/,
  /heading-line/,
  /hero-line/,
  /hero-accent/,
  /gradient-line/,
  /gradient-bar/,
  /decorative/,
  /glow/,
  /neon/,
  /ornament/,
  /title-line/,
  /section-accent/,
];

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === "dist") continue;
      yield* walk(p);
    } else if (EXTENSIONS.has(entry.name.slice(entry.name.lastIndexOf(".")))) {
      yield p;
    }
  }
}

function isAllowlisted(relFile, construct) {
  return ALLOWLIST.find(
    (a) => a.file === relFile && a.pattern.test(construct),
  );
}

const findings = [];
const allowed = [];

function report(kind, relFile, lineNo, construct, detail) {
  const entry = { kind, relFile, lineNo, construct: construct.trim().slice(0, 120), detail };
  const allow = isAllowlisted(relFile, construct);
  if (allow) allowed.push({ ...entry, reason: allow.reason });
  else findings.push(entry);
}

// Extract class tokens from a chunk of text: CSS selectors are
// handled separately; here we take class="..." / className="..."
// / className={...} string literals and bare class-like tokens
// in CSS selector position.
function checkName(relFile, lineNo, token, context) {
  for (const pat of NAME_PATTERNS) {
    if (pat.test(token)) {
      report("forbidden-name", relFile, lineNo, context, `token "${token}" matches ${pat}`);
      return;
    }
  }
}

function scanCss(relFile, rawText) {
  // Comments are prose, not selectors: blank them out (keeping
  // newlines, so line numbers stay true) before scanning.
  const text = rawText.replace(/\/\*[\s\S]*?\*\//g, (c) =>
    c.replace(/[^\n]/g, " "),
  );
  // Rule blocks: selector(s) followed by { ... }.
  const ruleRe = /([^{}]+)\{([^{}]*)\}/g;
  let m;
  while ((m = ruleRe.exec(text)) !== null) {
    const selector = m[1].trim();
    const body = m[2];
    const lineNo = text.slice(0, m.index).split("\n").length;
    // 1. Forbidden naming in selectors.
    for (const tok of selector.split(/[\s,.#:>+~[\]()="'*]+/).filter(Boolean)) {
      checkName(relFile, lineNo, tok, selector);
    }
    const paintsGradient =
      /background(-image)?\s*:[^;]*(--yt-accent-grad|linear-gradient)/.test(body);
    if (!paintsGradient) continue;
    // 2. Pseudo-element gradient band.
    if (/::(before|after)/.test(selector)) {
      report("pseudo-gradient", relFile, lineNo, selector,
        "pseudo-element paints a gradient; a band here is invisible to markup review");
      continue;
    }
    // 3. Gradient band geometry: explicit height <= 8px.
    const h = body.match(/(?:^|;)\s*height\s*:\s*([0-9.]+)px/);
    if (h && parseFloat(h[1]) <= 8) {
      report("gradient-band", relFile, lineNo, selector,
        `gradient background with height ${h[1]}px — the geometry of a decorative strip`);
    }
  }
}

function scanMarkup(relFile, text) {
  const lines = text.split("\n");
  const classRe = /class(?:Name)?\s*=\s*(?:\{\s*)?["'`]([^"'`{}]+)["'`]/g;
  lines.forEach((line, i) => {
    let m;
    classRe.lastIndex = 0;
    while ((m = classRe.exec(line)) !== null) {
      for (const tok of m[1].split(/\s+/).filter(Boolean)) {
        checkName(relFile, i + 1, tok, line);
      }
    }
    // Inline styles painting a gradient band in one element.
    if (/linear-gradient|--yt-accent-grad/.test(line) && /height\s*:\s*["']?[0-8](\.[0-9]+)?px/.test(line)) {
      report("gradient-band", relFile, i + 1, line,
        "inline style combines a gradient with a height of 8px or less");
    }
  });
}

let scanned = 0;
for (const dir of SCAN_DIRS) {
  const abs = join(root, dir);
  let files;
  try {
    files = [...walk(abs)];
  } catch {
    continue;
  }
  for (const file of files) {
    const relFile = relative(root, file).split("\\").join("/");
    const text = readFileSync(file, "utf8");
    scanned++;
    if (file.endsWith(".css")) scanCss(relFile, text);
    else scanMarkup(relFile, text);
  }
}

for (const a of allowed) {
  console.log(`ALLOW  ${a.relFile}:${a.lineNo}  ${a.construct} — ${a.reason}`);
}
if (findings.length > 0) {
  console.log(`\nFAIL — ${findings.length} decorative-accent finding(s):`);
  for (const f of findings) {
    console.log(`  ${f.relFile}:${f.lineNo}  [${f.kind}] ${f.detail}\n      ${f.construct}`);
  }
  console.log(
    "\nA line or colour must mean something (docs/design/DECORATIVE_ACCENT_POLICY.md)." +
      "\nIf this use is genuinely meaningful, record the reason in" +
      "\nDECORATIVE_ACCENT_AUDIT.md and add a scoped allowlist entry to this script.",
  );
  process.exit(1);
}
console.log(
  `PASS — decorative accents: 0 findings across ${scanned} source files ` +
    `(${allowed.length} allowlisted construct(s) on record).`,
);
