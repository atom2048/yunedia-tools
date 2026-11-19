import { useEffect, useRef, useState } from "react";
import { buildShareUrl, plainPageUrl } from "../share-state";
import { Button, type ButtonSize, type ButtonVariant } from "./Button";
import { copyTextToClipboard } from "./CopyButton";
import { Icon } from "./Icon";

export interface ShareLinkButtonProps {
  /** Localized idle label, e.g. "Copy share link". Supplied by the
   *  caller so the shared component carries no per-app locale tables
   *  (same convention as CopyButton). */
  label: string;
  /** Localized success label, e.g. "Link copied". */
  copiedLabel: string;
  /**
   * Lazily read the shareable configuration state at click time.
   * Omit for a plain tool link (the current page URL, no state).
   * Return null when there is currently nothing shareable — the
   * click then copies nothing and shows no success state.
   * Only non-sensitive configuration may be returned here, never
   * user content or secrets (see share-state.ts).
   */
  getState?: () => Record<string, unknown> | null;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  onCopied?: () => void;
  onError?: () => void;
}

/**
 * The one shared share-link control (Phase G5,
 * docs/growth/SHARING_DESIGN.md). Copies a link to the tool —
 * optionally carrying the tool's non-sensitive configuration in a
 * `#s=` fragment — to the clipboard, and nothing else: sharing
 * happens only when the user pastes the link somewhere themselves.
 * Interaction pattern mirrors CopyButton: on success the icon
 * becomes a check and the label swaps to `copiedLabel` for ~1.6s;
 * on failure nothing changes, so the interface never claims a copy
 * that did not happen. State is carried by icon + text, never by
 * colour alone.
 */
export function ShareLinkButton({
  label,
  copiedLabel,
  getState,
  variant = "secondary",
  size = "md",
  className,
  onCopied,
  onError,
}: ShareLinkButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const onClick = async () => {
    let url: string | null;
    if (getState) {
      const state = getState();
      url = state ? buildShareUrl(state) : null;
    } else {
      url = plainPageUrl();
    }
    if (!url) {
      onError?.();
      return;
    }
    const ok = await copyTextToClipboard(url);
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
        name={copied ? "check" : "link"}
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
