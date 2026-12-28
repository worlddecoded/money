// Offline support. Never caches API responses or server-rendered account pages.
const CACHE = "nocfi-v1";

// Pages that read only from on-device storage.
const OFFLINE_PAGES = [
  "/app",
  "/app/accounts",
  "/app/budgets",
  "/app/categories",
  "/app/goals",
  "/app/reports",
  "/app/transactions",
  "/app/transactions/new",
];

async function store(request, response) {
  if (response.ok && !response.redirected) {
    const cache = await caches.open(CACHE);
    await cache.put(request, response.clone());
  }
  return response;
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    Promise.allSettled(
      OFFLINE_PAGES.map((path) => fetch(path).then((response) => store(path, response)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(
      caches.match(request).then((cached) => cached || fetch(request).then((response) => store(request, response)))
    );
    return;
  }

  if (request.mode === "navigate" && OFFLINE_PAGES.includes(url.pathname)) {
    event.respondWith(
      fetch(request)
        .then((response) => store(url.pathname, response))
        .catch(async () => (await caches.match(url.pathname)) || Response.error())
    );
  }
});
