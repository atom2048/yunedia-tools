import { categories, tools } from "@yunedia/tool-registry";
import { localePath, releasedLocales, type Locale } from "@yunedia/i18n";

export const prerender = true;

const SITE = "https://tools.yunedia.com";

/** A tool counts as available once it is implemented, verified or deployed. */
const AVAILABLE = new Set(["IMPLEMENTED", "VERIFIED", "DEPLOYED"]);

const STATIC_PATHS = ["/", "/about", "/privacy", "/privacy-data", "/terms", "/contact", "/workspace", "/status", "/my", "/guides", "/guides/verify-no-upload", "/guides/pdf-workflow", "/guides/json-errors"];

function localizedUrls(path: string): string[] {
  return releasedLocales.map(
    (locale: Locale) => `${SITE}${localePath(locale, path)}`,
  );
}

export function GET(): Response {
  const paths = [...STATIC_PATHS];
  // Category listings (UI-3): added when the full tool index moved
  // off the home page; existing entries are unchanged.
  for (const category of categories) {
    paths.push(`/categories/${category.id}`);
  }
  for (const tool of tools) {
    if (AVAILABLE.has(tool.status)) {
      paths.push(`/tools/${tool.id}`);
    }
  }

  const urls = paths.flatMap(localizedUrls);
  const body =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((url) => `  <url><loc>${url}</loc></url>`).join("\n") +
    `\n</urlset>\n`;

  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
