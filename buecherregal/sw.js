// Macht die App offline nutzbar: Seite zuerst aus dem Netz (neueste Version), Bilder zuerst aus dem Speicher.
// Bei geänderten Bildern die Versionsnummer in CACHE erhöhen.
const PREFIX = 'buecherregal-', CACHE = PREFIX + 'v2';
const BILDER = ["bilder/amethyst.webp", "bilder/blumen.webp", "bilder/efeu.webp", "bilder/eiche_h.webp", "bilder/eiche_q.webp", "bilder/eiche_r.webp", "bilder/farn.webp", "bilder/ficus.webp", "bilder/globus.webp", "bilder/kaktus.webp", "bilder/kamera.webp", "bilder/karte.webp", "bilder/katze.webp", "bilder/kerze.webp", "bilder/kiefer_h.webp", "bilder/kiefer_q.webp", "bilder/kiefer_r.webp", "bilder/kirsche_h.webp", "bilder/kirsche_q.webp", "bilder/kirsche_r.webp", "bilder/kuerbis.webp", "bilder/kugel.webp", "bilder/l_blau.webp", "bilder/l_gelb.webp", "bilder/l_gruen.webp", "bilder/l_lamp1.webp", "bilder/l_lamp2.webp", "bilder/l_lamp3.webp", "bilder/l_pink.webp", "bilder/l_rot.webp", "bilder/l_stern.webp", "bilder/l_warm.webp", "bilder/lampe.webp", "bilder/laterne.webp", "bilder/lavendel.webp", "bilder/leuchter.webp", "bilder/lila_h.webp", "bilder/lila_q.webp", "bilder/lila_r.webp", "bilder/mond.webp", "bilder/monstera.webp", "bilder/nuss_h.webp", "bilder/nuss_q.webp", "bilder/nuss_r.webp", "bilder/pilz.webp", "bilder/putz.webp", "bilder/r_efeu1.webp", "bilder/r_efeu2.webp", "bilder/r_efeu3.webp", "bilder/r_glyz1.webp", "bilder/r_glyzblatt.webp", "bilder/r_kirsch1.webp", "bilder/r_kirsch2.webp", "bilder/r_kirschblatt.webp", "bilder/r_rosblatt.webp", "bilder/r_rose1.webp", "bilder/r_rose2.webp", "bilder/r_wein1.webp", "bilder/r_wein2.webp", "bilder/r_wein3.webp", "bilder/r_zauber1.webp", "bilder/r_zauber2.webp", "bilder/r_zauber3.webp", "bilder/rosa_h.webp", "bilder/rosa_q.webp", "bilder/rosa_r.webp", "bilder/rosen.webp", "bilder/sanduhr.webp", "bilder/sansevieria.webp", "bilder/schwarz_h.webp", "bilder/schwarz_q.webp", "bilder/schwarz_r.webp", "bilder/sterne.webp", "bilder/sukkulente.webp", "bilder/tasse.webp", "bilder/teddy.webp", "bilder/wald.webp", "bilder/wecker.webp", "bilder/weiss_h.webp", "bilder/weiss_q.webp", "bilder/weiss_r.webp", "bilder/zauber.webp", "bilder/ziegel.webp"];
const SYMBOLE = ["symbole/regal-rosa-180.png", "symbole/regal-rosa-512.png", "symbole/regal-mint-180.png", "symbole/regal-mint-512.png", "symbole/herz-lila-180.png", "symbole/herz-lila-512.png", "symbole/herz-pfirsich-180.png", "symbole/herz-pfirsich-512.png", "symbole/buch-himmel-180.png", "symbole/buch-himmel-512.png", "symbole/buch-rosa-180.png", "symbole/buch-rosa-512.png", "symbole/katze-vanille-180.png", "symbole/katze-vanille-512.png", "symbole/teddy-mint-180.png", "symbole/teddy-mint-512.png"];
const FILES = ['./', 'manifest.webmanifest', ...SYMBOLE, ...BILDER];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(n => n.startsWith(PREFIX) && n !== CACHE).map(n => caches.delete(n))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const old = await cache.match(e.request, { ignoreSearch: true });
    if (old && /\/(bilder|symbole)\//.test(e.request.url)) return old;
    const net = fetch(e.request).then(r => { if (r.ok) e.waitUntil(cache.put(e.request, r.clone())); return r; });
    if (!old) return net;
    return Promise.race([net.then(r => r.ok ? r : old).catch(() => old), new Promise(ok => setTimeout(ok, 3000, old))]);
  })());
});
