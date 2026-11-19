import { useEffect, useRef } from "react";
import {
  createToolTrackerForBrowser,
  type ToolTracker,
} from "../analytics";

/**
 * React binding for the G1 analytics tracker (see
 * `packages/ui/src/analytics.ts` for the privacy contract).
 *
 * One tracker per component instance = one tool episode per
 * page view. The tracker is a permanent no-op unless the page
 * opted in via the BaseLayout analytics config, so instrumented
 * components behave identically in every build until the
 * operator enables collection.
 *
 * Usage: name the tool's completion signal in the change, per
 * METRICS_DEFINITIONS §1.1 — `tracker.started()` at the first
 * meaningful input, `tracker.completed()` where the tool's own
 * success state is set, `tracker.failed()` where an error state
 * is shown, `tracker.cancelled()` on a user-initiated abort.
 */
export function useToolTracker(toolId: string): ToolTracker {
  const ref = useRef<ToolTracker | null>(null);
  if (ref.current === null || ref.current.toolId !== toolId) {
    ref.current = createToolTrackerForBrowser(toolId);
  }
  const tracker = ref.current;
  useEffect(() => {
    return () => tracker.flush();
  }, [tracker]);
  return tracker;
}

export type { ToolTracker } from "../analytics";
