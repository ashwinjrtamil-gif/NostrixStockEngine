const CACHE = "nostrix-v1";
const ASSETS = [
  "/",
  "/index.html",
  "/styles.css",
  "/app.js",
  "/market-core.js",
  "/live-market.js",
  "/site-shell.js",
  "/nostrix-icon.svg",
  "/nostrix-logo.svg",
  "/manifest.json",
  "/world-watch.html",
  "/world-watch.js",
  "/fundamentals.html",
  "/fundamentals-page.js",
  "/news-hub.html",
  "/news-hub-page.js",
  "/commodities.html",
  "/commodities-page.js",
  "/chart.html",
  "/chart-page.js",
  "/markets.html",
  "/markets-page.js",
  "/screener.html",
  "/screener-page.js",
  "/browser.html",
  "/browser-page.js",
  "/terminal.html",
  "/terminal-page.js",
  "/paper.html",
  "/paper-page.js",
  "/world.html",
  "/world-page.js",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => {
      return cache.addAll(ASSETS);
    }),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)),
      );
    }),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  if (url.pathname.startsWith("/api/")) {
    event.respondWith(networkFirst(event.request));
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      return cached || fetch(event.request).catch(() => {
        if (url.pathname.endsWith(".html") && cached) return cached;
        return new Response("Offline", { status: 503 });
      });
    }),
  );
});

async function networkFirst(request) {
  try {
    const response = await fetch(request);
    const clone = response.clone();
    caches.open(CACHE).then((cache) => cache.put(request, clone));
    return response;
  } catch {
    const cached = await caches.match(request);
    return cached || new Response(JSON.stringify({ error: "offline" }), {
      status: 503,
      headers: { "Content-Type": "application/json" },
    });
  }
}
