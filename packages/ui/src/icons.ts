/**
 * Framework-free icon geometry for Yunedia Tools (icon set drawn in
 * UI-1; extracted to a shared module in UI-2 so every chrome surface
 * renders the SAME geometry). Original stroke icons: 24x24 viewBox,
 * 1.8 stroke, round caps/joins, `currentColor` throughout. No emoji,
 * no third-party icon artwork (UX_AUDIT F4: chrome iconography was
 * emoji / text glyphs whose rendering varies by OS).
 *
 * Two renderers consume this module:
 * - `react/Icon.tsx` — the React component used by tool surfaces.
 * - `Icon.astro` — the Astro component used by the shared chrome
 *   (BaseLayout header/footer), which cannot mount React islands
 *   for static chrome.
 * Icons are decorative by default (`aria-hidden`); the accessible
 * name belongs on the control that contains the icon, never on the
 * glyph itself.
 */

/** Shared viewBox for every icon in the set. */
export const ICON_VIEWBOX = "0 0 24 24";

/** Shared stroke width for every icon in the set. */
export const ICON_STROKE_WIDTH = 1.8;

/**
 * Inner SVG markup per icon (the elements that go inside the shared
 * `<svg>` shell). Stored as markup strings — not JSX — so Astro
 * templates, React (via innerHTML) and plain inline scripts all
 * render byte-identical geometry.
 */
export const ICON_PATHS = {
  search: `<circle cx="11" cy="11" r="7" /><path d="m20 20-3.8-3.8" />`,
  sun: `<circle cx="12" cy="12" r="4" /><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.2 5.2l1.7 1.7M17.1 17.1l1.7 1.7M18.8 5.2l-1.7 1.7M6.9 17.1l-1.7 1.7" />`,
  moon: `<path d="M20 13.6A8.2 8.2 0 1 1 10.4 4a6.6 6.6 0 0 0 9.6 9.6Z" />`,
  monitor: `<rect x="3" y="4.5" width="18" height="12" rx="2" /><path d="M9.5 20h5M12 16.5V20" />`,
  star: `<path d="m12 3.4 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8L12 3.4Z" />`,
  "star-filled": `<path d="m12 3.4 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8L12 3.4Z" />`,
  copy: `<rect x="9" y="9" width="11.5" height="11.5" rx="2" /><path d="M5.5 15h-1A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5v1" />`,
  check: `<path d="m4 12.6 5 5L20 6.6" />`,
  download: `<path d="M12 3.5V15M6.6 9.9 12 15.3l5.4-5.4" /><path d="M4 20h16" />`,
  upload: `<path d="M12 15V3.5M6.6 8.4 12 3l5.4 5.4" /><path d="M4 20h16" />`,
  x: `<path d="M6 6l12 12M18 6 6 18" />`,
  "chevron-down": `<path d="m6 9.5 6 6 6-6" />`,
  "chevron-left": `<path d="M14.5 6 8.5 12l6 6" />`,
  "chevron-right": `<path d="m9.5 6 6 6-6 6" />`,
  "arrow-right": `<path d="M4 12h15M13.5 6l6 6-6 6" />`,
  plus: `<path d="M12 5v14M5 12h14" />`,
  minus: `<path d="M5 12h14" />`,
  trash: `<path d="M4.5 6.8h15M9.5 6.5v-2h5v2M6 6.8l.9 12A1.7 1.7 0 0 0 8.6 20.3h6.8a1.7 1.7 0 0 0 1.7-1.5l.9-12" /><path d="M10.2 10.8v5.4M13.8 10.8v5.4" />`,
  refresh: `<path d="M20.5 12a8.5 8.5 0 1 1-2.5-6.1" /><path d="M20.8 3.4v4.9h-4.9" />`,
  play: `<path d="M8 5.4v13.2L18.6 12 8 5.4Z" />`,
  pause: `<path d="M8.2 5v14M15.8 5v14" />`,
  alert: `<path d="M12 4 2.9 19.5h18.2L12 4Z" /><path d="M12 10v4.4M12 17.1v.3" />`,
  info: `<circle cx="12" cy="12" r="8.8" /><path d="M12 11v5.4M12 7.6v.3" />`,
  external: `<path d="M13.8 4h6.2v6.2M19.6 4.4 11 13" /><path d="M19.5 13.6v5.9a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19.5v-14A1.5 1.5 0 0 1 5 4h5.9" />`,
  menu: `<path d="M4 7h16M4 12h16M4 17h16" />`,
  sliders: `<path d="M4 6h8.3M17.7 6H20" /><circle cx="15" cy="6" r="2.4" /><path d="M4 12h2.1M11.5 12H20" /><circle cx="8.8" cy="12" r="2.4" /><path d="M4 18h9.3M18.7 18H20" /><circle cx="16" cy="18" r="2.4" />`,
  file: `<path d="M6 3.5h7.5L19 9v10a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19V5A1.5 1.5 0 0 1 6 3.5Z" /><path d="M13.5 3.5V9H19" />`,
  "folder-open": `<path d="M4 19.5a1.5 1.5 0 0 1-1.5-1.5V6A1.5 1.5 0 0 1 4 4.5h4.6a1.5 1.5 0 0 1 1.2.6l1.7 2.2H20A1.5 1.5 0 0 1 21.5 8.8V18A1.5 1.5 0 0 1 20 19.5H4Z" /><path d="M2.8 12.8h18.4" />`,
  zap: `<path d="M13 2.8 4.8 13.4h6L9.6 21.2l8.2-10.6h-6L13 2.8Z" />`,
  clock: `<circle cx="12" cy="12" r="8.8" /><path d="M12 7.2V12l3.4 2" />`,
  globe: `<circle cx="12" cy="12" r="8.8" /><path d="M3.2 12h17.6M12 3.2c2.6 2.5 3.9 5.5 3.9 8.8s-1.3 6.3-3.9 8.8c-2.6-2.5-3.9-5.5-3.9-8.8s1.3-6.3 3.9-8.8Z" />`,
} as const;

export type IconName = keyof typeof ICON_PATHS;

/** Every registered icon name, in declaration order. */
export const iconNames = Object.keys(ICON_PATHS) as IconName[];

/**
 * Full `<svg>` markup for one icon, for contexts that cannot render
 * a component — the shared chrome's inline preference script swaps
 * the theme summary icon by assigning this markup via innerHTML.
 * Carries the same shared shell attributes as both components.
 */
export function iconSvgMarkup(name: IconName, size = 20): string {
  const fill = name === "star-filled" ? "currentColor" : "none";
  return (
    `<svg viewBox="${ICON_VIEWBOX}" width="${size}" height="${size}" fill="${fill}" ` +
    `stroke="currentColor" stroke-width="${ICON_STROKE_WIDTH}" stroke-linecap="round" ` +
    `stroke-linejoin="round" aria-hidden="true" focusable="false">${ICON_PATHS[name]}</svg>`
  );
}
