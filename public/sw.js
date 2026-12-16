// Minimal service worker: makes the app installable. No caching — data must always be fresh,
// and Cloudflare Access must see every request.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
