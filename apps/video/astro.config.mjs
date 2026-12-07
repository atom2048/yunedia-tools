// @ts-check
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  output: "static",
  compressHTML: true,
  site: "https://video.yunedia.com",
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
    // ffmpeg.wasm ships its own worker entry; keep Vite from trying to
    // pre-bundle the package's ESM worker graph, which breaks the
    // `new URL(..., import.meta.url)` worker resolution it relies on.
    optimizeDeps: {
      exclude: ["@ffmpeg/ffmpeg", "@ffmpeg/core"],
    },
  },
});
