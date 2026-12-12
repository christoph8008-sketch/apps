// Netz zuerst; der Service Worker ist nur da, damit Chrome die Seite als App installiert.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(fetch(e.request).catch(() => new Response(
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="background:#0d0d0d;color:#ddd;font:18px sans-serif;padding:24px">Keine Verbindung. Der Baukasten braucht Internet.</body>',
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } })));
});
