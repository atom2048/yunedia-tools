/**
 * JPEG-first image preparation for PDF embedding, shared by the
 * engine's `pdf.fromImages` step and the media app's Images→PDF panel
 * (which imports this module as `@yunedia/engine/image-embed`).
 *
 * Why: pdf-lib's `embedPng` decodes the PNG's pixels and re-encodes
 * them with a pure-JS flate implementation, which costs ~1.2 s per
 * phone-sized photo in the browser (Phase Q1 / Phase V measurements
 * in docs/benchmarks.md) and inflates the output — a 29 MiB photo PNG
 * becomes a 35 MiB PDF page, whose `save()` then costs seconds more.
 * `embedJpg`, by contrast, embeds the JPEG stream almost as-is. So
 * photographic input is decoded once by the browser's native codec,
 * re-encoded as JPEG, and embedded through the fast path — while
 * content JPEG would damage (transparency, line art, screenshots,
 * scans) keeps the lossless PNG path.
 *
 * Decision (see choosePdfEmbedFormat):
 * - JPEG input passes through byte-for-byte, exactly as before.
 * - PNG input that is small (<= 1 MP) or palette-based passes through
 *   untouched: embedPng is cheap there and PNG stays lossless.
 * - Anything else is decoded and sampled (<= 128x128). Real
 *   transparency -> PNG. Many distinct colors -> JPEG. Nearly
 *   grayscale but highly textured -> JPEG (a grayscale photo's color
 *   count saturates at 256, so the color test alone would miss it).
 *   Otherwise -> PNG (line art / screenshots / diagrams / scans,
 *   where JPEG artifacts blur text and edges).
 * - Non-PNG/JPEG input (WebP, GIF, BMP, AVIF…) goes through the same
 *   decode-and-decide path; the PNG branch re-encodes via canvas,
 *   which is what the previous fallback did for every such image.
 *
 * EXIF orientation: passthrough formats keep the stored bytes (and
 * stored geometry), exactly as the previous code behaved — pdf-lib
 * reads the stored dimensions and PDF renderers do not apply EXIF
 * orientation to embedded streams. Decoded formats go through
 * createImageBitmap, whose default orientation handling applies the
 * EXIF orientation, so a re-encoded image comes out in display
 * orientation with matching page geometry.
 *
 * The JPEG branch caps the long edge at 3,000 px: beyond ~250 dpi on
 * an A4-width page there is nothing to gain for the screen/sharing
 * documents these tools produce, the "fit" page size uses pixels as
 * points (an uncapped 4032 px page is 1.4 m wide), and the cap
 * bounds canvas memory. The PNG branch never resizes — line art must
 * stay pixel-exact.
 */

import { canvasContext, canvasToBlob, createCanvas, decodeImage } from "./image.js";

export type PdfEmbedFormat = "png" | "jpeg";

export interface PreparedPdfImage {
  bytes: Uint8Array;
  format: PdfEmbedFormat;
}

/** JPEG quality for re-encoded photographic pages. */
export const PDF_EMBED_JPEG_QUALITY = 0.85;
/** Long-edge cap (px) applied only on the JPEG re-encode branch. */
export const PDF_EMBED_JPEG_MAX_DIMENSION = 3000;
/** At or below this pixel count, embedPng is cheap: keep PNG. */
export const PDF_EMBED_PNG_MAX_PIXELS = 1_000_000;
/** Sampled distinct-color count above which content is photographic. */
export const PDF_EMBED_PHOTO_MIN_DISTINCT_COLORS = 1024;
/** At or below this sampled color count, content is treated as near-grayscale. */
export const PDF_EMBED_GRAYSCALE_MAX_DISTINCT_COLORS = 300;
/** Neighbor-difference fraction at/above which near-grayscale content is photographic texture, not flat line art. */
export const PDF_EMBED_TEXTURE_MIN_FRACTION = 0.5;
/** Long edge of the analysis sample (px). */
const SAMPLE_MAX_DIMENSION = 128;
/** Sum of per-channel absolute differences to a right neighbor that counts a pixel as "textured". */
const TEXTURE_CHANNEL_DELTA = 24;

/* ------------------------------- PNG header -------------------------------- */

