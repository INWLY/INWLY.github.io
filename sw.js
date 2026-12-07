// The site no longer uses a service worker. The previous one served cached
// pages before fetching updates, so returning visitors could see an old version.
// Browsers that still have it installed will fetch this file, clear its caches,
// unregister it, and reload open tabs from the network.
self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
    event.waitUntil((async () => {
        const keys = await caches.keys();
        await Promise.all(keys.map((key) => caches.delete(key)));
        await self.registration.unregister();
        const clients = await self.clients.matchAll({ type: "window" });
        clients.forEach((client) => client.navigate(client.url));
    })());
});
