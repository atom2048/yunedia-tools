import { describe, expect, it } from "vitest";
import {
  analyzeSampledPixels,
  choosePdfEmbedFormat,
  hasJpegSignature,
  parsePngInfo,
  prepareImageForPdfEmbed,
  type SampledImageStats,
} from "./image-embed.js";

/** Build a minimal PNG byte stream with the given IHDR fields. */
function makePngHeader(width: number, height: number, colorType: number, bitDepth = 8): Uint8Array {
  const bytes = new Uint8Array(33);
  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
  const view = new DataView(bytes.buffer);
  view.setUint32(8, 13); // IHDR length
  bytes.set([0x49, 0x48, 0x44, 0x52], 12); // "IHDR"
  view.setUint32(16, width);
  view.setUint32(20, height);
  bytes[24] = bitDepth;
  bytes[25] = colorType;
  return bytes;
}

/** RGBA sample buffer from a per-pixel generator. */
function sample(
  width: number,
  height: number,
  px: (x: number, y: number) => readonly [number, number, number, number],
): Uint8ClampedArray {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const [r, g, b, a] = px(x, y);
      const o = (y * width + x) * 4;
      data[o] = r;
      data[o + 1] = g;
      data[o + 2] = b;
      data[o + 3] = a;
    }
  }
  return data;
}

const PHOTO_SIZE = { width: 4032, height: 3024 };
const stats = (over: Partial<SampledImageStats>): SampledImageStats => ({
  hasTransparency: false,
  distinctColors: 0,
  texturedFraction: 0,
  ...over,
});

describe("parsePngInfo", () => {
  it("reads IHDR dimensions, bit depth and color type", () => {
    expect(parsePngInfo(makePngHeader(4032, 3024, 6))).toEqual({
      width: 4032,
      height: 3024,
      bitDepth: 8,
      colorType: 6,
    });
    expect(parsePngInfo(makePngHeader(800, 600, 3))?.colorType).toBe(3);
  });

  it("rejects non-PNG bytes and truncated data", () => {
    expect(parsePngInfo(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBeNull();
    expect(parsePngInfo(makePngHeader(10, 10, 2).subarray(0, 20))).toBeNull();
    const bad = makePngHeader(10, 10, 2);
    bad[12] = 0x00; // corrupt the IHDR type
    expect(parsePngInfo(bad)).toBeNull();
  });
});

describe("hasJpegSignature", () => {
  it("matches the SOI marker only", () => {
    expect(hasJpegSignature(new Uint8Array([0xff, 0xd8, 0xff, 0xe1]))).toBe(true);
    expect(hasJpegSignature(new Uint8Array([0xff, 0xd8, 0x00]))).toBe(false);
    expect(hasJpegSignature(new Uint8Array([0x89, 0x50]))).toBe(false);
  });
});

describe("analyzeSampledPixels", () => {
  it("counts distinct colors and sees a flat image as untextured", () => {
    const data = sample(8, 8, (x) => [x * 30, 10, 200, 255]);
    const out = analyzeSampledPixels(data, 8, 8);
    expect(out.distinctColors).toBe(8);
    expect(out.hasTransparency).toBe(false);
    // Neighbor delta per step is 30 in one channel: above the threshold.
    expect(out.texturedFraction).toBe(1);
  });

  it("treats identical neighbors as flat", () => {
    const data = sample(8, 8, () => [120, 120, 120, 255]);
    const out = analyzeSampledPixels(data, 8, 8);
    expect(out.distinctColors).toBe(1);
    expect(out.texturedFraction).toBe(0);
  });

  it("flags any non-opaque pixel as transparency, including alpha 254", () => {
    const almost = sample(4, 4, (x, y) => [0, 0, 0, x === 3 && y === 3 ? 254 : 255]);
    expect(analyzeSampledPixels(almost, 4, 4).hasTransparency).toBe(true);
    const hole = sample(4, 4, (x, y) => [200, 100, 50, x === 0 && y === 0 ? 0 : 255]);
    const out = analyzeSampledPixels(hole, 4, 4);
    expect(out.hasTransparency).toBe(true);
    // Fully transparent pixels do not contribute their (meaningless) RGB.
    expect(out.distinctColors).toBe(1);
  });

  it("sees per-pixel noise as fully textured with many colors", () => {
    // mulberry32: a small PRNG whose bytes are not visibly correlated.
    let seed = 42;
    const rnd = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) % 256;
    };
    const data = sample(64, 64, () => [rnd(), rnd(), rnd(), 255]);
    const out = analyzeSampledPixels(data, 64, 64);
    expect(out.texturedFraction).toBeGreaterThan(0.9);
    expect(out.distinctColors).toBeGreaterThan(2000);
  });
});

