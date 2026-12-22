// Retired service worker.
// The theme's precache worker kept serving stale pages and styles after updates.
// This version clears every cache it created, unregisters itself, and reloads open tabs
// so visitors always get the live site from the network.
self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    const keys = await caches.keys();
    await Promise.all(keys.map(function (key) { return caches.delete(key); }));
    await self.registration.unregister();
    const clients = await self.clients.matchAll({ type: 'window' });
    clients.forEach(function (client) { client.navigate(client.url); });
  })());
});
