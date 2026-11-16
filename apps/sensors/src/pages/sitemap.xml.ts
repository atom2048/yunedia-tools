import { localePath, releasedLocales } from "@yunedia/i18n";
import { toolsBySubdomain } from "@yunedia/tool-registry";

export const prerender = true;

const SUBDOMAINS = ["audio", "sound", "compass", "measure", "steps", "score", "vision", "health"];

export function GET(): Response {
  const urls: string[] = [];
  for (const sub of SUBDOMAINS) {
    const origin = `https://${sub}.yunedia.com`;
    for (const tool of toolsBySubdomain(sub)) {
      for (const locale of releasedLocales) {
        urls.push(`${origin}${localePath(locale, tool.path)}`);
      }
    }
  }
  const body =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `  <url><loc>${u}</loc></url>`).join("\n") +
    `\n</urlset>\n`;
  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
