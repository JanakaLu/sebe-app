// С интернетом всегда берём свежую версию, без него — сохранённую копию.
const CACHE = 'sebe-12';
const FILES = ["./", "app.js", "art/bag.png", "art/cap.png", "art/car.png", "art/gift.png", "art/house.png", "art/laptop.png", "art/phone.png", "art/plane.png", "art/rings.png", "art/roller.png", "art/star.png", "art/umbrella.png", "cards/01.jpg", "cards/02.jpg", "cards/03.jpg", "cards/04.jpg", "cards/05.jpg", "cards/06.jpg", "cards/07.jpg", "cards/08.jpg", "cards/09.jpg", "cards/10.jpg", "cards/11.jpg", "cards/12.jpg", "cards/13.jpg", "cards/14.jpg", "core.js", "fonts/onest-cyrillic-400-normal.woff2", "fonts/onest-cyrillic-500-normal.woff2", "fonts/onest-cyrillic-600-normal.woff2", "fonts/onest-latin-400-normal.woff2", "fonts/onest-latin-500-normal.woff2", "fonts/onest-latin-600-normal.woff2", "icon-1024.png", "icon-180.png", "icon-192.png", "icon-512.png", "icon-maskable.png", "index.html", "manifest.webmanifest", "styles.css"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(r => {
    if (!r.ok) throw new Error(r.status);
    const copy = r.clone();
    e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy)));
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
