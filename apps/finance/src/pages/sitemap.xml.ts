import { localePath, localeTag, releasedLocales } from "@yunedia/i18n";
import { toolsBySubdomain } from "@yunedia/tool-registry";

export const prerender = true;

const SITE = "https://finance.yunedia.com";

export function GET(): Response {
  // Only tools that actually have a page in this app are listed.
  // real-estate-stats is BLOCKED and has no page, so it is excluded.
  const tools = toolsBySubdomain("finance").filter((tool) => tool.status !== "BLOCKED");
  const urls = tools.flatMap((tool) => {
    const alternates = releasedLocales
      .map(
        (l) =>
          `<xhtml:link rel="alternate" hreflang="${localeTag(l)}" href="${SITE}${localePath(l, tool.path)}"/>`,
      )
      .join("");
    const xDefault = `<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${localePath("en", tool.path)}"/>`;
    return releasedLocales.map(
      (l) =>
        `<url><loc>${SITE}${localePath(l, tool.path)}</loc>${alternates}${xDefault}</url>`,
    );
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
