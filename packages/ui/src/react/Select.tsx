import type { ReactNode, SelectHTMLAttributes } from "react";
import { FieldShell, useFieldIds } from "./Field";
import { Icon } from "./Icon";

export interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "id"> {
  label: string;
  id?: string;
  hint?: string;
  error?: string;
  successText?: string;
  fieldClassName?: string;
  children?: ReactNode;
}

/**
 * Native <select> with the shared field anatomy. Native is
 * deliberate: it inherits the platform's picker, keyboard model
 * and mobile behaviour instead of re-implementing a listbox.
 * The chevron is decorative and pointer-transparent; the success
 * state is the border + message (the chevron keeps its place).
 */
export function Select({
  label,
  id,
  hint,
  error,
  successText,
  fieldClassName,
  className,
  children,
  "aria-describedby": describedByProp,
  ...props
}: SelectProps) {
  const success = Boolean(successText) && !error;
  const ids = useFieldIds(id, {
    hint,
    error,
    successText: success ? successText : undefined,
    describedBy: describedByProp,
  });
  const classes = [
    "ytui-select",
    error ? "ytui-select--error" : "",
    success ? "ytui-select--success" : "",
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
        <select
          id={ids.id}
          className={classes}
          aria-invalid={error ? true : undefined}
          aria-describedby={ids.describedBy}
          {...props}
        >
          {children}
        </select>
        <Icon name="chevron-down" size={16} className="ytui-select-chevron" />
      </span>
    </FieldShell>
  );
}
