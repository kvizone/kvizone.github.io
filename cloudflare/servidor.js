// Servidor da PRISMO no Cloudflare. Os arquivos do site e do app saem direto, sem passar por aqui. Este código cuida de duas coisas:
// 1. a ponte: o que ainda mora no GitHub (jogos, portfólio) é buscado lá na hora. Jogo que passar para o Cloudflare deixa de usar a ponte sozinho.
// 2. o /api:
//   POST /api/entrar  { convite? }  abre a ficha da pessoa e, se ela veio por um link de amigo, conta o convite
//   POST /api/kit     { codigo }    troca um código de apoiador pelo kit (cada código vale uma vez)
//   POST /api/apagar               apaga a ficha quando a pessoa apaga a conta
// Quem chama precisa mandar a prova de login do Firebase (Authorization: Bearer ...). O banco é o D1 "prismo".
const PROJETO = 'prismo-jogos', CHAVE_WEB = 'AIzaSyCWDUfZ_1tgsIdJMxrP-di5BKiy0IPPHO0'; // chave pública do site, não é senha
export const PREMIOS = [3, 10, 20];          // quantos amigos para cada prêmio
const CONTA_NOVA = 24 * 3600e3;            // só vale convite de conta criada há menos de 1 dia
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const json = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
class Nao extends Error { constructor(status, motivo) { super(motivo); this.status = status; } }
const b64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const texto = (s) => JSON.parse(new TextDecoder().decode(b64(s)));
const sortear = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((x) => LETRAS[x % 32]).join('');

