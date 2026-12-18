/* School Manager Pro — Service Worker
   Background class alerts + offline shell.
   Timers in a SW are best-effort on mobile (OS may suspend), but they keep working
   longer than a killed page and reliably show system notifications. */
const SW_VERSION = 'sm-sw-v10.13-class-alarms';
const SHELL_CACHE = SW_VERSION + '-shell';

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(SHELL_CACHE);
      await cache.addAll(['./', './sw.js'].filter(Boolean));
    } catch (e) {}
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('sm-sw-') && k !== SHELL_CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    try {
      const net = await fetch(req);
      return net;
    } catch (e) {
      const cached = await caches.match(req);
      if (cached) return cached;
      if (req.mode === 'navigate') {
        const fallback = await caches.match('./') || await caches.match('/index.html');
        if (fallback) return fallback;
      }
      throw e;
    }
  })());
});

/** @type {Map<string, number>} */
const armedTimers = new Map();

function clearArmed() {
  for (const id of armedTimers.values()) {
    try { clearTimeout(id); } catch (e) {}
  }
  armedTimers.clear();
}

async function showClassNotification(title, body, tag, kind) {
  const options = {
    body: body || '',
    tag: tag || ('sm-class-' + Date.now()),
    renotify: true,
    requireInteraction: true,
    vibrate: kind === 'end' ? [300, 150, 300] : [400, 180, 400, 180, 600],
    data: { url: self.registration.scope, kind: kind || 'start' },
    badge: undefined,
    icon: undefined,
    silent: false
  };
  try {
    await self.registration.showNotification(String(title || 'School Manager'), options);
  } catch (e) {
    // Older WebViews may reject some option keys
    try {
      await self.registration.showNotification(String(title || 'School Manager'), {
        body: body || '',
        tag: options.tag,
        renotify: true,
        requireInteraction: true,
        data: options.data
      });
    } catch (e2) {}
  }
}

function armEvent(ev) {
  if (!ev || !ev.at || !ev.key) return;
  const delay = Number(ev.at) - Date.now();
  if (delay < -90000) return; // more than 90s in the past — skip
  if (armedTimers.has(ev.key)) {
    try { clearTimeout(armedTimers.get(ev.key)); } catch (e) {}
    armedTimers.delete(ev.key);
  }
  // Cap individual delay; chain will re-arm when page wakes
  const wait = Math.max(0, Math.min(delay, 6 * 60 * 60 * 1000));
  const id = setTimeout(async () => {
    armedTimers.delete(ev.key);
    // Re-check clock so late-firing timers still make sense within a small window
    const skew = Date.now() - Number(ev.at);
    if (skew > 3 * 60 * 1000) return;
    await showClassNotification(ev.title, ev.body, ev.tag || ev.key, ev.kind);
  }, wait);
  armedTimers.set(ev.key, id);
}

self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'SHOW_CLASS_ALERT') {
    event.waitUntil(showClassNotification(data.title, data.body, data.tag, data.kind));
    return;
  }
  if (data.type === 'SCHEDULE_CLASS_ALERTS') {
    clearArmed();
    const events = Array.isArray(data.events) ? data.events : [];
    for (const ev of events) armEvent(ev);
    // Acknowledge
    if (event.source && event.source.postMessage) {
      try { event.source.postMessage({ type: 'CLASS_ALERTS_ARMED', count: events.length }); } catch (e) {}
    }
    return;
  }
  if (data.type === 'CLEAR_CLASS_ALERTS') {
    clearArmed();
    return;
  }
  if (data.type === 'PING') {
    if (event.source && event.source.postMessage) {
      try { event.sou
... 
