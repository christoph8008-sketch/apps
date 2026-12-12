// Startseite wird im Handy gespeichert, damit die App auch ohne GitHub zu claude.ai weiterleitet.
// Ablauf: sofort aus dem Handyspeicher antworten, im Hintergrund still eine neuere Fassung holen.
const CACHE = 'start-v2';
const DATEIEN = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const gespeichert = await cache.match(req, { ignoreSearch: true })
      || (req.mode === 'navigate' ? await cache.match('./') : undefined);
    const frisch = fetch(req).then((res) => {
      if (res && res.ok) cache.put(req, res.clone());
      return res;
    }).catch(() => undefined);
    if (gespeichert) { e.waitUntil(frisch); return gespeichert; }
    const res = await frisch;
    return res || new Response(
      '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="background:#0d0d0d;color:#ddd;font:18px sans-serif;padding:24px">Keine Verbindung. Der Baukasten braucht Internet.</body>',
      { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  })());
});