/* ===== prova de login: crachá assinado pelo Google ===== */
let chaves = null, valemAte = 0;
async function chaveDe(kid) {
  if (!chaves || Date.now() > valemAte || !chaves[kid]) {
    const r = await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'); if (!r.ok) throw new Nao(503, 'Tente de novo em instantes.');
    chaves = Object.fromEntries((await r.json()).keys.map((k) => [k.kid, k])); valemAte = Date.now() + 1000 * (+(r.headers.get('cache-control') || '').match(/max-age=(\d+)/)?.[1] || 3600);
  }
  return chaves[kid];
}
export async function quem(pedido) {
  const fora = new Nao(401, 'Entre na sua conta de novo.'), t = (pedido.headers.get('authorization') || '').replace(/^Bearer /, ''), p = t.split('.'); if (p.length !== 3) throw fora;
  let c, d; try { c = texto(p[0]); d = texto(p[1]); } catch { throw fora; }
  const agora = Date.now() / 1000;
  if (c.alg !== 'RS256' || d.aud !== PROJETO || d.iss !== 'https://securetoken.google.com/' + PROJETO || !(d.exp > agora) || !(d.iat < agora + 300) || !d.sub || typeof d.sub !== 'string' || d.firebase?.sign_in_provider === 'anonymous' || !d.email) throw fora;
  const k = await chaveDe(c.kid); if (!k) throw fora;
  const pub = await crypto.subtle.importKey('jwk', k, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  if (!await crypto.subtle.verify('RSASSA-PKCS1-v1_5', pub, b64(p[2]), new TextEncoder().encode(p[0] + '.' + p[1]))) throw fora;
  return { uid: d.sub, email: String(d.email).toLowerCase(), token: t };
}

/* ===== ficha ===== */
async function ficha(DB, uid) {
  const ja = await DB.prepare('SELECT codigo FROM pessoas WHERE uid = ?').bind(uid).first(); if (ja) return ja.codigo;
  for (let i = 0; i < 5; i++) { await DB.prepare('INSERT OR IGNORE INTO pessoas (uid, codigo, quando) VALUES (?, ?, ?)').bind(uid, sortear(6), Date.now()).run(); const r = await DB.prepare('SELECT codigo FROM pessoas WHERE uid = ?').bind(uid).first(); if (r) return r.codigo; }
  throw new Nao(500, 'Tente de novo em instantes.');
}
async function resumo(DB, uid) {
  const codigo = await ficha(DB, uid), [a, i] = await DB.batch([DB.prepare('SELECT COUNT(*) AS n FROM convites WHERE por = ?').bind(uid), DB.prepare('SELECT item FROM itens WHERE uid = ? ORDER BY quando').bind(uid)]);
  return { codigo, amigos: a.results[0].n, itens: i.results.map((x) => x.item), premios: PREMIOS };
}
// o mesmo e-mail não conta duas vezes, nem com ponto ou +qualquercoisa do Gmail. Guarda só a marca embaralhada, não o e-mail
async function marcaDe(DB, email) {
  let [n, d] = email.split('@'); n = n.split('+')[0]; if (d === 'googlemail.com') d = 'gmail.com'; if (d === 'gmail.com') n = n.replace(/\./g, '');
  await DB.prepare("INSERT OR IGNORE INTO ajustes (chave, valor) VALUES ('sal', ?)").bind(sortear(32)).run(); const sal = (await DB.prepare("SELECT valor FROM ajustes WHERE chave = 'sal'").first()).valor;
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(sal + '|' + n + '@' + d)); return [...new Uint8Array(h)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
// devolve 'contou', 'nao' (não vale, pode esquecer o código) ou 'depois' (falhou, tente na próxima)
async function convidar(DB, eu, codigo) {
  if (!/^[A-Z0-9]{6}$/.test(codigo)) return 'nao';
  const dono = await DB.prepare('SELECT uid FROM pessoas WHERE codigo = ?').bind(codigo).first(); if (!dono || dono.uid === eu.uid) return 'nao';
  if (await DB.prepare('SELECT 1 FROM convites WHERE uid = ?').bind(eu.uid).first()) return 'nao';
  let criada; try {
    const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + CHAVE_WEB, { method: 'POST', headers: { 'content-type': 'application/json', referer: 'https://www.prismo.space/' }, body: JSON.stringify({ idToken: eu.token }) });
    if (!r.ok) return 'depois'; criada = +(await r.json()).users?.[0]?.createdAt;
  } catch { return 'depois'; }
  if (!criada) return 'depois'; if (Date.now() - criada > CONTA_NOVA) return 'nao';
  const r = await DB.prepare('INSERT OR IGNORE INTO convites (uid, por, marca, quando) VALUES (?, ?, ?, ?)').bind(eu.uid, dono.uid, await marcaDe(DB, eu.email), Date.now()).run(); if (!r.meta.changes) return 'nao';
  const { n } = await DB.prepare('SELECT COUNT(*) AS n FROM convites WHERE por = ?').bind(dono.uid).first(), ganhos = PREMIOS.filter((q) => n >= q);
  if (ganhos.length) await DB.batch(ganhos.map((q) => DB.prepare('INSERT OR IGNORE INTO itens (uid, item, quando) VALUES (?, ?, ?)').bind(dono.uid, 'amigos-' + q, Date.now())));
  return 'contou';
}
async function kit(DB, eu, codigo) {
  codigo = codigo.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (codigo.length < 8 || codigo.length > 20) throw new Nao(400, 'Confira o código.');
  const k = await DB.prepare('SELECT item, uid FROM kits WHERE codigo = ?').bind(codigo).first(); if (!k) throw new Nao(404, 'Não achamos esse código. Confira as letras.');
  if (k.uid === eu.uid) return; if (k.uid) throw new Nao(409, 'Esse código já foi usado.');
  if (await DB.prepare('SELECT 1 FROM itens WHERE uid = ? AND item = ?').bind(eu.uid, k.item).first()) throw new Nao(409, 'Você já tem esse kit.');
  const r = await DB.prepare('UPDATE kits SET uid = ?, quando = ? WHERE codigo = ? AND uid IS NULL').bind(eu.uid, Date.now(), codigo).run(); if (!r.meta.changes) throw new Nao(409, 'Esse código já foi usado.');
  await DB.prepare('INSERT OR IGNORE INTO itens (uid, item, quando) VALUES (?, ?, ?)').bind(eu.uid, k.item, Date.now()).run();
}

/* ===== ponte com o GitHub ===== */
const NO_GITHUB = ['jogos', 'cat.robot', 'life-snake', 'mimica-v1', 'picking-panic', 'se_vira', 'wordmila', 'karla-vizone']; // repositórios que aparecem no site
const TIPOS = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json; charset=utf-8', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', avif: 'image/avif', ico: 'image/x-icon', mp3: 'audio/mpeg', ogg: 'audio/ogg', wav: 'audio/wav', m4a: 'audio/mp4', mp4: 'video/mp4', webm: 'video/webm', woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', otf: 'font/otf', glb: 'model/gltf-binary', gltf: 'model/gltf+json', wasm: 'application/wasm', pdf: 'application/pdf', txt: 'text/plain; charset=utf-8', xml: 'application/xml' };
const GUARDA = { cacheEverything: true, cacheTtlByStatus: { '200-299': 300, '300-399': 60, '400-499': 30, '500-599': 0 } }; // mudança no GitHub aparece em uns 5 minutos
let presoAte = 0; // enquanto o GitHub Pages usa o domínio prismo.space, ele devolve tudo para cá: aí a ponte lê o repositório direto
const pagina404 = () => new Response('<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PRISMO</title><style>@font-face{font-family:U;font-weight:800;src:url(/fonte/unbounded-latin-800-normal.woff2)}body{margin:0;min-height:100vh;display:grid;place-content:center;justify-items:center;text-align:center;padding:24px;box-sizing:border-box;background:#fff6e6;color:#171614;font:18px/1.4 system-ui,sans-serif}img{height:170px}h1{font:800 26px/1.2 U,sans-serif;margin:20px 0 22px}a{background:#0134a7;color:#fff;font-weight:600;text-decoration:none;padding:14px 32px;border-radius:12px}</style><img src="/entrada/p-gata.webp" alt=""><h1>Essa página não existe</h1><a href="/">Ir para o início</a></html>', { status: 404, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
async function ponte(pedido, u) {
  const teste = u.hostname.endsWith('.workers.dev'), partes = u.pathname.split('/'), repo = partes[1];
  const avulso = !NO_GITHUB.includes(repo); // orçamento e teste para cliente: link de uso único, que fica só no GitHub
  if ((avulso && teste) || partes.some((x) => x.startsWith('.') || /%2f|%5c/i.test(x))) return pagina404();
  if (pedido.method !== 'GET' && pedido.method !== 'HEAD') return new Response('', { status: 405 });
  if (partes.length === 2 && !avulso) return Response.redirect(u.origin + u.pathname + '/' + u.search, 301);
  const pede = new Headers(); for (const h of ['range', 'if-none-match', 'if-modified-since']) if (pedido.headers.has(h)) pede.set(h, pedido.headers.get(h));
  const buscar = (url) => fetch(url, { method: pedido.method, headers: pede, redirect: 'manual', cf: GUARDA });
  if (avulso) {
    // enquanto o GitHub Pages usa o domínio, o link kvizone.github.io/<pasta>/ é mandado para cá; aqui ele só passa direto para o GitHub
    const a = await buscar('https://www.prismo.space' + u.pathname).catch(() => null);
    if (a && a.status >= 300 && a.status < 400 && a.status !== 304) return Response.redirect(u.origin + new URL(a.headers.get('location') || '/', u.origin).pathname + u.search, 301);
    if (!a || (!a.ok && a.status !== 304 && a.status !== 416)) return pagina404();
    const h = new Headers(a.headers); h.set('x-robots-tag', 'noindex'); return new Response(a.body, { status: a.status, headers: h });
  }
  let r = null, caminho = u.pathname;
  if (Date.now() > presoAte) {
    r = await buscar('https://kvizone.github.io' + u.pathname).catch(() => null);
    if (r && r.status >= 300 && r.status < 400 && r.status !== 304) {
      const l = new URL(r.headers.get('location') || '/', 'https://kvizone.github.io');
      if (l.hostname === 'kvizone.github.io') return Response.redirect(u.origin + l.pathname + u.search, 301);
      presoAte = Date.now() + 300e3; r = null;
    } else if (r && r.status >= 500) r = null;
  }
  // o portfólio é montado pelo GitHub e não dá para ler direto do repositório: só existe no GitHub Pages. O servidor está ligado como rota, então este pedido passa direto para o GitHub, sem voltar para cá
  if (!r && repo === 'karla-vizone') r = await buscar('https://www.prismo.space' + u.pathname);
  if (!r) {
    const cru = (c) => buscar(`https://raw.githubusercontent.com/kvizone/${repo}/main/${c.split('/').slice(2).join('/')}`);
    if (caminho.endsWith('/')) caminho += 'index.html';
    r = await cru(caminho);
    if (r.status === 404 && !/\.[a-z0-9]+$/i.test(caminho)) {
      if ((await cru(caminho + '/index.html')).ok) return Response.redirect(u.origin + u.pathname + '/' + u.search, 301);
      caminho += '.html'; r = await cru(caminho);
    }
  }
  if (r.status === 404) return pagina404();
  if (!r.ok && r.status !== 304 && r.status !== 416) return new Response('Não deu para abrir agora. Tente de novo em instantes.', { status: 503, headers: { 'content-type': 'text/plain; charset=utf-8', 'retry-after': '10', 'cache-control': 'no-store' } });
  const h = new Headers({ 'cache-control': 'public, max-age=300', 'content-type': TIPOS[caminho.endsWith('/') ? 'html' : caminho.split('.').pop().toLowerCase()] || r.headers.get('content-type') || 'application/octet-stream' });
  for (const k of ['etag', 'last-modified', 'content-range', 'accept-ranges']) if (r.headers.has(k)) h.set(k, r.headers.get(k));
  if (teste) h.set('x-robots-tag', 'noindex');
  // no endereço de teste, o convite do Stop também precisa funcionar
  if (teste && u.pathname === '/jogos/stop/jogo.js' && r.status === 200 && pedido.method === 'GET') { h.delete('etag'); return new Response((await r.text()).replace('/prismo\\.space$/', '/prismo\\.space$|workers\\.dev$/'), { headers: h }); }
  return new Response(r.body, { status: r.status, headers: h });
}

export default {
  async fetch(pedido, env) {
    const u = new URL(pedido.url);
    if (!u.pathname.startsWith('/api/')) return ponte(pedido, u);
    try {
      if (pedido.method !== 'POST') throw new Nao(405, 'Use POST.');
      const eu = await quem(pedido), t = await pedido.text(); if (t.length > 1000) throw new Nao(413, 'Grande demais.');
      let c = {}; try { c = JSON.parse(t || '{}') || {}; } catch { throw new Nao(400, 'Pedido inválido.'); }
      if (u.pathname === '/api/entrar') { const convite = c.convite ? await convidar(env.DB, eu, String(c.convite)) : null; return json({ ...await resumo(env.DB, eu.uid), convite }); }
      if (u.pathname === '/api/kit') { await ficha(env.DB, eu.uid); await kit(env.DB, eu, String(c.codigo || '')); return json(await resumo(env.DB, eu.uid)); }
      if (u.pathname === '/api/apagar') {
        // o convite continua contando para o amigo, mas sem ligação com a conta apagada
        await env.DB.batch([env.DB.prepare('DELETE FROM pessoas WHERE uid = ?').bind(eu.uid), env.DB.prepare('DELETE FROM itens WHERE uid = ?').bind(eu.uid), env.DB.prepare('UPDATE convites SET uid = ? WHERE uid = ?').bind('apagada-' + sortear(12), eu.uid), env.DB.prepare("UPDATE kits SET uid = 'apagada' WHERE uid = ?").bind(eu.uid)]);
        return json({ ok: true });
      }
      throw new Nao(404, 'Não existe.');
    } catch (e) { if (!(e instanceof Nao)) console.error(e); return json({ erro: e instanceof Nao ? e.message : 'Não deu certo agora. Tente de novo.' }, e.status || 500); }
  },
};
