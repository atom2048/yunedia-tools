import type { APIRoute } from "astro";
import { getTool } from "@yunedia/tool-registry";
import { localePath, localeTag, releasedLocales } from "@yunedia/i18n";

export const prerender = true;

/**
 * One build serves memo / list / count, so the sitemap lists each tool on
 * its own subdomain, in every released locale, with hreflang alternates.
 */
const TOOL_IDS = ["memo", "list", "counter"] as const;

export const GET: APIRoute = () => {
  const urls: string[] = [];
  for (const id of TOOL_IDS) {
    const tool = getTool(id);
    if (!tool) continue;
    const site = `https://${tool.subdomain}.yunedia.com`;
    const alternates = releasedLocales
      .map(
        (l) =>
          `    <xhtml:link rel="alternate" hreflang="${localeTag(l)}" href="${site}${localePath(l, tool.path)}"/>`,
      )
      .join("\n");
    for (const locale of releasedLocales) {
      urls.push(
        [
          "  <url>",
          `    <loc>${site}${localePath(locale, tool.path)}</loc>`,
          alternates,
          `    <xhtml:link rel="alternate" hreflang="x-default" href="${site}${localePath("en", tool.path)}"/>`,
          "  </url>",
        ].join("\n"),
      );
    }
  }
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    "</urlset>",
    "",
  ].join("\n");
  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
