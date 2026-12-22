// Versions that can ask the player before updating create this cache. Older ones cannot send the
// "go ahead" message, so the new version has to take over by itself or it would never start.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.has('update-prompt').then((canAsk) => (canAsk ? undefined : self.skipWaiting())),
  );
});
