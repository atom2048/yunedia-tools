/**
 * Memo step: save a text artifact into the portal Workspace's quick
 * memo.
 *
 * Storage reality (audit §5.3): the Workspace quick memo is a single
 * plain string in localStorage under `yt-workspace-memo`, written by
 * apps/portal/src/components/Workspace.tsx — this step stays
 * byte-compatible with that usage (set the key to the text).
 *
 * Origin limitation: localStorage is scoped to the origin the code
 * runs on. This saves to the workspace memo on tools.yunedia.com,
 * where the Workspace lives. The real memo app (memo.yunedia.com,
 * IndexedDB `yunedia-notes`) is a different origin and cannot be
 * written from here — there is no cross-subdomain storage, and this
 * step does not pretend otherwise.
 */

import { registerSteps } from "./registry.js";
import type { StepDef } from "./types.js";

/** Must stay identical to MEMO_KEY in apps/portal/src/components/Workspace.tsx. */
export const WORKSPACE_MEMO_KEY = "yt-workspace-memo";

export function saveWorkspaceMemo(text: string): void {
  if (typeof localStorage === "undefined") {
    throw new Error("localStorage is not available in this environment");
  }
  localStorage.setItem(WORKSPACE_MEMO_KEY, text);
}

export function readWorkspaceMemo(): string {
  if (typeof localStorage === "undefined") return "";
  return localStorage.getItem(WORKSPACE_MEMO_KEY) ?? "";
}

/**
 * Save text to the workspace memo. Passthrough: the text artifact is
 * returned unchanged (with the save noted in meta) so a chain can
 * continue after saving.
 *
 * Behavior is a plain set: the workspace memo holds exactly one
 * string, so saving replaces whatever was there — the same semantics
 * as typing into the Workspace memo box. The `title` config exists
 * for a future multi-note store; the current single-string storage
 * has nowhere to keep it, so it is accepted and ignored.
 */
export const memoSaveStep: StepDef = {
  id: "memo.save",
  title: "Save to workspace memo",
  input: "text",
  output: "text",
  privacy: "local",
  config: [{ key: "title", label: "Title (reserved, not stored yet)", type: "text", default: "" }],
  run: async (input) => {
    if (input.kind !== "text") {
      throw new Error(`Step "memo.save" requires a text artifact, got "${input.kind}"`);
    }
    saveWorkspaceMemo(input.text);
    return {
      ...input,
      meta: { ...(input.meta ?? {}), savedTo: WORKSPACE_MEMO_KEY },
    };
  },
};

export const memoSteps: readonly StepDef[] = [memoSaveStep];

/** Register all memo steps (skips any already registered). */
export function registerMemoSteps(): void {
  registerSteps(memoSteps);
}
