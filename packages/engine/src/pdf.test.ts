import { deflateSync } from "node:zlib";
import { PDFDocument } from "pdf-lib";
import { beforeAll, describe, expect, it } from "vitest";
import { isWinAnsiText, parsePageRanges, registerPdfSteps } from "./pdf.js";
import { getStep } from "./registry.js";
import { WorkflowRunner } from "./runner.js";
import type { Artifact, StepDef } from "./types.js";

const ctx = { signal: new AbortController().signal };

function step(id: string): StepDef {
  const def = getStep(id);
  if (def === undefined) throw new Error(`step ${id} not registered`);
  return def;
}

function pdfArtifact(blob: Blob, name?: string): Artifact {
  return {
    kind: "pdf",
    blob,
    ...(name !== undefined ? { name } : {}),
  };
}

/** Generate a real PDF with `pages` blank pages using pdf-lib itself. */
async function makePdf(pages: number): Promise<Artifact> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pages; i += 1) doc.addPage([200, 200]);
  const bytes = await doc.save();
  return pdfArtifact(new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }));
}

async function pageCount(artifact: Artifact): Promise<number> {
  if (artifact.kind !== "pdf") throw new Error("expected a pdf artifact");
  const doc = await PDFDocument.load(
    new Uint8Array(await artifact.blob.arrayBuffer()),
  );
  return doc.getPageCount();
}

/** Extract one page's text (1-based) with pdfjs-dist's Node build. */
async function pageText(artifact: Artifact, pageNumber: number): Promise<string> {
  if (artifact.kind !== "pdf") throw new Error("expected a pdf artifact");
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(await artifact.blob.arrayBuffer()),
  }).promise;
  try {
    const page = await doc.getPage(pageNumber);
    const content = await page.getTextContent();
    return content.items.map((item) => ("str" in item ? item.str : "")).join(" ");
  } finally {
    await doc.destroy();
  }
}

/** The standard 1x1 transparent PNG, as bytes. */
const PNG_1X1 = new Uint8Array(
  Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
    "base64",
  ),
);

/* Minimal PNG encoder (RGBA, no filtering) so tests can mint valid
 * PNGs of distinct sizes — page size then proves page order. */
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function pngCrc(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    crc = (CRC_TABLE[(crc ^ (bytes[i] as number)) & 0xff] as number) ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  const typeAndData = new Uint8Array(4 + data.length);
  typeAndData.set(new TextEncoder().encode(type), 0);
  typeAndData.set(data, 4);
  out.set(typeAndData, 4);
  view.setUint32(8 + data.length, pngCrc(typeAndData));
  return out;
}

