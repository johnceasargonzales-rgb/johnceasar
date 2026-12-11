/* Scope-safe offline support for root and GitHub Pages project paths. */
const ROOT = new URL(self.registration.scope);
const VERSION = 'sinta-v3';
const PREFIX = `sinta:${ROOT.pathname}:`;
const STATIC = `${PREFIX}${VERSION}:static`;
const PAGES = `${PREFIX}${VERSION}:pages`;
const OFFLINE = new URL('offline.html', ROOT).href;
const SHELL = [OFFLINE, new URL('icons/favicon.svg', ROOT).href];
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(STATIC).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(Promise.all([caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith(PREFIX) && key !== STATIC && key !== PAGES).map((key) => caches.delete(key)))), self.clients.claim()]));
});
async function remember(cacheName, request, response) {
  if (response.ok && response.type === 'basic') {
    try { await (await caches.open(cacheName)).put(request, response.clone()); } catch { /* Storage is optional. */ }
  }
  return response;
}
self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== ROOT.origin || !url.pathname.startsWith(ROOT.pathname)) return;
  const relative = url.pathname.slice(ROOT.pathname.length);
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then((response) => remember(PAGES, request, response)).catch(async () => {
      return (await caches.open(PAGES)).match(request).then(async (cached) => cached || (await caches.open(STATIC)).match(OFFLINE)).then((response) => response || new Response('You are offline. Reconnect to continue.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }));
    }));
    return;
  }
  // Only fingerprinted Next.js static assets and local artwork are cache-first.
  // Do not cache Next.js route/RSC payloads or error responses.
  if (/^(?:_next\/static\/|photos\/|scenes\/|icons\/)/.test(relative)) {
    event.respondWith(caches.open(STATIC).then((cache) => cache.match(request)).then((cached) => cached || fetch(request).then((response) => remember(STATIC, request, response))));
  }
});
