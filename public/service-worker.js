
const CACHE_PREFIX = "nocfi-pwa-";
const CACHE_VERSION = "v3";

const PAGE_CACHE = `${CACHE_PREFIX}pages-${CACHE_VERSION}`;
const ASSET_CACHE = `${CACHE_PREFIX}assets-${CACHE_VERSION}`;
const OFFLINE_URL = "/offline.html";

const CORE_URLS = [
  "/",
  OFFLINE_URL,
  "/manifest.json",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
];

const NEVER_CACHE_PREFIXES = [
  "/api/",
  "/auth/",
  "/login",
  "/signup",
  "/register",
  "/forgot-password",
  "/reset-password",
];

function isExcluded(pathname) {
  return NEVER_CACHE_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );
}

async function saveResponse(cacheName, request, response) {
  if (!response || !response.ok || response.type === "opaque") {
    return response;
  }

  const cache = await caches.open(cacheName);
  await cache.put(request, response.clone());

  return response;
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(PAGE_CACHE);

      await Promise.allSettled(
        CORE_URLS.map(async (url) => {
          const response = await fetch(url, { cache: "reload" });

          if (response.ok) {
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
          .filter(
            (key) =>
              key.startsWith(CACHE_PREFIX) &&
              key !== PAGE_CACHE &&
              key !== ASSET_CACHE
          )
          .map((key) => caches.delete(key))
      );

      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (
    request.method !== "GET" ||
    url.origin !== self.location.origin ||
    isExcluded(url.pathname)
  ) {
    return;
  }

  // Handle full page navigation.
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);

          if (
            response.ok &&
            !response.redirected &&
            response.headers
              .get("content-type")
              ?.includes("text/html")
          ) {
            await saveResponse(PAGE_CACHE, request, response);
          }

          return response;
        } catch {
          const cache = await caches.open(PAGE_CACHE);

          const cached =
            (await cache.match(request)) ||
            (await cache.match(url.pathname));

          if (cached) return cached;

          return (
            (await cache.match(OFFLINE_URL)) ||
            new Response("NOCFI is offline.", {
              status: 503,
              headers: {
                "Content-Type": "text/plain; charset=utf-8",
              },
            })
          );
        }
      })()
    );

    return;
  }

  // Handle Next.js client-side navigation and RSC requests.
  const isNextDataRequest =
    url.pathname.startsWith("/_next/") ||
    request.headers.get("RSC") === "1" ||
    url.searchParams.has("_rsc");

  if (isNextDataRequest) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(ASSET_CACHE);
        const cached = await cache.match(request);

        try {
          const response = await fetch(request);

          if (response.ok) {
            await cache.put(request, response.clone());
          }

          return response;
        } catch {
          if (cached) return cached;

          return Response.error();
        }
      })()
    );

    return;
  }

  // Cache static resources.
  if (
    /\.(?:css|js|woff2?|ttf|otf|png|jpg|jpeg|webp|svg|ico)$/i.test(
      url.pathname
    ) ||
    url.pathname === "/manifest.json"
  ) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(ASSET_CACHE);
        const cached = await cache.match(request);

        if (cached) return cached;

        try {
          const response = await fetch(request);

          if (response.ok) {
            await cache.put(request, response.clone());
          }

          return response;
        } catch {
          return cached || Response.error();
        }
      })()
    );
  }
});