export interface PngInfo {
  width: number;
  height: number;
  bitDepth: number;
  /** PNG color type: 0 gray, 2 RGB, 3 palette, 4 gray+alpha, 6 RGBA. */
  colorType: number;
}

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] as const;

/** Parse the PNG IHDR, or return null when `bytes` is not a PNG. */
export function parsePngInfo(bytes: Uint8Array): PngInfo | null {
  if (bytes.length < 33) return null;
  for (let i = 0; i < PNG_SIGNATURE.length; i += 1) {
    if (bytes[i] !== PNG_SIGNATURE[i]) return null;
  }
  // Bytes 8-11 are the IHDR chunk length, 12-15 its type.
  if (
    bytes[12] !== 0x49 || // I
    bytes[13] !== 0x48 || // H
    bytes[14] !== 0x44 || // D
    bytes[15] !== 0x52 // R
  ) {
    return null;
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return {
    width: view.getUint32(16),
    height: view.getUint32(20),
    bitDepth: bytes[24] as number,
    colorType: bytes[25] as number,
  };
}

/** True when `bytes` starts with the JPEG SOI marker (FF D8 FF). */
export function hasJpegSignature(bytes: Uint8Array): boolean {
  return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

/* ---------------------------- sampled statistics ---------------------------- */

export interface SampledImageStats {
  /** Any sampled pixel with alpha < 255. */
  hasTransparency: boolean;
  /** Distinct RGB triples among sampled pixels with alpha > 0. */
  distinctColors: number;
  /** Fraction of sampled pixels differing strongly from their right neighbor. */
  texturedFraction: number;
}

/**
 * Analyze raw RGBA sample pixels (row-major, 4 bytes per pixel).
 * Pure and DOM-free so it can be unit-tested with synthetic data.
 */
export function analyzeSampledPixels(
  data: Uint8ClampedArray,
  width: number,
  height: number,
): SampledImageStats {
  const colors = new Set<number>();
  let hasTransparency = false;
  let textured = 0;
  let compared = 0;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const o = (y * width + x) * 4;
      const a = data[o + 3] as number;
      if (a < 255) hasTransparency = true;
      if (a > 0) {
        colors.add(((data[o] as number) << 16) | ((data[o + 1] as number) << 8) | (data[o + 2] as number));
      }
      if (x + 1 < width) {
        const n = o + 4;
        const delta =
          Math.abs((data[o] as number) - (data[n] as number)) +
          Math.abs((data[o + 1] as number) - (data[n + 1] as number)) +
          Math.abs((data[o + 2] as number) - (data[n + 2] as number));
        compared += 1;
        if (delta > TEXTURE_CHANNEL_DELTA) textured += 1;
      }
    }
  }
  return {
    hasTransparency,
    distinctColors: colors.size,
    texturedFraction: compared === 0 ? 0 : textured / compared,
  };
}

/* --------------------------------- decision --------------------------------- */

/**
 * The format decision, isolated so every branch is unit-testable.
 * `stats` comes from a downscaled sample of the decoded image.
 */
export function choosePdfEmbedFormat(args: {
  width: number;
  height: number;
  stats: SampledImageStats;
}): PdfEmbedFormat {
  const { width, height, stats } = args;
  // JPEG has no alpha channel; transparency must stay lossless PNG.
  if (stats.hasTransparency) return "png";
  // Small images embed fast as PNG and stay pixel-exact.
  if (width * height <= PDF_EMBED_PNG_MAX_PIXELS) return "png";
  // Full-color photographic content: many distinct colors.
  if (stats.distinctColors > PDF_EMBED_PHOTO_MIN_DISTINCT_COLORS) return "jpeg";
  // Near-grayscale content whose sample is textured throughout is a
  // grayscale photo (its distinct-color count saturates at 256, so
  // the color test cannot see it); flat near-grayscale content is
  // line art / a scan, where JPEG artifacts would blur the strokes.
  if (
    stats.distinctColors <= PDF_EMBED_GRAYSCALE_MAX_DISTINCT_COLORS &&
    stats.texturedFraction >= PDF_EMBED_TEXTURE_MIN_FRACTION
  ) {
    return "jpeg";
  }
  return "png";
}

/* ------------------------------- DOM plumbing ------------------------------- */

