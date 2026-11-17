import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Spinner } from "./Spinner";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * primary = the one action per view that completes the task (the
   * brand gradient lives here and on selected states only —
   * DESIGN_PRINCIPLES.md §2). secondary = default bordered action.
   * ghost = low-emphasis action on a surface. danger = destructive
   * action; the label must say what will happen, colour is never
   * the only signal.
   */
  variant?: ButtonVariant;
  size?: ButtonSize;
  /**
   * Shows a spinner, sets aria-busy and disables the button. Use
   * only while the action is genuinely running; the label stays
   * visible so the state is not carried by motion alone.
   */
  loading?: boolean;
  children?: ReactNode;
}

export function Button({
  variant = "secondary",
  size = "md",
  loading = false,
  disabled,
  type,
  className,
  children,
  ...props
}: ButtonProps) {
  const classes = [
    "ytui-btn",
    `ytui-btn--${variant}`,
    `ytui-btn--${size}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <button
      type={type ?? "button"}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Spinner size={size === "sm" ? 14 : 16} /> : null}
      {children}
    </button>
  );
}
