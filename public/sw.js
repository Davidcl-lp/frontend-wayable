
const CACHE_VERSION = "v2";
const SHELL_CACHE = `wayable-shell-${CACHE_VERSION}`;
const STATIC_CACHE = `wayable-static-${CACHE_VERSION}`;
const OFFLINE_URL = "/offline";

const PRECACHE_URLS = [
  OFFLINE_URL,
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(precacheOfflineAssets)
      .then(() => self.skipWaiting()),
  );
});

async function precacheOfflineAssets() {
  const shell = await caches.open(SHELL_CACHE);
  const offlinePage = await shell.match(OFFLINE_URL);
  if (!offlinePage) return;

  const html = await offlinePage.text();
  const assetUrls = new Set(html.match(/\/_next\/static\/[^"'\s)]+/g) ?? []);
  const staticCache = await caches.open(STATIC_CACHE);
  await Promise.all(
    [...assetUrls].map((assetUrl) => staticCache.add(assetUrl).catch(() => undefined)),
  );
}

self.addEventListener("activate", (event) => {
  const currentCaches = new Set([SHELL_CACHE, STATIC_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => name.startsWith("wayable-") && !currentCaches.has(name))
            .map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;
  if (request.headers.has("RSC") || url.searchParams.has("_rsc")) return;

  if (request.mode === "navigate") {
    event.respondWith(networkFirstPage(request));
    return;
  }

  if (isImmutableAsset(url.pathname)) {
    event.respondWith(cacheFirst(request));
  }
});

function isImmutableAsset(pathname) {
  return pathname.startsWith("/_next/static/") || pathname.startsWith("/icons/");
}

async function networkFirstPage(request) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch {
    return (
      (await cache.match(request)) ??
      (await cache.match(OFFLINE_URL)) ??
      Response.error()
    );
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}
