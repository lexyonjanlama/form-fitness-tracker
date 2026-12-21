/* FORM service worker – offline-first for a fully static app.
 *
 * The two quoted placeholders below are filled in by scripts/postbuild.mjs after `next build`
 * so that every deploy gets a fresh cache holding every route and asset.
 */
const BUILD_ID = 'mxx4nja1';
const PRECACHE = '["/","/_next/static/PyagVPhajpSrT4FV3apZB/_buildManifest.js","/_next/static/PyagVPhajpSrT4FV3apZB/_ssgManifest.js","/_next/static/chunks/255-65422dc5c0711389.js","/_next/static/chunks/286-80ecf9ee68aa6e94.js","/_next/static/chunks/4bd1b696-409494caf8c83275.js","/_next/static/chunks/547-6cd1e9555631e181.js","/_next/static/chunks/563-858163ce1b7ea065.js","/_next/static/chunks/567-ca72da1ad376c18b.js","/_next/static/chunks/619-f072ac750404f9da.js","/_next/static/chunks/993-4fe44a64a9f5420a.js","/_next/static/chunks/app/_not-found/page-136ee18814c3bf38.js","/_next/static/chunks/app/calendar/page-55f392404e20628d.js","/_next/static/chunks/app/evening/page-743547d0132f66d2.js","/_next/static/chunks/app/layout-7f3f595944a1e7e6.js","/_next/static/chunks/app/log/page-2412b9559918e838.js","/_next/static/chunks/app/manifest.webmanifest/route-fff4d0a48c856f4f.js","/_next/static/chunks/app/morning/page-7b72b95febd00443.js","/_next/static/chunks/app/page-26d8e4af27699014.js","/_next/static/chunks/app/progress/page-bc1d55e1dc93d668.js","/_next/static/chunks/app/settings/page-0db479529553450b.js","/_next/static/chunks/app/settings/routines/page-cc3b2cb01aa6f802.js","/_next/static/chunks/app/weight/page-858915d7326d07e2.js","/_next/static/chunks/app/workout/page-567c5328ffc39ce9.js","/_next/static/chunks/f75dc1a8-8e7d0de1df3df488.js","/_next/static/chunks/framework-d35e00d02d0ab11f.js","/_next/static/chunks/main-03f743a9816e016d.js","/_next/static/chunks/main-app-85cc6e20ee06b3f0.js","/_next/static/chunks/pages/_app-5addca2b3b969fde.js","/_next/static/chunks/pages/_error-022e4ac7bbb9914f.js","/_next/static/chunks/polyfills-42372ed130431b0a.js","/_next/static/chunks/webpack-6a912e2f72ba61dd.js","/_next/static/css/1559b3eea2c096a6.css","/_next/static/media/inter-cyrillic-ext-wght-normal.561053c3.woff2","/_next/static/media/inter-cyrillic-wght-normal.d6a5f9c9.woff2","/_next/static/media/inter-greek-ext-wght-normal.872d8399.woff2","/_next/static/media/inter-greek-wght-normal.fde2fb75.woff2","/_next/static/media/inter-latin-ext-wght-normal.aff90176.woff2","/_next/static/media/inter-latin-wght-normal.f2603c3a.woff2","/_next/static/media/inter-vietnamese-wght-normal.b98f357a.woff2","/_next/static/media/sora-latin-ext-wght-normal.f55c6df7.woff2","/_next/static/media/sora-latin-wght-normal.93e9cbad.woff2","/calendar/","/calendar/index.txt","/evening/","/evening/index.txt","/favicon.png","/icons/apple-touch-icon.png","/icons/icon-192.png","/icons/icon-512.png","/icons/maskable-512.png","/index.txt","/log/","/log/index.txt","/manifest.webmanifest","/morning/","/morning/index.txt","/progress/","/progress/index.txt","/settings/","/settings/index.txt","/settings/routines/","/settings/routines/index.txt","/weight/","/weight/index.txt","/workout/","/workout/index.txt"]';
const CACHE = `form-${BUILD_ID}`;

const urls = () => {
  try {
    const list = JSON.parse(PRECACHE);
    return Array.isArray(list) ? list : [];
  } catch {
    return ['/', '/morning/', '/evening/', '/calendar/', '/weight/', '/progress/', '/settings/', '/log/', '/workout/'];
  }
};

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      // Individually, so one missing file never blocks the whole install.
      await Promise.all(
        urls().map(async (u) => {
          try {
            const res = await fetch(u, { cache: 'reload' });
            if (res.ok) await cache.put(u, res);
          } catch (_) {
            /* offline during install – runtime caching will fill the gap */
          }
        }),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k.startsWith('form-') && k !== CACHE).map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});

async function networkFirst(request, cache) {
  try {
    const res = await fetch(request);
    if (res && res.ok) cache.put(request, res.clone());
    return res;
  } catch (err) {
    const hit = (await cache.match(request, { ignoreSearch: true })) || (await caches.match(request, { ignoreSearch: true }));
    if (hit) return hit;
    // Unknown navigation while offline → the app shell (every route is a client app on the same data).
    if (request.mode === 'navigate') {
      const shell = (await cache.match('/')) || (await cache.match('/index.html'));
      if (shell) return shell;
    }
    throw err;
  }
}

async function cacheFirst(request, cache) {
  const hit = await cache.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res && res.ok) cache.put(request, res.clone());
  return res;
}

async function staleWhileRevalidate(request, cache) {
  const hit = await cache.match(request, { ignoreSearch: true });
  const net = fetch(request)
    .then((res) => {
      if (res && res.ok) cache.put(request, res.clone());
      return res;
    })
    .catch(() => undefined);
  return hit || (await net) || Response.error();
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      if (request.mode === 'navigate') return networkFirst(request, cache);
      if (url.pathname.startsWith('/_next/static/')) return cacheFirst(request, cache);
      return staleWhileRevalidate(request, cache);
    })(),
  );
});
