/**
 * Image steps for the engine: pure canvas-based, no React.
 *
 * Extracted from the render pipeline the audit found inside
 * apps/media ImageTools (decode -> draw -> canvas.toBlob). Crop did
 * not exist in the app at all (audit §2.1) and is written here.
 *
 * Everything runs against the platform canvas: OffscreenCanvas +
 * createImageBitmap where available, with an <img> + <canvas>
 * fallback. Outside a DOM environment the steps reject with a clear
 * error instead of failing obscurely — config validation runs first,
 * so invalid configs are reported the same way everywhere.
 */

import { registerSteps } from "./registry.js";
import type { Artifact, StepContext, StepDef } from "./types.js";

/** Same 50 MiB input cap as the media app (apps/media/src/lib/files.ts). */
export const MAX_IMAGE_INPUT_BYTES = 50 * 1024 * 1024;

type ImageArtifact = Extract<Artifact, { kind: "image" }>;

function requireImage(input: Artifact, stepId: string): ImageArtifact {
  if (input.kind !== "image") {
    throw new Error(`Step "${stepId}" requires an image artifact, got "${input.kind}"`);
  }
  return input;
}

function abortError(): Error {
  const error = new Error("The operation was aborted");
  error.name = "AbortError";
  return error;
}

function throwIfAborted(ctx: StepContext): void {
  if (ctx.signal.aborted) throw abortError();
}

/* ------------------------------ canvas plumbing ----------------------------- */

type AnyCanvas = HTMLCanvasElement | OffscreenCanvas;
type AnyCanvasContext = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

function requireDom(stepId: string): void {
  const hasCanvas =
    typeof OffscreenCanvas !== "undefined" || typeof document !== "undefined";
  const hasDecode =
    typeof createImageBitmap !== "undefined" || typeof document !== "undefined";
  if (!hasCanvas || !hasDecode) {
    throw new Error(
      `Step "${stepId}" requires a DOM environment (canvas APIs unavailable)`,
    );
  }
}

function createCanvas(width: number, height: number): AnyCanvas {
  if (typeof OffscreenCanvas !== "undefined") {
    return new OffscreenCanvas(width, height);
  }
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function canvasContext(canvas: AnyCanvas): AnyCanvasContext {
  const ctx = canvas.getContext("2d") as AnyCanvasContext | null;
  if (ctx === null) throw new Error("Could not get a 2D canvas context");
  return ctx;
}

function canvasToBlob(
  canvas: AnyCanvas,
  type: string,
  quality?: number,
): Promise<Blob> {
  if (canvas instanceof OffscreenCanvas) {
    return canvas.convertToBlob(
      quality === undefined ? { type } : { type, quality },
    );
  }
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob !== null) resolve(blob);
        else reject(new Error(`Canvas could not encode the image as ${type}`));
      },
      type,
      quality,
    );
  });
}

interface DecodedImage {
  source: CanvasImageSource;
  width: number;
  height: number;
  dispose: () => void;
}

/** Decode an image Blob into a drawable source (ImageBitmap preferred). */
async function decodeImage(blob: Blob): Promise<DecodedImage> {
  if (typeof createImageBitmap !== "undefined") {
    const bitmap = await createImageBitmap(blob);
    return {
      source: bitmap,
      width: bitmap.width,
      height: bitmap.height,
      dispose: () => bitmap.close(),
    };
  }
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("The image could not be decoded"));
      img.src = url;
    });
    return {
      source: img,
      width: img.naturalWidth,
      height: img.naturalHeight,
      dispose: () => URL.revokeObjectURL(url),
    };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

/**
 * Draw a source region into a fresh canvas and encode it. The output
 * mime is whatever the canvas actually produced (canvas encoders fall
 * back to PNG for types they cannot encode, per the HTML spec), so
 * callers must read it from the returned Blob, not assume the request.
 */
async function renderRegion(
  decoded: DecodedImage,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  dw: number,
  dh: number,
  format: string,
  quality?: number,
): Promise<Blob> {
  const canvas = createCanvas(dw, dh);
  const ctx = canvasContext(canvas);
  ctx.drawImage(decoded.source, sx, sy, sw, sh, 0, 0, dw, dh);
  return canvasToBlob(canvas, format, quality);
}

/* ------------------------------- config utils ------------------------------ */

