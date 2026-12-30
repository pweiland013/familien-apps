// Macht die App offline nutzbar. Alle Dateien einer Version gehören zusammen und kommen immer aus dem Speicher.
// Bei jeder Änderung an der App die Versionsnummer erhöhen, sonst bleibt auf dem Handy die alte Fassung.
const PREFIX = 'reisekasse-a-', CACHE = PREFIX + 'v1';
const FILES = ['./', 'logik.js', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE)
  .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(n => n.startsWith(PREFIX) && n !== CACHE).map(n => caches.delete(n))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url), start = new URL(self.registration.scope);
  if (e.request.method !== 'GET' || !url.href.startsWith(start.href)) return;
  const ziel = url.pathname === start.pathname + 'index.html' ? start.href : e.request;
  e.respondWith(caches.open(CACHE).then(c => c.match(ziel, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
