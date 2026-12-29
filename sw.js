// Imagens: responde do cache e atualiza em segundo plano.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || !url.pathname.includes('/img/')) return;
  const cache = caches.open('img-v1');
  const rede = cache.then(c => fetch(e.request).then(async r => {
    if (r.ok) await c.put(e.request, r.clone());
    return r;
  }));
  e.respondWith(cache.then(c => c.match(e.request)).then(salvo => salvo || rede));
  e.waitUntil(rede.catch(() => {}));
});
