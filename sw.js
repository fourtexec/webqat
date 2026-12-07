/* Qataclism Web Push Service Worker */

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  let data = {};
  if (event.data) {
    try {
      data = event.data.json();
    } catch {
      try {
        data = { title: 'Qataclism', body: event.data.text() };
      } catch {
        data = {};
      }
    }
  }

  const title = typeof data.title === 'string' && data.title.trim() ? data.title.trim() : 'Qataclism';
  const body = typeof data.body === 'string' ? data.body : '';
  const tag = typeof data.tag === 'string' && data.tag ? data.tag : 'qataclism-notification';
  const isSafeRelativeUrl = (value) =>
    typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') && !value.includes('\\');
  const targetUrl = isSafeRelativeUrl(data.url) ? data.url : '/';

  const options = {
    body,
    tag,
    renotify: true,
    requireInteraction: data.type === 'call',
    data: {
      url: targetUrl,
      type: data.type || 'system',
      category: data.category || 'system',
      targetId: data.targetId || null,
      chatId: data.chatId || null,
      callId: data.callId || null,
    },
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const payload = event.notification.data || {};
  const targetUrl =
    typeof payload.url === 'string' &&
    payload.url.startsWith('/') &&
    !payload.url.startsWith('//') &&
    !payload.url.includes('\\')
      ? payload.url
      : '/';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          client.postMessage({ type: 'qataclism:push-click', payload });
          return;
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    }),
  );
});
