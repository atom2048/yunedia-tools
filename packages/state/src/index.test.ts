import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearAllState,
  clearToolState,
  listStateTools,
  loadState,
  removeState,
  saveState,
  stateKey,
} from "./index";

class FakeStorage implements Storage {
  private map = new Map<string, string>();
  length = 0;
  clear(): void {
    this.map.clear();
    this.length = 0;
  }
  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value);
    this.length = this.map.size;
  }
  removeItem(key: string): void {
    this.map.delete(key);
    this.length = this.map.size;
  }
  key(index: number): string | null {
    return [...this.map.keys()][index] ?? null;
  }
}

beforeEach(() => {
  vi.stubGlobal("window", {
    localStorage: new FakeStorage(),
    sessionStorage: new FakeStorage(),
    addEventListener: () => {},
    removeEventListener: () => {},
  });
  clearAllState();
});

describe("@yunedia/state", () => {
  it("round-trips a value under a namespaced key", () => {
    expect(saveState("timer", "main", { endsAt: 123 })).toBe(true);
    expect(window.localStorage.getItem(stateKey("timer", "main"))).toBeTruthy();
    expect(loadState("timer", "main", null)).toEqual({ endsAt: 123 });
  });

  it("returns the fallback for missing entries", () => {
    expect(loadState("nope", "x", "fb")).toBe("fb");
  });

  it("drops corrupt entries and returns the fallback", () => {
    window.localStorage.setItem(stateKey("memo", "a"), "{not json");
    expect(loadState("memo", "a", "fb")).toBe("fb");
    expect(window.localStorage.getItem(stateKey("memo", "a"))).toBeNull();
  });

  it("discards entries with a newer schema version", () => {
    saveState("calc", "hist", [1], { version: 2 });
    expect(loadState("calc", "hist", [] as number[], { version: 1 })).toEqual([]);
  });

  it("migrates older entries when a migrate function is given", () => {
    saveState("calc", "hist", { items: [1, 2] }, { version: 1 });
    const out = loadState("calc", "hist", [] as number[], {
      version: 2,
      migrate: (d) => (d as { items: number[] }).items,
    });
    expect(out).toEqual([1, 2]);
    // And the stored entry is upgraded.
    expect(loadState("calc", "hist", [] as number[], { version: 2 })).toEqual([1, 2]);
  });

  it("rejects oversized payloads", () => {
    const big = "x".repeat(2000);
    expect(saveState("t", "n", big, { maxBytes: 100 })).toBe(false);
    expect(loadState("t", "n", "fb")).toBe("fb");
  });

  it("keeps backends separate", () => {
    saveState("t", "n", "local-val");
    saveState("t", "n", "session-val", { backend: "session" });
    expect(loadState("t", "n", "")).toBe("local-val");
    expect(loadState("t", "n", "", { backend: "session" })).toBe("session-val");
  });

  it("returns the exact fallback reference when no entry exists", () => {
    // usePersistentState's restore relies on this identity: loadState
    // hands the fallback back untouched for a missing entry, so the
    // hook can tell "nothing saved" apart from "saved value adopted"
    // without a second storage read.
    const fallback = { items: [] as number[] };
    expect(loadState("fresh", "main", fallback)).toBe(fallback);
    const saved = { items: [1] };
    saveState("fresh", "main", saved);
    const loaded = loadState("fresh", "main", fallback);
    expect(loaded).toEqual(saved);
    expect(loaded).not.toBe(fallback);
  });

  it("clears per tool and lists tools with state", () => {
    saveState("memo", "a", 1);
    saveState("timer", "b", 2);
    expect(listStateTools()).toEqual(["memo", "timer"]);
    clearToolState("memo");
    expect(listStateTools()).toEqual(["timer"]);
    removeState("timer", "b");
    expect(listStateTools()).toEqual([]);
  });
});
