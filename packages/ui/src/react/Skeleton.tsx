export interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  /** Corner radius in px; defaults to the input tier. */
  radius?: number | string;
  className?: string;
}

/**
 * Content-shaped placeholder for a wait that is long enough to
 * deserve one — never for a wait shorter than the pulse itself
 * (DESIGN_PRINCIPLES.md §9). Purely decorative (`aria-hidden`):
 * the loading state belongs in a status region (Spinner / text),
 * not in the placeholder's shape.
 */
export function Skeleton({ width, height = 16, radius = 6, className }: SkeletonProps) {
  const classes = ["ytui-skeleton", className].filter(Boolean).join(" ");
  return (
    <span
      aria-hidden="true"
      className={classes}
      style={{ width, height, borderRadius: radius }}
    />
  );
}

export interface SkeletonTextProps {
  lines?: number;
  className?: string;
}

/** Stacked text lines; the last line is shortened like real prose. */
export function SkeletonText({ lines = 3, className }: SkeletonTextProps) {
  const classes = ["ytui-skeleton-text", className].filter(Boolean).join(" ");
  return (
    <span aria-hidden="true" className={classes}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton
          key={i}
          width={i === lines - 1 ? "62%" : "100%"}
          height={13}
        />
      ))}
    </span>
  );
}
