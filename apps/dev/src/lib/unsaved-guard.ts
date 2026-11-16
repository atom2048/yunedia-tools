import { useEffect, useRef } from "react";
import { guardUnsaved } from "@yunedia/state";

/**
 * Shows the browser's standard leave confirmation while `active` is
 * true. Mirrors apps/media/src/lib/unsaved-guard.ts (apps cannot
 * import each other; both wrap @yunedia/state's guardUnsaved).
 *
 * Dev tools that hold unsavable work in memory only (a loaded CSV in
 * the workbench) use this so navigating away does not silently lose
 * the edits.
 */
export function useUnsavedGuard(active: boolean): void {
  const activeRef = useRef(active);
  activeRef.current = active;
  useEffect(() => guardUnsaved(() => activeRef.current), []);
}
