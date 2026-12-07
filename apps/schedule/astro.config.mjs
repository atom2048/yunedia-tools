// @ts-check
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  output: "static",
  compressHTML: true,
  site: "https://schedule.yunedia.com",
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
});
