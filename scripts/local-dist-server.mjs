// Shared helper for the local-only QA harnesses (a11y audit and visual
// regression): serves one app's built dist/ over HTTP on 127.0.0.1 so
// Playwright can load it exactly as a browser would, without touching
// production. Astro emits directory-style URLs (page = dir/index.html);
// extensionless paths resolve to <path>/index.html, then <path>.html.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".webmanifest": "application/manifest+json",
  ".wasm": "application/wasm",
  ".bin": "application/octet-stream",
  ".mp4": "video/mp4",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".pdf": "application/pdf",
};

async function resolveFile(dist, urlPath) {
  const clean = normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, "");
  const candidates = urlPath.endsWith("/")
    ? [join(dist, clean, "index.html")]
    : [join(dist, clean), join(dist, clean, "index.html"), join(dist, `${clean}.html`)];
  for (const candidate of candidates) {
    try {
      const s = await stat(candidate);
      if (s.isFile()) return candidate;
    } catch {
      /* try next candidate */
    }
  }
  return null;
}

/** Starts a static server for `dist` on an ephemeral port. Returns { origin, close }. */
export async function serveDist(dist) {
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://127.0.0.1");
      const file = await resolveFile(dist, url.pathname);
      if (!file) {
        // Mirror the production 404-page behaviour loosely: serve the
        // app's own 404.html when it exists.
        try {
          const body = await readFile(join(dist, "404.html"));
          res.writeHead(404, { "content-type": MIME[".html"] });
          res.end(body);
        } catch {
          res.writeHead(404, { "content-type": "text/plain" });
          res.end("not found");
        }
        return;
      }
      const body = await readFile(file);
      res.writeHead(200, { "content-type": MIME[extname(file).toLowerCase()] ?? "application/octet-stream" });
      res.end(body);
    } catch {
      res.writeHead(500, { "content-type": "text/plain" });
      res.end("server error");
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  return { origin: `http://127.0.0.1:${port}`, close: () => new Promise((r) => server.close(r)) };
}
