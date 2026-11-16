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
 * useState backed by @yunedia/state. The initial value is read from the
 * saved state on first render, so a reload or a language switch (which
 * remounts the same tool at its translated URL) restores the work.
 */
export function usePersistentState<T>(
  tool: string,
  name: string,
  initial: T | (() => T),
  opts: PersistentStateOptions = {},
): [T, (v: T | ((prev: T) => T)) => void, () => void] {
  const [value, setValue] = useState<T>(() => {
    const fallback = typeof initial === "function" ? (initial as () => T)() : initial;
    return loadState<T>(tool, name, fallback, {
      backend: opts.backend,
      version: opts.version,
      migrate: opts.migrate as never,
    });
  });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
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
