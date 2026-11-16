import { useEffect } from "react";

/**
 * Warns before the user leaves the page while `active` (edited audio
 * exists only in memory). Mirrors @yunedia/state's guardUnsaved as
 * wrapped by apps/media/src/lib/unsaved-guard.ts; apps/sensors does
 * not depend on @yunedia/state, so the tiny beforeunload primitive
 * is kept local instead of adding a workspace dependency for it.
 * Keep the behavior in sync with the state package version.
 */
export function useUnsavedGuard(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [active]);
}
