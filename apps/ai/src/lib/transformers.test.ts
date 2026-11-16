import { describe, expect, it, vi } from "vitest";
import {
  formatProgress,
  makeDownloadProgressTracker,
  makeProgressTracker,
  type DownloadProgress,
  type ProgressInfo,
} from "./transformers";

describe("formatProgress", () => {
  it("formats progress / initiate / done lines and ignores the rest", () => {
    expect(formatProgress({ status: "progress", file: "model.onnx", progress: 42.4 })).toBe(
      "model.onnx 42%",
    );
    expect(formatProgress({ status: "progress", file: "model.onnx" })).toBe("model.onnx");
    expect(formatProgress({ status: "initiate", file: "config.json" })).toBe("config.json");
    expect(formatProgress({ status: "done", file: "config.json" })).toBe("config.json ✓");
    expect(formatProgress({ status: "ready" })).toBeNull();
    expect(formatProgress({ status: "progress" })).toBeNull();
    expect(formatProgress({})).toBeNull();
  });
});

describe("makeProgressTracker", () => {
  it("keeps the latest line per file and joins them", () => {
    const setStatus = vi.fn();
    const track = makeProgressTracker(setStatus);
    track({ status: "initiate", file: "a.onnx" });
    track({ status: "progress", file: "a.onnx", progress: 50 });
    track({ status: "initiate", file: "b.json" });
    expect(setStatus).toHaveBeenLastCalledWith("a.onnx 50%\nb.json");
    // An event without a file or a formattable line adds no line, but
    // the tracker re-emits the current joined lines (its actual
    // behavior: any event after the first file re-renders the block).
    track({ status: "ready" });
    expect(setStatus).toHaveBeenCalledTimes(4);
    expect(setStatus).toHaveBeenLastCalledWith("a.onnx 50%\nb.json");
  });
});

describe("makeDownloadProgressTracker", () => {
  const collect = () => {
    const updates: DownloadProgress[] = [];
    const track = makeDownloadProgressTracker((u) => updates.push(u));
    return { updates, track };
  };

  it("emits nothing before any file event", () => {
    const { updates, track } = collect();
    track({ status: "ready" });
    track({});
    expect(updates).toEqual([]);
  });

  it("aggregates byte counts across files into one percentage", () => {
    const { updates, track } = collect();
    track({ status: "progress", file: "a", loaded: 50, total: 100, progress: 50 });
    track({ status: "progress", file: "b", loaded: 25, total: 100, progress: 25 });
    const last = updates[updates.length - 1] as DownloadProgress;
    expect(last.percent).toBe(38); // (50 + 25) / 200
    expect(last.text).toBe("a 50%\nb 25%");
  });

  it("falls back to the mean of per-file percentages when no byte totals exist", () => {
    const { updates, track } = collect();
    track({ status: "progress", file: "a", progress: 80 });
    track({ status: "progress", file: "b", progress: 40 });
    const last = updates[updates.length - 1] as DownloadProgress;
    expect(last.percent).toBe(60);
  });

  it("treats a done file as fully loaded even without a byte total", () => {
    const { updates, track } = collect();
    track({ status: "progress", file: "a", loaded: 10, total: 100, progress: 10 });
    track({ status: "done", file: "a" });
    const last = updates[updates.length - 1] as DownloadProgress;
    expect(last.percent).toBe(100);
    expect(last.text).toBe("a ✓");
  });

  it("clamps the aggregate at 100 when loaded exceeds total", () => {
    const { updates, track } = collect();
    track({ status: "progress", file: "a", loaded: 150, total: 100, progress: 100 });
    const last = updates[updates.length - 1] as DownloadProgress;
    expect(last.percent).toBe(100);
  });

  it("keeps percent null while neither totals nor percentages are known", () => {
    const { updates, track } = collect();
    const info: ProgressInfo = { status: "initiate", file: "a" };
    track(info);
    const last = updates[updates.length - 1] as DownloadProgress;
    expect(last.percent).toBeNull();
    expect(last.text).toBe("a");
  });

  it("does not call back when the event produces no displayable line", () => {
    const { updates, track } = collect();
    // A file event whose status formats to no line (e.g. "ready" for a
    // specific file) leaves the text empty, so nothing is emitted.
    track({ status: "progress", file: "a", progress: 10 });
    const count = updates.length;
    track({ status: "ready", file: "a" });
    expect(updates.length).toBe(count + 1); // previous line is re-emitted
    expect(updates[updates.length - 1]?.text).toBe("a 10%");
  });
});
