/**
 * Yunedia Tools — Tool Contract (Phase T1).
 *
 * A descriptive layer ON TOP of the Tool Registry (`index.ts`). The
 * registry stays the single source of truth for identity, URLs, status,
 * storage, permissions, data class, related tools and the ads flag; the
 * contract adds the fields the registry does not carry — input/output
 * kinds, offline support, enforced file-size limits — and derives the
 * rest, so a tool's full contract can be read from one place.
 *
 * Sources of truth, per field (see docs/tool-contract.md):
 * - id, category, subdomain, path, languages, runtime, storage,
 *   dataClass, permissions, related, keywords, ads, status, testStatus:
 *   the registry row (permissions are additionally verified against the
 *   app sources by scripts/check-contract.mjs).
 * - inputs / outputs: curated kinds, one entry per implemented tool,
 *   written from the tool's spec doc and page component. Coarse kinds,
 *   not schemas. Absent for BLOCKED tools (nothing is implemented to
 *   describe) and for tools registered as NOT_STARTED.
 * - offline: derived — "service-worker" when the tool's app ships a
 *   service worker (apps/<app>/public/sw.js), else "none". The SW set
 *   below is verified against the tree by the drift checker.
 * - fileLimit: only where the implementation enforces a size cap,
 *   quoted from the enforcing constant. Most tools enforce none.
 * - specDoc: by convention `docs/tools/<id>.md`; existence is verified
 *   by the drift checker (BLOCKED tools are covered by docs/BLOCKED.md
 *   instead).
 * - faq: whether the tool's page renders the shared FAQ slot — a
 *   property of the app page components, computed by the drift checker
 *   and by scripts/gen-health.mjs, not stored here.
 * - updated: the spec doc's last git-commit date, computed by the
 *   drift checker from git history, not stored here.
 */

import { tools, type ToolDef } from "./index.js";

export type InputKind =
  | "none"
  | "text"
  | "number"
  | "date"
  | "file"
  | "image"
  | "audio"
  | "video"
  | "pdf"
  | "url"
  | "color"
  | "microphone"
  | "camera"
  | "geolocation"
  | "sensors";

export type OutputKind =
  | "none"
  | "text"
  | "number"
  | "date"
  | "file"
  | "image"
  | "audio"
  | "video"
  | "pdf"
  | "csv"
  | "code"
  | "color"
  | "chart"
  | "sound"
  | "link"
  | "display";

export type OfflineSupport = "service-worker" | "none";

export interface ToolContract {
  id: string;
  /** Coarse input kinds; undefined when nothing is implemented. */
  inputs?: InputKind[];
  /** Coarse output kinds; undefined when nothing is implemented. */
  outputs?: OutputKind[];
  /** Browser permissions the tool may request (registry, source-verified). */
  permissions: string[];
  offline: OfflineSupport;
  /** Enforced input size cap, quoted from code; undefined when none. */
  fileLimit?: string;
  /** Registry related-tool ids (curated; may be empty). */
  related: string[];
  /** Spec document path by convention; existence is checker-verified. */
  specDoc: string;
}

/**
 * Subdomain → owning app. Mirrors APP_SUBDOMAINS in
 * scripts/gen-health.mjs and SUBDOMAIN_APP in
 * scripts/audit-production.py; the drift checker compares all three.
 */
export const SUBDOMAIN_APP: Record<string, string> = {
  tools: "portal",
  clock: "time", timer: "time", stopwatch: "time", calendar: "time",
  memo: "notes", list: "notes", count: "notes",
  qr: "qr-text", text: "qr-text", translate: "qr-text",
  calc: "calc",
  dev: "dev", speed: "dev", seo: "dev",
  pdf: "media", image: "media", closet: "media",
  color: "visual", paint: "visual",
  study: "study",
  random: "fun", games: "fun", fortune: "fun",
  audio: "sensors", sound: "sensors", compass: "sensors",
  measure: "sensors", steps: "sensors", score: "sensors",
  vision: "sensors", health: "sensors",
  finance: "finance", ai: "ai", schedule: "schedule",
  file: "share", chat: "share", camera: "share", location: "share",
  map: "map",
  video: "video",
};

/** Apps that ship a service worker (apps/<app>/public/sw.js). */
export const SERVICE_WORKER_APPS: ReadonlySet<string> = new Set([
  "time",
  "notes",
  "qr-text",
  "calc",
  "study",
  "visual",
]);

