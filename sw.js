'use strict';
// MathPath Service Worker：只負責系統通知（Web Push），不攔截／快取頁面請求。
// 學生允許通知後，即使網頁關掉，伺服器推送的作業提醒也會由這裡顯示。
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('push', event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (_) { data = {}; }
  const title = data.title || 'MathPath';
  const body = data.body || '你有新的作業提醒。';
  event.waitUntil(self.registration.showNotification(title, {
    body,
    tag: 'mathpath-push',
    renotify: true,
    data: { url: data.url || '/' }
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const client of list) {
      if (client.url.indexOf(self.location.origin) === 0 && 'focus' in client) {
        client.navigate(url);
        return client.focus();
      }
    }
    return self.clients.openWindow(url);
  }));
});