function makePng(width: number, height: number): Uint8Array {
  const ihdr = new Uint8Array(13);
  const ihdrView = new DataView(ihdr.buffer);
  ihdrView.setUint32(0, width);
  ihdrView.setUint32(4, height);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type: RGBA
  const raw = new Uint8Array(height * (1 + width * 4)); // filter byte + RGBA per row
  const idat = deflateSync(raw);
  const parts = [
    new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", new Uint8Array(idat)),
    pngChunk("IEND", new Uint8Array(0)),
  ];
  const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

beforeAll(() => {
  registerPdfSteps();
});

describe("registration", () => {
  it("registers the nine pdf steps with the declared shapes", () => {
    expect(step("pdf.fromImages")).toMatchObject({
      input: ["image", "images"],
      output: "pdf",
      privacy: "local",
      limits: { maxInputBytes: 50 * 1024 * 1024 },
    });
    expect(step("pdf.info")).toMatchObject({ input: "pdf", output: "data" });
    expect(step("pdf.merge")).toMatchObject({ input: "pdf", output: "pdf" });
    expect(step("pdf.extractPages")).toMatchObject({ input: "pdf", output: "pdf" });
    expect(step("pdf.toImages")).toMatchObject({ input: "pdf", output: "images" });
    expect(step("pdf.rotate")).toMatchObject({ input: "pdf", output: "pdf" });
    expect(step("pdf.pageNumbers")).toMatchObject({ input: "pdf", output: "pdf" });
    expect(step("pdf.watermark")).toMatchObject({ input: "pdf", output: "pdf" });
    expect(step("pdf.compress")).toMatchObject({ input: "pdf", output: "pdf" });
  });
});

describe("parsePageRanges", () => {
  it("parses ranges and singles, preserving order and removing duplicates", () => {
    expect(parsePageRanges("1-3,5", 10)).toEqual([0, 1, 2, 4]);
    expect(parsePageRanges("5, 1-2, 2", 10)).toEqual([4, 0, 1]);
    expect(parsePageRanges(" 3 ", 3)).toEqual([2]);
  });

  it("throws on empty, invalid and out-of-bounds specs", () => {
    expect(() => parsePageRanges("", 10)).toThrow(/empty/);
    expect(() => parsePageRanges("abc", 10)).toThrow(/invalid token/);
    expect(() => parsePageRanges("1-99", 10)).toThrow(/out of bounds/);
    expect(() => parsePageRanges("11", 10)).toThrow(/out of bounds/);
    expect(() => parsePageRanges("3-1", 10)).toThrow(/out of bounds/);
  });
});

describe("pdf.info", () => {
  it("reports page count and byte size of a generated PDF", async () => {
    const input = await makePdf(3);
    const out = await step("pdf.info").run(input, {}, ctx);
    expect(out.kind).toBe("data");
    if (out.kind !== "data") throw new Error("expected data");
    expect(out.value).toEqual({
      pages: 3,
      bytes: input.kind === "pdf" ? input.blob.size : -1,
    });
    expect(out.meta).toMatchObject({ pages: 3 });
  });

  it("rejects a non-pdf input", async () => {
    await expect(
      step("pdf.info").run({ kind: "text", text: "x" }, {}, ctx),
    ).rejects.toThrow(/requires a pdf artifact/);
  });
});

describe("pdf.extractPages", () => {
  it("keeps exactly the pages named by the spec", async () => {
    const input = await makePdf(5);
    const out = await step("pdf.extractPages").run(input, { pages: "1-3,5" }, ctx);
    expect(await pageCount(out)).toBe(4);
    expect(out.meta).toMatchObject({ pages: 4, sourcePages: 5 });
  });

  it("keeps every page for an empty spec", async () => {
    const input = await makePdf(2);
    const out = await step("pdf.extractPages").run(input, { pages: "" }, ctx);
    expect(await pageCount(out)).toBe(2);
  });

  it("throws for an out-of-bounds spec", async () => {
    const input = await makePdf(2);
    await expect(
      step("pdf.extractPages").run(input, { pages: "1-9" }, ctx),
    ).rejects.toThrow(/out of bounds/);
  });
});

describe("pdf.merge", () => {
  it("merges the chain PDF with extras supplied through the runner", async () => {
    const first = await makePdf(2);
    const second = await makePdf(3);
    const runner = new WorkflowRunner();
    const result = await runner.run([{ stepId: "pdf.merge" }], first, {
      extras: { 0: [second] },
    });
    expect(result.status).toBe("done");
    if (result.output === undefined) throw new Error("expected output");
    expect(await pageCount(result.output)).toBe(5);
    expect(result.output.meta).toMatchObject({ pages: 5, sources: 2 });
  });

  it("accepts extras passed directly in the step context", async () => {
    const first = await makePdf(1);
    const second = await makePdf(1);
    const out = await step("pdf.merge").run(
      first,
      {},
      { signal: ctx.signal, extraInputs: [second] },
    );
    expect(await pageCount(out)).toBe(2);
  });

  it("rejects when no extras are supplied", async () => {
    const input = await makePdf(1);
    await expect(step("pdf.merge").run(input, {}, ctx)).rejects.toThrow(/extras/);
  });

  it("rejects a non-pdf extra", async () => {
    const input = await makePdf(1);
    await expect(
      step("pdf.merge").run(
        input,
        {},
        { signal: ctx.signal, extraInputs: [{ kind: "text", text: "x" }] },
      ),
    ).rejects.toThrow(/must be a pdf artifact/);
  });
});

describe("pdf.fromImages", () => {
  it("embeds two PNGs as two pages sized to the images (fit)", async () => {
    const images: Artifact = {
      kind: "images",
      items: [
        new Blob([PNG_1X1 as unknown as BlobPart], { type: "image/png" }),
        new Blob([PNG_1X1 as unknown as BlobPart], { type: "image/png" }),
      ],
    };
    const out = await step("pdf.fromImages").run(images, {}, ctx);
    expect(await pageCount(out)).toBe(2);
    expect(out.meta).toMatchObject({ pages: 2, pageSize: "fit" });
    if (out.kind !== "pdf") throw new Error("expected pdf");
    const doc = await PDFDocument.load(new Uint8Array(await out.blob.arrayBuffer()));
    const size = doc.getPage(0).getSize();
    expect(size.width).toBeCloseTo(1, 5);
    expect(size.height).toBeCloseTo(1, 5);
  });

  it("accepts a single image artifact and lays it out on A4", async () => {
    const image: Artifact = {
      kind: "image",
      blob: new Blob([PNG_1X1 as unknown as BlobPart], { type: "image/png" }),
      mime: "image/png",
    };
    const out = await step("pdf.fromImages").run(image, { pageSize: "A4" }, ctx);
    if (out.kind !== "pdf") throw new Error("expected pdf");
    const doc = await PDFDocument.load(new Uint8Array(await out.blob.arrayBuffer()));
    expect(doc.getPageCount()).toBe(1);
    const size = doc.getPage(0).getSize();
    expect(size.width).toBeCloseTo(595.28, 1);
    expect(size.height).toBeCloseTo(841.89, 1);
  });

  it("rejects an empty images artifact", async () => {
    await expect(
      step("pdf.fromImages").run({ kind: "images", items: [] }, {}, ctx),
    ).rejects.toThrow(/no images/);
  });

  it("keeps every input image, in order (page count and per-page sizes)", async () => {
    const sizes: readonly (readonly [number, number])[] = [
      [2, 3],
      [5, 4],
      [1, 1],
      [7, 2],
    ];
    const images: Artifact = {
      kind: "images",
      items: sizes.map(
        ([w, h]) =>
          new Blob([makePng(w, h) as unknown as BlobPart], { type: "image/png" }),
      ),
    };
    const out = await step("pdf.fromImages").run(images, {}, ctx);
    expect(await pageCount(out)).toBe(sizes.length);
    expect(out.meta).toMatchObject({ pages: sizes.length });
    if (out.kind !== "pdf") throw new Error("expected pdf");
    const doc = await PDFDocument.load(new Uint8Array(await out.blob.arrayBuffer()));
    sizes.forEach(([w, h], i) => {
      const size = doc.getPage(i).getSize();
      expect(size.width).toBeCloseTo(w, 5);
      expect(size.height).toBeCloseTo(h, 5);
    });
  });
});

describe("pdf.toImages", () => {
  it("rejects gracefully without a DOM (pdfjs renders to canvas)", async () => {
    const input = await makePdf(1);
    await expect(step("pdf.toImages").run(input, {}, ctx)).rejects.toThrow(
      /DOM environment/,
    );
  });
});

describe("isWinAnsiText", () => {
  it("accepts ASCII, Latin-1 and the CP1252 extra repertoire", () => {
    expect(isWinAnsiText("DRAFT 2026")).toBe(true);
    expect(isWinAnsiText("café — €100")).toBe(true);
    expect(isWinAnsiText("")).toBe(true);
  });

  it("rejects characters the standard fonts cannot draw", () => {
    expect(isWinAnsiText("透かし")).toBe(false);
    expect(isWinAnsiText("ページ")).toBe(false);
    expect(isWinAnsiText("DRAFT 🎉")).toBe(false);
  });
});

describe("pdf.pageNumbers", () => {
  it("stamps “n / N” on every page, keeping the page count", async () => {
    const input = await makePdf(3);
    const out = await step("pdf.pageNumbers").run(input, {}, ctx);
    expect(await pageCount(out)).toBe(3);
    expect(out.meta).toMatchObject({ pages: 3, numbered: 3 });
    expect(await pageText(out, 1)).toContain("1 / 3");
    expect(await pageText(out, 2)).toContain("2 / 3");
    expect(await pageText(out, 3)).toContain("3 / 3");
  });

  it("skipFirst leaves the cover bare and starts counting there", async () => {
    const input = await makePdf(3);
    const out = await step("pdf.pageNumbers").run(input, { skipFirst: true }, ctx);
    expect(out.meta).toMatchObject({ numbered: 2 });
    expect(await pageText(out, 1)).not.toContain("/");
    expect(await pageText(out, 2)).toContain("1 / 3");
  });

  it("uses the configured page word in the Page formats", async () => {
    const input = await makePdf(2);
    const out = await step("pdf.pageNumbers").run(
      input,
      { format: "Page n of N", pageWord: "Seite" },
      ctx,
    );
    expect(await pageText(out, 2)).toContain("Seite 2 of 2");
    expect(out.meta).not.toMatchObject({ pageWordFallback: true });
  });

  it("falls back to numbers-only when the page word is not WinAnsi", async () => {
    const input = await makePdf(2);
    const out = await step("pdf.pageNumbers").run(
      input,
      { format: "Page n of N", pageWord: "ページ" },
      ctx,
    );
    expect(out.meta).toMatchObject({ pageWordFallback: true });
    expect(await pageText(out, 2)).toContain("2 / 2");
    expect(await pageText(out, 2)).not.toContain("ページ");
  });

  it("rejects an unknown position and a non-pdf input", async () => {
    const input = await makePdf(1);
    await expect(
      step("pdf.pageNumbers").run(input, { position: "middle" }, ctx),
    ).rejects.toThrow(/unsupported position/);
    await expect(
      step("pdf.pageNumbers").run({ kind: "text", text: "x" }, {}, ctx),
    ).rejects.toThrow(/requires a pdf artifact/);
  });
});

describe("pdf.watermark", () => {
  it("stamps the text on every page", async () => {
    const input = await makePdf(2);
    const out = await step("pdf.watermark").run(input, { text: "DRAFT" }, ctx);
    expect(await pageCount(out)).toBe(2);
    expect(out.meta).toMatchObject({ pages: 2, watermarked: true });
    expect(await pageText(out, 1)).toContain("DRAFT");
    expect(await pageText(out, 2)).toContain("DRAFT");
  });

  it("rejects non-WinAnsi text up front with a clear error", async () => {
    const input = await makePdf(1);
    await expect(step("pdf.watermark").run(input, { text: "透かし" }, ctx)).rejects.toThrow(
      /cannot draw/,
    );
  });

  it("rejects an empty text", async () => {
    const input = await makePdf(1);
    await expect(step("pdf.watermark").run(input, { text: "  " }, ctx)).rejects.toThrow(
      /non-empty/,
    );
  });
});

describe("pdf.rotate", () => {
  async function rotations(artifact: Artifact): Promise<number[]> {
    if (artifact.kind !== "pdf") throw new Error("expected a pdf artifact");
    const doc = await PDFDocument.load(new Uint8Array(await artifact.blob.arrayBuffer()));
    return doc.getPages().map((page) => page.getRotation().angle);
  }

  it("rotates every page by 90 degrees by default", async () => {
    const input = await makePdf(2);
    const out = await step("pdf.rotate").run(input, {}, ctx);
    expect(await rotations(out)).toEqual([90, 90]);
    expect(out.meta).toMatchObject({ pages: 2, rotated: 2, angle: 90 });
  });

  it("rotates only the pages named by the spec", async () => {
    const input = await makePdf(3);
    const out = await step("pdf.rotate").run(input, { angle: 180, pages: "2" }, ctx);
    expect(await rotations(out)).toEqual([0, 180, 0]);
    expect(out.meta).toMatchObject({ rotated: 1 });
  });

  it("adds to a page's existing rotation", async () => {
    const doc = await PDFDocument.create();
    const page = doc.addPage([200, 200]);
    const { degrees } = await import("pdf-lib");
    page.setRotation(degrees(90));
    const bytes = await doc.save();
    const input = pdfArtifact(
      new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }),
    );
    const out = await step("pdf.rotate").run(input, { angle: 90 }, ctx);
    expect(await rotations(out)).toEqual([180]);
  });

  it("rejects an unsupported angle and an out-of-bounds spec", async () => {
    const input = await makePdf(1);
    await expect(step("pdf.rotate").run(input, { angle: 45 }, ctx)).rejects.toThrow(
      /must be 90, 180 or 270/,
    );
    await expect(step("pdf.rotate").run(input, { pages: "9" }, ctx)).rejects.toThrow(
      /out of bounds/,
    );
  });
});

describe("pdf.compress", () => {
  it("rejects gracefully without a DOM (pages render to canvas)", async () => {
    const input = await makePdf(1);
    await expect(step("pdf.compress").run(input, {}, ctx)).rejects.toThrow(
      /DOM environment/,
    );
  });

  it("validates scale and quality before touching the DOM", async () => {
    const input = await makePdf(1);
    await expect(step("pdf.compress").run(input, { scale: 0 }, ctx)).rejects.toThrow(/scale/);
    await expect(step("pdf.compress").run(input, { quality: 2 }, ctx)).rejects.toThrow(
      /quality/,
    );
  });
});
