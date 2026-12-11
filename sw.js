/* School Manager Pro service worker
 *
 * Pages (index.html) are fetched from the network first, so every phone gets the
 * newest version as soon as it is online. If the network is slow or offline, the
 * saved copy opens instead, so the app still works without internet.
 * Icons and other small files open from the saved copy and refresh in the background.
 *
 * Changing CACHE_NAME is no longer required for updates, but it is still a good
 * habit to change it together with APP_VERSION in index.html.
 */
const CACHE_NAME = 'school-manager-v5.25';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png'
];
const NETWORK_TIMEOUT_MS = 3000;

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      // Fetch fresh copies (bypass the browser's HTTP cache) so a new install never stores an old page.
      Promise.all(ASSETS.map(url =>
        fetch(new Request(url, { cache: 'reload' }))
          .then(res => { if (res.ok) return cache.put(url, res); })
          .catch(() => {})
      ))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('school-manager-') && k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function isPageRequest(request, url) {
  return request.mode === 'navigate' ||
    url.pathname.endsWith('/') ||
    url.pathname.endsWith('.html');
}

// Network first, with a time limit; falls back to the saved copy.
function networkFirst(event) {
  const request = event.request;
  let saving = Promise.resolve();
  const fromNetwork = fetch(request).then(res => {
    if (res && res.ok && res.type === 'basic') {
      const copy = res.clone();
      saving = caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
    }
    return res;
  });
  // Keep the service worker alive until the network copy has been saved.
  event.waitUntil(fromNetwork.then(() => saving).catch(() => {}));

  const fromCache = () => caches.match(request, { ignoreSearch: true })
    .then(hit => hit || caches.match('./index.html'));

  const timeout = new Promise(resolve => setTimeout(resolve, NETWORK_TIMEOUT_MS));

  return Promise.race([fromNetwork.catch(() => null), timeout.then(() => 'timeout')])
    .then(result => {
      if (result && result !== 'timeout' && result.status < 500) return result;
      // Slow, offline or server error: open the saved copy, or wait for the network if nothing is saved.
      return fromCache().then(hit => hit || fromNetwork);
    });
}

// Saved copy first, refreshed in the background.
function staleWhileRevalidate(event) {
  const request = event.request;
  return caches.open(CACHE_NAME).then(cache =>
    cache.match(request, { ignoreSearch: true }).then(cached => {
      const refresh = fetch(request).then(res => {
        if (res && res.ok && res.type === 'basic') {
          return cache.put(request, res.clone()).then(() => res, () => res);
        }
        return res;
      });
      if (cached) {
        event.waitUntil(refresh.catch(() => {}));
        return cached;
      }
      return refresh;
    })
  );
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  // Leave other websites (for example Firebase, Google Maps) to the browser.
  if (url.origin !== self.location.origin) return;

  if (isPageRequest(request, url)) {
    event.respondWith(networkFirst(event));
  } else {
    event.respondWith(staleWhileRevalidate(event));
  }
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

// Tapping a class alert opens the app (or brings it to the front).
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const client of list) {
        if ('focus' in client) return client.focus();
      }
      return self.clients.openWindow('./');
    })
  );
});
