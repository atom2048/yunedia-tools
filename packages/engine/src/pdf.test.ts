import { PDFDocument } from "pdf-lib";
import { beforeAll, describe, expect, it } from "vitest";
import { parsePageRanges, registerPdfSteps } from "./pdf.js";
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

/** The standard 1x1 transparent PNG, as bytes. */
const PNG_1X1 = new Uint8Array(
  Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
    "base64",
  ),
);

beforeAll(() => {
  registerPdfSteps();
});

describe("registration", () => {
  it("registers the five pdf steps with the declared shapes", () => {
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
});

describe("pdf.toImages", () => {
  it("rejects gracefully without a DOM (pdfjs renders to canvas)", async () => {
    const input = await makePdf(1);
    await expect(step("pdf.toImages").run(input, {}, ctx)).rejects.toThrow(
      /DOM environment/,
    );
  });
});
