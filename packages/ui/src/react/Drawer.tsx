import { useId, type ReactNode } from "react";
import { OVERLAY_EXIT_MS, useExitPresence, useOverlayFocus } from "./Dialog";
import { IconButton } from "./IconButton";

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  closeLabel: string;
  /**
   * Which inline edge the panel attaches to. Logical on purpose:
   * "end" is the right edge in LTR and the left edge in RTL, and
   * the slide animation follows the same direction.
   */
  side?: "end" | "start";
  children?: ReactNode;
  className?: string;
}

/**
 * Slide-over panel for secondary work (filters, details, settings)
 * that should not lose the page behind it. Shares Dialog's focus
 * contract — trap, Escape, restoration, scroll lock — through
 * `useOverlayFocus`; only the geometry and motion differ.
 */
export function Drawer({
  open,
  onClose,
  title,
  closeLabel,
  side = "end",
  children,
  className,
}: DrawerProps) {
  const titleId = useId();
  const panelRef = useOverlayFocus<HTMLDivElement>(open, onClose);
  const { mounted, closing } = useExitPresence(open, OVERLAY_EXIT_MS);
  if (!mounted) return null;

  const classes = ["ytui-drawer", `ytui-drawer--${side}`, className]
    .filter(Boolean)
    .join(" ");
  return (
    <div
      className="ytui-overlay ytui-overlay--drawer"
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
