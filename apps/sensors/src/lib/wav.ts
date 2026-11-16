/**
 * Minimal 16-bit PCM WAV encoder for the Audio Editor's export.
 *
 * Written by hand (no dependency) because the repo's dependency tree
 * has no audio encoder: the editor exports WAV only, and the page
 * says so. Samples are interleaved, clamped to [-1, 1] and converted
 * with the usual asymmetric scaling (negative × 32768, positive ×
 * 32767) so full-scale values round-trip exactly.
 */

/** Byte length of the canonical WAV header written here. */
export const WAV_HEADER_BYTES = 44;

/** One float sample to a 16-bit PCM value. */
export function floatToPcm16(sample: number): number {
  const clamped = Math.min(1, Math.max(-1, sample));
  return clamped < 0 ? Math.round(clamped * 32768) : Math.round(clamped * 32767);
}

/**
 * Encodes channel data (all channels the same length) as a WAV Blob.
 * Layout: RIFF header, one 16-byte fmt chunk (PCM, format 1), one
 * data chunk with interleaved little-endian samples.
 */
export function encodeWavPcm16(
  channels: readonly Float32Array[],
  sampleRate: number,
): Blob {
  const channelCount = Math.max(1, channels.length);
  const frames = channels.length > 0 ? channels[0]!.length : 0;
  const bytesPerSample = 2;
  const blockAlign = channelCount * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataBytes = frames * blockAlign;
  const buffer = new ArrayBuffer(WAV_HEADER_BYTES + dataBytes);
  const view = new DataView(buffer);
  const writeAscii = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
  };

  writeAscii(0, "RIFF");
  view.setUint32(4, 36 + dataBytes, true); // RIFF chunk size
  writeAscii(8, "WAVE");
  writeAscii(12, "fmt ");
  view.setUint32(16, 16, true); // fmt chunk size
  view.setUint16(20, 1, true); // audio format: PCM
  view.setUint16(22, channelCount, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true); // bits per sample
  writeAscii(36, "data");
  view.setUint32(40, dataBytes, true);

  let offset = WAV_HEADER_BYTES;
  for (let i = 0; i < frames; i++) {
    for (let c = 0; c < channelCount; c++) {
      const data = channels[c] ?? channels[0]!;
      view.setInt16(offset, floatToPcm16(data[i] ?? 0), true);
      offset += bytesPerSample;
    }
  }
  return new Blob([buffer], { type: "audio/wav" });
}
