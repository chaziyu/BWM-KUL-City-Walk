/* global self, caches */
const CACHE_PREFIX = 'bwm-kul-shell-';
const CACHE_VERSION = CACHE_PREFIX + '__PRECACHE_VERSION__';
const IMAGE_CACHE = CACHE_VERSION + '-images';
const APP_SHELL = /* __PRECACHE_ASSETS__ */ [];
const MAX_IMAGES = 64;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_VERSION).then(cache => cache.addAll(APP_SHELL)));
  // Recovery release: activate immediately to replace the old redirected HTML shell.
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_VERSION && key !== IMAGE_CACHE)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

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

async function imageResponse(request) {
  const cache = await caches.open(IMAGE_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok && response.type === 'basic') {
    try {
      await cache.put(request, response.clone());
      const keys = await cache.keys();
      await Promise.all(keys.slice(0, Math.max(0, keys.length - MAX_IMAGES)).map(key => cache.delete(key)));
    } catch { /* Storage quota must not prevent rendering. */ }
  }
  return response;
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
  } else if (url.pathname.startsWith('/images/sites/')) {
    event.respondWith(imageResponse(request));
  }
});
