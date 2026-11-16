/**
 * Pure ffmpeg argument builders for the ffmpeg.wasm tools.
 *
 * Every builder takes plain options plus the virtual file names the
 * engine will use inside the WASM filesystem, and returns the argv
 * arrays to execute (GIF needs two passes; everything else one), the
 * output file name and its MIME type. No builder touches the DOM or
 * the ffmpeg instance, so all of them are unit-tested directly.
 *
 * Encoder choices target the @ffmpeg/core 0.12.x single-thread build:
 * libx264 + native AAC for MP4, libvpx (VP8) + libopus for WebM,
 * libmp3lame for MP3, pcm_s16le for WAV, and the native GIF encoder.
 */

import { formatSecondsArg } from "./time";

export interface BuiltJob {
  /** argv per pass, in execution order (no program name). */
  passes: string[][];
  outputName: string;
  outputMime: string;
}

/** Files above this size get a "large file" warning before processing. */
export const ENGINE_WARN_BYTES = 100 * 1024 * 1024;

/** True when a file is large enough to warn about WASM memory limits. */
export function isLargeForWasm(bytes: number): boolean {
  return bytes > ENGINE_WARN_BYTES;
}

/**
 * Virtual input name for the WASM filesystem: "input<index>.<ext>".
 * The extension is taken from the original file name, lowercased and
 * restricted to short alphanumerics; anything unusual falls back to
 * ".mp4" (ffmpeg probes the actual content anyway).
 */
export function safeInputName(fileName: string, index = 0): string {
  const dot = fileName.lastIndexOf(".");
  const raw = dot > 0 ? fileName.slice(dot + 1).toLowerCase() : "";
  const ext = /^[a-z0-9]{1,5}$/.test(raw) ? raw : "mp4";
  return `input${index}.${ext}`;
}

/** Extension (with dot, lowercased) of a virtual or real file name. */
export function extOf(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot).toLowerCase() : "";
}

const X264 = ["-c:v", "libx264", "-preset", "veryfast"] as const;
const AAC = ["-c:a", "aac", "-b:a", "128k"] as const;

/* ---------------------------------- trim --------------------------------- */

export interface TrimOptions {
  start: number;
  duration: number;
  /** accurate: re-encode (frame-exact). fast: stream copy (keyframe cuts). */
  mode: "accurate" | "fast";
}

export function buildTrimArgs(input: string, outputBase: string, opts: TrimOptions): BuiltJob {
  const start = formatSecondsArg(opts.start);
  const dur = formatSecondsArg(opts.duration);
  if (opts.mode === "fast") {
    const ext = extOf(input) || ".mp4";
    const outputName = `${outputBase}-trimmed${ext}`;
    return {
      passes: [["-ss", start, "-i", input, "-t", dur, "-c", "copy", outputName]],
      outputName,
      outputMime: mimeForExt(ext),
    };
  }
  const outputName = `${outputBase}-trimmed.mp4`;
  return {
    passes: [
      // fps=30 (CFR conversion) is load-bearing, not cosmetic: inputs
      // whose frames carry multi-second durations (slideshow exports,
      // some screen recorders) otherwise keep the first frame's full
      // duration and the output overruns the requested range — a
      // 0–3s trim of a 5-frame slideshow produced a 7.56s video
      // stream (audio was exactly 3s). Verified 2026-11-16 against
      // the real file, with and without the filter.
      ["-ss", start, "-i", input, "-t", dur, "-vf", "fps=30", ...X264, "-crf", "18", ...AAC, "-movflags", "+faststart", outputName],
    ],
    outputName,
    outputMime: "video/mp4",
  };
}

/* --------------------------------- resize -------------------------------- */

export interface ResizeOptions {
  /** Target width in px, or undefined to derive from height. */
  width?: number;
  /** Target height in px, or undefined to derive from width. */
  height?: number;
  /** Pad to the exact box instead of shrinking inside it. */
  keepAspect: boolean;
}

/**
 * Builds the scale filter. With keepAspect and both dimensions, the
 * video is scaled down inside the box and padded to the exact size;
 * with one dimension, the other follows the aspect ratio (-2 keeps it
 * even, as encoders require).
 */
export function buildScaleFilter(opts: ResizeOptions): string {
  const { width, height } = opts;
  if (width !== undefined && height !== undefined) {
    if (!opts.keepAspect) return `scale=${width}:${height}`;
    return `scale=${width}:${height}:force_original_aspect_ratio=decrease,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2`;
  }
  if (height !== undefined) return `scale=-2:${height}`;
  if (width !== undefined) return `scale=${width}:-2`;
  throw new Error("buildScaleFilter: width or height is required");
}

export function buildResizeArgs(input: string, outputBase: string, opts: ResizeOptions): BuiltJob {
  const outputName = `${outputBase}-resized.mp4`;
  return {
    passes: [
      ["-i", input, "-vf", buildScaleFilter(opts), ...X264, "-crf", "20", ...AAC, "-movflags", "+faststart", outputName],
    ],
    outputName,
    outputMime: "video/mp4",
  };
}

/* --------------------------------- rotate -------------------------------- */

export type RotateOp = "cw" | "ccw" | "180" | "hflip" | "vflip";

