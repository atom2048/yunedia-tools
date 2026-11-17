import type { ButtonHTMLAttributes } from "react";
import { Icon, type IconName } from "./Icon";
import { Spinner } from "./Spinner";
import type { ButtonSize } from "./Button";

export interface IconButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label"> {
  /** The icon is the whole visible content, so a label is required. */
  "aria-label": string;
  icon: IconName;
  variant?: "secondary" | "ghost" | "danger";
  size?: ButtonSize;
  /** Selected toggle state (e.g. favourite): renders filled emphasis + aria-pressed. */
  pressed?: boolean;
  loading?: boolean;
  /** Icon size in px; defaults per button size. */
  iconSize?: number;
}

const defaultIconSize: Record<ButtonSize, number> = { sm: 16, md: 18, lg: 20 };

export function IconButton({
  icon,
  variant = "ghost",
  size = "md",
  pressed,
  loading = false,
  disabled,
  type,
  className,
  iconSize,
  ...props
}: IconButtonProps) {
  const classes = [
    "ytui-icon-btn",
    `ytui-icon-btn--${variant}`,
    `ytui-icon-btn--${size}`,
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
      aria-pressed={pressed}
      {...props}
    >
      {loading ? (
        <Spinner size={defaultIconSize[size]} />
      ) : (
        <Icon name={icon} size={iconSize ?? defaultIconSize[size]} />
      )}
    </button>
  );
}
