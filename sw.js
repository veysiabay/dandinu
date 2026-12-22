// Çevrimdışı: önce ağ, yoksa son kopya
const CACHE = 'dandinu-1', CORE = ['./', 'index.html', 'style.css', 'lang.js', 'manifest.webmanifest', 'assets/icon-192.png', ...['latin', 'latin-ext', 'arabic'].map(f => `assets/font/rubik-${f}-wght-normal.woff2`), ...['songs', 'audio', 'store', 'scene', 'app'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('dandinu-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(CACHE).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
