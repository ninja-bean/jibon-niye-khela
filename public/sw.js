/* Jibon Niye Khela — offline service worker (init.md M6 #3, Gate 6 PWA check).
 *
 * Strategy:
 *  - Versioned cache `jibon-niye-khela-v2`: `activate` wipes stale v1 caches so
 *    returning dev/prod browsers never get trapped executing mismatched chunks.
 *  - Never cache HMR/API calls (`/_next/webpack-hmr`, `/api/`).
 *  - Navigations & localhost dev chunks use network-first with cache fallback so
 *    `npm run dev` always receives fresh modules while offline reload still hits cache.
 *  - Immutable production static assets stay fast stale-while-revalidate.
 */

const CACHE = 'jibon-niye-khela-v2';
const SHELL = ['/', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/icon-maskable-512.png'];

const isSameOrigin = (url) => url.origin === self.location.origin || url.href.startsWith('/');
const isGet = (request) => request.method === 'GET';
const isLocalDev = () =>
  self.location.hostname === 'localhost' || self.location.hostname === '127.0.0.1';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (!isGet(request) || !isSameOrigin(url)) return;
  if (url.pathname.startsWith('/_next/webpack-hmr') || url.pathname.startsWith('/api/')) return;

  const isNavigation = request.mode === 'navigate' || request.headers.get('accept')?.includes('text/html');

  // Network-first for HTML navigations and any local dev requests so stale
  // Turbopack/HMR bundles never freeze hydration after code edits.
  if (isNavigation || isLocalDev()) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() =>
          caches.match(request).then((hit) => hit || (isNavigation ? caches.match('/') : undefined)),
        ),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((hit) => {
      const network = fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => hit);
      return hit || network;
    }),
  );
});
