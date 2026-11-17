import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Button } from "./Button";
import { Icon, type IconName } from "./Icon";
import { IconButton } from "./IconButton";

export type ToastVariant = "success" | "error" | "info" | "warning";

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  /** The fact being reported, in one short line. */
  title: string;
  description?: string;
  variant?: ToastVariant;
  /**
   * One recovery/action affordance — the Undo path for
   * destructive actions lives here (DESIGN_PRINCIPLES.md §5).
   */
  action?: ToastAction;
  /** Auto-dismiss delay in ms; 0 keeps the toast until dismissed.
   *  Defaults: 5000 (success/info), 8000 (error and any toast
   *  carrying an action, so the action stays reachable). */
  duration?: number;
}

interface ToastItem extends ToastOptions {
  id: number;
  variant: ToastVariant;
}

interface ToastApi {
  toast: (options: ToastOptions) => number;
  dismiss: (id: number) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) {
    throw new Error("useToast must be called inside <ToastProvider>");
  }
  return api;
}

const variantIcon: Record<ToastVariant, IconName> = {
  success: "check",
  error: "alert",
  info: "info",
  warning: "alert",
};

const MAX_TOASTS = 4;

/**
 * How long a dismissed toast stays mounted for its fade-out.
 * Must match the exit rule in components.css, which runs at
 * var(--yt-motion-base) (200ms). Under `prefers-reduced-motion`
 * dismissal is immediate, as it was before exit motion existed.
 */
const TOAST_EXIT_MS = 200;

export interface ToastProviderProps {
  children: ReactNode;
  /** Label for each toast's dismiss button, localized by the app. */
  closeLabel?: string;
}

/**
 * The platform's transient-feedback layer (UX_AUDIT F6: toast
 * implementations numbered zero; every tool improvised). Toasts
 * are announced through their role — `status` (polite) for
 * success/info, `alert` for errors — and every variant pairs an
 * icon with text so state is never carried by colour alone.
 * Hovering or focusing a toast pauses its auto-dismiss timer.
 */
export function ToastProvider({ children, closeLabel = "Dismiss" }: ToastProviderProps) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const [leaving, setLeaving] = useState<ReadonlySet<number>>(new Set());
  const nextId = useRef(1);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());
  const exitTimers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const clearTimer = useCallback((id: number) => {
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  /**
   * Dismissal is a two-step tail (UI-2): the toast is marked
   * `leaving` — inert and fading via the data-state rule in
   * components.css — and removed after TOAST_EXIT_MS. The
   * dismissal itself is effective immediately (its auto-dismiss
   * timer is cleared and the toast takes no further input);
   * only the visual removal waits for the fade. Toasts evicted
   * by the MAX_TOASTS cap are still removed instantly: they are
   * being replaced, not dismissed.
   */
  const dismiss = useCallback(
    (id: number) => {
      clearTimer(id);
      if (exitTimers.current.has(id)) return;
      setLeaving((current) => {
        if (current.has(id)) return current;
        const next = new Set(current);
        next.add(id);
        return next;
      });
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      exitTimers.current.set(
        id,
        setTimeout(
          () => {
            exitTimers.current.delete(id);
            setItems((current) => current.filter((item) => item.id !== id));
            setLeaving((current) => {
              const next = new Set(current);
              next.delete(id);
              return next;
            });
          },
          reduced ? 0 : TOAST_EXIT_MS,
        ),
      );
    },
    [clearTimer],
  );

  const armTimer = useCallback(
    (item: ToastItem) => {
      const duration =
        item.duration ??
        (item.variant === "error" || item.action ? 8000 : 5000);
      if (duration <= 0) return;
      clearTimer(item.id);
      timers.current.set(
        item.id,
        setTimeout(() => dismiss(item.id), duration),
      );
    },
    [clearTimer, dismiss],
  );

  const toast = useCallback(
    (options: ToastOptions) => {
      const id = nextId.current++;
      const item: ToastItem = { ...options, id, variant: options.variant ?? "info" };
      setItems((current) => {
        const kept = current.slice(-(MAX_TOASTS - 1));
        for (const dropped of current.slice(0, current.length - kept.length)) {
          clearTimer(dropped.id);
        }
        return [...kept, item];
      });
      armTimer(item);
      return id;
    },
    [armTimer, clearTimer],
  );

  useEffect(() => {
    const map = timers.current;
    const exits = exitTimers.current;
    return () => {
      for (const timer of map.values()) clearTimeout(timer);
      map.clear();
      for (const timer of exits.values()) clearTimeout(timer);
      exits.clear();
    };
  }, []);

  const api: ToastApi = { toast, dismiss };

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="ytui-toast-viewport">
        {items.map((item) => (
          <div
            key={item.id}
            role={item.variant === "error" ? "alert" : "status"}
            className={`ytui-toast ytui-toast--${item.variant}`}
            data-state={leaving.has(item.id) ? "leaving" : "open"}
            inert={leaving.has(item.id)}
            onMouseEnter={() => clearTimer(item.id)}
            onMouseLeave={() => armTimer(item)}
            onFocus={() => clearTimer(item.id)}
            onBlur={() => armTimer(item)}
          >
            <span className="ytui-toast-icon" aria-hidden="true">
              <Icon name={variantIcon[item.variant]} size={17} />
            </span>
            <div className="ytui-toast-main">
              <p className="ytui-toast-title">{item.title}</p>
              {item.description ? (
                <p className="ytui-toast-desc">{item.description}</p>
              ) : null}
            </div>
            {item.action ? (
              <Button
                size="sm"
                variant="ghost"
                className="ytui-toast-action"
                onClick={() => {
                  item.action?.onClick();
                  dismiss(item.id);
                }}
              >
                {item.action.label}
              </Button>
            ) : null}
            <IconButton
              icon="x"
              size="sm"
              aria-label={closeLabel}
              className="ytui-toast-close"
              onClick={() => dismiss(item.id)}
            />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
