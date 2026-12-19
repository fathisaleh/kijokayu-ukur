// Service worker: simpan app dalam phone supaya boleh dibuka tanpa line.
// Fail app: cuba internet dulu (dapat versi terbaru), kalau tiada line / line lembap guna simpanan.
// Tukar CACHE bila senarai fail berubah.
const CACHE = 'kk-ukur-v3.0';
const CORE = ['./', 'index.html', 'app.js', 'logo.png', 'logo-mark.png', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
const CDN = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(async c => {
    await c.addAll(CORE);
    try { await c.add(CDN); } catch (_) { /* PDF lib akan dicache bila ada line */ }
  }));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

// Internet dulu, tapi jangan tunggu lebih 4 saat (line lemah di site).
function networkFirst(req, key) {
  return new Promise(resolve => {
    let done = false;
    const fallback = () => caches.match(key || req).then(hit => { if (!done && hit) { done = true; resolve(hit); } return hit; });
    const timer = setTimeout(fallback, 4000);
    fetch(req, { cache: 'no-cache' }).then(r => {
      clearTimeout(timer);
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(key || req, copy)); }
      if (!done) { done = true; resolve(r); }
    }).catch(async () => {
      clearTimeout(timer);
      const hit = await fallback();
      if (!done) { done = true; resolve(hit || Response.error()); }
    });
  });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (req.mode === 'navigate') { e.respondWith(networkFirst(req, 'index.html')); return; }
  if (url.origin === self.location.origin) { e.respondWith(networkFirst(req)); return; }
  if (req.url.startsWith('https://cdnjs.cloudflare.com/')) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return r;
    })));
  }
});