function hasDomImageSupport(): boolean {
  return typeof createImageBitmap !== "undefined" || typeof document !== "undefined";
}

async function blobToBytes(blob: Blob): Promise<Uint8Array> {
  return new Uint8Array(await blob.arrayBuffer());
}

/** Downscale the decoded image to the analysis sample and measure it. */
function sampleStats(source: CanvasImageSource, width: number, height: number): SampledImageStats {
  const scale = Math.min(1, SAMPLE_MAX_DIMENSION / width, SAMPLE_MAX_DIMENSION / height);
  const w = Math.max(1, Math.round(width * scale));
  const h = Math.max(1, Math.round(height * scale));
  const canvas = createCanvas(w, h);
  const ctx = canvasContext(canvas);
  ctx.drawImage(source, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  return analyzeSampledPixels(imageData.data, w, h);
}

/** Encode the decoded image as JPEG, long edge capped, on white. */
async function encodeAsJpeg(
  source: CanvasImageSource,
  width: number,
  height: number,
): Promise<Uint8Array> {
  const scale = Math.min(1, PDF_EMBED_JPEG_MAX_DIMENSION / Math.max(width, height));
  const w = Math.max(1, Math.round(width * scale));
  const h = Math.max(1, Math.round(height * scale));
  const canvas = createCanvas(w, h);
  const ctx = canvasContext(canvas);
  // JPEG has no alpha; the decision only routes opaque images here,
  // but composite on white so any stray translucent pixel reads as
  // the user would expect rather than as black.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(source, 0, 0, w, h);
  return blobToBytes(await canvasToBlob(canvas, "image/jpeg", PDF_EMBED_JPEG_QUALITY));
}

/** Encode the decoded image as PNG at full size (alpha preserved). */
async function encodeAsPng(
  source: CanvasImageSource,
  width: number,
  height: number,
): Promise<Uint8Array> {
  const canvas = createCanvas(width, height);
  const ctx = canvasContext(canvas);
  ctx.drawImage(source, 0, 0);
  return blobToBytes(await canvasToBlob(canvas, "image/png"));
}

/* --------------------------------- entry point ------------------------------ */

/**
 * Prepare an image Blob for pdf-lib embedding: returns the bytes to
 * embed and which of embedJpg/embedPng to use. See the module header
 * for the full decision rules and the EXIF behavior.
 */
export async function prepareImageForPdfEmbed(blob: Blob): Promise<PreparedPdfImage> {
  const bytes = await blobToBytes(blob);
  const png = parsePngInfo(bytes);
  const isJpeg = blob.type === "image/jpeg" || (png === null && hasJpegSignature(bytes));

  // JPEG embeds as a stream copy — byte-for-byte passthrough.
  if (isJpeg) return { bytes, format: "jpeg" };

  if (png !== null) {
    // Fast paths that need no decode: palette PNGs hold at most 256
    // colors by construction, and small PNGs are cheap to embed.
    if (png.colorType === 3 || png.width * png.height <= PDF_EMBED_PNG_MAX_PIXELS) {
      return { bytes, format: "png" };
    }
  }

  if (!hasDomImageSupport()) {
    // Without a DOM only PNG and JPEG embed (pdf-lib handles both
    // natively); anything else fails with the same clear error the
    // previous canvas fallback produced.
    if (png !== null) return { bytes, format: "png" };
    throw new Error(
      `Cannot embed an image of type "${blob.type || "unknown"}" in a PDF without a DOM environment (only PNG and JPEG embed directly)`,
    );
  }

  const decoded = await decodeImage(blob);
  try {
    const stats = sampleStats(decoded.source, decoded.width, decoded.height);
    const format = choosePdfEmbedFormat({ width: decoded.width, height: decoded.height, stats });
    if (format === "jpeg") {
      return { bytes: await encodeAsJpeg(decoded.source, decoded.width, decoded.height), format };
    }
    // PNG decision: a PNG source keeps its original bytes (lossless,
    // no re-encode); other formats are re-encoded via canvas, as the
    // previous fallback did for every non-PNG/JPEG image.
    if (png !== null) return { bytes, format: "png" };
    return { bytes: await encodeAsPng(decoded.source, decoded.width, decoded.height), format };
  } finally {
    decoded.dispose();
  }
}
