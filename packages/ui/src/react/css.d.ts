// Side-effect CSS imports (the component stylesheet) carry no
// typed exports; this declaration lets the barrel import it under
// `tsc --noEmit` while Vite/Astro handle the real bundling.
declare module "*.css" {}
