/* Yunedia Tools offline support (Phase J3).
 *
 * Scope: this app's origin only. Only GET requests to static pages and
 * build assets are handled; API calls (live.yunedia.com), other origins
 * and non-GET requests are never intercepted. Nothing but the app's own
 * pages and assets is cached - no user input or personal data.
 */
const CACHE = "yt-offline-v1";

// Main pages of this app, as seen on each subdomain origin of the app.
// A multi-subdomain app serves the same worker on every subdomain, so
// entries that do not exist on a given origin simply fail and are
// skipped; install never fails because of a missing page.
const PRECACHE_PAGES = ["/gpa/", "/credits/", "/latex/", "/flashcards/", "/math-problems/", "/arithmetic/", "/bibliography/", "/doi/", "/circuit/", "/statistics/", "/matrix/", "/base-converter/", "/truth-table/", "/sets/", "/probability/", "/graph/"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await Promise.allSettled(PRECACHE_PAGES.map((u) => cache.add(u)));
      // Precache the shared build assets referenced by the root page so
      // the shell renders correctly offline (hashed names are discovered
      // from the HTML instead of being hard-coded here).
      try {
        const res = await fetch("/");
        if (res.ok) {
          const html = await res.text();
          const assets = new Set(["/favicon.svg", "/manifest.webmanifest"]);
          for (const m of html.matchAll(/(?:href|src)="(\/_astro\/[^"]+)"/g)) {
            assets.add(m[1]);
          }
          await Promise.allSettled([...assets].map((u) => cache.add(u)));
        }
      } catch (e) {
        // Root page unreachable: install still succeeds with whatever
        // pages could be precached above.
      }
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k.startsWith("yt-offline-") && k !== CACHE)
          .map((k) => caches.delete(k)),
      );
      await self.clients.claim();
    })(),
  );
});

function isAsset(url) {
  return (
    url.pathname.startsWith("/_astro/") ||
    /\.(?:css|js|mjs|woff2?|ttf|png|jpe?g|gif|svg|webp|ico|webmanifest)$/.test(url.pathname)
  );
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  // Never intercept other origins (live.yunedia.com APIs, CDNs, fonts).
  if (url.origin !== self.location.origin) return;
  if (url.pathname === "/sw.js") return;

  // HTML navigations: network-first, falling back to the cached page
  // (and finally to the cached app root) when the network fails.
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE);
        try {
          const fresh = await fetch(request);
          if (fresh.ok) {
            try {
              await cache.put(request, fresh.clone());
            } catch (e) {}
          }
          return fresh;
        } catch (e) {
          const hit =
            (await cache.match(request, { ignoreSearch: true })) ||
            (await cache.match(
              url.pathname.endsWith("/") ? url.pathname.slice(0, -1) : url.pathname + "/",
            )) ||
            (await cache.match("/"));
          if (hit) return hit;
          throw e;
        }
      })(),
    );
    return;
  }

  // Static assets: cache-first, filled from the network on first use.
  if (isAsset(url)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE);
        const hit = await cache.match(request);
        if (hit) return hit;
        const fresh = await fetch(request);
        if (fresh.ok) {
          try {
            await cache.put(request, fresh.clone());
          } catch (e) {}
        }
        return fresh;
      })(),
    );
  }
});
