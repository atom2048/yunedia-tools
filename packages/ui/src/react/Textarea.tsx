import type { Ref, TextareaHTMLAttributes } from "react";
import { FieldShell, useFieldIds } from "./Field";
import { Icon } from "./Icon";

export interface TextareaProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id"> {
  label: string;
  id?: string;
  /** Forwarded to the native textarea (React 19 ref-as-prop). */
  ref?: Ref<HTMLTextAreaElement>;
  hint?: string;
  error?: string;
  successText?: string;
  fieldClassName?: string;
}

export function Textarea({
  label,
  id,
  ref,
  hint,
  error,
  successText,
  fieldClassName,
  className,
  "aria-describedby": describedByProp,
  ...props
}: TextareaProps) {
  const success = Boolean(successText) && !error;
  const ids = useFieldIds(id, {
    hint,
    error,
    successText: success ? successText : undefined,
    describedBy: describedByProp,
  });
  const classes = [
    "ytui-textarea",
    error ? "ytui-textarea--error" : "",
    success ? "ytui-textarea--success" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <FieldShell
      label={label}
      ids={ids}
      hint={hint}
      error={error}
      successText={success ? successText : undefined}
      className={fieldClassName}
    >
      <span className="ytui-field-control">
        <textarea
          ref={ref}
          id={ids.id}
          className={classes}
          aria-invalid={error ? true : undefined}
          aria-describedby={ids.describedBy}
          {...props}
        />
        {success ? (
          <Icon name="check" size={16} className="ytui-field-state-icon" />
        ) : null}
      </span>
    </FieldShell>
  );
}
