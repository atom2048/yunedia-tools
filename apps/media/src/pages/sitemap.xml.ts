import { localePath, localeTag, releasedLocales } from "@yunedia/i18n";
import { toolsBySubdomain } from "@yunedia/tool-registry";

export const prerender = true;

const SUBDOMAINS = ["pdf", "image", "closet"];

export function GET(): Response {
  const urls: string[] = [];
  for (const sub of SUBDOMAINS) {
    const origin = `https://${sub}.yunedia.com`;
    for (const tool of toolsBySubdomain(sub)) {
      const alternates = releasedLocales
        .map(
          (l) =>
            `<xhtml:link rel="alternate" hreflang="${localeTag(l)}" href="${origin}${localePath(l, tool.path)}"/>`,
        )
        .join("");
      const xDefault = `<xhtml:link rel="alternate" hreflang="x-default" href="${origin}${localePath("en", tool.path)}"/>`;
      for (const locale of releasedLocales) {
        urls.push(
          `<url><loc>${origin}${localePath(locale, tool.path)}</loc>${alternates}${xDefault}</url>`,
        );
      }
    }
  }
  const body =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
    urls.join("\n") +
    `\n</urlset>\n`;
  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
