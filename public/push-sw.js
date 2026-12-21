function incidentUrl(value) {
  if (typeof value !== 'string') return null;
  let url;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (!url || url.origin !== self.location.origin || url.href !== value ||
    url.username || url.password || url.search || url.hash ||
    !/^\/(?:en\/)?incidents\/[a-z0-9][a-z0-9-]*\/$/.test(url.pathname)) return null;
  return url.href;
}

self.addEventListener('push', event => {
  let message;
  try {
    message = event.data?.json();
  } catch {
    message = null;
  }
  const url = incidentUrl(message?.url);
  const valid = url && typeof message.title === 'string' && typeof message.body === 'string';
  event.waitUntil(self.registration.showNotification(valid ? message.title : 'Tower 21', {
    body: valid ? message.body : '',
    icon: '/icon-192.png',
    data: { url },
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url = incidentUrl(event.notification.data?.url);
  if (!url) return;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const existing = windows.find(window => window.url === url);
    if (existing) await existing.focus();
    else await self.clients.openWindow(url);
  })());
});
