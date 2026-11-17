import { useId, type ReactNode } from "react";
import { Icon } from "./Icon";

/**
 * Shared anatomy for labelled fields (Input / Textarea / Select):
 * a visible label tied by `htmlFor`, an optional hint, and error /
 * success messages wired to the control through
 * `aria-describedby`. State is never carried by colour alone —
 * errors and success also change the message text and (for
 * success) show a check icon.
 */
export interface FieldIds {
  id: string;
  hintId: string;
  errorId: string;
  successId: string;
  describedBy: string | undefined;
}

export function useFieldIds(
  idProp: string | undefined,
  parts: { hint?: string; error?: string; successText?: string; describedBy?: string },
): FieldIds {
  const autoId = useId();
  const id = idProp ?? autoId;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const successId = `${id}-success`;
  const describedBy =
    [
      parts.hint ? hintId : null,
      parts.error ? errorId : null,
      parts.successText ? successId : null,
      parts.describedBy ?? null,
    ]
      .filter(Boolean)
      .join(" ") || undefined;
  return { id, hintId, errorId, successId, describedBy };
}

export interface FieldShellProps {
  label: string;
  ids: FieldIds;
  hint?: string;
  error?: string;
  successText?: string;
  className?: string;
  children: ReactNode;
}

export function FieldShell({
  label,
  ids,
  hint,
  error,
  successText,
  className,
  children,
}: FieldShellProps) {
  const classes = ["ytui-field", className].filter(Boolean).join(" ");
  return (
    <div className={classes}>
      <label className="ytui-field-label" htmlFor={ids.id}>
        {label}
      </label>
      {children}
      {hint ? (
        <p className="ytui-field-hint" id={ids.hintId}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p className="ytui-field-error" id={ids.errorId}>
          <Icon name="alert" size={14} className="ytui-field-msg-icon" />
          <span>{error}</span>
        </p>
      ) : null}
      {successText ? (
        <p className="ytui-field-success" id={ids.successId}>
          <Icon name="check" size={14} className="ytui-field-msg-icon" />
          <span>{successText}</span>
        </p>
      ) : null}
    </div>
  );
}
