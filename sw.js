const CACHE_NAME = 'school-manager-v5.21';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request))
  );
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SHOW_CLASS_ALERT') {
    self.registration.showNotification(event.data.title || 'School Manager', {
      body: event.data.body || '',
      icon: 'icon-192.png',
      tag: event.data.tag || 'sm-class-alert',
      requireInteraction: true
    });
  }
});
