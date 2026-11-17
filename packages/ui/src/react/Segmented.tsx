import { useRef, type ReactNode } from "react";
import { Icon, type IconName } from "./Icon";

/**
 * Pure keyboard-navigation rule for the segmented tablist, exported
 * for unit tests. Returns the index that should receive selection
 * and focus for `key`, skipping disabled options and wrapping at
 * both ends. Arrow keys follow the *visual* direction: in RTL the
 * DOM order runs right-to-left, so ArrowRight moves to the
 * previous DOM index. Any other key returns `current` unchanged.
 */
export function segmentedIndexFromKey(
  current: number,
  key: string,
  disabled: readonly boolean[],
  rtl: boolean,
): number {
  const count = disabled.length;
  if (count === 0) return current;
  const enabled = (i: number) => !disabled[((i % count) + count) % count];
  if (key === "Home") {
    for (let i = 0; i < count; i++) if (enabled(i)) return i;
    return current;
  }
  if (key === "End") {
    for (let i = count - 1; i >= 0; i--) if (enabled(i)) return i;
    return current;
  }
  const step =
    key === "ArrowRight"
      ? rtl
        ? -1
        : 1
      : key === "ArrowLeft"
        ? rtl
          ? 1
          : -1
        : 0;
  if (step === 0) return current;
  for (let n = 1; n <= count; n++) {
    const next = current + step * n;
    if (enabled(next)) return ((next % count) + count) % count;
  }
  return current;
}

export interface SegmentedOption<T extends string = string> {
  value: T;
  label: ReactNode;
  icon?: IconName;
  disabled?: boolean;
  /** Id of the tabpanel this option controls, when it has one. */
  panelId?: string;
}

export interface SegmentedProps<T extends string = string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Required: a tablist without a name is unannounced. */
  "aria-label": string;
  size?: "sm" | "md";
  className?: string;
}

/**
 * The one mode-switch control (UX_AUDIT F7: the product had four
 * idioms — tablist, .yt-segmented, aria-pressed rows, gradient
 * toggle rows — with different visuals and keyboard semantics).
 * This is a real tablist: roving tabindex, arrow/Home/End keys,
 * automatic activation (choosing a mode applies it immediately,
 * which is what every mode switch in the product does). The
 * selected option is carried by surface + shadow + text weight,
 * never by the brand gradient — a filter is not a primary action
 * (DESIGN_PRINCIPLES.md §2).
 */
export function Segmented<T extends string = string>({
  options,
  value,
  onChange,
  size = "md",
  className,
  "aria-label": ariaLabel,
}: SegmentedProps<T>) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );

  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    const rtl =
      typeof document !== "undefined" && document.documentElement.dir === "rtl";
    const next = segmentedIndexFromKey(
      index,
      event.key,
      options.map((o) => Boolean(o.disabled)),
      rtl,
    );
    if (next !== index) {
      event.preventDefault();
      const option = options[next];
      if (option) {
        onChange(option.value);
        buttons.current[next]?.focus();
      }
    }
  };

  const classes = ["ytui-segmented", `ytui-segmented--${size}`, className]
    .filter(Boolean)
    .join(" ");

  return (
    <div role="tablist" aria-label={ariaLabel} className={classes}>
      {options.map((option, index) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            ref={(el) => {
              buttons.current[index] = el;
            }}
            type="button"
            role="tab"
            id={option.panelId ? `${option.panelId}-tab` : undefined}
            aria-selected={selected}
            aria-controls={option.panelId}
            aria-disabled={option.disabled || undefined}
            disabled={option.disabled}
            tabIndex={index === selectedIndex ? 0 : -1}
            className="ytui-segmented-btn"
            onClick={() => onChange(option.value)}
            onKeyDown={(e) => onKeyDown(e, index)}
          >
            {option.icon ? <Icon name={option.icon} size={size === "sm" ? 15 : 17} /> : null}
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
