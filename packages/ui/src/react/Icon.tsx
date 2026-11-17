import type { SVGProps } from "react";
import {
  ICON_PATHS,
  ICON_STROKE_WIDTH,
  ICON_VIEWBOX,
  iconNames,
  type IconName,
} from "../icons";

/**
 * Yunedia Tools icon set (UI-1). The geometry lives in the
 * framework-free module `../icons` (ICON_PATHS) so the Astro chrome
 * (Icon.astro in BaseLayout) renders the SAME icons as React
 * surfaces — one source of truth, no emoji, no third-party icon
 * artwork (UX_AUDIT F4). Icons are decorative by default
 * (`aria-hidden`); the accessible name belongs on the control that
 * contains the icon, never on the glyph itself.
 */
export type { IconName };
export { iconNames };

/** Path data per icon, exported for tests and the component gallery. */
export const iconPathData: Record<IconName, string> = ICON_PATHS;

export interface IconProps extends SVGProps<SVGSVGElement> {
  name: IconName;
  /** Square size in px. Defaults to 20 (chrome) — tool surfaces use 18–24. */
  size?: number;
}

export function Icon({ name, size = 20, ...props }: IconProps) {
  const filled = name === "star-filled";
  return (
    <svg
      viewBox={ICON_VIEWBOX}
      width={size}
      height={size}
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={ICON_STROKE_WIDTH}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
      dangerouslySetInnerHTML={{ __html: ICON_PATHS[name] }}
    />
  );
}
