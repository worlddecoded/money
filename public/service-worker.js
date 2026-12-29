const CACHE_PREFIX = "nocfi-pwa-";
const CACHE_VERSION = "v4";

const PAGE_CACHE = `${CACHE_PREFIX}pages-${CACHE_VERSION}`;
const ASSET_CACHE = `${CACHE_PREFIX}assets-${CACHE_VERSION}`;
const OFFLINE_URL = "/offline.html";

// Only pages whose HTML contains no personal data. Screens fill in from IndexedDB.
// Never add server-rendered account pages (such as /app/subscription) to this list.
const SHELL_PAGES = [
  "/",
  "/login",
  "/app",
  "/app/transactions",
  "/app/transactions/new",
  "/app/accounts",
  "/app/categories",
  "/app/budgets",
  "/app/goals",
  "/app/reports",
  "/app/more",
  "/app/settings",
  "/app/sync",
  "/app/notifications",
];

const STATIC_FILES = [
  OFFLINE_URL,
  "/manifest.json",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/gs.png",
];

async function cacheAssetsFrom(html) {
  const assets = await caches.open(ASSET_CACHE);
  const urls = [...new Set(html.match(/\/_next\/static\/[^"'\\\s)<>]+/g) || [])];

  await Promise.allSettled(
    urls.map(async (url) => {
      if (await assets.match(url)) return;
      const response = await fetch(url);
      if (response.ok) await assets.put(url, response);
    })
  );
}

async function cachePage(path, response) {
  if (!response.ok || response.redirected) return;
  if (!response.headers.get("content-type")?.includes("text/html")) return;

  const pages = await caches.open(PAGE_CACHE);
  const html = await response.clone().text();
  // Assets first, so a cached page is never missing the scripts it needs.
  await cacheAssetsFrom(html);
  await pages.put(path, response);
}

async function cacheShell() {
  const pages = await caches.open(PAGE_CACHE);
  await Promise.allSettled([
    ...SHELL_PAGES.map(async (path) => cachePage(path, await fetch(path, { cache: "reload" }))),
    ...STATIC_FILES.map(async (url) => {
      const response = await fetch(url, { cache: "reload" });
      if (response.ok) await pages.put(url, response);
    }),
  ]);
}

self.addEventListener("install", (event) => {
  event.waitUntil(cacheShell().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== PAGE_CACHE && key !== ASSET_CACHE)
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

// After a deployment, bring the offline copies up to date while we're online.
self.addEventListener("message", (event) => {
  if (event.data === "refresh-shell") event.waitUntil(cacheShell());
});

async function navigate(event, url) {
  const isShell = SHELL_PAGES.includes(url.pathname);
  const pages = await caches.open(PAGE_CACHE);
  const cached = isShell ? await pages.match(url.pathname) : undefined;

  const network = fetch(event.request).then((response) => {
    if (isShell) event.waitUntil(cachePage(url.pathname, response.clone()));
    return response;
  });

  try {
    if (!cached) return await network;
    // On a very slow connection, don't keep a saved page waiting.
    return await Promise.race([network, new Promise((resolve) => setTimeout(() => resolve(cached), 4000))]);
  } catch {
    return (
      cached ||
      (await pages.match(OFFLINE_URL)) ||
      new Response("NOCFI is offline.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } })
    );
  }
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // APIs, auth, other origins and writes are never touched or cached.
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/auth/")) return;

  if (request.mode === "navigate") {
    event.respondWith(navigate(event, url));
    return;
  }

  // Next.js data (RSC) requests are deliberately not cached: they can hold account
  // details. When one fails offline, Next.js loads the saved page instead.
  const isBuildAsset = url.pathname.startsWith("/_next/static/");
  const isStatic = isBuildAsset || url.pathname.startsWith("/icons/") || url.pathname === "/manifest.json";
  if (!isStatic) return;

  event.respondWith(
    (async () => {
      const cached = await caches.match(request);
      // Build files are content-hashed and never change.
      if (cached && isBuildAsset) return cached;

      const fresh = fetch(request).then(async (response) => {
        if (response.ok) await (await caches.open(ASSET_CACHE)).put(request, response.clone());
        return response;
      });

      if (!cached) return fresh;
      event.waitUntil(fresh.catch(() => undefined));
      return cached;
    })()
  );
});
