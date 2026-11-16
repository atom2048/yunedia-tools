import { beforeAll, describe, expect, it } from "vitest";
import { getStep } from "./registry.js";
import {
  applyHomography,
  detectDocumentQuad,
  enhanceDocument,
  readManualCornerFractions,
  registerScanSteps,
  resolveScanQuad,
  solveHomography,
  toBlackAndWhite,
  warpPerspective,
  type Quad,
  type RgbaImage,
} from "./scan.js";
import type { Artifact, StepDef } from "./types.js";

const ctx = { signal: new AbortController().signal };

function step(id: string): StepDef {
  const def = getStep(id);
  if (def === undefined) throw new Error(`step ${id} not registered`);
  return def;
}

beforeAll(() => {
  registerScanSteps();
});

function solidImage(width: number, height: number, rgb: [number, number, number]): RgbaImage {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let p = 0; p < data.length; p += 4) {
    data[p] = rgb[0];
    data[p + 1] = rgb[1];
    data[p + 2] = rgb[2];
    data[p + 3] = 255;
  }
  return { data, width, height };
}

describe("registration", () => {
  it("registers the two scan steps with the declared shapes", () => {
    for (const id of ["image.correctPerspective", "image.enhanceDocument"]) {
      expect(step(id)).toMatchObject({
        input: "image",
        output: "image",
        privacy: "local",
        limits: { maxInputBytes: 50 * 1024 * 1024 },
      });
    }
    expect(step("image.enhanceDocument").config?.find((f) => f.key === "mode")).toMatchObject({
      type: "select",
      options: ["document", "bw"],
      default: "document",
    });
  });
});

describe("homography round-trip", () => {
  it("solves a homography that maps the source quad onto the target rect", () => {
    const src: Quad = [
      { x: 12, y: 8 },
      { x: 118, y: 20 },
      { x: 104, y: 88 },
      { x: 6, y: 70 },
    ];
    const dst: Quad = [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 100, y: 80 },
      { x: 0, y: 80 },
    ];
    const h = solveHomography(src, dst);
    for (let i = 0; i < 4; i += 1) {
      const mapped = applyHomography(h, src[i] as { x: number; y: number });
      expect(Math.abs(mapped.x - (dst[i] as { x: number; y: number }).x)).toBeLessThan(1e-6);
      expect(Math.abs(mapped.y - (dst[i] as { x: number; y: number }).y)).toBeLessThan(1e-6);
    }
    // And back: the inverse direction maps rect corners onto the quad.
    const back = solveHomography(dst, src);
    const center = applyHomography(back, { x: 50, y: 40 });
    const expectedCenter = applyHomography(h, center);
    expect(Math.abs(expectedCenter.x - 50)).toBeLessThan(1e-6);
    expect(Math.abs(expectedCenter.y - 40)).toBeLessThan(1e-6);
  });

  it("throws on a degenerate (collinear) quad", () => {
    const line: Quad = [
      { x: 0, y: 0 },
      { x: 10, y: 10 },
      { x: 20, y: 20 },
      { x: 30, y: 30 },
    ];
    const dst: Quad = [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 10 },
      { x: 0, y: 10 },
    ];
    expect(() => solveHomography(line, dst)).toThrow(/degenerate|singular/);
  });

  it("warping with the full-frame quad reproduces the image", () => {
    const img = solidImage(6, 4, [10, 20, 30]);
    img.data[0] = 200; // one distinct pixel at (0,0)
    const warped = warpPerspective(img, [
      { x: 0, y: 0 },
      { x: 6, y: 0 },
      { x: 6, y: 4 },
      { x: 0, y: 4 },
    ]);
    expect(warped.width).toBe(6);
    expect(warped.height).toBe(4);
    expect(warped.data[0]).toBeGreaterThan(150);
    expect(warped.data[4]).toBe(10);
  });
});

describe("detectDocumentQuad", () => {
  it("finds a bright page on a dark background within a few pixels", () => {
    const img = solidImage(120, 90, [20, 20, 20]);
    // Bright page from (30, 20) to (95, 72).
    for (let y = 20; y < 72; y += 1) {
      for (let x = 30; x < 95; x += 1) {
        const p = (y * 120 + x) * 4;
        img.data[p] = 235;
        img.data[p + 1] = 235;
        img.data[p + 2] = 235;
      }
    }
    const quad = detectDocumentQuad(img);
    expect(quad).not.toBeNull();
    if (quad === null) return;
    const near = (point: { x: number; y: number }, x: number, y: number): boolean =>
      Math.abs(point.x - x) <= 3 && Math.abs(point.y - y) <= 3;
    expect(near(quad[0], 30, 20)).toBe(true);
    expect(near(quad[1], 95, 20)).toBe(true);
    expect(near(quad[2], 95, 72)).toBe(true);
    expect(near(quad[3], 30, 72)).toBe(true);
  });

  it("returns null on a flat image (no edges, no guess)", () => {
    expect(detectDocumentQuad(solidImage(60, 40, [128, 128, 128]))).toBeNull();
  });
});

