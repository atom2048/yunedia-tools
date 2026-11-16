/**
 * PDF steps for the engine, built on pdf-lib (plus pdfjs-dist for
 * rendering pages to images).
 *
 * Extracted from apps/media PdfTools, where every panel already
 * dynamic-imports pdf-lib inside its run handler; the engine keeps
 * that rule — pdf-lib and pdfjs-dist are only ever loaded inside
 * run(), never at module import time, so importing this module costs
 * nothing in an initial bundle.
 *
 * Deliberate differences from the app version:
 * - pdf.toImages returns the rendered PNG Blobs (the app discards
 *   them after creating object URLs for its thumbnail grid).
 * - pdf.merge takes the chain PDF as its primary input and the
 *   additional PDFs from ctx.extraInputs (runner `extras`), because
 *   a workflow chain carries exactly one artifact.
 * - Page-range parsing is reimplemented here (the app's copy stays in
 *   apps/media/src/lib/files.ts; the two must not drift in behavior:
 *   1-based spec, order-preserving, duplicates removed).
 */

import { registerSteps } from "./registry.js";
import type { Artifact, StepContext, StepDef } from "./types.js";
import { dataArtifact } from "./types.js";

/** Same 50 MiB input cap as the media app (apps/media/src/lib/files.ts). */
export const MAX_PDF_INPUT_BYTES = 50 * 1024 * 1024;

type PdfArtifact = Extract<Artifact, { kind: "pdf" }>;
type PdfLib = typeof import("pdf-lib");

function requirePdf(input: Artifact, stepId: string): PdfArtifact {
  if (input.kind !== "pdf") {
    throw new Error(`Step "${stepId}" requires a pdf artifact, got "${input.kind}"`);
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

async function loadPdfLib(): Promise<PdfLib> {
  return import("pdf-lib");
}

async function blobToBytes(blob: Blob): Promise<Uint8Array> {
  return new Uint8Array(await blob.arrayBuffer());
}

function pdfArtifactFromBytes(
  bytes: Uint8Array,
  source: Artifact,
  meta?: Record<string, unknown>,
): PdfArtifact {
  return {
    kind: "pdf",
    blob: new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }),
    ...(source.name !== undefined ? { name: source.name } : {}),
    ...(meta !== undefined ? { meta } : {}),
  };
}

/* ------------------------------ page ranges -------------------------------- */

/**
 * Parses a page-range spec such as "1-3,5, 8-10" into 0-based page
 * indices, keeping the order written and removing duplicates. Throws
 * an Error with a human-readable message when the spec is invalid or
 * out of bounds. (Behavioral copy of apps/media/src/lib/files.ts
 * parsePageRanges with its default English messages.)
 */
export function parsePageRanges(spec: string, pageCount: number): number[] {
  const trimmed = spec.trim();
  if (!trimmed) throw new Error("empty");
  const pages: number[] = [];
  const seen = new Set<number>();
  for (const part of trimmed.split(",")) {
    const token = part.trim();
    if (!token) throw new Error(`invalid token in "${spec}"`);
    const range = /^(\d+)\s*-\s*(\d+)$/.exec(token);
    if (range) {
      const from = Number(range[1]);
      const to = Number(range[2]);
      if (from < 1 || to > pageCount || from > to) {
        throw new Error(`page range ${from}-${to} is out of bounds (1-${pageCount})`);
      }
      for (let p = from; p <= to; p++) {
        if (!seen.has(p - 1)) {
          seen.add(p - 1);
          pages.push(p - 1);
        }
      }
    } else if (/^\d+$/.test(token)) {
      const p = Number(token);
      if (p < 1 || p > pageCount) {
        throw new Error(`page ${p} is out of bounds (1-${pageCount})`);
      }
      if (!seen.has(p - 1)) {
        seen.add(p - 1);
        pages.push(p - 1);
      }
    } else {
      throw new Error(`invalid token "${token}"`);
    }
  }
  if (pages.length === 0) throw new Error("empty");
  return pages;
}

