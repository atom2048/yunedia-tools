import { localePath, localeTag, releasedLocales } from "@yunedia/i18n";
import { toolsBySubdomain } from "@yunedia/tool-registry";

export const prerender = true;

const SUBDOMAINS = ["dev", "speed", "seo"] as const;

export function GET(): Response {
  const urls = SUBDOMAINS.flatMap((subdomain) => {
    const site = `https://${subdomain}.yunedia.com`;
    return toolsBySubdomain(subdomain).flatMap((tool) => {
      const alternates = releasedLocales
        .map(
          (l) =>
            `<xhtml:link rel="alternate" hreflang="${localeTag(l)}" href="${site}${localePath(l, tool.path)}"/>`,
        )
        .join("");
      const xDefault = `<xhtml:link rel="alternate" hreflang="x-default" href="${site}${localePath("en", tool.path)}"/>`;
      return releasedLocales.map(
        (l) =>
          `<url><loc>${site}${localePath(l, tool.path)}</loc>${alternates}${xDefault}</url>`,
      );
    });
  });
  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">` +
    urls.join("") +
    `</urlset>`;
  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
