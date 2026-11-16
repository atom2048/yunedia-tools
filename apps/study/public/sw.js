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
      // Precache the build assets referenced by the app's pages so
      // the tools work correctly offline (hashed names are discovered
      // instead of being hard-coded here). Discovery walks every level
      // of indirection the build emits:
      //   1. every precached page's HTML - island chunks are
      //      referenced via component-url / renderer-url attributes
      //      and stylesheets via href (root-only scanning was not
      //      enough: some origins have no root page at all, and each
      //      tool page references its own island chunk);
      //   2. the discovered scripts - chunks import shared chunks
      //      (the React runtime, feature modules) that appear only as
      //      "./name.hash.js" strings inside the JS;
      //   3. the discovered stylesheets - fonts and images are
      //      referenced via url(/_astro/...) in CSS.
      // Without (2) the pages render offline but can never hydrate:
      // the shell shows and the tool stays dead.
      try {
        const assets = new Set(["/favicon.svg", "/manifest.webmanifest"]);
        const pages = await Promise.allSettled(
          ["/", ...PRECACHE_PAGES].map(async (u) => {
            const res = await fetch(u);
            return res.ok ? res.text() : "";
          }),
        );
        for (const p of pages) {
          if (p.status !== "fulfilled") continue;
          for (const m of p.value.matchAll(/(?:href|src|component-url|renderer-url)="(\/_astro\/[^"]+)"/g)) {
            assets.add(m[1]);
          }
        }
        const scanned = new Set();
        for (let round = 0; round < 6; round++) {
          const todo = [...assets].filter(
            (u) => /\.(?:js|css)$/.test(u) && !scanned.has(u),
          );
          if (todo.length === 0) break;
          const texts = await Promise.allSettled(
            todo.map(async (u) => {
              scanned.add(u);
              const res = await fetch(u);
              return res.ok ? res.text() : "";
            }),
          );
          for (const t of texts) {
            if (t.status !== "fulfilled") continue;
            for (const m of t.value.matchAll(/["']\.\/([^"'/]+\.(?:js|css))["']/g)) {
              assets.add(`/_astro/${m[1]}`);
            }
            for (const m of t.value.matchAll(/["'](\/_astro\/[^"']+)["']/g)) {
              assets.add(m[1]);
            }
            for (const m of t.value.matchAll(/url\(\s*["']?(\/_astro\/[^)"']+)["']?\s*\)/g)) {
              assets.add(m[1]);
            }
          }
        }
        await Promise.allSettled([...assets].map((u) => cache.add(u)));
      } catch (e) {
        // Pages unreachable: install still succeeds with whatever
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
