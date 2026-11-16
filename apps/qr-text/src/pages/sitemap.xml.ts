import { localePath, releasedLocales } from "@yunedia/i18n";
import { toolsBySubdomain } from "@yunedia/tool-registry";

export const prerender = true;

/**
 * Tools served by this app, each on its own subdomain. Derived from the
 * registry (Phase T fix, 2026-11-17): this file previously hardcoded a
 * tool id list, and the Phase R qr-wifi tool was never added to it, so
 * the live sitemap silently omitted qr.yunedia.com/wifi/ in all 12
 * locales while the page itself was live. The drift checker
 * (scripts/check-contract.mjs) now rejects hardcoded sitemap lists
 * that disagree with the registry.
 */
const SUBDOMAINS = ["qr", "text", "translate"];

export function GET(): Response {
  const urls: string[] = [];
  for (const sub of SUBDOMAINS) {
    for (const tool of toolsBySubdomain(sub)) {
      const origin = `https://${tool.subdomain}.yunedia.com`;
      for (const locale of releasedLocales) {
        urls.push(`${origin}${localePath(locale, tool.path)}`);
      }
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