/**
 * Curated input/output kinds per implemented tool. "none" means the
 * tool takes no data input beyond interaction and settings (a clock, a
 * dice roll). Written from each tool's spec doc (docs/tools/<id>.md)
 * and page component during Phase T (2026-11-17).
 */
const IO: Record<string, { inputs: InputKind[]; outputs: OutputKind[] }> = {
  // Time & productivity
  clock: { inputs: ["none"], outputs: ["text"] },
  "timezone-converter": { inputs: ["date"], outputs: ["date"] },
  timer: { inputs: ["number"], outputs: ["text", "sound"] },
  pomodoro: { inputs: ["number"], outputs: ["text", "sound"] },
  "interval-timer": { inputs: ["number"], outputs: ["text", "sound"] },
  stopwatch: { inputs: ["none"], outputs: ["text"] },
  calendar: { inputs: ["none"], outputs: ["display"] },
  "date-difference": { inputs: ["date"], outputs: ["number"] },
  "business-days": { inputs: ["date", "number", "text"], outputs: ["number", "date"] },
  "age-calculator": { inputs: ["date"], outputs: ["number"] },
  schedule: { inputs: ["text", "date"], outputs: ["link", "text"] },
  memo: { inputs: ["text"], outputs: ["text"] },
  list: { inputs: ["text"], outputs: ["text"] },
  counter: { inputs: ["none"], outputs: ["number"] },
  // QR & text
  "qr-generator": { inputs: ["text", "url"], outputs: ["image", "file"] },
  "qr-wifi": { inputs: ["text"], outputs: ["image", "file"] },
  "qr-scanner": { inputs: ["camera", "image"], outputs: ["text"] },
  "text-counter": { inputs: ["text"], outputs: ["number"] },
  "text-transform": { inputs: ["text"], outputs: ["text"] },
  "text-compare": { inputs: ["text"], outputs: ["text"] },
  translate: { inputs: ["text"], outputs: ["text"] },
  // PDF & image
  paint: { inputs: ["none"], outputs: ["image", "file"] },
  "pdf-tools": { inputs: ["pdf", "image"], outputs: ["pdf", "image"] },
  "image-tools": { inputs: ["image"], outputs: ["image"] },
  "image-ocr": { inputs: ["image"], outputs: ["text"] },
  "background-remove": { inputs: ["image"], outputs: ["image"] },
  "document-scan": { inputs: ["image"], outputs: ["image", "pdf"] },
  "table-to-csv": { inputs: ["image"], outputs: ["csv"] },
  "bulk-rename": { inputs: ["file"], outputs: ["file"] },
  "color-picker": { inputs: ["color"], outputs: ["color", "text"] },
  "palette-generator": { inputs: ["color"], outputs: ["color", "text"] },
  "gradient-generator": { inputs: ["color"], outputs: ["color", "code"] },
  "contrast-checker": { inputs: ["color"], outputs: ["number", "text"] },
  closet: { inputs: ["image", "text"], outputs: ["display"] },
  // Developer tools
  "json-formatter": { inputs: ["text"], outputs: ["code"] },
  "json-schema": { inputs: ["text"], outputs: ["text"] },
  "data-convert": { inputs: ["text"], outputs: ["text"] },
  "url-encode": { inputs: ["text"], outputs: ["text"] },
  "html-entities": { inputs: ["text"], outputs: ["text"] },
  minify: { inputs: ["text"], outputs: ["code"] },
  "excel-to-html": { inputs: ["text"], outputs: ["code"] },
  "csv-workbench": { inputs: ["text", "file"], outputs: ["csv"] },
  unicode: { inputs: ["text"], outputs: ["text"] },
  base64: { inputs: ["text", "file"], outputs: ["text", "file"] },
  uuid: { inputs: ["none"], outputs: ["text"] },
  hash: { inputs: ["text", "file"], outputs: ["text"] },
  "password-generator": { inputs: ["none"], outputs: ["text"] },
  jwt: { inputs: ["text"], outputs: ["text"] },
  "regex-tester": { inputs: ["text"], outputs: ["text"] },
  "cron-parser": { inputs: ["text"], outputs: ["text"] },
  "markdown-preview": { inputs: ["text"], outputs: ["display"] },
  "mermaid-editor": { inputs: ["text"], outputs: ["chart"] },
  "browser-info": { inputs: ["none"], outputs: ["text"] },
  "http-check": { inputs: ["url"], outputs: ["text"] },
  "ui-reference": { inputs: ["none"], outputs: ["display"] },
  "speed-test": { inputs: ["none"], outputs: ["number"] },
  "seo-tools": { inputs: ["url"], outputs: ["text"] },
  // AI tools
  "token-counter": { inputs: ["text"], outputs: ["number"] },
  "api-cost": { inputs: ["number"], outputs: ["number"] },
  "model-compare": { inputs: ["none"], outputs: ["text"] },
  "vram-calculator": { inputs: ["number"], outputs: ["number"] },
  "prompt-diff": { inputs: ["text"], outputs: ["text"] },
  "image-classification": { inputs: ["image"], outputs: ["text"] },
  summarize: { inputs: ["text"], outputs: ["text"] },
  "ai-transcription": { inputs: ["audio", "microphone"], outputs: ["text"] },
  "text-similarity": { inputs: ["text"], outputs: ["number"] },
  "semantic-search": { inputs: ["text"], outputs: ["text"] },
  // Audio & sensors
  "audio-recorder": { inputs: ["microphone"], outputs: ["audio"] },
  "text-to-speech": { inputs: ["text"], outputs: ["sound"] },
  "audio-transcription": { inputs: ["microphone"], outputs: ["text"] },
  "audio-editor": { inputs: ["audio"], outputs: ["audio"] },
  "volume-meter": { inputs: ["microphone"], outputs: ["number"] },
  "frequency-analyzer": { inputs: ["microphone"], outputs: ["chart"] },
  "tone-generator": { inputs: ["number"], outputs: ["sound"] },
  metronome: { inputs: ["number"], outputs: ["sound"] },
  "sound-effects": { inputs: ["none"], outputs: ["sound"] },
  compass: { inputs: ["sensors"], outputs: ["display"] },
  measure: { inputs: ["none"], outputs: ["number"] },
  "step-counter": { inputs: ["sensors"], outputs: ["number"] },
  scoreboard: { inputs: ["text"], outputs: ["display"] },
  "vision-check": { inputs: ["none"], outputs: ["text"] },
  "health-calculators": { inputs: ["number"], outputs: ["number"] },
  "bmi-calculator": { inputs: ["number"], outputs: ["number", "text"] },
  // Study & science
  "gpa-calculator": { inputs: ["number"], outputs: ["number"] },
  "credit-manager": { inputs: ["text", "number"], outputs: ["text"] },
  "latex-editor": { inputs: ["text"], outputs: ["display"] },
  flashcards: { inputs: ["text", "file"], outputs: ["display"] },
  "math-problems": { inputs: ["none"], outputs: ["text"] },
  "arithmetic-practice": { inputs: ["number"], outputs: ["text"] },
  bibliography: { inputs: ["text"], outputs: ["text"] },
  "doi-lookup": { inputs: ["text"], outputs: ["text"] },
  "circuit-calculator": { inputs: ["number"], outputs: ["number"] },
  statistics: { inputs: ["number"], outputs: ["number"] },
  matrix: { inputs: ["number"], outputs: ["number"] },
  "base-converter": { inputs: ["text"], outputs: ["text"] },
  "truth-table": { inputs: ["text"], outputs: ["text"] },
  "set-operations": { inputs: ["text"], outputs: ["text"] },
  probability: { inputs: ["number"], outputs: ["number"] },
  "function-graph": { inputs: ["text"], outputs: ["chart"] },
  // Finance & calculators
  calculator: { inputs: ["number"], outputs: ["number"] },
  "scientific-calculator": { inputs: ["number"], outputs: ["number"] },
  percentage: { inputs: ["number"], outputs: ["number"] },
  discount: { inputs: ["number"], outputs: ["number"] },
  "tax-calculator": { inputs: ["number"], outputs: ["number"] },
  "split-bill": { inputs: ["number"], outputs: ["number"] },
  "unit-converter": { inputs: ["number"], outputs: ["number"] },
  "compound-interest": { inputs: ["number"], outputs: ["number"] },
  mortgage: { inputs: ["number"], outputs: ["number"] },
  "fire-simulator": { inputs: ["number"], outputs: ["number"] },
  "asset-tracker": { inputs: ["text", "number"], outputs: ["number"] },
  // Random & entertainment
  "random-number": { inputs: ["number"], outputs: ["number"] },
  dice: { inputs: ["none"], outputs: ["number"] },
  "coin-flip": { inputs: ["none"], outputs: ["text"] },
  roulette: { inputs: ["text"], outputs: ["text"] },
  "lunch-picker": { inputs: ["text"], outputs: ["text"] },
  "team-splitter": { inputs: ["text"], outputs: ["text"] },
  "order-picker": { inputs: ["text"], outputs: ["text"] },
  "math-game": { inputs: ["number"], outputs: ["text"] },
  "memory-game": { inputs: ["none"], outputs: ["display"] },
  "puzzle-game": { inputs: ["none"], outputs: ["display"] },
  "card-game": { inputs: ["none"], outputs: ["display"] },
  fortune: { inputs: ["none"], outputs: ["text"] },
  // Sharing & information
  "file-share": { inputs: ["file"], outputs: ["file"] },
  chat: { inputs: ["text"], outputs: ["text"] },
  "camera-share": { inputs: ["camera"], outputs: ["video"] },
  "location-share": { inputs: ["geolocation"], outputs: ["link"] },
  map: { inputs: ["text", "geolocation"], outputs: ["display"] },
  workspace: { inputs: ["text", "file"], outputs: ["text", "file"] },
  // Video tools
  "video-tools": { inputs: ["video"], outputs: ["video"] },
  "video-stills": { inputs: ["video"], outputs: ["image"] },
  "video-contact-sheet": { inputs: ["video"], outputs: ["image"] },
  "subtitle-editor": { inputs: ["text", "file"], outputs: ["file"] },
  "video-trim": { inputs: ["video"], outputs: ["video"] },
  "video-resize": { inputs: ["video"], outputs: ["video"] },
  "video-rotate": { inputs: ["video"], outputs: ["video"] },
  "video-compress": { inputs: ["video"], outputs: ["video"] },
  "video-extract-audio": { inputs: ["video"], outputs: ["audio"] },
  "video-convert": { inputs: ["video"], outputs: ["video"] },
  "video-join": { inputs: ["video"], outputs: ["video"] },
  "video-gif": { inputs: ["video"], outputs: ["image"] },
};

