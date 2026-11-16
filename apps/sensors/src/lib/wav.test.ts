import { describe, expect, it } from "vitest";
import { encodeWavPcm16, floatToPcm16, WAV_HEADER_BYTES } from "./wav";

describe("floatToPcm16", () => {
  it("maps the full-scale endpoints exactly", () => {
    expect(floatToPcm16(0)).toBe(0);
    expect(floatToPcm16(1)).toBe(32767);
    expect(floatToPcm16(-1)).toBe(-32768);
    expect(floatToPcm16(0.5)).toBe(16384); // round(0.5 * 32767)
    expect(floatToPcm16(-0.5)).toBe(-16384); // round(-0.5 * 32768)
  });
  it("clamps out-of-range samples instead of wrapping", () => {
    expect(floatToPcm16(1.5)).toBe(32767);
    expect(floatToPcm16(-2)).toBe(-32768);
  });
});

describe("encodeWavPcm16", () => {
  it("writes a spec-exact header for stereo 8 kHz audio", async () => {
    const left = new Float32Array([0, 0.5, -0.5, 1]);
    const right = new Float32Array([1, -1, 0.25, -0.25]);
    const blob = encodeWavPcm16([left, right], 8000);
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const view = new DataView(bytes.buffer);
    const ascii = (from: number, to: number) =>
      String.fromCharCode(...bytes.slice(from, to));

    const dataBytes = 4 * 2 * 2; // 4 frames * 2 channels * 2 bytes
    expect(bytes.length).toBe(WAV_HEADER_BYTES + dataBytes);
    expect(ascii(0, 4)).toBe("RIFF");
    expect(view.getUint32(4, true)).toBe(36 + dataBytes); // RIFF chunk size
    expect(ascii(8, 12)).toBe("WAVE");
    expect(ascii(12, 16)).toBe("fmt ");
    expect(view.getUint32(16, true)).toBe(16); // fmt chunk size
    expect(view.getUint16(20, true)).toBe(1); // PCM
    expect(view.getUint16(22, true)).toBe(2); // channels
    expect(view.getUint32(24, true)).toBe(8000); // sample rate
    expect(view.getUint32(28, true)).toBe(8000 * 2 * 2); // byte rate
    expect(view.getUint16(32, true)).toBe(4); // block align
    expect(view.getUint16(34, true)).toBe(16); // bits per sample
    expect(ascii(36, 40)).toBe("data");
    expect(view.getUint32(40, true)).toBe(dataBytes);
  });

  it("interleaves channels frame by frame, little-endian", async () => {
    const blob = encodeWavPcm16(
      [new Float32Array([1, -1]), new Float32Array([0.5, -0.5])],
      44100,
    );
    const view = new DataView(await blob.arrayBuffer());
    // frame 0: L=32767, R=16384; frame 1: L=-32768, R=-16384
    expect(view.getInt16(WAV_HEADER_BYTES + 0, true)).toBe(32767);
    expect(view.getInt16(WAV_HEADER_BYTES + 2, true)).toBe(16384);
    expect(view.getInt16(WAV_HEADER_BYTES + 4, true)).toBe(-32768);
    expect(view.getInt16(WAV_HEADER_BYTES + 6, true)).toBe(-16384);
  });

  it("sizes mono files correctly", async () => {
    const blob = encodeWavPcm16([new Float32Array(100)], 48000);
    expect(blob.size).toBe(WAV_HEADER_BYTES + 100 * 2);
    expect(blob.type).toBe("audio/wav");
  });
});
