const CACHE_NAME = 'croo-v20261208-2';
const CORE_FILES = [
  '/',
  '/home.css?v=20261208i',
  '/home.js?v=20261208b',
  '/assets/egor-mark.png',
  '/assets/egor-home-2026.jpg',
  '/assets/adcr-accent-egor-optimized.jpg',
  '/portfolio/',
  '/portfolio/ideas/',
  '/portfolio/selfmade/',
  '/portfolio/base.css?v=20261207c',
  '/portfolio/portfolio.css?v=20261208k',
  '/portfolio/portfolio.js?v=20261208e',
  '/portfolio/assets/montserrat-variable.woff2',
  '/portfolio/assets/projects/avito-sofa/cover.jpg',
  '/portfolio/assets/concepts/juteks-race-wide.jpg',
  '/portfolio/assets/selfmade/blast-champ-recap-poster.jpg',
];

function fetchWithTimeout(request, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  return fetch(request, { ...options, signal: controller.signal })
    .finally(() => clearTimeout(timeout));
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    let next = 0;
    await Promise.all(Array.from({ length: 3 }, async () => {
      while (next < CORE_FILES.length) {
        const url = CORE_FILES[next++];
        try {
          const response = await fetchWithTimeout(url, { cache: 'reload' });
          if (response.ok) await cache.put(url, response);
        } catch (_) {
          // A slow file must not hold up the whole service worker update.
        }
      }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const versions = (await caches.keys()).filter((name) => name.startsWith('croo-v')).sort();
    for (const name of versions.slice(0, -2)) {
      await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.headers.has('range') || request.destination === 'video' || url.pathname.endsWith('.mp4')) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const saved = await caches.match(request);
      const update = (saved ? fetchWithTimeout(request) : fetch(request))
        .then(async (response) => {
          if (response.ok) await cache.put(request, response.clone());
          return response;
        });
      if (saved) {
        event.waitUntil(update.catch(() => {}));
        return saved;
      }
      return update;
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const saved = await caches.match(request);
    if (saved) return saved;
    const response = await fetch(request);
    if (response.ok) event.waitUntil(cache.put(request, response.clone()));
    return response;
  })());
});
