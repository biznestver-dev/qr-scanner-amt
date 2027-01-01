const CACHE_NAME = 'qr-scanner-am-v69';
const APP_SHELL = [
  './',
  './index.html',
  './app.js?v=60',
  './assets/ui/back-to-menu.jpg',
  './assets/ui/print-act.jpg',
  './assets/ui/download-act.jpg',
  './assets/ui/archive-act.jpg',
  './assets/artmasters-logo.png',
  './equipment.js',
  './assets/icons/new-set/main_menu.png',
  './assets/icons/new-set/settings.png',
  './assets/icons/new-set/import.png',
  './assets/icons/new-set/export.png',
  './assets/icons/new-set/equipment.png',
  './assets/icons/new-set/awards.png',
  './assets/icons/new-set/checklist.png',
  './assets/icons/new-set/contacts.png',
  './assets/icons/new-set/venues.png',
  './assets/icons/new-set/schedule.png',
  './assets/icons/new-set/support.png',
  './assets/icons/new-set/juniors.png',
  './assets/icons/new-set/regions.png',
  './assets/icons/new-set/open.png',
  './assets/icons/new-set/team.png',
  './manifest.webmanifest',
  './icon-192.svg',
  './icon-512.svg',
  'https://unpkg.com/html5-qrcode',
  'https://cdn.jsdelivr.net/npm/qrcode@1.5.1/build/qrcode.min.js',
  'https://telegram.org/js/telegram-web-app.js',
  'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache =>
    Promise.allSettled(APP_SHELL.map(url => cache.add(url)))
  ));
});

self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
  )));
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.hostname.includes('script.google.com') || url.hostname.includes('open-meteo.com')) {
    event.respondWith(fetch(event.request));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    const copy = response.clone();
    caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
    return response;
  }).catch(() => caches.match('./index.html'))));
});