/* ------------------------------ image embedding ----------------------------- */

/**
 * Convert a non-PNG/JPEG image blob to PNG bytes via canvas, for
 * embedding. Needs a DOM; in its absence the caller gets a clear
 * error rather than a broken PDF.
 */
async function imageBlobToPngBytes(blob: Blob): Promise<Uint8Array> {
  if (typeof createImageBitmap === "undefined" || typeof document === "undefined") {
    throw new Error(
      `Cannot embed an image of type "${blob.type || "unknown"}" in a PDF without a DOM environment (only PNG and JPEG embed directly)`,
    );
  }
  const bitmap = await createImageBitmap(blob);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext("2d");
    if (ctx === null) throw new Error("Could not get a 2D canvas context");
    ctx.drawImage(bitmap, 0, 0);
    const png = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/png");
    });
    if (png === null) throw new Error("Canvas could not encode the image as PNG");
    return blobToBytes(png);
  } finally {
    bitmap.close();
  }
}

/* ---------------------------------- steps ---------------------------------- */

const MM_TO_PT = 72 / 25.4;
/** A4 in PostScript points (210 x 297 mm). */
const A4: readonly [number, number] = [210 * MM_TO_PT, 297 * MM_TO_PT];

/**
 * Build one PDF from one or more images, one image per page. With
 * pageSize "fit" each page matches its image's pixel size (the media
 * app's behavior) plus the configured margin; with "A4" the image is
 * scaled to fit inside an A4 page, aspect preserved and centered.
 * Because several images become one PDF here, this also covers the
 * "merge" of the images -> PDF workflow by construction.
 */
export const pdfFromImagesStep: StepDef = {
  id: "pdf.fromImages",
  title: "Images to PDF",
  input: ["image", "images"],
  output: "pdf",
  privacy: "local",
  limits: { maxInputBytes: MAX_PDF_INPUT_BYTES },
  config: [
    { key: "pageSize", label: "Page size", type: "select", options: ["A4", "fit"], default: "fit" },
    { key: "margin", label: "Margin (mm)", type: "number", default: 0 },
  ],
  run: async (input, config, ctx) => {
    if (input.kind !== "image" && input.kind !== "images") {
      throw new Error(
        `Step "pdf.fromImages" requires an image or images artifact, got "${input.kind}"`,
      );
    }
    const blobs = input.kind === "image" ? [input.blob] : input.items;
    if (blobs.length === 0) {
      throw new Error('Step "pdf.fromImages" received no images');
    }
    const pageSize = typeof config.pageSize === "string" ? config.pageSize : "fit";
    if (pageSize !== "A4" && pageSize !== "fit") {
      throw new Error(`pdf.fromImages config: unsupported pageSize "${pageSize}"`);
    }
    const marginMm = typeof config.margin === "number" ? config.margin : 0;
    if (!Number.isFinite(marginMm) || marginMm < 0) {
      throw new Error("pdf.fromImages config: margin must be a number >= 0");
    }
    const margin = marginMm * MM_TO_PT;

    const { PDFDocument } = await loadPdfLib();
    const doc = await PDFDocument.create();
    for (let i = 0; i < blobs.length; i += 1) {
      throwIfAborted(ctx);
      const blob = blobs[i] as Blob;
      const bytes = await blobToBytes(blob);
      const embedded =
        blob.type === "image/png"
          ? await doc.embedPng(bytes)
          : blob.type === "image/jpeg"
            ? await doc.embedJpg(bytes)
            : await doc.embedPng(await imageBlobToPngBytes(blob));
      let pageWidth: number;
      let pageHeight: number;
      let drawWidth: number;
      let drawHeight: number;
      if (pageSize === "A4") {
        [pageWidth, pageHeight] = A4;
        const usableW = pageWidth - margin * 2;
        const usableH = pageHeight - margin * 2;
        if (usableW <= 0 || usableH <= 0) {
          throw new Error("pdf.fromImages config: margin leaves no room on an A4 page");
        }
        const scale = Math.min(usableW / embedded.width, usableH / embedded.height);
        drawWidth = embedded.width * scale;
        drawHeight = embedded.height * scale;
      } else {
        drawWidth = embedded.width;
        drawHeight = embedded.height;
        pageWidth = drawWidth + margin * 2;
        pageHeight = drawHeight + margin * 2;
      }
      const page = doc.addPage([pageWidth, pageHeight]);
      page.drawImage(embedded, {
        x: (pageWidth - drawWidth) / 2,
        y: (pageHeight - drawHeight) / 2,
        width: drawWidth,
        height: drawHeight,
      });
      ctx.onProgress?.((i + 1) / blobs.length);
    }
    const out = await doc.save();
    return pdfArtifactFromBytes(out, input, {
      ...(input.meta ?? {}),
      pages: blobs.length,
      pageSize,
    });
  },
};

