"use strict";

// Online immer die neueste Testseite, ohne Netz die zuletzt geladene.
const store = "dreamdrops-test-" + self.registration.scope;
// Die Speicher der früheren Seite unter dieser Adresse. Ohne das Aufräumen zeigten Handys weiter die alte Fassung.
const earlier = ["dreamdrops-", "waterdrops-"].map(name => name + self.registration.scope + "-");

self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event => event.waitUntil((async () => {
  const old = (await caches.keys()).filter(key => earlier.some(name => key.startsWith(name)));
  await Promise.all(old.map(key => caches.delete(key)));
  await self.clients.claim();
  if (old.length) for (const page of await self.clients.matchAll({ type: "window" })) page.navigate(page.url).catch(() => {});
})()));
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET" || !event.request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const saved = await caches.open(store);
    const answer = await fetch(event.request, { cache: "no-cache" }).catch(() => null);
    if (answer?.ok) {
      event.waitUntil(saved.put(event.request, answer.clone()));
      return answer;
    }
    return await saved.match(event.request, { ignoreSearch: true }) || answer || Response.error();
  })());
});
