import { describe, expect, it } from "vitest";
import { joinByteParts, wasmPartUrls } from "./ffmpeg-engine";

describe("joinByteParts", () => {
  it("concatenates parts in order", () => {
    const joined = joinByteParts([
      new Uint8Array([1, 2, 3]),
      new Uint8Array([4, 5]),
      new Uint8Array([6]),
    ]);
    expect(Array.from(joined)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("handles empty parts and an empty list", () => {
    expect(joinByteParts([]).length).toBe(0);
    expect(Array.from(joinByteParts([new Uint8Array(0), new Uint8Array([9])]))).toEqual([9]);
  });

  it("round-trips a split at an arbitrary boundary byte-exactly", () => {
    const original = new Uint8Array(1024);
    for (let i = 0; i < original.length; i++) original[i] = (i * 31 + 7) % 256;
    const splitAt = 337;
    const rejoined = joinByteParts([
      original.subarray(0, splitAt),
      original.subarray(splitAt),
    ]);
    expect(rejoined.length).toBe(original.length);
    expect(Array.from(rejoined)).toEqual(Array.from(original));
  });
});

describe("wasmPartUrls", () => {
  it("prefixes manifest part names with the ffmpeg base path, in order", () => {
    expect(
      wasmPartUrls({ parts: ["ffmpeg-core.wasm.part0", "ffmpeg-core.wasm.part1"] }),
    ).toEqual(["/ffmpeg/ffmpeg-core.wasm.part0", "/ffmpeg/ffmpeg-core.wasm.part1"]);
  });
});
