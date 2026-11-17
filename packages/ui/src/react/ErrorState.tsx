import { Button } from "./Button";
import { Icon } from "./Icon";

export interface ErrorStateProps {
  /** What failed, stated plainly. */
  title: string;
  /**
   * Cause and remedy, per DESIGN_PRINCIPLES.md §6 — "something
   * went wrong" alone is not an error message. The user's work
   * stays intact behind this panel so the remedy is cheap.
   */
  description?: string;
  onRetry?: () => void;
  /** Localized retry label; required when `onRetry` is given. */
  retryLabel?: string;
  className?: string;
}

/**
 * The shared failure panel. Announced with role="alert" when it
 * appears, carries the danger icon + text (never colour alone),
 * and offers the retry path in place.
 */
export function ErrorState({
  title,
  description,
  onRetry,
  retryLabel = "Retry",
  className,
}: ErrorStateProps) {
  const classes = ["ytui-error-state", className].filter(Boolean).join(" ");
  return (
    <div role="alert" className={classes}>
      <span className="ytui-error-state-icon" aria-hidden="true">
        <Icon name="alert" size={26} />
      </span>
      <p className="ytui-error-state-title">{title}</p>
      {description ? (
        <p className="ytui-error-state-desc">{description}</p>
      ) : null}
      {onRetry ? (
        <div className="ytui-error-state-action">
          <Button variant="secondary" onClick={onRetry}>
            <Icon name="refresh" size={16} />
            <span>{retryLabel}</span>
          </Button>
        </div>
      ) : null}
    </div>
  );
}
