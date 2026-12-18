/* School Manager Pro — Firebase Cloud Messaging background service worker.
   Deploy this file beside index.html at the same HTTPS path. */
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'AIzaSyB99ks7jPQi0PtnNh8Ke3ioDWwYMGDBBIs',
  authDomain: 'school-manager-pro-40877.firebaseapp.com',
  projectId: 'school-manager-pro-40877',
  storageBucket: 'school-manager-pro-40877.firebasestorage.app',
  messagingSenderId: '329725053815',
  appId: '1:329725053815:web:0060e3c505819cebca2f72',
  measurementId: 'G-L38YH2396Z'
});

const messaging = firebase.messaging();

// Firebase automatically displays messages containing a `notification` payload.
// For data-only messages, show a notification here.
messaging.onBackgroundMessage((payload) => {
  if (payload && payload.notification) return;
  const data = (payload && payload.data) || {};
  const title = data.title || 'School Manager — Class Reminder';
  const options = {
    body: data.body || data.message || 'Your next class is starting now.',
    icon: './icons/icon-192.png',
    badge: './icons/icon-192.png',
    tag: data.tag || `school-class-${data.eventId || Date.now()}`,
    renotify: true,
    requireInteraction: true,
    data: { url: data.url || './' }
  };
  return self.registration.showNotification(title, options);
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = new URL((event.notification.data && event.notification.data.url) || './', self.location.href).href;
  event.waitUntil((async () => {
    const clientsList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of clientsList) {
      if (client.url.startsWith(self.location.origin) && 'focus' in client) {
        await client.focus();
        if ('navigate' in client) await client.navigate(target);
        return;
      }
    }
    if (self.clients.openWindow) await self.clients.openWindow(target);
  })());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SHOW_CLASS_ALERT') {
    const data = event.data;
    event.waitUntil(self.registration.showNotification(data.title || 'Class reminder', {
      body: data.body || '',
      tag: data.tag || `sm-class-${Date.now()}`,
      requireInteraction: true,
      data: { url: './' }
    }));
  }
});
