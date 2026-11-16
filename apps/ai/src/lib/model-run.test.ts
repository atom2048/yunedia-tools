import { describe, expect, it, vi } from "vitest";
import {
  PipelineCache,
  RunGuard,
  deleteModelCache,
  detectCapabilities,
  detectWasm,
  detectWebGpu,
  modelCachePresent,
  toErrorMessage,
  type CacheStorageLike,
  type PipelineFactory,
} from "./model-run";
import { MODEL_CACHE_NAME } from "./model-info";
import type { AnyPipeline, ProgressInfo } from "./transformers";

describe("RunGuard", () => {
  it("starts at generation 0 with nothing current except 0", () => {
    const guard = new RunGuard();
    expect(guard.current).toBe(0);
    expect(guard.isCurrent(0)).toBe(true);
  });

  it("begin() returns increasing generations and invalidates older ones", () => {
    const guard = new RunGuard();
    const first = guard.begin();
    expect(guard.isCurrent(first)).toBe(true);
    const second = guard.begin();
    expect(second).toBeGreaterThan(first);
    expect(guard.isCurrent(first)).toBe(false);
    expect(guard.isCurrent(second)).toBe(true);
  });

  it("cancel() invalidates the in-flight generation without starting a run", () => {
    const guard = new RunGuard();
    const gen = guard.begin();
    guard.cancel();
    expect(guard.isCurrent(gen)).toBe(false);
    // A run started after the cancel is current again.
    const next = guard.begin();
    expect(guard.isCurrent(next)).toBe(true);
    expect(guard.isCurrent(gen)).toBe(false);
  });

  it("a late completion from a cancelled run stays discarded after a new run begins", () => {
    const guard = new RunGuard();
    const cancelled = guard.begin();
    guard.cancel();
    const active = guard.begin();
    // The cancelled run's continuation checks its own generation.
    expect(guard.isCurrent(cancelled)).toBe(false);
    expect(guard.isCurrent(active)).toBe(true);
  });
});

describe("detectWasm", () => {
  it("is true when validate accepts the minimal module header", () => {
    const validate = vi.fn<(bytes: Uint8Array) => boolean>(() => true);
    expect(detectWasm({ webAssemblyValidate: validate })).toBe(true);
    const bytes = validate.mock.calls[0]?.[0];
    expect(bytes).toBeInstanceOf(Uint8Array);
    expect([...(bytes as Uint8Array)]).toEqual([0, 97, 115, 109, 1, 0, 0, 0]);
  });

  it("is false when validate rejects, is missing, or throws", () => {
    expect(detectWasm({ webAssemblyValidate: () => false })).toBe(false);
    expect(detectWasm({ webAssemblyValidate: null })).toBe(false);
    expect(detectWasm({})).toBe(false);
    expect(
      detectWasm({
        webAssemblyValidate: () => {
          throw new Error("no wasm");
        },
      }),
    ).toBe(false);
  });
});

describe("detectWebGpu", () => {
  it("is false when navigator.gpu is absent or has no requestAdapter", async () => {
    await expect(detectWebGpu({ gpu: null })).resolves.toBe(false);
    await expect(detectWebGpu({ gpu: {} })).resolves.toBe(false);
    await expect(detectWebGpu({})).resolves.toBe(false);
  });

  it("is false when the adapter request resolves null or rejects", async () => {
    await expect(
      detectWebGpu({ gpu: { requestAdapter: async () => null } }),
    ).resolves.toBe(false);
    await expect(
      detectWebGpu({
        gpu: {
          requestAdapter: async () => {
            throw new Error("blocked");
          },
        },
      }),
    ).resolves.toBe(false);
  });

  it("is true only when an adapter object is obtained", async () => {
    await expect(
      detectWebGpu({ gpu: { requestAdapter: async () => ({}) } }),
    ).resolves.toBe(true);
  });
});

describe("detectCapabilities", () => {
  it("combines both detectors", async () => {
    await expect(
      detectCapabilities({
        gpu: { requestAdapter: async () => ({}) },
        webAssemblyValidate: () => true,
      }),
    ).resolves.toEqual({ webgpu: true, wasm: true });
    await expect(
      detectCapabilities({ gpu: null, webAssemblyValidate: null }),
    ).resolves.toEqual({ webgpu: false, wasm: false });
  });
});

