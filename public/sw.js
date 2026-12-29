/* global self, caches */
const CACHE_PREFIX = 'bwm-kul-shell-';
const CACHE_VERSION = CACHE_PREFIX + '__PRECACHE_VERSION__';
const IMAGE_CACHE = 'bwm-kul-photos-v1';
const MAP_CACHE = 'bwm-kul-offline-map-v1';
const APP_SHELL = /* __PRECACHE_ASSETS__ */ [];
const MAX_IMAGES = 64;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_VERSION).then(cache => cache.addAll(APP_SHELL)));
  // Recovery release: activate immediately to replace the old redirected HTML shell.
  event.waitUntil(self.skipWaiting());
});

async function activateCaches() {
  const keys = await caches.keys();
  // Retain existing photographs across shell upgrades, including the old versioned cache.
  try {
    const photos = await caches.open(IMAGE_CACHE);
    for (const name of keys.filter(key => key.startsWith(CACHE_PREFIX) && key.endsWith('-images'))) {
      const previous = await caches.open(name);
      for (const request of await previous.keys()) {
        if (await photos.match(request)) continue;
        const response = await previous.match(request);
        if (response && response.ok) await photos.put(request, response);
      }
    }
    await trimImages(photos);
  } catch { /* A full storage quota must not block activation. */ }
  await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_VERSION).map(key => caches.delete(key)));
  await self.clients.claim();
}
self.addEventListener('activate', event => { event.waitUntil(activateCaches()); });

async function shellResponse(request) {
  const cache = await caches.open(CACHE_VERSION);
  return (await cache.match(request)) || fetch(request);
}

async function navigationResponse(request) {
  const cache = await caches.open(CACHE_VERSION);
  const cached = await cache.match('/');
  // A followed redirect is not a valid response to a navigation in manual redirect mode.
  if (cached && !cached.redirected) return cached;
  return fetch(request);
}

async function trimImages(cache) {
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - MAX_IMAGES)).map(key => cache.delete(key)));
}
async function refreshImage(request) {
  const response = await fetch(request);
  if (response.ok && response.type === 'basic') {
    try {
      const cache = await caches.open(IMAGE_CACHE);
      await cache.put(request, response.clone());
      await trimImages(cache);
    } catch { /* Storage quota must not prevent rendering. */ }
  }
  return response;
}
async function offlineTile(request) {
  const cache = await caches.open(MAP_CACHE);
  return (await cache.match(request)) || new Response(null, { status: 404 });
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  // Never intercept third-party tiles or future Worker API requests.
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  if (request.mode === 'navigate' && (url.pathname === '/' || url.pathname === '/index.html')) {
    event.respondWith(navigationResponse(request));
  } else if (APP_SHELL.includes(url.pathname)) {
    event.respondWith(shellResponse(url.pathname));
  } else if (/^\/offline-map\/tiles\/\d+\/\d+\/\d+\.pbf$/.test(url.pathname)) {
    event.respondWith(offlineTile(request));
  } else if (url.pathname.startsWith('/images/sites/')) {
    // Cached photos display immediately; successful network refreshes replace stale bytes.
    const cached = caches.open(IMAGE_CACHE).then(cache => cache.match(request)).catch(() => undefined);
    const refresh = refreshImage(request);
    event.waitUntil(refresh.then(() => undefined, () => undefined));
    event.respondWith(cached.then(response => response || refresh));
  }
});
