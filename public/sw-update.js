// Versions that can ask the player before updating create this cache. Older ones cannot send the
// "go ahead" message, so the new version has to take over by itself or it would never start.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.has('update-prompt').then((canAsk) => (canAsk ? undefined : self.skipWaiting())),
  );
});

// "Your move" alerts for live games with a friend
const showAlert = async () => {
  const pages = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  for (const page of pages) page.postMessage({ type: 'LIVE_ALERT' });
  if (pages.some((page) => page.visibilityState === 'visible')) return;
  await self.registration.showNotification('Arcane Gambit', {
    body: 'Your friend is waiting for you in your live game.',
    icon: 'pwa-192x192.png',
    tag: 'live-game',
    renotify: true,
  });
};
self.addEventListener('push', (event) => event.waitUntil(showAlert()));
self.addEventListener('message', (event) => {
  if (event.data?.type === 'LIVE_ALERT') event.waitUntil(showAlert());
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((pages) => {
      const page = pages.find((p) => p.url.startsWith(self.registration.scope));
      if (!page) return self.clients.openWindow(`${self.registration.scope}#rejoin`);
      page.postMessage({ type: 'LIVE_OPEN' });
      return page.focus();
    }),
  );
});