export function buildRotateFilter(op: RotateOp): string {
  switch (op) {
    case "cw":
      return "transpose=1";
    case "ccw":
      return "transpose=2";
    case "180":
      return "hflip,vflip";
    case "hflip":
      return "hflip";
    case "vflip":
      return "vflip";
  }
}

export function buildRotateArgs(input: string, outputBase: string, op: RotateOp): BuiltJob {
  const outputName = `${outputBase}-rotated.mp4`;
  return {
    passes: [
      ["-i", input, "-vf", buildRotateFilter(op), ...X264, "-crf", "20", ...AAC, "-movflags", "+faststart", outputName],
    ],
    outputName,
    outputMime: "video/mp4",
  };
}

/* -------------------------------- compress ------------------------------- */

export interface CompressPreset {
  id: "light" | "balanced" | "strong";
  crf: number;
}

export const COMPRESS_PRESETS: CompressPreset[] = [
  { id: "light", crf: 24 },
  { id: "balanced", crf: 28 },
  { id: "strong", crf: 33 },
];

export function buildCompressArgs(input: string, outputBase: string, preset: CompressPreset): BuiltJob {
  const outputName = `${outputBase}-compressed.mp4`;
  return {
    passes: [
      ["-i", input, ...X264, "-crf", String(preset.crf), "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", outputName],
    ],
    outputName,
    outputMime: "video/mp4",
  };
}

/* ------------------------------ extract audio ---------------------------- */

export type AudioFormat = "mp3" | "m4a" | "wav";

export function buildExtractAudioArgs(input: string, outputBase: string, format: AudioFormat): BuiltJob {
  switch (format) {
    case "mp3": {
      const outputName = `${outputBase}.mp3`;
      return {
        passes: [["-i", input, "-vn", "-c:a", "libmp3lame", "-q:a", "2", outputName]],
        outputName,
        outputMime: "audio/mpeg",
      };
    }
    case "m4a": {
      const outputName = `${outputBase}.m4a`;
      return {
        passes: [["-i", input, "-vn", "-c:a", "aac", "-b:a", "192k", outputName]],
        outputName,
        outputMime: "audio/mp4",
      };
    }
    case "wav": {
      const outputName = `${outputBase}.wav`;
      return {
        passes: [["-i", input, "-vn", "-c:a", "pcm_s16le", outputName]],
        outputName,
        outputMime: "audio/wav",
      };
    }
  }
}

/* --------------------------------- convert ------------------------------- */

export type ConvertTarget = "mp4" | "webm";

export function buildConvertArgs(input: string, outputBase: string, target: ConvertTarget): BuiltJob {
  if (target === "mp4") {
    const outputName = `${outputBase}.mp4`;
    return {
      passes: [["-i", input, ...X264, "-crf", "20", ...AAC, "-movflags", "+faststart", outputName]],
      outputName,
      outputMime: "video/mp4",
    };
  }
  const outputName = `${outputBase}.webm`;
  return {
    passes: [
      ["-i", input, "-c:v", "libvpx", "-b:v", "0", "-crf", "12", "-c:a", "libopus", "-b:a", "128k", outputName],
    ],
    outputName,
    outputMime: "video/webm",
  };
}

/* ---------------------------------- join --------------------------------- */

/** Content of the concat demuxer list file for the given input names. */
export function buildConcatList(names: string[]): string {
  return names.map((name) => `file '${name}'`).join("\n") + "\n";
}

export function buildJoinArgs(listName: string, outputBase: string, ext: string): BuiltJob {
  const outputName = `${outputBase}-joined${ext}`;
  return {
    passes: [["-f", "concat", "-safe", "0", "-i", listName, "-c", "copy", outputName]],
    outputName,
    outputMime: mimeForExt(ext),
  };
}

/* ----------------------------------- gif --------------------------------- */

export interface GifOptions {
  start: number;
  duration: number;
  fps: number;
  width: number;
}

export function buildGifArgs(input: string, outputBase: string, opts: GifOptions): BuiltJob {
  const outputName = `${outputBase}.gif`;
  const palette = "palette.png";
  const filters = `fps=${opts.fps},scale=${opts.width}:-1:flags=lanczos`;
  return {
    passes: [
      ["-ss", formatSecondsArg(opts.start), "-t", formatSecondsArg(opts.duration), "-i", input, "-vf", `${filters},palettegen`, palette],
      [
        "-ss", formatSecondsArg(opts.start), "-t", formatSecondsArg(opts.duration), "-i", input, "-i", palette,
        "-filter_complex", `${filters}[x];[x][1:v]paletteuse`,
        outputName,
      ],
    ],
    outputName,
    outputMime: "image/gif",
  };
}

/* --------------------------------- helpers ------------------------------- */

export function mimeForExt(ext: string): string {
  switch (ext) {
    case ".mp4":
    case ".m4a":
      return ext === ".mp4" ? "video/mp4" : "audio/mp4";
    case ".webm":
      return "video/webm";
    case ".mov":
      return "video/quicktime";
    case ".mp3":
      return "audio/mpeg";
    case ".wav":
      return "audio/wav";
    case ".gif":
      return "image/gif";
    default:
      return "application/octet-stream";
  }
}
