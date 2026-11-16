import { beforeAll, describe, expect, it } from "vitest";
import { inspectImageMetadata, registerImageSteps } from "./image.js";
import { getStep } from "./registry.js";
import type { Artifact, StepDef } from "./types.js";

const ctx = { signal: new AbortController().signal };

function step(id: string): StepDef {
  const def = getStep(id);
  if (def === undefined) throw new Error(`step ${id} not registered`);
  return def;
}

beforeAll(() => {
  registerImageSteps();
});

/* ------------------------- minimal EXIF JPEG builder ----------------------- */

/**
 * Build a JPEG whose APP1 segment carries a little-endian TIFF with:
 * IFD0 Make "TestCam", Model "X100", DateTime, pointers to an Exif
 * IFD (DateTimeOriginal) and a GPS IFD (2 entries). The pixel data is
 * irrelevant to the parser — it stops at the SOS marker — so the file
 * ends right after the segment.
 */
function buildExifJpeg(): Uint8Array<ArrayBuffer> {
  const tiff: number[] = [];
  const push16 = (v: number): void => {
    tiff.push(v & 0xff, (v >> 8) & 0xff);
  };
  const push32 = (v: number): void => {
    tiff.push(v & 0xff, (v >> 8) & 0xff, (v >> 16) & 0xff, (v >> 24) & 0xff);
  };
  const entry = (tag: number, type: number, count: number, value: number): void => {
    push16(tag);
    push16(type);
    push32(count);
    push32(value);
  };
  const ascii = (s: string): void => {
    for (const ch of s) tiff.push(ch.charCodeAt(0));
    tiff.push(0);
  };

  const IFD0_OFF = 8;
  const EXIF_IFD_OFF = IFD0_OFF + (2 + 5 * 12 + 4); // 74
  const GPS_IFD_OFF = EXIF_IFD_OFF + (2 + 1 * 12 + 4); // 92
  const DATA_OFF = GPS_IFD_OFF + (2 + 2 * 12 + 4); // 122
  const MAKE_OFF = DATA_OFF; // "TestCam\0" (8)
  const MODEL_OFF = MAKE_OFF + 8; // "X100\0" (5)
  const DT_OFF = MODEL_OFF + 5; // "2026:11:16 10:00:00\0" (20)
  const DTO_OFF = DT_OFF + 20; // "2026:11:15 09:30:00\0" (20)

  // TIFF header: little-endian, magic 42, IFD0 at offset 8.
  tiff.push(0x49, 0x49);
  push16(42);
  push32(IFD0_OFF);
  // IFD0 (5 entries).
  push16(5);
  entry(0x010f, 2, 8, MAKE_OFF);
  entry(0x0110, 2, 5, MODEL_OFF);
  entry(0x0132, 2, 20, DT_OFF);
  entry(0x8769, 4, 1, EXIF_IFD_OFF);
  entry(0x8825, 4, 1, GPS_IFD_OFF);
  push32(0);
  // Exif IFD (1 entry).
  push16(1);
  entry(0x9003, 2, 20, DTO_OFF);
  push32(0);
  // GPS IFD (2 entries): version bytes + latitude ref "N".
  push16(2);
  entry(0x0000, 1, 4, 0x00030200); // bytes 00 02 03 00 little-endian packed
  entry(0x0001, 2, 2, 0x00004e); // "N\0" inline (low bytes first)
  push32(0);
  // String data area.
  ascii("TestCam");
  ascii("X100");
  ascii("2026:11:16 10:00:00");
  ascii("2026:11:15 09:30:00");
  expect(tiff.length).toBe(DTO_OFF + 20);

  const app1Length = 2 + 6 + tiff.length;
  const jpeg: number[] = [0xff, 0xd8, 0xff, 0xe1, (app1Length >> 8) & 0xff, app1Length & 0xff];
  for (const ch of "Exif\0\0") jpeg.push(ch.charCodeAt(0));
  jpeg.push(...tiff);
  jpeg.push(0xff, 0xd9);
  return new Uint8Array(jpeg);
}

function buildPng(withText: boolean, withExif: boolean): Uint8Array {
  const bytes: number[] = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  const chunk = (type: string, data: number[]): void => {
    bytes.push(
      (data.length >> 24) & 0xff,
      (data.length >> 16) & 0xff,
      (data.length >> 8) & 0xff,
      data.length & 0xff,
    );
    for (const ch of type) bytes.push(ch.charCodeAt(0));
    bytes.push(...data);
    bytes.push(0, 0, 0, 0); // CRC (the inspector does not verify it)
  };
  chunk("IHDR", new Array(13).fill(0));
  if (withText) chunk("tEXt", [0x41, 0x00, 0x42]);
  if (withExif) chunk("eXIf", [0x49, 0x49, 0x2a, 0x00]);
  chunk("IEND", []);
  return new Uint8Array(bytes);
}

