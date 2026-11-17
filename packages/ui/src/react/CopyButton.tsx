import { useEffect, useRef, useState } from "react";
import { Button, type ButtonSize, type ButtonVariant } from "./Button";
import { Icon } from "./Icon";

/**
 * Copy `value` to the clipboard. Uses the async Clipboard API and
 * falls back to a temporary textarea + `execCommand("copy")` where
 * the API is missing or rejects (non-secure contexts, older
 * browsers). Resolves `false` when every route failed — callers
 * must not show a success state on `false` (DESIGN_PRINCIPLES.md
 * §6: say only what is true).
 */
export async function copyTextToClipboard(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    // Fall through to the legacy route.
  }
  try {
    const area = document.createElement("textarea");
    area.value = value;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

export interface CopyButtonProps {
  /** Static text to copy. Ignored when `getText` is given. */
  text?: string;
  /** Lazily read the text at click time (e.g. a live editor value). */
  getText?: () => string;
  /** Localized idle label, e.g. "Copy". Supplied by the caller so
   *  the shared component carries no per-app locale tables
   *  (UX_AUDIT F8). */
  label: string;
  /** Localized success label, e.g. "Copied". */
  copiedLabel: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  onCopied?: () => void;
  onError?: () => void;
}

/**
 * The one shared copy control. Consolidates the six byte-identical
 * per-app copies (UX_AUDIT §4 #1) and keeps their proven interaction
 * pattern: on success the icon becomes a check and the label swaps
 * to `copiedLabel` for ~1.6s; on failure nothing changes, so the
 * interface never claims a copy that did not happen. The state is
 * carried by icon + text, never by colour alone.
 */
export function CopyButton({
  text,
  getText,
  label,
  copiedLabel,
  variant = "secondary",
  size = "md",
  className,
  onCopied,
  onError,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const onClick = async () => {
    const value = getText ? getText() : (text ?? "");
    const ok = await copyTextToClipboard(value);
    if (!ok) {
      onError?.();
      return;
    }
    setCopied(true);
    onCopied?.();
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1600);
  };

  const classes = ["ytui-copy-btn", copied ? "ytui-copy-btn--copied" : "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <Button variant={variant} size={size} className={classes} onClick={onClick}>
      <Icon
        name={copied ? "check" : "copy"}
        size={size === "sm" ? 15 : 17}
        className="ytui-copy-btn-icon"
      />
      <span>{copied ? copiedLabel : label}</span>
      <span role="status" className="ytui-sr-only">
        {copied ? copiedLabel : ""}
      </span>
    </Button>
  );
}
