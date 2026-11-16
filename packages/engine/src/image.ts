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

export function requireDom(stepId: string): void {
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

export function createCanvas(width: number, height: number): AnyCanvas {
  if (typeof OffscreenCanvas !== "undefined") {
    return new OffscreenCanvas(width, height);
  }
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

export function canvasContext(canvas: AnyCanvas): AnyCanvasContext {
  const ctx = canvas.getContext("2d") as AnyCanvasContext | null;
  if (ctx === null) throw new Error("Could not get a 2D canvas context");
  return ctx;
}

export function canvasToBlob(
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

export interface DecodedImage {
  source: CanvasImageSource;
  width: number;
  height: number;
  dispose: () => void;
}

/** Decode an image Blob into a drawable source (ImageBitmap preferred). */
export async function decodeImage(blob: Blob): Promise<DecodedImage> {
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

/* --------------------------- metadata (EXIF) ------------------------------ */

/**
 * What the metadata inspector found in an image file. Deliberately
 * minimal: camera make/model, the two common datetime fields, and GPS
 * *presence* only — coordinates are never decoded, and no other TIFF
 * tags are read. For PNG the inspector reports chunk-level presence
 * flags instead (PNG has no TIFF EXIF unless an eXIf chunk exists).
 */
export interface ImageMetadataInfo {
  format: "jpeg" | "png" | "other";
  /** A JPEG APP1 "Exif" segment (or a PNG eXIf chunk) is present. */
  hasExif: boolean;
  make?: string;
  model?: string;
  /** TIFF DateTime (0x0132), verbatim "YYYY:MM:DD HH:MM:SS". */
  dateTime?: string;
  /** EXIF DateTimeOriginal (0x9003), verbatim. */
  dateTimeOriginal?: string;
  /** A GPS IFD with at least one entry exists. Values are never read. */
  hasGps: boolean;
  gpsTagCount: number;
  /** PNG only: an eXIf chunk is present. */
  pngExifChunk?: boolean;
  /** PNG only: any of tEXt / iTXt / zTXt chunks is present. */
  pngTextChunks?: boolean;
}

const EXIF_HEADER = [0x45, 0x78, 0x69, 0x66, 0x00, 0x00]; // "Exif\0\0"
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function asciiAt(bytes: Uint8Array, offset: number, length: number): string {
  let out = "";
  for (let i = 0; i < length; i += 1) {
    const byte = bytes[offset + i];
    if (byte === undefined || byte === 0) break;
    out += String.fromCharCode(byte);
  }
  return out;
}

interface TiffReader {
  u16: (offset: number) => number;
  u32: (offset: number) => number;
}

function tiffReader(bytes: Uint8Array, base: number): TiffReader | null {
  const order = asciiAt(bytes, base, 2);
  const little = order === "II";
  if (!little && order !== "MM") return null;
  const u16 = (offset: number): number => {
    const a = bytes[base + offset] ?? 0;
    const b = bytes[base + offset + 1] ?? 0;
    return little ? a | (b << 8) : (a << 8) | b;
  };
  const u32 = (offset: number): number => {
    const a = bytes[base + offset] ?? 0;
    const b = bytes[base + offset + 1] ?? 0;
    const c = bytes[base + offset + 2] ?? 0;
    const d = bytes[base + offset + 3] ?? 0;
    return little
      ? (a | (b << 8) | (c << 16) | (d << 24)) >>> 0
      : ((a << 24) | (b << 16) | (c << 8) | d) >>> 0;
  };
  if (u16(2) !== 42) return null;
  return { u16, u32 };
}

/** Read one IFD into a tag -> raw-entry map. Out-of-range data stops the walk. */
function readTiffIfd(
  bytes: Uint8Array,
  base: number,
  reader: TiffReader,
  ifdOffset: number,
): Map<number, { type: number; count: number; valueOffset: number }> {
  const entries = new Map<number, { type: number; count: number; valueOffset: number }>();
  if (ifdOffset <= 0 || base + ifdOffset + 2 > bytes.length) return entries;
  const count = reader.u16(ifdOffset);
  for (let i = 0; i < count; i += 1) {
    const entryOffset = ifdOffset + 2 + i * 12;
    if (base + entryOffset + 12 > bytes.length) break;
    entries.set(reader.u16(entryOffset), {
      type: reader.u16(entryOffset + 2),
      count: reader.u32(entryOffset + 4),
      valueOffset: entryOffset + 8,
    });
  }
  return entries;
}

function readTiffAscii(
  bytes: Uint8Array,
  base: number,
  reader: TiffReader,
  entry: { type: number; count: number; valueOffset: number },
): string | undefined {
  if (entry.type !== 2 || entry.count === 0) return undefined;
  // ASCII values of up to 4 bytes sit inline in the entry; longer
  // ones are stored at the offset the entry points to. asciiAt stops
  // at the end of the buffer, so a corrupt offset yields "".
  const dataOffset = entry.count <= 4 ? entry.valueOffset : reader.u32(entry.valueOffset);
  const text = asciiAt(bytes, base + dataOffset, Math.min(entry.count, 256)).trim();
  return text === "" ? undefined : text;
}

function readTiffLong(
  reader: TiffReader,
  entry: { type: number; count: number; valueOffset: number },
): number | undefined {
  if (entry.count < 1) return undefined;
  if (entry.type === 4) return reader.u32(entry.valueOffset);
  if (entry.type === 3) return reader.u16(entry.valueOffset);
  return undefined;
}

/** Parse the TIFF block of one EXIF segment (offset points just past "Exif\0\0"). */
function parseExifTiff(bytes: Uint8Array, tiffStart: number): Partial<ImageMetadataInfo> {
  const out: Partial<ImageMetadataInfo> = { hasGps: false, gpsTagCount: 0 };
  const reader = tiffReader(bytes, tiffStart);
  if (reader === null) return out;
  const ifd0 = readTiffIfd(bytes, tiffStart, reader, reader.u32(4));
  const assignAscii = (
    entry: { type: number; count: number; valueOffset: number } | undefined,
    key: "make" | "model" | "dateTime" | "dateTimeOriginal",
  ): void => {
    if (entry === undefined) return;
    const value = readTiffAscii(bytes, tiffStart, reader, entry);
    if (value !== undefined) out[key] = value;
  };
  assignAscii(ifd0.get(0x010f), "make");
  assignAscii(ifd0.get(0x0110), "model");
  assignAscii(ifd0.get(0x0132), "dateTime");
  const exifPointer = ifd0.get(0x8769);
  if (exifPointer !== undefined) {
    const exifOffset = readTiffLong(reader, exifPointer);
    if (exifOffset !== undefined) {
      const exifIfd = readTiffIfd(bytes, tiffStart, reader, exifOffset);
      assignAscii(exifIfd.get(0x9003), "dateTimeOriginal");
    }
  }
  const gpsPointer = ifd0.get(0x8825);
  if (gpsPointer !== undefined) {
    const gpsOffset = readTiffLong(reader, gpsPointer);
    if (gpsOffset !== undefined) {
      const gpsIfd = readTiffIfd(bytes, tiffStart, reader, gpsOffset);
      out.gpsTagCount = gpsIfd.size;
      out.hasGps = gpsIfd.size > 0;
    }
  }
  return out;
}

function inspectJpeg(bytes: Uint8Array): ImageMetadataInfo {
  const info: ImageMetadataInfo = { format: "jpeg", hasExif: false, hasGps: false, gpsTagCount: 0 };
  let offset = 2; // past SOI
  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 0xff) break;
    const marker = bytes[offset + 1] ?? 0;
    // SOS (0xda) starts the compressed data; EOI (0xd9) ends the file.
    if (marker === 0xda || marker === 0xd9) break;
    const segmentLength = ((bytes[offset + 2] ?? 0) << 8) | (bytes[offset + 3] ?? 0);
    if (segmentLength < 2) break;
    if (marker === 0xe1) {
      const dataStart = offset + 4;
      const isExif = EXIF_HEADER.every((byte, i) => bytes[dataStart + i] === byte);
      if (isExif) {
        info.hasExif = true;
        try {
          Object.assign(info, parseExifTiff(bytes, dataStart + EXIF_HEADER.length));
        } catch {
          // A malformed TIFF block still proves EXIF presence; the
          // fields simply stay unread.
        }
        break;
      }
    }
    offset += 2 + segmentLength;
  }
  return info;
}

function inspectPng(bytes: Uint8Array): ImageMetadataInfo {
  const info: ImageMetadataInfo = {
    format: "png",
    hasExif: false,
    hasGps: false,
    gpsTagCount: 0,
    pngExifChunk: false,
    pngTextChunks: false,
  };
  let offset = PNG_SIGNATURE.length;
  while (offset + 12 <= bytes.length) {
    const length =
      ((bytes[offset] ?? 0) << 24) |
      ((bytes[offset + 1] ?? 0) << 16) |
      ((bytes[offset + 2] ?? 0) << 8) |
      (bytes[offset + 3] ?? 0);
    const type = asciiAt(bytes, offset + 4, 4);
    if (type === "eXIf") {
      info.pngExifChunk = true;
      info.hasExif = true;
    }
    if (type === "tEXt" || type === "iTXt" || type === "zTXt") info.pngTextChunks = true;
    if (type === "IEND") break;
    if (length < 0) break;
    offset += 12 + length;
  }
  return info;
}

/**
 * Inspect an image's embedded metadata from its raw bytes. Pure: no
 * DOM, no decode — only the container structure is read. Anything
 * unrecognized reports format "other" with no EXIF; malformed files
 * report whatever could be established instead of throwing.
 */
export function inspectImageMetadata(bytes: Uint8Array): ImageMetadataInfo {
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    return inspectJpeg(bytes);
  }
  if (PNG_SIGNATURE.every((byte, i) => bytes[i] === byte)) {
    return inspectPng(bytes);
  }
  return { format: "other", hasExif: false, hasGps: false, gpsTagCount: 0 };
}

/**
 * Inspect the image's metadata without changing the image itself:
 * the artifact passes through with the findings in `meta.exif`, so a
 * following step (image.stripMetadata) can state what it removed.
 */
export const imageExifInspectStep: StepDef = {
  id: "image.exifInspect",
  title: "Inspect image metadata (EXIF)",
  input: "image",
  output: "image",
  privacy: "local",
  limits: { maxInputBytes: MAX_IMAGE_INPUT_BYTES },
  run: async (input) => {
    const source = requireImage(input, "image.exifInspect");
    const bytes = new Uint8Array(await source.blob.arrayBuffer());
    const exif = inspectImageMetadata(bytes);
    return {
      ...source,
      meta: { ...(source.meta ?? {}), exif },
    };
  },
};

const STRIPPABLE_FORMATS = ["image/jpeg", "image/webp", "image/png"] as const;

/**
 * Strip embedded metadata by re-encoding the decoded pixels through a
 * canvas: EXIF blocks, PNG text chunks and other ancillary data are
 * not carried into a canvas encode, so the output carries pixels
 * only. What was present is reported from the input's `meta.exif`
 * when image.exifInspect ran earlier in the chain; without it the
 * step says plainly that the metadata was not inspected.
 */
export const imageStripMetadataStep: StepDef = {
  id: "image.stripMetadata",
  title: "Strip image metadata",
  input: "image",
  output: "image",
  privacy: "local",
  limits: { maxInputBytes: MAX_IMAGE_INPUT_BYTES },
  config: [{ key: "quality", label: "Quality (0-1, JPEG/WebP)", type: "number", default: 0.92 }],
  run: async (input, config, ctx) => {
    const source = requireImage(input, "image.stripMetadata");
    const quality = numberConfig(config, "quality", 0.92);
    if (quality < 0 || quality > 1) {
      throw new Error(
        `image.stripMetadata config: quality must be between 0 and 1, got ${quality}`,
      );
    }
    requireDom("image.stripMetadata");
    throwIfAborted(ctx);
    const format = (STRIPPABLE_FORMATS as readonly string[]).includes(source.mime)
      ? source.mime
      : "image/png";
    const decoded = await decodeImage(source.blob);
    try {
      const blob = await renderRegion(
        decoded,
        0,
        0,
        decoded.width,
        decoded.height,
        decoded.width,
        decoded.height,
        format,
        format === "image/png" ? undefined : quality,
      );
      const inspected = (source.meta?.exif ?? undefined) as ImageMetadataInfo | undefined;
      const stripped =
        inspected !== undefined
          ? {
              inspectedBeforeStrip: true,
              hadExif: inspected.hasExif,
              hadGps: inspected.hasGps,
              fieldsFound: [
                ...(inspected.make !== undefined ? ["make"] : []),
                ...(inspected.model !== undefined ? ["model"] : []),
                ...(inspected.dateTime !== undefined ? ["dateTime"] : []),
                ...(inspected.dateTimeOriginal !== undefined ? ["dateTimeOriginal"] : []),
                ...(inspected.pngTextChunks === true ? ["pngTextChunks"] : []),
              ],
              note: "The re-encoded output contains no EXIF block or metadata chunks; the pixel data is unchanged apart from the encoder's own compression.",
            }
          : {
              inspectedBeforeStrip: false,
              note: "Metadata was not inspected before stripping (chain image.exifInspect first to see what was present). The canvas re-encode drops embedded metadata either way.",
            };
      return {
        kind: "image",
        blob,
        mime: blob.type,
        ...(source.name !== undefined ? { name: source.name } : {}),
        meta: {
          ...(source.meta ?? {}),
          width: decoded.width,
          height: decoded.height,
          beforeBytes: source.blob.size,
          afterBytes: blob.size,
          stripped,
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
  imageExifInspectStep,
  imageStripMetadataStep,
];

/** Register all image steps (skips any already registered). */
export function registerImageSteps(): void {
  registerSteps(imageSteps);
}
