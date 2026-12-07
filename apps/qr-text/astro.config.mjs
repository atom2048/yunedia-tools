// @ts-check
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

// One build serves both qr.yunedia.com and text.yunedia.com. Routes are
// prefixed with the subdomain segment (/qr/..., /text/...) and the deploy
// layer routes each host to its own subtree. `site` is the primary host.
export default defineConfig({
  output: "static",
  compressHTML: true,
  site: "https://qr.yunedia.com",
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
});
