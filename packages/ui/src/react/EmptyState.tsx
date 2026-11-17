import type { ReactNode } from "react";
import { Icon, type IconName } from "./Icon";

export interface EmptyStateProps {
  /** Defaults to a neutral folder glyph; pick one that names the
   *  kind of thing that is missing, not decoration. */
  icon?: IconName;
  title: string;
  description?: string;
  /** The way out of the empty state (usually one primary action). */
  action?: ReactNode;
  className?: string;
}

/**
 * The shared "nothing here yet" panel (UX_AUDIT §4 #10: empty
 * states were hand-written in ~26 files). States what is missing
 * and offers the next action; it never invents content to fill
 * the space (DESIGN_PRINCIPLES.md §7).
 */
export function EmptyState({
  icon = "folder-open",
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  const classes = ["ytui-empty", className].filter(Boolean).join(" ");
  return (
    <div className={classes}>
      <span className="ytui-empty-icon" aria-hidden="true">
        <Icon name={icon} size={26} />
      </span>
      <p className="ytui-empty-title">{title}</p>
      {description ? <p className="ytui-empty-desc">{description}</p> : null}
      {action ? <div className="ytui-empty-action">{action}</div> : null}
    </div>
  );
}