/**
 * Enforced input size caps, quoted from the enforcing code. Only three
 * exist platform-wide (Phase T audit, 2026-11-17): the media library's
 * shared 50 MB cap and the Base64 tool's 10 MB file cap. The video
 * tools' 100 MB figure is a warning threshold, not a cap, and is
 * deliberately not listed here.
 */
const FILE_LIMITS: Record<string, string> = {
  "pdf-tools": "50 MB total across selected files (MAX_TOTAL_BYTES, apps/media/src/lib/files.ts)",
  "document-scan": "50 MB per file (MAX_TOTAL_BYTES, apps/media/src/lib/files.ts)",
  base64: "10 MB per file (MAX_FILE_BYTES, apps/dev/src/components/Base64Tool.tsx)",
};

export function buildToolContract(tool: ToolDef): ToolContract {
  const app = SUBDOMAIN_APP[tool.subdomain];
  const io = IO[tool.id];
  return {
    id: tool.id,
    ...(io ? { inputs: io.inputs, outputs: io.outputs } : {}),
    permissions: tool.permissions,
    offline: app !== undefined && SERVICE_WORKER_APPS.has(app) ? "service-worker" : "none",
    ...(FILE_LIMITS[tool.id] ? { fileLimit: FILE_LIMITS[tool.id] } : {}),
    related: tool.related,
    specDoc: `docs/tools/${tool.id}.md`,
  };
}

export const toolContracts: ToolContract[] = tools.map(buildToolContract);

const contractById = new Map(toolContracts.map((c) => [c.id, c]));

export function getToolContract(id: string): ToolContract | undefined {
  return contractById.get(id);
}

/** Coverage summary, computed from the same data the checker verifies. */
export function contractCoverage(): {
  total: number;
  ioDeclared: number;
  ioExpected: number;
  fileLimitsDeclared: number;
  permissionsDeclared: number;
  offlineCapable: number;
  relatedLinked: number;
} {
  const expected = tools.filter((t) => t.status !== "BLOCKED" && t.status !== "NOT_STARTED");
  return {
    total: tools.length,
    ioDeclared: toolContracts.filter((c) => c.inputs !== undefined).length,
    ioExpected: expected.length,
    fileLimitsDeclared: toolContracts.filter((c) => c.fileLimit !== undefined).length,
    permissionsDeclared: toolContracts.filter((c) => c.permissions.length > 0).length,
    offlineCapable: toolContracts.filter((c) => c.offline === "service-worker").length,
    relatedLinked: toolContracts.filter((c) => c.related.length > 0).length,
  };
}
