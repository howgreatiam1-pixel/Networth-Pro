/* Offline shell cache. Network-first for the app, so updates arrive as soon as you are online. */
const VERSION = 'nwpro-v4';
const SHELL = ['./', 'index.html', 'css/style.css', 'js/theme.js', 'js/app.js', 'manifest.webmanifest', 'icons/icon.svg',
  'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const cacheable = u.origin === self.location.origin || u.origin === 'https://cdnjs.cloudflare.com';
  if (!cacheable) return; // never cache price-endpoint or any other personal request
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone();
    caches.open(VERSION).then(c => c.put(e.request, copy));
    return r;
  }).catch(() => caches.match(e.request)));
});