describe("choosePdfEmbedFormat", () => {
  it("keeps PNG whenever the sample has any transparency", () => {
    expect(
      choosePdfEmbedFormat({
        ...PHOTO_SIZE,
        stats: stats({ hasTransparency: true, distinctColors: 9000, texturedFraction: 1 }),
      }),
    ).toBe("png");
  });

  it("keeps PNG for small images even when photographic", () => {
    expect(
      choosePdfEmbedFormat({
        width: 800,
        height: 600,
        stats: stats({ distinctColors: 9000, texturedFraction: 1 }),
      }),
    ).toBe("png");
  });

  it("sends large full-color photos to JPEG", () => {
    expect(
      choosePdfEmbedFormat({
        ...PHOTO_SIZE,
        stats: stats({ distinctColors: 12000, texturedFraction: 0.9 }),
      }),
    ).toBe("jpeg");
  });

  it("keeps PNG for large low-color line art and screenshots", () => {
    expect(
      choosePdfEmbedFormat({
        width: 3840,
        height: 2160,
        stats: stats({ distinctColors: 180, texturedFraction: 0.08 }),
      }),
    ).toBe("png");
  });

  it("sends a textured near-grayscale photo to JPEG (color count saturates)", () => {
    expect(
      choosePdfEmbedFormat({
        ...PHOTO_SIZE,
        stats: stats({ distinctColors: 240, texturedFraction: 0.95 }),
      }),
    ).toBe("jpeg");
  });

  it("keeps a flat near-grayscale scan on PNG", () => {
    expect(
      choosePdfEmbedFormat({
        width: 2480,
        height: 3508,
        stats: stats({ distinctColors: 96, texturedFraction: 0.22 }),
      }),
    ).toBe("png");
  });

  it("keeps mid-color content (above the grayscale band, below photo) on PNG", () => {
    expect(
      choosePdfEmbedFormat({
        ...PHOTO_SIZE,
        stats: stats({ distinctColors: 700, texturedFraction: 0.9 }),
      }),
    ).toBe("png");
  });
});

describe("prepareImageForPdfEmbed (DOM-free paths)", () => {
  it("passes JPEG bytes through untouched", async () => {
    const bytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
    const blob = new Blob([bytes as unknown as BlobPart], { type: "image/jpeg" });
    const out = await prepareImageForPdfEmbed(blob);
    expect(out.format).toBe("jpeg");
    expect(Array.from(out.bytes)).toEqual(Array.from(bytes));
  });

  it("passes palette and small PNGs through without a DOM", async () => {
    const palette = new Blob([makePngHeader(4000, 3000, 3) as unknown as BlobPart], {
      type: "image/png",
    });
    expect((await prepareImageForPdfEmbed(palette)).format).toBe("png");
    const small = new Blob([makePngHeader(320, 240, 6) as unknown as BlobPart], {
      type: "image/png",
    });
    expect((await prepareImageForPdfEmbed(small)).format).toBe("png");
  });

  it("rejects other formats without a DOM, like the old canvas fallback", async () => {
    const webp = new Blob([new Uint8Array([0x52, 0x49, 0x46, 0x46]) as unknown as BlobPart], {
      type: "image/webp",
    });
    await expect(prepareImageForPdfEmbed(webp)).rejects.toThrow(/without a DOM environment/);
  });
});
