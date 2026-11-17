export interface ProgressProps {
  /** Current value, clamped to [0, max]. Omit for indeterminate. */
  value?: number;
  max?: number;
  /** Accessible name — a progress bar without one is unannounced. */
  label: string;
  /**
   * Indeterminate: work is running but its amount is unknown.
   * Renders the sliding-fill treatment and omits aria-valuenow —
   * an invented percentage is a fabricated state
   * (DESIGN_PRINCIPLES.md §6).
   */
  indeterminate?: boolean;
  className?: string;
}

/**
 * The one progress treatment (UX_AUDIT F3: three incompatible
 * implementations existed, and the video tools' native <progress>
 * element could not be styled by the div-oriented CSS). Renders
 * the unified `.yt-progress` contract — a track div with a single
 * fill child — whose base styles live in components.css alongside
 * this component until they move into global.css.
 */
export function Progress({
  value,
  max = 100,
  label,
  indeterminate = false,
  className,
}: ProgressProps) {
  const isIndeterminate = indeterminate || value === undefined;
  const clamped = isIndeterminate
    ? 0
    : Math.min(Math.max(value, 0), max);
  const percent = isIndeterminate ? 0 : (clamped / max) * 100;
  const classes = [
    "yt-progress",
    isIndeterminate ? "ytui-progress--indeterminate" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={isIndeterminate ? undefined : clamped}
      className={classes}
    >
      <div
        style={isIndeterminate ? undefined : { width: `${percent}%` }}
      />
    </div>
  );
}