function fakeCacheStorage(names: string[], deleteResult = true): CacheStorageLike {
  return {
    keys: async () => [...names],
    delete: async (name: string) => {
      const idx = names.indexOf(name);
      if (idx >= 0) names.splice(idx, 1);
      return deleteResult;
    },
  };
}

describe("model cache helpers", () => {
  it("modelCachePresent reflects the transformers-cache entry only", async () => {
    await expect(modelCachePresent(fakeCacheStorage([MODEL_CACHE_NAME]))).resolves.toBe(true);
    await expect(modelCachePresent(fakeCacheStorage(["yt-offline-v1"]))).resolves.toBe(false);
    await expect(modelCachePresent(null)).resolves.toBe(false);
  });

  it("deleteModelCache deletes only the model cache and reports the outcome", async () => {
    const names = [MODEL_CACHE_NAME, "yt-offline-v1"];
    await expect(deleteModelCache(fakeCacheStorage(names))).resolves.toBe("deleted");
    expect(names).toEqual(["yt-offline-v1"]);
  });

  it("deleteModelCache reports absent when there is nothing to delete", async () => {
    await expect(deleteModelCache(fakeCacheStorage(["other"]))).resolves.toBe("absent");
  });

  it("deleteModelCache reports failed on a false delete, a throw, or no Cache Storage", async () => {
    await expect(
      deleteModelCache(fakeCacheStorage([MODEL_CACHE_NAME], false)),
    ).resolves.toBe("failed");
    await expect(
      deleteModelCache({
        keys: async () => {
          throw new Error("denied");
        },
        delete: async () => true,
      }),
    ).resolves.toBe("failed");
    await expect(deleteModelCache(null)).resolves.toBe("failed");
  });
});

describe("PipelineCache", () => {
  const fakePipe = (async () => ({})) as unknown as AnyPipeline;

  it("creates once per model id with the shared wasm/q8 options and progress callback", async () => {
    const factory = vi.fn<PipelineFactory>(async () => fakePipe);
    const cache = new PipelineCache(factory);
    const onProgress = (_info: ProgressInfo) => undefined;
    await expect(cache.load("feature-extraction", "m1", onProgress)).resolves.toBe(fakePipe);
    expect(cache.has("m1")).toBe(true);
    await expect(cache.load("feature-extraction", "m1")).resolves.toBe(fakePipe);
    expect(factory).toHaveBeenCalledTimes(1);
    const [task, model, options] = factory.mock.calls[0] as unknown as [
      string,
      string,
      Record<string, unknown>,
    ];
    expect(task).toBe("feature-extraction");
    expect(model).toBe("m1");
    expect(options.device).toBe("wasm");
    expect(options.dtype).toBe("q8");
    expect(options.progress_callback).toBe(onProgress);
  });

  it("keeps models separate and omits progress_callback when none is given", async () => {
    const factory = vi.fn<PipelineFactory>(async () => fakePipe);
    const cache = new PipelineCache(factory);
    await cache.load("automatic-speech-recognition", "whisper-tiny");
    await cache.load("automatic-speech-recognition", "whisper-base");
    expect(factory).toHaveBeenCalledTimes(2);
    const options = factory.mock.calls[0]?.[2] as Record<string, unknown>;
    expect("progress_callback" in options).toBe(false);
  });

  it("does not cache a failed creation, so the next load retries", async () => {
    let attempts = 0;
    const factory = vi.fn<PipelineFactory>(async () => {
      attempts += 1;
      if (attempts === 1) throw new Error("CDN unreachable");
      return fakePipe;
    });
    const cache = new PipelineCache(factory);
    await expect(cache.load("image-classification", "vit")).rejects.toThrow("CDN unreachable");
    expect(cache.has("vit")).toBe(false);
    await expect(cache.load("image-classification", "vit")).resolves.toBe(fakePipe);
    expect(attempts).toBe(2);
  });
});

describe("toErrorMessage", () => {
  it("unwraps Errors and stringifies anything else", () => {
    expect(toErrorMessage(new Error("boom"))).toBe("boom");
    expect(toErrorMessage("plain")).toBe("plain");
    expect(toErrorMessage(42)).toBe("42");
  });
});
