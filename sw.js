// Keeps a copy of the game so it opens without a connection. Always prefers the newest version when there is one.
const C = 'iswa-v1';
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'])));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('version.json')) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(
    (async () => {
      const c = await caches.open(C),
        old = await c.match(key);
      const net = fetch(e.request.mode === 'navigate' ? u.href : e.request, { cache: 'no-cache' }).then(r => {
        if (r.ok) c.put(key, r.clone());
        return r;
      });
      if (!old) return net;
      net.catch(() => {});
      return Promise.race([net.catch(() => old), new Promise(r => setTimeout(() => r(old), 4000))]);
    })(),
  );
});
