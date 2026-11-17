/**
 * Tool → icon mapping for tool cards and personal rails (UI-3).
 *
 * This module is the ONE place that decides which shared icon a
 * tool wears. Resolution order: a per-tool override below, then
 * the tool's category icon, then a generic file icon. Icons are
 * the shared stroke set in `./icons.ts` — geometry lives there,
 * assignment lives here, so a tool's icon can be re-assigned
 * without touching either renderer (Icon.astro / react Icon).
 *
 * Overrides exist where the category icon would misdescribe the
 * tool (a stopwatch is not a wall clock; a QR scanner is a scan
 * frame, not a camera). Everything else inherits its category,
 * which keeps the map small enough to audit at a glance.
 */
import type { IconName } from "./icons.js";

/** One icon per registry category. Keys are registry category ids. */
export const CATEGORY_ICONS: Record<string, IconName> = {
  time: "clock",
  "qr-text": "qr-code",
  "pdf-image": "image",
  dev: "code",
  ai: "sparkles",
  "audio-sensors": "mic",
  study: "book",
  finance: "chart",
  fun: "dice",
  sharing: "share",
  video: "video",
};

/** Per-tool overrides, keyed by registry tool id. */
export const TOOL_ICONS: Record<string, IconName> = {
  // time
  "timezone-converter": "globe",
  timer: "timer",
  pomodoro: "timer",
  "interval-timer": "timer",
  stopwatch: "timer",
  calendar: "calendar",
  "date-difference": "calendar",
  "business-days": "calendar",
  "age-calculator": "calendar",
  schedule: "calendar",
  memo: "file",
  list: "list",
  counter: "plus",
  // qr-text
  "qr-scanner": "scan",
  "text-counter": "type",
  "text-transform": "type",
  "text-compare": "copy",
  translate: "globe",
  // pdf-image
  paint: "palette",
  "pdf-tools": "file",
  "image-ocr": "scan",
  "document-scan": "scan",
  "table-to-csv": "list",
  "bulk-rename": "type",
  "color-picker": "palette",
  "palette-generator": "palette",
  "gradient-generator": "palette",
  "contrast-checker": "eye",
  // dev
  "data-convert": "refresh",
  "url-encode": "link",
  uuid: "hash",
  hash: "hash",
  "password-generator": "lock",
  jwt: "lock",
  "markdown-preview": "type",
  "mermaid-editor": "share",
  "browser-info": "monitor",
  "http-check": "globe",
  "speed-test": "zap",
  "seo-tools": "chart",
  unicode: "type",
  "cron-parser": "clock",
  "excel-to-html": "list",
  "csv-workbench": "list",
  "ui-reference": "sliders",
  // ai
  "token-counter": "type",
  "api-cost": "chart",
  "model-compare": "chart",
  "image-classification": "image",
  summarize: "file",
  "ai-transcription": "mic",
  "text-similarity": "copy",
  "prompt-diff": "copy",
  "semantic-search": "search",
  // audio-sensors
  "audio-recorder": "mic",
  "text-to-speech": "volume",
  "audio-transcription": "mic",
  "audio-editor": "sliders",
  "volume-meter": "volume",
  "frequency-analyzer": "chart",
  "tone-generator": "music",
  metronome: "music",
  "sound-effects": "music",
  compass: "compass",
  measure: "ruler",
  "step-counter": "zap",
  scoreboard: "chart",
  "vision-check": "eye",
  "health-calculators": "heart",
  "bmi-calculator": "heart",
  // study
  "latex-editor": "type",
  flashcards: "layers",
  statistics: "chart",
  "function-graph": "chart",
  probability: "dice",
  "base-converter": "refresh",
  "circuit-calculator": "zap",
  // finance
  calculator: "calculator",
  "scientific-calculator": "calculator",
  percentage: "percent",
  discount: "percent",
  "tax-calculator": "percent",
  "split-bill": "calculator",
  "unit-converter": "ruler",
  mortgage: "home",
  "real-estate-stats": "home",
  // fun
  "random-number": "hash",
  fortune: "sparkles",
  "math-game": "calculator",
  "memory-game": "layers",
  // sharing
  chat: "message",
  "camera-share": "camera",
  "location-share": "map-pin",
  map: "map-pin",
  workspace: "folder-open",
  // video
  "video-stills": "image",
  "video-contact-sheet": "image",
  "subtitle-editor": "type",
  "video-extract-audio": "music",
  "video-gif": "image",
};

/** The icon a tool wears: override → category → generic file. */
export function toolIcon(toolId: string, category: string): IconName {
  return TOOL_ICONS[toolId] ?? CATEGORY_ICONS[category] ?? "file";
}
