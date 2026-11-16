import { describe, expect, it } from "vitest";
import { buildZipBytes, crc32 } from "./zip";

describe("crc32", () => {
  it("matches the standard check value", () => {
    // CRC-32 of the ASCII string "123456789" is defined as 0xCBF43926.
    expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926);
    expect(crc32(new Uint8Array(0))).toBe(0);
  });
});

describe("buildZipBytes", () => {
  it("writes local headers, entry data and a correct end record", () => {
    const bytes = buildZipBytes([
      { name: "a.txt", data: new TextEncoder().encode("hello") },
      { name: "dir/b.bin", data: new Uint8Array([1, 2, 3]) },
    ]);
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    // Local file header signature "PK\x03\x04".
    expect(view.getUint32(0, true)).toBe(0x04034b50);
    // End of central directory is the last 22 bytes: signature
    // "PK\x05\x06" and the total entry count.
    const eocd = bytes.length - 22;
    expect(view.getUint32(eocd, true)).toBe(0x06054b50);
    expect(view.getUint16(eocd + 10, true)).toBe(2);
    const text = new TextDecoder().decode(bytes);
    expect(text).toContain("a.txt");
    expect(text).toContain("dir/b.bin");
    expect(text).toContain("hello");
  });

  it("builds a valid empty archive", () => {
    const bytes = buildZipBytes([]);
    expect(bytes.length).toBe(22);
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    expect(view.getUint32(0, true)).toBe(0x06054b50);
    expect(view.getUint16(10, true)).toBe(0);
  });
});
