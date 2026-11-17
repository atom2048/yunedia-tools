import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { IconButton } from "./IconButton";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "textarea:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

function focusableIn(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => el.getClientRects().length > 0,
  );
}

/**
 * Focus management shared by Dialog and Drawer: while `active`,
 * initial focus moves into the panel (an element marked
 * `data-autofocus`, else the first focusable, else the panel
 * itself), Tab cycles inside the panel, Escape calls `onClose`,
 * body scroll is locked, and closing restores focus to the
 * element that opened the overlay. The portal command palette's
 * hand-rolled dialog had none of the trap/restoration half of
 * this (UX_AUDIT F6) — this hook is the platform-wide fix.
 */
export function useOverlayFocus<T extends HTMLElement>(
  active: boolean,
  onClose: () => void,
): RefObject<T | null> {
  const ref = useRef<T | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!active) return;
    const node = ref.current;
    if (!node) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const initial =
      node.querySelector<HTMLElement>("[data-autofocus]") ??
      focusableIn(node)[0] ??
      node;
    initial.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusableIn(node);
      if (items.length === 0) {
        event.preventDefault();
        return;
      }
      const first = items[0] as HTMLElement;
      const last = items[items.length - 1] as HTMLElement;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused && typeof previouslyFocused.focus === "function") {
        previouslyFocused.focus();
      }
    };
  }, [active]);

  return ref;
}

/**
 * How long a closing overlay stays mounted for its exit
 * animation. Must match the exit rules in components.css,
 * which run at var(--yt-motion-base) (200ms).
 */
export const OVERLAY_EXIT_MS = 200;

/**
 * Exit presence for Dialog and Drawer (UI-2). While `open`, the
 * overlay is mounted and not closing. When `open` flips false,
 * the node stays mounted for OVERLAY_EXIT_MS with
 * `closing: true` so the CSS exit animation can play, and is
 * then removed. The exit is a visual tail only: the focus
 * contract in `useOverlayFocus` keys off `open`, not off this
 * mounted state, so the trap releases, body scroll unlocks and
 * focus returns to the opener at close intent — never after
 * the animation. The closing subtree is rendered `inert`, so
 * nothing inside it can be tabbed to or clicked while it fades.
 * Under `prefers-reduced-motion` the node unmounts immediately,
 * exactly as it did before exit animations existed.
 */
export function useExitPresence(
  open: boolean,
  exitMs: number,
): { mounted: boolean; closing: boolean } {
  const [mounted, setMounted] = useState(open);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      setClosing(false);
      return;
    }
    if (!mounted) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setMounted(false);
      return;
    }
    setClosing(true);
    const timer = setTimeout(() => {
      setMounted(false);
      setClosing(false);
    }, exitMs);
    return () => clearTimeout(timer);
  }, [open, mounted, exitMs]);

  return { mounted, closing };
}

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  /** Visible heading; also the dialog's accessible name. */
  title: ReactNode;
  /** Label for the close button, localized by the caller. */
  closeLabel: string;
  children?: ReactNode;
  className?: string;
}

/**
 * Modal dialog. Renders nothing while closed (beyond the brief
 * exit tail — see `useExitPresence`). Clicking the backdrop
 * closes; clicks inside the panel do not. See
 * `useOverlayFocus` for the focus contract.
 */
export function Dialog({
  open,
  onClose,
  title,
  closeLabel,
  children,
  className,
}: DialogProps) {
  const titleId = useId();
  const panelRef = useOverlayFocus<HTMLDivElement>(open, onClose);
  const { mounted, closing } = useExitPresence(open, OVERLAY_EXIT_MS);
  if (!mounted) return null;

  const classes = ["ytui-dialog", className].filter(Boolean).join(" ");
  return (
    <div
      className="ytui-overlay"
      data-state={closing ? "closing" : "open"}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={classes}
        data-state={closing ? "closing" : "open"}
        inert={closing}
      >
        <div className="ytui-dialog-header">
          <h2 id={titleId} className="ytui-dialog-title">
            {title}
          </h2>
          <IconButton
            icon="x"
            aria-label={closeLabel}
            onClick={onClose}
            className="ytui-dialog-close"
          />
        </div>
        <div className="ytui-dialog-body">{children}</div>
      </div>
    </div>
  );
}