/** Report a PDF's page count and byte size as a data artifact. */
export const pdfInfoStep: StepDef = {
  id: "pdf.info",
  title: "PDF info",
  input: "pdf",
  output: "data",
  privacy: "local",
  limits: { maxInputBytes: MAX_PDF_INPUT_BYTES },
  run: async (input, _config, ctx) => {
    const source = requirePdf(input, "pdf.info");
    throwIfAborted(ctx);
    const { PDFDocument } = await loadPdfLib();
    const doc = await PDFDocument.load(await blobToBytes(source.blob));
    const info = { pages: doc.getPageCount(), bytes: source.blob.size };
    return dataArtifact(info, {
      ...(source.name !== undefined ? { name: source.name } : {}),
      meta: { ...(source.meta ?? {}), ...info },
    });
  },
};

/**
 * Merge PDFs: the chain artifact is the first document, the rest
 * arrive as ctx.extraInputs (runner `extras` for this step's index),
 * appended in order. There is deliberately no config-carried second
 * PDF — files belong in artifacts, not in (serializable) config.
 */
export const pdfMergeStep: StepDef = {
  id: "pdf.merge",
  title: "Merge PDFs",
  input: "pdf",
  output: "pdf",
  privacy: "local",
  limits: { maxInputBytes: MAX_PDF_INPUT_BYTES },
  run: async (input, _config, ctx) => {
    const source = requirePdf(input, "pdf.merge");
    const extras = ctx.extraInputs ?? [];
    if (extras.length === 0) {
      throw new Error(
        'Step "pdf.merge" needs at least one additional PDF, supplied as runner extras for this step',
      );
    }
    for (let i = 0; i < extras.length; i += 1) {
      if (extras[i]?.kind !== "pdf") {
        throw new Error(
          `Step "pdf.merge" extra input ${i} must be a pdf artifact, got "${extras[i]?.kind}"`,
        );
      }
    }
    const sources = [source, ...(extras as PdfArtifact[])];
    const { PDFDocument } = await loadPdfLib();
    const out = await PDFDocument.create();
    let totalPages = 0;
    for (let i = 0; i < sources.length; i += 1) {
      throwIfAborted(ctx);
      const src = await PDFDocument.load(await blobToBytes((sources[i] as PdfArtifact).blob));
      const copied = await out.copyPages(src, src.getPageIndices());
      for (const page of copied) out.addPage(page);
      totalPages += copied.length;
      ctx.onProgress?.((i + 1) / sources.length);
    }
    const bytes = await out.save();
    return pdfArtifactFromBytes(bytes, source, {
      ...(source.meta ?? {}),
      pages: totalPages,
      sources: sources.length,
    });
  },
};

/**
 * Keep only the pages named by a range spec ("1-3,5") in a new PDF —
 * the media app's split/extract panels, which are the same keep-list
 * operation. An empty spec keeps every page.
 */
