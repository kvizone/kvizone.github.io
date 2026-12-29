// Aplicativo PRISMO: guarda as telas para abrir rápido e aguentar internet ruim.
// Sempre tenta a versão nova primeiro; a guardada só entra se a internet falhar.
const CAIXA = 'prismo-app-3';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('prismo-app-') && x !== CAIXA).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  const fixo = u.hostname === 'www.gstatic.com' || /\.(woff2|webp|png|svg)$/.test(u.pathname) && u.origin === location.origin;
  if (!fixo && u.origin !== location.origin) return;
  // guarda a versão nova e joga fora as antigas do mesmo arquivo (as que só mudam no ?v=), para nunca abrir uma velha sem internet
  const guardar = (x) => { if (x.status === 200) { const c = x.clone(); caches.open(CAIXA).then(async (b) => { await b.put(r, c); for (const k of await b.keys(r, { ignoreSearch: true })) if (k.url !== r.url) await b.delete(k); }).catch(() => {}); } return x; };
  const qualquer = () => caches.match(r).then((x) => x || caches.match(r, { ignoreSearch: true })).then((x) => x || Response.error());
  if (fixo) { e.respondWith(caches.match(r).then((x) => { const novo = fetch(r).then(guardar); if (x) { novo.catch(() => {}); return x; } return novo.catch(qualquer); })); return; }
  e.respondWith(fetch(r).then(guardar).catch(qualquer));
});
