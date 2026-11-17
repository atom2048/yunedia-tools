import { useEffect, useRef, useState } from "react";
import {
  loadState,
  removeState,
  saveState,
  type Backend,
} from "./index";

export interface PersistentStateOptions {
  backend?: Backend;
  version?: number;
  /** Debounce writes by this many ms (default 250). 0 writes immediately. */
  debounceMs?: number;
  migrate?: (data: unknown, fromVersion: number) => unknown;
}

/**
 * useState backed by @yunedia/state. A reload or a language switch
 * (which remounts the same tool at its translated URL) restores the
 * saved work.
 *
 * Hydration contract: the first render — server and client alike —
 * always shows `initial`. Storage is only readable on the client, so
 * reading it in the state initializer made the first client render
 * differ from the server render for every returning user with saved
 * state (React error #418, the platform-wide defect fixed in Phase
 * U-final; see docs/hydration-audit.md). Instead, a mount effect —
 * registered before any of the caller's own effects, so it runs
 * first — loads the saved value and adopts it. The write path stays
 * closed until that restore has run, so the default value can never
 * be written over the saved entry it is about to be replaced by.
 */
export function usePersistentState<T>(
  tool: string,
  name: string,
  initial: T | (() => T),
  opts: PersistentStateOptions = {},
): [T, (v: T | ((prev: T) => T)) => void, () => void] {
  const [value, setValue] = useState<T>(() =>
    typeof initial === "function" ? (initial as () => T)() : initial,
  );
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const first = useRef(true);
  const restored = useRef(false);
  // The exact fallback reference handed to loadState: when no entry
  // exists, loadState returns it unchanged and the identity check
  // below can tell "nothing saved" apart from "saved value adopted".
  const fallbackRef = useRef(value);

  // Restore: adopt the saved value (if any) just after mount. Runs
  // before the write effect below and before the caller's effects.
  useEffect(() => {
    const loaded = loadState<T>(tool, name, fallbackRef.current, {
      backend: opts.backend,
      version: opts.version,
      migrate: opts.migrate as never,
    });
    restored.current = true;
    if (loaded !== fallbackRef.current) setValue(loaded);
    // Deps intentionally empty: tool/name/options are fixed for the
    // lifetime of a hook instance; the restore happens exactly once.
  }, []);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    // Never write before the restore has run: the value visible in
    // that window is the default, and persisting it would destroy
    // the saved entry the restore is about to adopt.
    if (!restored.current) return;
    const write = () =>
      saveState(tool, name, value, { backend: opts.backend, version: opts.version });
    const ms = opts.debounceMs ?? 250;
    if (ms <= 0) {
      write();
      return;
    }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(write, ms);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
    // Deps intentionally narrowed: tool/name/options are fixed for the
    // lifetime of a hook instance; only the value drives re-writes.
  }, [value]);

  // Flush a pending debounced write when the page is hidden or unloaded,
  // so a language switch never loses the last keystrokes.
  useEffect(() => {
    const flush = () => {
      if (timer.current) {
        clearTimeout(timer.current);
        timer.current = null;
        saveState(tool, name, valueRef.current, {
          backend: opts.backend,
          version: opts.version,
        });
      }
    };
    const onVis = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVis);
    };
    // Deps intentionally narrowed: tool/name/options are fixed for the
    // lifetime of a hook instance; only the value drives re-writes.
  }, []);

  const valueRef = useRef(value);
  valueRef.current = value;

  const clear = () => removeState(tool, name, opts.backend ?? "local");
  return [value, setValue as never, clear];
}