function numberConfig(
  config: Record<string, unknown>,
  key: string,
  fallback: number,
): number {
  const value = config[key];
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

interface FitSize {
  width: number;
  height: number;
}

/**
 * Target size for image.resize, shared by image.compress: explicit
 * width/height win (a 0 side is derived from the aspect ratio);
 * otherwise the image is fitted inside maxWidth x maxHeight and never
 * enlarged.
 */
export function resolveResizeTarget(
  srcW: number,
  srcH: number,
  config: Record<string, unknown>,
): FitSize {
  const explicitW = numberConfig(config, "width", 0);
  const explicitH = numberConfig(config, "height", 0);
  if (explicitW < 0 || explicitH < 0) {
    throw new Error("image size config: width/height must be >= 0");
  }
  if (explicitW > 0 || explicitH > 0) {
    const width =
      explicitW > 0 ? Math.round(explicitW) : Math.round((explicitH * srcW) / srcH);
    const height =
      explicitH > 0 ? Math.round(explicitH) : Math.round((explicitW * srcH) / srcW);
    return { width: Math.max(1, width), height: Math.max(1, height) };
  }
  const maxWidth = numberConfig(config, "maxWidth", 1920);
  const maxHeight = numberConfig(config, "maxHeight", 1920);
  if (maxWidth <= 0 || maxHeight <= 0) {
    throw new Error("image size config: maxWidth/maxHeight must be > 0");
  }
  const scale = Math.min(1, maxWidth / srcW, maxHeight / srcH);
  return {
    width: Math.max(1, Math.round(srcW * scale)),
    height: Math.max(1, Math.round(srcH * scale)),
  };
}

const RESIZE_CONFIG = [
  { key: "maxWidth", label: "Max width (px)", type: "number", default: 1920 },
  { key: "maxHeight", label: "Max height (px)", type: "number", default: 1920 },
  { key: "width", label: "Width (px, 0 = auto)", type: "number", default: 0 },
  { key: "height", label: "Height (px, 0 = auto)", type: "number", default: 0 },
] as const;

/* ---------------------------------- steps ---------------------------------- */

/** Resize an image: explicit width/height, or fit within max bounds. */
export const imageResizeStep: StepDef = {
  id: "image.resize",
  title: "Resize image",
  input: "image",
  output: "image",
  privacy: "local",
  limits: { maxInputBytes: MAX_IMAGE_INPUT_BYTES },
  config: [...RESIZE_CONFIG],
  run: async (input, config, ctx) => {
    const source = requireImage(input, "image.resize");
    // Validate config numbers before touching the DOM so a bad config
    // fails identically in every environment.
    if (numberConfig(config, "width", 0) < 0 || numberConfig(config, "height", 0) < 0) {
      throw new Error("image.resize config: width/height must be >= 0");
    }
    requireDom("image.resize");
    throwIfAborted(ctx);
    const decoded = await decodeImage(source.blob);
    try {
      const target = resolveResizeTarget(decoded.width, decoded.height, config);
      const blob = await renderRegion(
        decoded,
        0,
        0,
        decoded.width,
        decoded.height,
        target.width,
        target.height,
        source.mime || "image/png",
      );
      return {
        kind: "image",
        blob,
        mime: blob.type,
        ...(source.name !== undefined ? { name: source.name } : {}),
        meta: {
          ...(source.meta ?? {}),
          width: target.width,
          height: target.height,
          beforeBytes: source.blob.size,
          afterBytes: blob.size,
        },
      };
    } finally {
      decoded.dispose();
    }
  },
};

/**
 * Crop an image by fractional region (0..1 of the source size). The
 * default region is the full image, which is a valid no-op re-encode.
 */
export const imageCropStep: StepDef = {
  id: "image.crop",
  title: "Crop image",
  input: "image",
  output: "image",
  privacy: "local",
  limits: { maxInputBytes: MAX_IMAGE_INPUT_BYTES },
  config: [
    { key: "x", label: "Left (0-1)", type: "number", default: 0 },
    { key: "y", label: "Top (0-1)", type: "number", default: 0 },
    { key: "width", label: "Width (0-1)", type: "number", default: 1 },
    { key: "height", label: "Height (0-1)", type: "number", default: 1 },
  ],
  run: async (input, config, ctx) => {
    const source = requireImage(input, "image.crop");
    const x = numberConfig(config, "x", 0);
    const y = numberConfig(config, "y", 0);
    const width = numberConfig(config, "width", 1);
    const height = numberConfig(config, "height", 1);
    // Bounds are validated before decoding so invalid regions fail the
    // same way in every environment.
    for (const [key, value] of [
      ["x", x],
      ["y", y],
      ["width", width],
      ["height", height],
    ] as const) {
      if (value < 0 || value > 1) {
        throw new Error(`image.crop config: ${key} must be between 0 and 1, got ${value}`);
      }
    }
    if (width <= 0 || height <= 0) {
      throw new Error("image.crop config: width and height must be > 0");
    }
    if (x + width > 1 || y + height > 1) {
      throw new Error(
        `image.crop config: region (x + width = ${x + width}, y + height = ${y + height}) exceeds the image bounds`,
      );
    }
    requireDom("image.crop");
    throwIfAborted(ctx);
    const decoded = await decodeImage(source.blob);
    try {
      const sx = Math.min(decoded.width - 1, Math.round(x * decoded.width));
      const sy = Math.min(decoded.height - 1, Math.round(y * decoded.height));
      const sw = Math.max(1, Math.min(decoded.width - sx, Math.round(width * decoded.width)));
      const sh = Math.max(1, Math.min(decoded.height - sy, Math.round(height * decoded.height)));
      const blob = await renderRegion(
        decoded,
        sx,
        sy,
        sw,
        sh,
        sw,
        sh,
        source.mime || "image/png",
      );
      return {
        kind: "image",
        blob,
        mime: blob.type,
        ...(source.name !== undefined ? { name: source.name } : {}),
        meta: {
          ...(source.meta ?? {}),
          width: sw,
          height: sh,
          beforeBytes: source.blob.size,
          afterBytes: blob.size,
        },
      };
    } finally {
      decoded.dispose();
    }
  },
};

/**
 * Re-encode an image in the chosen format/quality, optionally capping
 * its dimensions first (the resize fit rule). This is the media app's
 * "compress": JPEG/WebP quality on the canvas encode. PNG ignores
 * quality. The size outcome is reported in meta, never promised —
 * a re-encode can come out larger than the input.
 */
export const imageCompressStep: StepDef = {
  id: "image.compress",
  title: "Compress / convert image",
  input: "image",
  output: "image",
  privacy: "local",
  limits: { maxInputBytes: MAX_IMAGE_INPUT_BYTES },
  config: [
    {
      key: "format",
      label: "Format",
      type: "select",
      options: ["image/jpeg", "image/webp", "image/png"],
      default: "image/jpeg",
    },
    { key: "quality", label: "Quality (0-1)", type: "number", default: 0.82 },
    { key: "maxWidth", label: "Max width (px)", type: "number", default: 1920 },
    { key: "maxHeight", label: "Max height (px)", type: "number", default: 1920 },
  ],
  run: async (input, config, ctx) => {
    const source = requireImage(input, "image.compress");
    const format =
      typeof config.format === "string" ? config.format : "image/jpeg";
    if (format !== "image/jpeg" && format !== "image/webp" && format !== "image/png") {
      throw new Error(`image.compress config: unsupported format "${format}"`);
    }
    const quality = numberConfig(config, "quality", 0.82);
    if (quality < 0 || quality > 1) {
      throw new Error(`image.compress config: quality must be between 0 and 1, got ${quality}`);
    }
    requireDom("image.compress");
    throwIfAborted(ctx);
    const decoded = await decodeImage(source.blob);
    try {
      const target = resolveResizeTarget(decoded.width, decoded.height, {
        maxWidth: config.maxWidth,
        maxHeight: config.maxHeight,
        width: 0,
        height: 0,
      });
      const blob = await renderRegion(
        decoded,
        0,
        0,
        decoded.width,
        decoded.height,
        target.width,
        target.height,
        format,
        format === "image/png" ? undefined : quality,
      );
      return {
        kind: "image",
        blob,
        mime: blob.type,
        ...(source.name !== undefined ? { name: source.name } : {}),
        meta: {
          ...(source.meta ?? {}),
          width: target.width,
          height: target.height,
          beforeBytes: source.blob.size,
          afterBytes: blob.size,
        },
      };
    } finally {
      decoded.dispose();
    }
  },
};

export const imageSteps: readonly StepDef[] = [
  imageResizeStep,
  imageCropStep,
  imageCompressStep,
];

/** Register all image steps (skips any already registered). */
export function registerImageSteps(): void {
  registerSteps(imageSteps);
}
