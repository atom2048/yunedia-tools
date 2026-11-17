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
  /* Tool-surface icons (UI-3): drawn in the same stroke language for
     the tool/category icon mapping in tool-icons.ts. Dice and palette
     pips are filled dots (fill="currentColor" on the sub-element) —
     the only filled detail in the set, kept small enough to read as
     texture rather than a second style. */
  calendar: `<rect x="3.5" y="5" width="17" height="16" rx="2" /><path d="M3.5 9.8h17M7.5 2.8V6M16.5 2.8V6" />`,
  timer: `<circle cx="12" cy="13.5" r="7.3" /><path d="M12 9.8v3.7l2.6 1.6M9.5 2.8h5M12 2.8v3.4" />`,
  "qr-code": `<rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><path d="M13.5 13.5h3.2v3.2h-3.2zM17.3 17.3h3.2v3.2h-3.2z" />`,
  type: `<path d="M5 5.8V4h14v1.8M12 4v16M9.5 20h5" />`,
  image: `<rect x="3" y="4.5" width="18" height="15" rx="2" /><circle cx="9" cy="10" r="1.8" /><path d="m4 18.5 5.2-5.2a1.7 1.7 0 0 1 2.4 0l3.2 3.2 1.9-1.9a1.7 1.7 0 0 1 2.4 0l1.9 1.9" />`,
  video: `<rect x="2.8" y="5.5" width="18.4" height="13" rx="2.5" /><path d="M10.2 9.3v5.4L15 12l-4.8-2.7Z" />`,
  music: `<path d="M9.5 18.2V6l10-2v11.7" /><circle cx="6.8" cy="18.2" r="2.7" /><circle cx="16.8" cy="15.7" r="2.7" />`,
  mic: `<rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.8 11.5a6.2 6.2 0 0 0 12.4 0M12 17.7V21M8.8 21h6.4" />`,
  volume: `<path d="M4 9.5v5h3.5L12 18.6V5.4L7.5 9.5H4Z" /><path d="M15.5 9.8a3.4 3.4 0 0 1 0 4.4M18 7.5a6.8 6.8 0 0 1 0 9" />`,
  code: `<path d="m8.5 7.5-5 4.5 5 4.5M15.5 7.5l5 4.5-5 4.5M13.4 4.5l-2.8 15" />`,
  sparkles: `<path d="M11 4.2c.5 3.9 1.9 5.3 5.8 5.8-3.9.5-5.3 1.9-5.8 5.8-.5-3.9-1.9-5.3-5.8-5.8 3.9-.5 5.3-1.9 5.8-5.8Z" /><path d="M18.6 3.4c.2 1.7.8 2.3 2.5 2.5-1.7.2-2.3.8-2.5 2.5-.2-1.7-.8-2.3-2.5-2.5 1.7-.2 2.3-.8 2.5-2.5Z" /><path d="M18.8 14.8c.2 1.5.7 2 2.2 2.2-1.5.2-2 .7-2.2 2.2-.2-1.5-.7-2-2.2-2.2 1.5-.2 2-.7 2.2-2.2Z" />`,
  book: `<path d="M12 6.2C10.2 4.6 7.6 3.9 4 4.2v14c3.6-.3 6.2.4 8 2 1.8-1.6 4.4-2.3 8-2v-14c-3.6-.3-6.2.4-8 2Z" /><path d="M12 6.2v14" />`,
  chart: `<path d="M4.5 3.8v16.7H20" /><path d="M8.5 16.5v-5M12.8 16.5v-8.2M17 16.5v-3.4" />`,
  calculator: `<rect x="5.5" y="3" width="13" height="18" rx="2" /><path d="M8.8 6.8h6.4" /><path d="M8.8 12h.3M12 12h.3M15.2 12h.3M8.8 15.4h.3M12 15.4h.3M15.2 15.4h.3" />`,
  dice: `<rect x="3.5" y="3.5" width="17" height="17" rx="4" /><circle cx="8.6" cy="8.6" r="1.4" fill="currentColor" stroke="none" /><circle cx="15.4" cy="8.6" r="1.4" fill="currentColor" stroke="none" /><circle cx="8.6" cy="15.4" r="1.4" fill="currentColor" stroke="none" /><circle cx="15.4" cy="15.4" r="1.4" fill="currentColor" stroke="none" />`,
  share: `<circle cx="6" cy="12" r="2.6" /><circle cx="17" cy="5.8" r="2.6" /><circle cx="17" cy="18.2" r="2.6" /><path d="m8.4 10.8 6.2-3.7M8.4 13.2l6.2 3.7" />`,
  camera: `<path d="M3.5 8.5A1.5 1.5 0 0 1 5 7h1.6l1.8-2.6a1.5 1.5 0 0 1 1.2-.6h4.8a1.5 1.5 0 0 1 1.2.6L17.4 7H19a1.5 1.5 0 0 1 1.5 1.5V18a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18V8.5Z" /><circle cx="12" cy="13" r="3.4" />`,
  lock: `<rect x="5" y="10.5" width="14" height="9.5" rx="2" /><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7M12 14.3v2" />`,
  hash: `<path d="M9.5 3.8 7.3 20.2M16.7 3.8l-2.2 16.4M4 8.8h16.6M3.4 15.2h16.6" />`,
  heart: `<path d="M12 20.2S3.8 15.3 3.8 9.6A4.6 4.6 0 0 1 12 6.9a4.6 4.6 0 0 1 8.2 2.7c0 5.7-8.2 10.6-8.2 10.6Z" />`,
  eye: `<path d="M2.8 12S6 5.6 12 5.6 21.2 12 21.2 12 18 18.4 12 18.4 2.8 12 2.8 12Z" /><circle cx="12" cy="12" r="3" />`,
  "map-pin": `<path d="M12 21.2S5 15.4 5 9.8a7 7 0 0 1 14 0c0 5.6-7 11.4-7 11.4Z" /><circle cx="12" cy="9.8" r="2.6" />`,
  palette: `<path d="M12 3.8a8.2 8.2 0 1 0 0 16.4c1.2 0 1.7-.9 1.7-1.8 0-.7-.4-1.2-.4-1.9 0-.9.7-1.5 1.7-1.5h1.9a4.4 4.4 0 0 0 4.4-4.4c0-3.7-4.2-6.8-9.3-6.8Z" /><circle cx="7.6" cy="10.4" r="1.2" fill="currentColor" stroke="none" /><circle cx="11" cy="7.2" r="1.2" fill="currentColor" stroke="none" /><circle cx="15.6" cy="8.4" r="1.2" fill="currentColor" stroke="none" />`,
  ruler: `<rect x="3" y="8.5" width="18" height="7" rx="1.5" /><path d="M7 8.5v3M10.5 8.5v3M14 8.5v3M17.5 8.5v3" />`,
  percent: `<path d="M17.5 6.5 6.5 17.5" /><circle cx="7.3" cy="7.3" r="2.4" /><circle cx="16.7" cy="16.7" r="2.4" />`,
  compass: `<circle cx="12" cy="12" r="8.8" /><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" />`,
  list: `<path d="M9.5 6H20M9.5 12H20M9.5 18H20" /><path d="M4 6h.3M4 12h.3M4 18h.3" />`,
  layers: `<path d="m12 3.5 9 4.7-9 4.7-9-4.7 9-4.7Z" /><path d="m4.6 12.8 7.4 3.9 7.4-3.9M4.6 16.8l7.4 3.9 7.4-3.9" />`,
  link: `<path d="M10 14a4.2 4.2 0 0 0 6 0l3-3a4.24 4.24 0 1 0-6-6l-1.5 1.5" /><path d="M14 10a4.2 4.2 0 0 0-6 0l-3 3a4.24 4.24 0 1 0 6 6l1.5-1.5" />`,
  home: `<path d="m4 11 8-7 8 7" /><path d="M6.5 9.5V20h11V9.5" />`,
  message: `<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H12l-4.5 4v-4H5.5A1.5 1.5 0 0 1 4 14.5v-9Z" />`,
  scan: `<path d="M4 7V5a1 1 0 0 1 1-1h2M17 4h2a1 1 0 0 1 1 1v2M20 17v2a1 1 0 0 1-1 1h-2M7 20H5a1 1 0 0 1-1-1v-2M4 12h16" />`,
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