/* --------------------------------- tests ---------------------------------- */

describe("inspectImageMetadata (JPEG EXIF)", () => {
  it("reads make/model/datetimes and the GPS presence flag from a constructed APP1", () => {
    const info = inspectImageMetadata(buildExifJpeg());
    expect(info.format).toBe("jpeg");
    expect(info.hasExif).toBe(true);
    expect(info.make).toBe("TestCam");
    expect(info.model).toBe("X100");
    expect(info.dateTime).toBe("2026:11:16 10:00:00");
    expect(info.dateTimeOriginal).toBe("2026:11:15 09:30:00");
    expect(info.hasGps).toBe(true);
    expect(info.gpsTagCount).toBe(2);
  });

  it("reports a JPEG without an EXIF segment plainly", () => {
    // SOI + APP0 (JFIF) + EOI.
    const jpeg = new Uint8Array([
      0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00,
      0x01, 0x00, 0x01, 0x00, 0x00, 0xff, 0xd9,
    ]);
    const info = inspectImageMetadata(jpeg);
    expect(info).toMatchObject({ format: "jpeg", hasExif: false, hasGps: false, gpsTagCount: 0 });
    expect(info.make).toBeUndefined();
  });

  it("survives a truncated EXIF segment without throwing", () => {
    const truncated = buildExifJpeg().slice(0, 20);
    const info = inspectImageMetadata(truncated);
    expect(info.format).toBe("jpeg");
    expect(info.hasExif).toBe(true);
  });
});

describe("inspectImageMetadata (PNG and other)", () => {
  it("reports PNG text/exif chunk presence flags", () => {
    const info = inspectImageMetadata(buildPng(true, true));
    expect(info).toMatchObject({
      format: "png",
      hasExif: true,
      pngExifChunk: true,
      pngTextChunks: true,
      hasGps: false,
    });
    const bare = inspectImageMetadata(buildPng(false, false));
    expect(bare).toMatchObject({ format: "png", hasExif: false, pngTextChunks: false });
  });

  it("reports non-image bytes as format other", () => {
    const info = inspectImageMetadata(new TextEncoder().encode("not an image at all"));
    expect(info).toEqual({ format: "other", hasExif: false, hasGps: false, gpsTagCount: 0 });
  });
});

describe("image.exifInspect step", () => {
  it("passes the image through with the findings in meta.exif (no DOM needed)", async () => {
    const jpeg = buildExifJpeg();
    const input: Artifact = {
      kind: "image",
      blob: new Blob([jpeg], { type: "image/jpeg" }),
      mime: "image/jpeg",
      name: "photo.jpg",
    };
    const out = await step("image.exifInspect").run(input, {}, ctx);
    expect(out.kind).toBe("image");
    if (out.kind !== "image") throw new Error("expected image");
    expect(out.blob).toBe(input.blob);
    const exif = out.meta?.exif as { make?: string; hasGps?: boolean } | undefined;
    expect(exif?.make).toBe("TestCam");
    expect(exif?.hasGps).toBe(true);
  });

  it("rejects a non-image input", async () => {
    await expect(
      step("image.exifInspect").run({ kind: "text", text: "x" }, {}, ctx),
    ).rejects.toThrow(/requires an image artifact/);
  });
});

describe("image.stripMetadata step", () => {
  const image: Artifact = {
    kind: "image",
    blob: new Blob([new Uint8Array([1, 2, 3])], { type: "image/png" }),
    mime: "image/png",
  };

  it("validates quality before the DOM check, then rejects on the missing DOM", async () => {
    await expect(
      step("image.stripMetadata").run(image, { quality: 2 }, ctx),
    ).rejects.toThrow(/quality must be between 0 and 1/);
    await expect(step("image.stripMetadata").run(image, {}, ctx)).rejects.toThrow(
      /DOM environment/,
    );
  });

  it("is registered with the declared shape", () => {
    expect(step("image.stripMetadata")).toMatchObject({
      input: "image",
      output: "image",
      privacy: "local",
    });
    expect(step("image.exifInspect")).toMatchObject({ input: "image", output: "image" });
  });
});
