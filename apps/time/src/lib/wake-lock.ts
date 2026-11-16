import { useEffect, useRef } from "react";

/**
 * Screen Wake Lock helper for the always-on time displays (clock,
 * stopwatch, timers).
 *
 * Wraps `navigator.wakeLock.request("screen")` behind a small
 * controller with three guarantees:
 *
 * - Feature detection: on browsers without the API every method is a
 *   silent no-op (`isWakeLockSupported()` returns false).
 * - Automatic re-acquire: the browser releases the lock whenever the
 *   page is hidden (tab switch, screen off, app switch). While the
 *   lock is still wanted, it is re-requested as soon as the page
 *   becomes visible again.
 * - Silent failure: permission denials, unsupported contexts and
 *   racing requests never throw into the UI. A timer display must
 *   keep working exactly as before when the lock cannot be held.
 *
 * Nothing in this module touches `navigator`/`document` at import
 * time or during render; the controller is created and driven only
 * from effects and event handlers, so it is safe under SSR.
 */

interface WakeLockSentinelLike {
  readonly released: boolean;
  release(): Promise<void>;
  addEventListener(type: "release", listener: () => void): void;
  removeEventListener(type: "release", listener: () => void): void;
}

interface WakeLockLike {
  request(type: "screen"): Promise<WakeLockSentinelLike>;
}

function wakeLockApi(): WakeLockLike | null {
  if (typeof navigator === "undefined") return null;
  const nav = navigator as Navigator & { wakeLock?: unknown };
  const wl = nav.wakeLock as WakeLockLike | undefined;
  return wl && typeof wl.request === "function" ? wl : null;
}

/** True when this browser exposes the Screen Wake Lock API. */
export function isWakeLockSupported(): boolean {
  return wakeLockApi() !== null;
}

export interface ScreenWakeLock {
  /**
   * Express whether the screen should be kept on. Setting true
   * acquires the lock (immediately, if the page is visible; otherwise
   * on the next visibilitychange to visible). Setting false releases
   * it and stops re-acquiring.
   */
  setDesired(wanted: boolean): void;
  /** Release the lock now and stop wanting it. */
  release(): void;
  /** Release and remove the visibility listener. Call on unmount. */
  dispose(): void;
}

export function createScreenWakeLock(): ScreenWakeLock {
  let desired = false;
  let sentinel: WakeLockSentinelLike | null = null;
  let requesting = false;
  let disposed = false;

  const onSentinelRelease = () => {
    // The browser dropped the lock (page hidden, battery saver, ...).
    // Forget the sentinel; the visibilitychange handler re-acquires
    // when the page is visible again and the lock is still wanted.
    sentinel = null;
  };

  const acquire = async (): Promise<void> => {
    const api = wakeLockApi();
    if (!api || disposed || !desired || sentinel || requesting) return;
    if (typeof document !== "undefined" && document.visibilityState !== "visible") {
      // Wake lock requests reject while the page is hidden; the
      // visibilitychange handler retries when it becomes visible.
      return;
    }
    requesting = true;
    try {
      const held = await api.request("screen");
      if (disposed || !desired) {
        // The want was withdrawn (or the owner unmounted) while the
        // request was in flight: hand the lock straight back.
        await held.release().catch(() => {});
        return;
      }
      sentinel = held;
      held.addEventListener("release", onSentinelRelease);
    } catch {
      // NotAllowedError (hidden page, permissions policy) or any
      // other failure: stay silent by design.
    } finally {
      requesting = false;
    }
  };

  const releaseHeld = (): void => {
    const held = sentinel;
    sentinel = null;
    if (held) {
      held.removeEventListener("release", onSentinelRelease);
      void held.release().catch(() => {});
    }
  };

  const onVisibilityChange = () => {
    if (document.visibilityState === "visible" && desired) {
      void acquire();
    }
  };

  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", onVisibilityChange);
  }

  return {
    setDesired(wanted: boolean) {
      desired = wanted;
      if (wanted) {
        void acquire();
      } else {
        releaseHeld();
      }
    },
    release() {
      desired = false;
      releaseHeld();
    },
    dispose() {
      disposed = true;
      desired = false;
      releaseHeld();
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", onVisibilityChange);
      }
    },
  };
}

/**
 * React wiring: keep the screen on while `active` is true. The
 * controller lives entirely inside effects, so server rendering and
 * the first client render are unaffected.
 */
export function useScreenWakeLock(active: boolean): void {
  const lockRef = useRef<ScreenWakeLock | null>(null);

  useEffect(() => {
    const lock = createScreenWakeLock();
    lockRef.current = lock;
    return () => {
      lock.dispose();
      lockRef.current = null;
    };
  }, []);

  useEffect(() => {
    lockRef.current?.setDesired(active);
  }, [active]);
}
