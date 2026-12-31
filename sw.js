// Lets the app open without internet. Change VERSION whenever you change any file.
const VERSION = 'v3';
const FILES = ['./', 'store.js', 'report.js', 'manifest.webmanifest', 'icons/180.png', 'icons/192.png', 'icons/512.png',
  ...['latin', 'devanagari'].flatMap(s => [400, 500, 700, 800].map(w => `fonts/mukta-${s}-${w}-normal.woff2`))];
const NAME = 'expenses-' + VERSION;
self.addEventListener('install', e => e.waitUntil(
  caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('expenses-') && x !== NAME).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(NAME).then(c => c.match(key)).then(r => r || fetch(e.request)));
});
