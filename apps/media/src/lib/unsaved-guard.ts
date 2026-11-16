import { useEffect, useRef } from "react";
import { guardUnsaved } from "@yunedia/state";

/**
 * Shows the browser's standard leave confirmation while `active` is
 * true (a file is loaded and being worked on).
 *
 * Media tools never auto-persist file contents, image data, or OCR
 * results (platform policy; ImageTools' save exists only as an explicit
 * button action), so navigating away loses unsaved work in progress —
 * this guard is the only protection. It registers on mount and
 * unregisters on unmount; the condition is read at unload time, so it
 * always reflects the latest state.
 */
export function useUnsavedGuard(active: boolean): void {
  const activeRef = useRef(active);
  activeRef.current = active;
  useEffect(() => guardUnsaved(() => activeRef.current), []);
}
