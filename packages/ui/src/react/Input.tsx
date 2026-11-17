import type { InputHTMLAttributes, Ref } from "react";
import { FieldShell, useFieldIds } from "./Field";
import { Icon } from "./Icon";

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  /** Visible label — placeholder text is never a label substitute. */
  label: string;
  id?: string;
  /** Forwarded to the native input (React 19 ref-as-prop). */
  ref?: Ref<HTMLInputElement>;
  /** Helper text shown under the field and announced with it. */
  hint?: string;
  /** Error message; sets aria-invalid and replaces any success state. */
  error?: string;
  /** When set, the field shows its success state with this message. */
  successText?: string;
  fieldClassName?: string;
}

export function Input({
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
}: InputProps) {
  const success = Boolean(successText) && !error;
  const ids = useFieldIds(id, {
    hint,
    error,
    successText: success ? successText : undefined,
    describedBy: describedByProp,
  });
  const classes = [
    "ytui-input",
    error ? "ytui-input--error" : "",
    success ? "ytui-input--success" : "",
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
        <input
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
