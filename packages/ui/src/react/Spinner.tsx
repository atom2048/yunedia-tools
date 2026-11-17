export interface SpinnerProps {
  /** Diameter in px. Defaults to 18. */
  size?: number;
  /**
   * Accessible label announced while work runs. The spinner is a
   * status region: pair it with visible text wherever the wait is
   * more than momentary — motion is never the only channel
   * (DESIGN_PRINCIPLES.md §5).
   */
  label?: string;
  className?: string;
}

/**
 * Indeterminate activity indicator. Pure CSS rotation; the global
 * reduced-motion rule in global.css stills it, which is why the
 * label (audible) and any adjacent visible text carry the state.
 */
export function Spinner({ size = 18, label = "Loading", className }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label={label}
      className={className ? `ytui-spinner ${className}` : "ytui-spinner"}
      style={{ width: size, height: size }}
    />
  );
}
