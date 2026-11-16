import { describe, expect, it } from "vitest";
import {
  COMPRESS_PRESETS,
  buildCompressArgs,
  buildConcatList,
  buildConvertArgs,
  buildExtractAudioArgs,
  buildGifArgs,
  buildJoinArgs,
  buildResizeArgs,
  buildRotateArgs,
  buildRotateFilter,
  buildScaleFilter,
  buildTrimArgs,
  extOf,
  isLargeForWasm,
  safeInputName,
} from "./ffmpeg-args";

describe("safeInputName / extOf", () => {
  it("derives a sanitized virtual input name", () => {
    expect(safeInputName("My Clip.MP4")).toBe("input0.mp4");
    expect(safeInputName("movie.webm", 2)).toBe("input2.webm");
    expect(safeInputName("no-extension")).toBe("input0.mp4");
    expect(safeInputName("weird.EXT TOOLONG")).toBe("input0.mp4");
    expect(safeInputName("archive.tar.gz")).toBe("input0.gz");
  });
  it("extracts extensions", () => {
    expect(extOf("input0.MOV")).toBe(".mov");
    expect(extOf("noext")).toBe("");
  });
});

describe("isLargeForWasm", () => {
  it("warns above 100 MiB", () => {
    expect(isLargeForWasm(50 * 1024 * 1024)).toBe(false);
    expect(isLargeForWasm(101 * 1024 * 1024)).toBe(true);
  });
});

describe("buildTrimArgs", () => {
  it("accurate mode re-encodes to mp4", () => {
    const job = buildTrimArgs("input0.webm", "clip", { start: 5, duration: 10, mode: "accurate" });
    expect(job.outputName).toBe("clip-trimmed.mp4");
    expect(job.outputMime).toBe("video/mp4");
    expect(job.passes).toEqual([
      ["-ss", "5.000", "-i", "input0.webm", "-t", "10.000", "-vf", "fps=30", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", "clip-trimmed.mp4"],
    ]);
  });
  it("fast mode stream-copies and keeps the container", () => {
    const job = buildTrimArgs("input0.webm", "clip", { start: 5, duration: 10, mode: "fast" });
    expect(job.outputName).toBe("clip-trimmed.webm");
    expect(job.passes).toEqual([
      ["-ss", "5.000", "-i", "input0.webm", "-t", "10.000", "-c", "copy", "clip-trimmed.webm"],
    ]);
  });
});

describe("buildScaleFilter / buildResizeArgs", () => {
  it("derives the missing dimension", () => {
    expect(buildScaleFilter({ height: 720, keepAspect: true })).toBe("scale=-2:720");
    expect(buildScaleFilter({ width: 1280, keepAspect: true })).toBe("scale=1280:-2");
  });
  it("pads to the exact box when keeping aspect with both dimensions", () => {
    expect(buildScaleFilter({ width: 1280, height: 720, keepAspect: true })).toBe(
      "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2",
    );
    expect(buildScaleFilter({ width: 1280, height: 720, keepAspect: false })).toBe("scale=1280:720");
  });
  it("requires at least one dimension", () => {
    expect(() => buildScaleFilter({ keepAspect: true })).toThrow();
  });
  it("builds a resize job", () => {
    const job = buildResizeArgs("input0.mp4", "clip", { height: 480, keepAspect: true });
    expect(job.passes[0]).toContain("scale=-2:480");
    expect(job.outputName).toBe("clip-resized.mp4");
  });
});

describe("rotate", () => {
  it("maps operations to filters", () => {
    expect(buildRotateFilter("cw")).toBe("transpose=1");
    expect(buildRotateFilter("ccw")).toBe("transpose=2");
    expect(buildRotateFilter("180")).toBe("hflip,vflip");
    expect(buildRotateFilter("hflip")).toBe("hflip");
    expect(buildRotateFilter("vflip")).toBe("vflip");
  });
  it("builds a rotate job", () => {
    const job = buildRotateArgs("input0.mp4", "clip", "cw");
    expect(job.passes[0]).toContain("transpose=1");
    expect(job.outputName).toBe("clip-rotated.mp4");
  });
});

describe("compress", () => {
  it("exposes three CRF presets in increasing strength", () => {
    expect(COMPRESS_PRESETS.map((p) => p.id)).toEqual(["light", "balanced", "strong"]);
    const crfs = COMPRESS_PRESETS.map((p) => p.crf);
    expect([...crfs].sort((a, b) => a - b)).toEqual(crfs);
  });
  it("builds a compress job with the preset CRF", () => {
    const job = buildCompressArgs("input0.mp4", "clip", COMPRESS_PRESETS[1]!);
    expect(job.passes[0]).toContain("28");
    expect(job.outputName).toBe("clip-compressed.mp4");
  });
});

describe("extract audio", () => {
  it("builds per-format jobs", () => {
    const mp3 = buildExtractAudioArgs("input0.mp4", "clip", "mp3");
    expect(mp3.outputName).toBe("clip.mp3");
    expect(mp3.passes[0]).toContain("libmp3lame");
    const m4a = buildExtractAudioArgs("input0.mp4", "clip", "m4a");
    expect(m4a.outputName).toBe("clip.m4a");
    expect(m4a.passes[0]).toContain("aac");
    const wav = buildExtractAudioArgs("input0.mp4", "clip", "wav");
    expect(wav.outputName).toBe("clip.wav");
    expect(wav.passes[0]).toContain("pcm_s16le");
    for (const job of [mp3, m4a, wav]) expect(job.passes[0]).toContain("-vn");
  });
});

describe("convert", () => {
  it("builds mp4 and webm jobs", () => {
    const mp4 = buildConvertArgs("input0.webm", "clip", "mp4");
    expect(mp4.outputName).toBe("clip.mp4");
    expect(mp4.passes[0]).toContain("libx264");
    const webm = buildConvertArgs("input0.mp4", "clip", "webm");
    expect(webm.outputName).toBe("clip.webm");
    expect(webm.passes[0]).toContain("libvpx");
    expect(webm.passes[0]).toContain("libopus");
  });
});

describe("join", () => {
  it("builds the concat list content", () => {
    expect(buildConcatList(["input0.mp4", "input1.mp4"])).toBe("file 'input0.mp4'\nfile 'input1.mp4'\n");
  });
  it("builds a stream-copy join job", () => {
    const job = buildJoinArgs("list.txt", "clip", ".mp4");
    expect(job.outputName).toBe("clip-joined.mp4");
    expect(job.passes).toEqual([["-f", "concat", "-safe", "0", "-i", "list.txt", "-c", "copy", "clip-joined.mp4"]]);
  });
});

describe("gif", () => {
  it("builds the two palette passes", () => {
    const job = buildGifArgs("input0.mp4", "clip", { start: 2, duration: 3, fps: 12, width: 480 });
    expect(job.outputName).toBe("clip.gif");
    expect(job.outputMime).toBe("image/gif");
    expect(job.passes.length).toBe(2);
    expect(job.passes[0]).toContain("fps=12,scale=480:-1:flags=lanczos,palettegen");
    expect(job.passes[0]![job.passes[0]!.length - 1]).toBe("palette.png");
    expect(job.passes[1]).toContain("input0.mp4");
    expect(job.passes[1]).toContain("palette.png");
    expect(job.passes[1]![job.passes[1]!.length - 1]).toBe("clip.gif");
  });
});
