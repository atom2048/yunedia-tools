import { localePath, releasedLocales } from "@yunedia/i18n";
import { getTool } from "@yunedia/tool-registry";

export const prerender = true;

/** Tools served by this app, each on its own subdomain. */
const toolIds = ["qr-generator", "qr-scanner", "text-counter", "text-transform", "text-compare", "translate"];

export function GET(): Response {
  const urls: string[] = [];
  for (const id of toolIds) {
    const tool = getTool(id);
    if (!tool) continue;
    const origin = `https://${tool.subdomain}.yunedia.com`;
    for (const locale of releasedLocales) {
      urls.push(`${origin}${localePath(locale, tool.path)}`);
    }
  }
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) => `  <url><loc>${u}</loc></url>`),
    "</urlset>",
    "",
  ].join("\n");
  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
