const CACHE_PREFIX = "nocfi-pwa-";
const CACHE_VERSION = "v2";
const PAGE_CACHE = `${CACHE_PREFIX}pages-${CACHE_VERSION}`;
const ASSET_CACHE = `${CACHE_PREFIX}assets-${CACHE_VERSION}`;
const OFFLINE_URL = "/offline.html";

const CORE_URLS = [
  "/",
  OFFLINE_URL,
  "/manifest.json",
  "/icons/icon-192.png",
  "/icons/icon-512.png"
];

const NEVER_CACHE_PREFIXES = [
  "/api/",
  "/auth/",
  "/login",
  "/signup",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/api/google/",
  "/api/sync"
];

function isPrivateOrDynamicPath(pathname) {
  return NEVER_CACHE_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

async function cacheSuccessfulPage(request, response) {
  const contentType = response.headers.get("content-type") || "";
  if (
    response.ok &&
    !response.redirected &&
    contentType.includes("text/html") &&
    !isPrivateOrDynamicPath(new URL(request.url).pathname)
  ) {
    const cache = await caches.open(PAGE_CACHE);
    await cache.put(request, response.clone());
  }
  return response;
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(PAGE_CACHE);
      await Promise.allSettled(
        CORE_URLS.map(async (url) => {
          const response = await fetch(url, { cache: "reload" });
          if (response.ok && !response.redirected) {
            await cache.put(url, response);
          }
        })
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && ![PAGE_CACHE, ASSET_CACHE].includes(key))
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  // Never intercept API, authentication, OAuth, or sync requests.
  if (isPrivateOrDynamicPath(url.pathname)) return;

  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);
          return await cacheSuccessfulPage(request, response);
        } catch {
          const cached =
            (await caches.match(request, { cacheName: PAGE_CACHE })) ||
            (await caches.match(url.pathname, { cacheName: PAGE_CACHE }));

          if (cached) return cached;

          const offlinePage = await caches.match(OFFLINE_URL, { cacheName: PAGE_CACHE });
          return offlinePage || new Response(
            "NOCFI is offline. Reconnect to the internet and try again.",
            { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } }
          );
        }
      })()
    );
    return;
  }

  // Cache Next.js build assets, icons, and other same-origin static resources.
  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname === "/manifest.json" ||
    /\.(?:css|js|woff2?|ttf|otf|png|jpg|jpeg|webp|svg|ico)$/i.test(url.pathname)
  ) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(ASSET_CACHE);
        const cached = await cache.match(request);
        if (cached) return cached;

        try {
          const response = await fetch(request);
          if (response.ok) await cache.put(request, response.clone());
          return response;
        } catch {
          return cached || Response.error();
        }
      })()
    );
  }
});