export const pdfExtractPagesStep: StepDef = {
  id: "pdf.extractPages",
  title: "Extract PDF pages",
  input: "pdf",
  output: "pdf",
  privacy: "local",
  limits: { maxInputBytes: MAX_PDF_INPUT_BYTES },
  config: [{ key: "pages", label: "Pages (e.g. 1-3,5; empty = all)", type: "text", default: "" }],
  run: async (input, config, ctx) => {
    const source = requirePdf(input, "pdf.extractPages");
    throwIfAborted(ctx);
    const spec = typeof config.pages === "string" ? config.pages : "";
    const { PDFDocument } = await loadPdfLib();
    const src = await PDFDocument.load(await blobToBytes(source.blob));
    const pageCount = src.getPageCount();
    const indices = spec.trim() === "" ? src.getPageIndices() : parsePageRanges(spec, pageCount);
    const out = await PDFDocument.create();
    const copied = await out.copyPages(src, indices);
    for (const page of copied) out.addPage(page);
    const bytes = await out.save();
    return pdfArtifactFromBytes(bytes, source, {
      ...(source.meta ?? {}),
      pages: copied.length,
      sourcePages: pageCount,
    });
  },
};

/**
 * Render every page of a PDF to a PNG image (pdfjs-dist), returned as
 * an `images` artifact.
 *
 * Worker setup is the host's job, exactly as in the media app: the
 * Workspace app sets pdfjs-dist's GlobalWorkerOptions.workerSrc from
 * its own bundled worker asset before running workflows. The engine
 * deliberately hardcodes no worker URL (and never a CDN one — model
 * and worker files must stay first-party for the offline/privacy
 * rules). If no worker is configured, pdfjs falls back to its
 * main-thread fake worker with a console warning.
 */
export const pdfToImagesStep: StepDef = {
  id: "pdf.toImages",
  title: "PDF pages to images",
  input: "pdf",
  output: "images",
  privacy: "local",
  limits: { maxInputBytes: MAX_PDF_INPUT_BYTES },
  config: [{ key: "scale", label: "Render scale", type: "number", default: 2 }],
  run: async (input, config, ctx) => {
    const source = requirePdf(input, "pdf.toImages");
    if (typeof document === "undefined") {
      throw new Error(
        'Step "pdf.toImages" requires a DOM environment (pdfjs-dist renders to canvas)',
      );
    }
    const scale = typeof config.scale === "number" && config.scale > 0 ? config.scale : 2;
    throwIfAborted(ctx);
    const pdfjs = await import("pdfjs-dist");
    const loadingTask = pdfjs.getDocument({ data: await blobToBytes(source.blob) });
    const doc = await loadingTask.promise;
    try {
      const items: Blob[] = [];
      for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber += 1) {
        throwIfAborted(ctx);
        const page = await doc.getPage(pageNumber);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        const canvasContext = canvas.getContext("2d");
        if (canvasContext === null) throw new Error("Could not get a 2D canvas context");
        await page.render({ canvasContext, viewport }).promise;
        const blob = await new Promise<Blob | null>((resolve) => {
          canvas.toBlob(resolve, "image/png");
        });
        if (blob === null) {
          throw new Error(`Page ${pageNumber} could not be encoded as PNG`);
        }
        items.push(blob);
        ctx.onProgress?.(pageNumber / doc.numPages);
      }
      return {
        kind: "images",
        items,
        ...(source.name !== undefined ? { name: source.name } : {}),
        meta: { ...(source.meta ?? {}), pages: items.length, scale },
      };
    } finally {
      await doc.destroy();
    }
  },
};

export const pdfSteps: readonly StepDef[] = [
  pdfFromImagesStep,
  pdfInfoStep,
  pdfMergeStep,
  pdfExtractPagesStep,
  pdfToImagesStep,
];

/** Register all PDF steps (skips any already registered). */
export function registerPdfSteps(): void {
  registerSteps(pdfSteps);
}
