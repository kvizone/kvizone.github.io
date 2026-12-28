// Aplicativo PRISMO: guarda as telas para abrir rápido e aguentar internet ruim.
// Sempre tenta a versão nova primeiro; a guardada só entra se a internet falhar.
const CAIXA = 'prismo-app-2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('prismo-app-') && x !== CAIXA).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  const fixo = u.hostname === 'www.gstatic.com' || /\.(woff2|webp|png|svg)$/.test(u.pathname) && u.origin === location.origin;
  if (!fixo && u.origin !== location.origin) return;
  const guardar = (x) => { if (x.ok) { const c = x.clone(); caches.open(CAIXA).then((b) => b.put(r, c)); } return x; };
  if (fixo) { e.respondWith(caches.match(r).then((x) => { const novo = fetch(r).then(guardar); if (x) { novo.catch(() => {}); return x; } return novo; })); return; }
  e.respondWith(fetch(r).then(guardar).catch(() => caches.match(r, { ignoreSearch: true }).then((x) => x || Response.error())));
});
