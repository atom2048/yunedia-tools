import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { getStep } from "./registry.js";
import { WORKSPACE_MEMO_KEY, readWorkspaceMemo, registerMemoSteps } from "./memo.js";
import { textArtifact } from "./types.js";

const store = new Map<string, string>();

beforeAll(() => {
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  });
  registerMemoSteps();
});

afterAll(() => {
  vi.unstubAllGlobals();
});

describe("memo.save", () => {
  it("writes the text to the workspace memo key and passes the artifact through", async () => {
    const def = getStep("memo.save");
    if (def === undefined) throw new Error("memo.save not registered");
    const out = await def.run(textArtifact("hello memo"), {}, {
      signal: new AbortController().signal,
    });
    // Byte-compatible with apps/portal Workspace.tsx: a plain string
    // under the "yt-workspace-memo" localStorage key.
    expect(WORKSPACE_MEMO_KEY).toBe("yt-workspace-memo");
    expect(store.get("yt-workspace-memo")).toBe("hello memo");
    expect(readWorkspaceMemo()).toBe("hello memo");
    expect(out.kind).toBe("text");
    if (out.kind !== "text") throw new Error("expected text");
    expect(out.text).toBe("hello memo");
    expect(out.meta).toMatchObject({ savedTo: "yt-workspace-memo" });
  });

  it("replaces the previous memo content (single-string storage semantics)", async () => {
    const def = getStep("memo.save");
    if (def === undefined) throw new Error("memo.save not registered");
    await def.run(textArtifact("second"), {}, { signal: new AbortController().signal });
    expect(readWorkspaceMemo()).toBe("second");
  });
});
