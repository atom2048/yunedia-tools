/**
 * Shared helpers for the on-device model tools.
 *
 * @huggingface/transformers is loaded ONLY through the dynamic import in
 * loadTransformers(), called from event handlers, so the static build and
 * the initial page load never fetch or execute the ML runtime. Each island
 * caches its own pipeline instance in a module-level variable.
 */

export interface ProgressInfo {
  status?: string;
  name?: string;
  file?: string;
  progress?: number;
  loaded?: number;
  total?: number;
}

export type ProgressFn = (info: ProgressInfo) => void;

/** A transformers.js pipeline callable, loosely typed on purpose. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyPipeline = (input: any, options?: any) => Promise<any>;

export async function loadTransformers() {
  return import("@huggingface/transformers");
}

/** Human-readable one-line progress text for a progress_callback event. */
export function formatProgress(info: ProgressInfo): string | null {
  if (info.status === "progress" && info.file) {
    const pct =
      typeof info.progress === "number" ? ` ${Math.round(info.progress)}%` : "";
    return `${info.file}${pct}`;
  }
  if (info.status === "initiate" && info.file) return info.file;
  if (info.status === "done" && info.file) return `${info.file} ✓`;
  return null;
}

/**
 * Track the latest progress line per file so the UI can show one compact
 * status block while a model downloads.
 */
export function makeProgressTracker(setStatus: (text: string) => void): ProgressFn {
  const files = new Map<string, string>();
  return (info) => {
    const line = formatProgress(info);
    if (line && info.file) files.set(info.file, line);
    if (files.size > 0) setStatus([...files.values()].join("\n"));
  };
}

export interface DownloadProgress {
  /** Aggregate 0-100 across every file seen so far, or null while unknown. */
  percent: number | null;
  /** The same per-file text lines makeProgressTracker would show. */
  text: string;
}

/**
 * Like makeProgressTracker, but also aggregates the per-file byte counts
 * (loaded/total summed across files) into a single percentage so the UI
 * can render one progress bar next to the text lines. Falls back to the
 * mean of the per-file percentages for events that carry no byte counts.
 */
export function makeDownloadProgressTracker(
  onUpdate: (update: DownloadProgress) => void,
): ProgressFn {
  const files = new Map<
    string,
    { loaded: number; total: number; percent: number | null; line: string }
  >();
  return (info) => {
    if (info.file) {
      const entry = files.get(info.file) ?? {
        loaded: 0,
        total: 0,
        percent: null,
        line: "",
      };
      if (typeof info.total === "number" && info.total > 0) entry.total = info.total;
      if (info.status === "progress") {
        if (typeof info.loaded === "number") entry.loaded = info.loaded;
        if (typeof info.progress === "number") entry.percent = info.progress;
      }
      if (info.status === "done") {
        entry.loaded = entry.total > 0 ? entry.total : entry.loaded;
        entry.percent = 100;
      }
      const line = formatProgress(info);
      if (line) entry.line = line;
      files.set(info.file, entry);
    }
    if (files.size === 0) return;
    let loadedSum = 0;
    let totalSum = 0;
    const percents: number[] = [];
    for (const f of files.values()) {
      loadedSum += f.loaded;
      totalSum += f.total;
      if (f.percent !== null) percents.push(f.percent);
    }
    let percent: number | null = null;
    if (totalSum > 0) {
      percent = Math.min(100, Math.round((loadedSum / totalSum) * 100));
    } else if (percents.length > 0) {
      percent = Math.round(percents.reduce((a, b) => a + b, 0) / percents.length);
    }
    const text = [...files.values()]
      .map((f) => f.line)
      .filter((line) => line !== "")
      .join("\n");
    if (text) onUpdate({ percent, text });
  };
}