describe("enhancement (pure)", () => {
  it("toBlackAndWhite emits only 0/255 gray values", () => {
    const img = solidImage(4, 1, [100, 100, 100]);
    img.data[0] = 240;
    img.data[1] = 240;
    img.data[2] = 240;
    const out = toBlackAndWhite(img);
    for (let p = 0; p < out.data.length; p += 4) {
      expect([0, 255]).toContain(out.data[p]);
      expect(out.data[p]).toBe(out.data[p + 1]);
      expect(out.data[p + 3]).toBe(255);
    }
    expect(out.data[0]).toBe(255); // the bright pixel stays white
  });

  it("enhanceDocument stretches contrast to near black and white extremes", () => {
    const img = solidImage(10, 10, [120, 120, 120]);
    // One dark pixel and one bright pixel anchor the stretch.
    img.data[0] = 60;
    img.data[1] = 60;
    img.data[2] = 60;
    const last = (9 * 10 + 9) * 4;
    img.data[last] = 200;
    img.data[last + 1] = 200;
    img.data[last + 2] = 200;
    const out = enhanceDocument(img);
    let min = 255;
    let max = 0;
    for (let p = 0; p < out.data.length; p += 4) {
      min = Math.min(min, out.data[p] as number);
      max = Math.max(max, out.data[p] as number);
    }
    expect(max - min).toBeGreaterThan(150);
  });
});

describe("resolveScanQuad", () => {
  const img = solidImage(200, 100, [0, 0, 0]);

  it("manual fractions scale to pixel coordinates", () => {
    const { quad, source } = resolveScanQuad(img, [0.1, 0.2, 0.9, 0.2, 0.9, 0.8, 0.1, 0.8]);
    expect(source).toBe("manual");
    expect(quad[0]).toEqual({ x: 20, y: 20 });
    expect(quad[2]).toEqual({ x: 180, y: 80 });
  });

  it("falls back to the full frame when detection finds nothing", () => {
    const { quad, source } = resolveScanQuad(img, null);
    expect(source).toBe("full-frame");
    expect(quad).toEqual([
      { x: 0, y: 0 },
      { x: 200, y: 0 },
      { x: 200, y: 100 },
      { x: 0, y: 100 },
    ]);
  });
});

describe("readManualCornerFractions", () => {
  it("returns null when all corners are 0 (auto)", () => {
    expect(readManualCornerFractions({})).toBeNull();
    expect(readManualCornerFractions({ tlx: 0, bry: 0 })).toBeNull();
  });

  it("returns the fractions when any corner is set", () => {
    expect(readManualCornerFractions({ tlx: 0.1, bly: 0.9 })).toEqual([
      0.1, 0, 0, 0, 0, 0, 0, 0.9,
    ]);
  });

  it("rejects out-of-range fractions naming the key", () => {
    expect(() => readManualCornerFractions({ trx: 1.5 })).toThrow(/trx must be between 0 and 1/);
    expect(() => readManualCornerFractions({ bly: -0.1 })).toThrow(/bly must be between 0 and 1/);
  });
});

describe("run() environment limits", () => {
  const image: Artifact = {
    kind: "image",
    blob: new Blob([new Uint8Array([1, 2, 3])], { type: "image/png" }),
    mime: "image/png",
  };

  it("image.correctPerspective validates corners before the DOM check", async () => {
    await expect(
      step("image.correctPerspective").run(image, { tlx: 2 }, ctx),
    ).rejects.toThrow(/tlx must be between 0 and 1/);
    await expect(step("image.correctPerspective").run(image, {}, ctx)).rejects.toThrow(
      /DOM environment/,
    );
  });

  it("image.enhanceDocument validates the mode before the DOM check", async () => {
    await expect(
      step("image.enhanceDocument").run(image, { mode: "vivid" }, ctx),
    ).rejects.toThrow(/unsupported mode/);
    await expect(step("image.enhanceDocument").run(image, {}, ctx)).rejects.toThrow(
      /DOM environment/,
    );
  });

  it("both scan steps reject a non-image input", async () => {
    const text: Artifact = { kind: "text", text: "x" };
    for (const id of ["image.correctPerspective", "image.enhanceDocument"]) {
      await expect(step(id).run(text, {}, ctx)).rejects.toThrow(/requires an image artifact/);
    }
  });
});
