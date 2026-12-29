// Imagens: responde do cache e atualiza em segundo plano.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // SDK do Firebase (URL com versão, nunca muda): cache primeiro.
  if (url.origin === 'https://www.gstatic.com' && url.pathname.startsWith('/firebasejs/')) {
    e.respondWith(caches.open('sdk-v1').then(async c => {
      const salvo = await c.match(e.request);
      if (salvo) return salvo;
      const r = await fetch(e.request);
      if (r.ok) c.put(e.request, r.clone());
      return r;
    }));
    return;
  }
  if (e.request.method !== 'GET' || url.origin !== location.origin || !url.pathname.includes('/img/')) return;
  const cache = caches.open('img-v1');
  const rede = cache.then(c => fetch(e.request).then(async r => {
    if (r.ok) await c.put(e.request, r.clone());
    return r;
  }));
  e.respondWith(cache.then(c => c.match(e.request)).then(salvo => salvo || rede));
  e.waitUntil(rede.catch(() => {}));
});
