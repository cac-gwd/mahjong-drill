const scope = self.registration.scope;
const prefix = 'mahjong-drill:' + scope + ':';
const current = prefix + '8fee5f1de092e9c0';
const root = new URL('./', scope).href;
const index = new URL('index.html', scope).href;
const resources = ['manifest.webmanifest', 'icon-192.png', 'icon-512.png']
  .map(path => new URL(path, scope).href);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(current);
    await cache.addAll([index, ...resources].map(url => new Request(url, {cache:'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== current) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = '';
  if (event.request.mode === 'navigate' && [root, index].includes(url.href)) {
    event.respondWith((async () => {
      const cache = await caches.open(current);
      return await cache.match(index) || fetch(event.request);
    })());
  } else if (resources.includes(url.href)) {
    event.respondWith((async () => {
      const cache = await caches.open(current);
      return await cache.match(url.href) || fetch(event.request);
    })());
  }
});
