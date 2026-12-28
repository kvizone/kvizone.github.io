// Aplicativo PRISMO.
// Conta, bichinhos e ranking são os mesmos do site (banco prismo-jogos, em /jogos/maquina/banco.js).
// A lista de jogos sai da página principal do site e a dos minijogos sai da Easy Prismy: jogo novo lá aparece aqui sozinho.
// Para testar sem mexer no banco de verdade: /app/?demo
import { abrirBanco, Recusa, TIPOS_VALIDOS, NOMES, BICHARADA, chaveNome } from '/jogos/maquina/banco.js?v=28';
import { imgBichinho, corAvatar, avatarDe } from '/jogos/maquina/conta.js?v=28';

const DEMO = new URLSearchParams(location.search).has('demo');
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const app = $('#app'), jan = $('#jan');
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const ler = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sem espaço */ } };
const bonito = (n) => n.toLowerCase().replace(/(^|\s)\S/g, (l) => l.toUpperCase());
const diaAgora = () => Math.floor((Date.now() - 10800000) / 86400000), isoDia = (d) => new Date(d * 86400000).toISOString().slice(0, 10);
const relogio = (s) => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); };
const WHATS = 'https://wa.me/5548988715330?text=';

/* ================= desenhos ================= */
const IC = {
  casa: '<path d="M4 11.500 12 5l8 6.500V20h-5.500v-5h-5v5H4z"/>', taca: '<path d="M7 4h10v6a5 5 0 0 1-10 0z"/><path d="M7 6H3.500c0 3.500 1.500 5 4 5M17 6h3.500c0 3.500-1.500 5-4 5M12 15v4M8.500 20h7" fill="none"/>',
  eu: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c0-9 15-9 15 0z"/>', olho: '<path d="M2.500 12c4.500-8 14.500-8 19 0-4.500 8-14.500 8-19 0z" fill="none"/><circle cx="12" cy="12" r="2.600"/>',
  baixo: '<path d="m6 9.500 6 6 6-6" fill="none"/>', ok: '<path d="m5.500 12.500 4.500 4.500 9-10" fill="none"/>', x: '<path d="M6 6l12 12M18 6 6 18" fill="none"/>',
};
const I = (k) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
const VOLTA = '<svg width="14" height="24" viewBox="0 0 16 26" aria-hidden="true"><path d="M13 3L3 13l10 10" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const LAPIS = `<svg class="lapis" viewBox="0 0 60 170"><g transform="rotate(10 30 85)"><path d="M14 18a8 8 0 0 1 8-8h16a8 8 0 0 1 8 8v14H14z" fill="#f8135b"/><path d="M14 32h32v10H14z" fill="#171614"/><path d="M14 42h32v80l-5 6-5.500-6-5.500 6-5.500-6-5.500 6-5-6z" fill="#ffb11f"/><path d="m14 122 5 6 5.500-6 5.500 6 5.500-6 5.500 6 5-6-11 30H25z" fill="#fff6e6"/><path d="M25 152h10l-5 13z" fill="#0134a7" stroke="#0134a7" stroke-width="3" stroke-linejoin="round"/><ellipse cx="24" cy="76" rx="3.200" ry="5.800"/><ellipse cx="37" cy="76" rx="3.200" ry="5.800"/></g></svg>`;
const ESTRELA = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#ffb11f"/><path d="m12 5 2.100 4.500 4.900.6-3.600 3.400 1 4.900-4.400-2.500-4.400 2.500 1-4.900L5 10.100l4.900-.6z" fill="#171614"/></svg>';
const LOGO = '<img class="logo" src="/prismo-logo.svg" alt="PRISMO">';
const nav = (qual) => `<nav class="nav" aria-label="Principal">${[['inicio', 'casa', 'Início'], ['ranking', 'taca', 'Ranking'], ['perfil', 'eu', 'Perfil']].map(([t, i, n]) => `<button data-ir="${t}" class="${t === qual ? 'on' : ''}" ${t === qual ? 'aria-current="page"' : ''}>${I(i)}<em>${n}</em></button>`).join('')}</nav>`;
const topoDir = () => `<span class="dir"><span class="ficha" role="img" aria-label="${estrelas()} estrelas">${ESTRELA}${estrelas()}</span><button class="av" data-ir="perfil" aria-label="Perfil" style="background:${corAvatar(avatarDe(eu))}"><img src="${imgBichinho(avatarDe(eu))}" alt=""></button></span>`;
const cab = (t, volta = true) => `<header class="cbp">${volta ? `<button class="vt" data-voltar aria-label="Voltar">${VOLTA}</button>` : ''}<h1>${t}</h1>${topoDir()}</header>`;

// recorte das capas (as artes são deitadas e têm o nome do jogo escrito): [posição, tamanho]
const CORTE = { 'Xeque Miau': ['50% 50%'], Gatinete: ['100% 45%', '142%'], Tetris: ['100% 100%', '145%'], 'Torre de Lanche': ['42% 50%'], 'Wobble Pad': ['45% 50%'], Tacada: ['100% 78%', '150%'], 'Flap Burger': ['38% 50%'], Miaudoku: ['70% 50%'], 'Campo Minado': ['55% 50%'], 'Campo Miado': ['100% 50%'], 'Cat Robot': ['76% 50%'], 'Picking Panic': ['40% 50%'], 'Life Snake': ['88% 50%'], Flechinha: ['25% 50%'], 'Perdidos no Espaço': ['80% 50%'] };
const capa = (j, inteira) => { const [p, t] = inteira ? ['50% 50%'] : CORTE[j.nome] || ['50% 50%']; return `<span class="capa" style="background-image:url('${esc(j.img)}');background-position:${p}${t ? ';background-size:auto ' + t : ''}"></span>`; };

/* ================= conteúdo que vem do site ================= */
let JOGOS = [], EASY = { dia: [], livre: [] }, HORO = null;
const dentro = (h) => { const u = new URL(h, location.origin); return u.hostname.endsWith('prismo.space') ? u.pathname + u.search : u.origin === location.origin ? u.pathname + u.search : u.href; };
const svgDe = (li) => { const s = li.querySelector('svg.arte'); s.setAttribute('preserveAspectRatio', 'xMidYMid slice'); return s.outerHTML; };
async function pagina(url) { const r = await fetch(url); if (!r.ok) throw new Error(url); return r.text(); }
async function buscarConteudo() {
  const [site, ez] = await Promise.all([pagina('/'), pagina('/jogos/easy-prismy/')]), P = new DOMParser(), a = P.parseFromString(site, 'text/html'), b = P.parseFromString(ez, 'text/html');
  const jogos = $$('.grade .jogo', a).map((c) => { const h = $('h3', c), tag = $('.tag', h)?.textContent.trim() || ''; $('.tag', h)?.remove(); return { nome: h.textContent.trim(), url: dentro(c.getAttribute('href')), img: '/' + $('img', c).getAttribute('src').replace(/^\//, ''), novo: !!$('.novo', c), tag }; });
  const eDia = $$('.dia li[data-jogo]', b).map((li) => ({ id: li.dataset.jogo, nome: $('h3', li).textContent.trim(), url: '/jogos/' + li.dataset.jogo + '/', arte: svgDe(li) }));
  const eLivre = $$('.livre li.box', b).map((li) => ({ nome: $('h3', li).textContent.trim(), url: new URL($('h3 a', li).getAttribute('href'), location.origin + '/jogos/easy-prismy/').href.replace(location.origin, ''), arte: svgDe(li) }));
  if (jogos.length) JOGOS = jogos; if (eLivre.length) EASY = { dia: eDia, livre: eLivre };
  const s = site, i = s.indexOf('const HOROSCOPO = {'), f = s.indexOf('(() => {', i);
  let H = null; try { H = new Function(s.slice(i, f) + '; return { H: HOROSCOPO, E: HORO_ESPECIAIS };')(); H.E = H.E.map(({ deco, rata, ...x }) => x); } catch (e) { console.warn('horóscopo', e); }
  if (H) HORO = H;
  guardar('app-prismo-conteudo', { JOGOS, EASY, HORO });
}

/* ================= conta, estrelas e medalhas ================= */
let B = null, conta = null, eu = null, cad = {}, semBanco = false; // semBanco: as regras novas ainda não estão no Firebase
const logado = () => !!conta && !conta.anonima;
const CH = () => 'app-prismo-' + (conta?.uid || '');
const unir = (a, b) => [...new Set([...(a || []), ...(b || [])])];
const estrelas = () => (cad.dias || []).length;
async function carregarCadastro() {
  cad = ler(CH()) || {}; let la = null; semBanco = false;
  try { la = await prazo(B.lerCadastro(), 7000); } catch (e) { semBanco = true; console.warn('cadastro', e?.code || e); }
  if (la) { const { quando, ...x } = la; cad = { ...cad, ...x, dias: unir(cad.dias, x.dias), medalhas: unir(cad.medalhas, x.medalhas) }; }
  juntarDias(); if (!semBanco && cad.falta) salvarCadastro();
}
const prazo = (p, ms) => Promise.race([p, new Promise((_, n) => setTimeout(() => n(new Error('demorou')), ms))]);
async function salvarCadastro(novo = {}) {
  Object.assign(cad, novo); cad.falta = true; guardar(CH(), cad); const { falta, ...d } = JSON.parse(JSON.stringify(cad));
  try { await prazo(B.gravarCadastro(d), 8000); cad.falta = false; guardar(CH(), cad); semBanco = false; } catch (e) { semBanco = true; console.warn('cadastro', e?.code || e); }
}
// 1 estrela para cada dia de desafio
function juntarDias() {
  // a presença fica no aparelho: só vale para quem está logado agora
  const dono = localStorage.getItem('app-prismo-dono'); if (dono && dono !== conta.uid) { try { localStorage.removeItem('easy-prismy-presenca'); Object.values(EASY_PRISMY.diarios).forEach((k) => localStorage.removeItem(k)); } catch { /* ignora */ } }
  try { localStorage.setItem('app-prismo-dono', conta.uid); } catch { /* ignora */ }
  EASY_PRISMY.anotar(); const antes = estrelas(); cad.dias = unir(cad.dias, EASY_PRISMY.presenca()).sort((a, b) => a - b);
  guardar('easy-prismy-presenca', cad.dias.slice(-60)); return cad.dias.length > antes;
}
const pelucias = () => Object.keys(eu?.colecao || {}).filter((k) => eu.colecao[k] > 0);
const NATAL = (t) => t.endsWith('_natal'), turma = () => TIPOS_VALIDOS.filter((t) => !BICHARADA.includes(t) && (!NATAL(t) || eu?.colecao?.[t] > 0));
function sequencia() { let m = 0, a = 0, ant = -9; for (const d of cad.dias || []) { a = d === ant + 1 ? a + 1 : 1; ant = d; m = Math.max(m, a); } return m; }
const MEDALHAS = [
  ['desafio', 'Primeiro desafio', 'estrela', '#ffb11f', () => estrelas() > 0], ['sete', '7 dias seguidos', 'quad', '#53d37e', () => sequencia() >= 7], ['top3', 'Top 3 no ranking', 'coroa', '#f8135b'],
  ['karaoke', 'Cantou no karaokê', 'bola', '#8fb4ff'], ['gata', 'Ganhou da gata', 'tri', '#0134a7'], ['trinta', '30 dias seguidos', 'quad', '#ff472f', () => sequencia() >= 30],
  ['primeiro', '1º lugar', 'coroa', '#ffb11f'], ['turma', 'Turma completa', 'bola', '#53d37e', () => !!eu && TIPOS_VALIDOS.every((t) => BICHARADA.includes(t) || NATAL(t) || eu.colecao?.[t] > 0)], ['bicharada', 'Bicharada completa', 'estrela', '#f8135b', () => !!eu && BICHARADA.every((t) => eu.colecao?.[t] > 0)],
];
function ganhar(...ids) {
  const tem = new Set(cad.medalhas || []), novas = ids.filter((i) => !tem.has(i)); if (!novas.length || !logado()) return;
  cad.medalhas = unir(cad.medalhas, novas); salvarCadastro(); avisar('Medalha nova: ' + MEDALHAS.find((m) => m[0] === novas[0])[1]);
}
const conferirMedalhas = () => logado() && ganhar(...MEDALHAS.filter((m) => m[4]?.()).map((m) => m[0]));

/* ================= avisos e janelas ================= */
let tAviso = 0;
function avisar(t) { const e = $('#ti'); e.textContent = t; e.classList.add('on'); clearTimeout(tAviso); tAviso = setTimeout(() => e.classList.remove('on'), 3200); }
function janela(html) { jan.innerHTML = html; if (!jan.open) { jan.showModal(); history.pushState({ jan: 1 }, ''); } }
const fecharJanela = () => { if (jan.open) { jan.close(); if (history.state?.jan) history.back(); } };
jan.addEventListener('cancel', (e) => { e.preventDefault(); fecharJanela(); });
jan.addEventListener('click', (e) => { if (e.target === jan) fecharJanela(); });

/* ================= telas ================= */
let tela = '', aba = 'jogos', filtro = 'todos', abaCol = 'bichinhos', jogoRank = 0, nivel = 'facil', signo = null;
const CLARO = '#fff6e6', FUNDO = { entrar: '#8fb4ff', esqueci: '#8fb4ff', c1: '#8fb4ff', c2: '#8fb4ff', c3: '#8fb4ff', desafio: '#8fb4ff', horoscopo: '#24135c' };
const RAIZES = ['inicio', 'ranking', 'perfil', 'entrar'];
function ir(t, novo = true) {
  if (novo && t !== tela) RAIZES.includes(t) && t !== 'inicio' && tela !== 'entrar' && t !== 'entrar' || !RAIZES.includes(t) ? history.pushState({ t }, '') : history.replaceState({ t }, '');
  tela = t; pintar(true);
}
function pintar(topo) {
  const antes = $('.pagina, .corpo', app), y = topo ? 0 : antes?.scrollTop || 0;
  app.innerHTML = TELAS[tela](); $('.tela', app).classList.add('on');
  const r = $('.pagina, .corpo', app); if (r) r.scrollTop = y;
  $('meta[name=theme-color]').content = FUNDO[tela] || CLARO; document.body.style.background = FUNDO[tela] || CLARO; DEPOIS[tela]?.();
}
addEventListener('popstate', (e) => {
  if (jan.open) { jan.close(); return; }
  if ($('#jogo')) { fecharJogo(false); return; }
  const t = e.state?.t || (logado() ? 'inicio' : 'entrar'); tela = logado() === ['entrar', 'esqueci', 'c1', 'c2', 'c3'].includes(t) && !completando ? (logado() ? 'inicio' : 'entrar') : t; pintar(true);
});

const TURMA = '<div class="turma">' + ['capivara', 'capuz', 'sapo', 'pitu', 'madame', 'gata'].map((n, i) => `<img class="p${i}" src="${imgBichinho(n)}" alt="">`).join('') + '</div>';
const arteE = `<div class="arte-e">${LOGO}${TURMA}</div>`;
const campo = (id, r, x = '', t = 'text') => `<label class="c"><span>${r}</span><span class="cx"><input id="${id}" type="${t}" ${x}>${t === 'password' ? `<button type="button" data-olho="${id}" aria-label="Mostrar senha">${I('olho')}</button>` : ''}</span></label>`;
const passo = (n) => `<div class="cb"><button type="button" class="vt" data-voltar aria-label="Voltar">${VOLTA}</button><div class="pg" role="img" aria-label="Passo ${n} de 3">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div></div>`;
const form = (id, dentro, cadastro) => `<section class="tela entra ${cadastro ? 'cad' : ''}">${arteE}<form class="form" id="f-${id}" novalidate>${dentro}</form></section>`;
let instalar = null; const instalado = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); instalar = e; if (['inicio', 'perfil'].includes(tela)) pintar(); else faixaNoLogin(); });
addEventListener('appinstalled', () => { instalar = null; if (['inicio', 'perfil'].includes(tela)) pintar(); else faixaNoLogin(); });
// no login a faixa entra sem redesenhar a tela, para não apagar o que a pessoa já escreveu
function faixaNoLogin() { const f = $('#f-entrar'); if (!f) return; $('.inst', f)?.remove(); f.insertAdjacentHTML('afterbegin', faixaInstalar()); }
const faixaInstalar = () => (instalar && !instalado ? '<div class="inst"><span>Instale o app</span><button type="button" class="bt pt" data-f="instalar">Instalar</button></div>' : '');

const novo = {}; let completando = false; // dados do cadastro em andamento
const TERMOS = '2026-12-28';
const jogosDoFiltro = () => JOGOS.filter((j) => filtro === 'todos' || (filtro === '1' ? /^1/.test(j.tag) : filtro === '2' ? /2/.test(j.tag) : /grupo/i.test(j.tag)));
const cardJogo = (j) => `<button class="m" data-jogar="${esc(j.url)}">${j.arte || capa(j)}<b>${esc(j.nome)}</b></button>`;
const bolha = (t, img, cor, k, x) => `<button class="s" ${x}><i style="background:${cor}"><img class="${k}" src="${img}" alt=""></i><em>${t}</em></button>`;

const TELAS = {
  entrar: () => form('entrar', `<h1>Bora jogar?</h1>${campo('email', 'E-mail', 'autocomplete="email" inputmode="email" autocapitalize="none"', 'email')}${campo('senha', 'Senha', 'autocomplete="current-password"', 'password')}<button type="button" class="esq" data-ir="esqueci">Esqueci a senha</button><p class="erro" role="alert"></p><button class="bt az">Entrar</button><button type="button" class="bt cl" data-ir="c1">Criar conta</button>`),
  esqueci: () => form('esqueci', `<div class="cb"><button type="button" class="vt" data-voltar aria-label="Voltar">${VOLTA}</button></div><h1>Nova senha</h1>${campo('email', 'E-mail', 'autocomplete="email" inputmode="email" autocapitalize="none"', 'email')}<p class="erro" role="alert"></p><button class="bt az">Enviar link</button>`, true),
  c1: () => form('c1', `${passo(1)}<h1>${completando ? 'Complete sua conta' : 'Crie sua conta'}</h1>${campo('nome', 'Nome', 'autocomplete="given-name" maxlength="40" autocapitalize="words"')}${campo('sobrenome', 'Sobrenome', 'autocomplete="family-name" maxlength="60" autocapitalize="words"')}${campo('apelido', 'Apelido', 'autocomplete="nickname" maxlength="12" placeholder="Aparece no ranking"')}<p class="erro" role="alert"></p><button class="bt az">Continuar</button>`, true),
  c2: () => form('c2', `${passo(2)}<h1>Seu contato</h1>${completando ? '' : campo('email', 'E-mail', 'autocomplete="email" inputmode="email" autocapitalize="none"', 'email')}${campo('whatsapp', 'WhatsApp (opcional)', 'autocomplete="tel" inputmode="tel" maxlength="20" placeholder="(41) 90000-0000"', 'tel')}${completando ? '' : campo('senha', 'Senha', 'autocomplete="new-password" placeholder="6 caracteres ou mais"', 'password')}<p class="erro" role="alert"></p><button class="bt az">Continuar</button>`, true),
  c3: () => form('c3', `${passo(3)}<h1>Onde você joga?</h1><label class="c"><span>País</span><span class="cx"><select id="pais" autocomplete="country-name"></select>${I('baixo')}</span></label><label class="c"><span>Estado</span><span class="cx" id="cx-estado"></span></label><label class="c"><span>Cidade</span><span class="cx" id="cx-cidade"></span></label><label class="tm"><input type="checkbox" id="aceito"><i>${I('ok')}</i><span>Li e aceito os <a href="termos.html" data-doc>termos de uso</a> e a <a href="privacidade.html" data-doc>política de privacidade</a></span></label><p class="erro" role="alert"></p><button class="bt az">${completando ? 'Salvar' : 'Criar conta'}</button>`, true),

  inicio: () => {
    const l = jogosDoFiltro(), d = l[0], feitos = EASY.dia.filter((j) => feito(j.id)).length;
    return `<section id="inicio" class="tela">${nav('inicio')}<div class="corpo"><header class="top">${LOGO}<div class="sto">${bolha('Karaokê', '/karaoke/img/gata.webp', '#53d37e', 'g', 'data-jogar="/karaoke/"')}${bolha('Máquina', '/img/maquina.webp', '#8fb4ff', 'q', 'data-jogar="/jogos/maquina/?embed"')}${bolha('Horóscopo', imgBichinho('madame'), '#24135c', '', 'data-ir="horoscopo"')}${bolha('Coleção', imgBichinho('pitu'), '#ffb11f', '', 'data-ir="colecao"')}</div>${topoDir()}</header>${faixaInstalar()}
    <div class="ctl"><div class="seg" role="group" aria-label="O que jogar"><button data-aba="jogos" class="${aba === 'jogos' ? 'on' : ''}" aria-pressed="${aba === 'jogos'}">Jogos</button><button data-aba="easy" class="${aba === 'easy' ? 'on' : ''}" aria-pressed="${aba === 'easy'}">Easy Prismy</button></div>${aba === 'jogos' ? `<div class="fil" role="group" aria-label="Filtrar por jogadores">${[['todos', 'Todos'], ['1', '1 player'], ['2', '2 players'], ['g', 'Em grupo']].map(([k, n]) => `<button data-fil="${k}" class="${filtro === k ? 'on' : ''}" aria-pressed="${filtro === k}">${n}</button>`).join('')}</div>` : ''}</div>
    ${aba === 'jogos' ? `<div class="aba">${d ? `<button class="gd" data-jogar="${esc(d.url)}">${capa(d, true)}${d.novo ? '<span class="nv">Novo</span>' : ''}<span><h3>${esc(d.nome)}</h3><span class="bt am">Jogar</span></span></button>` : ''}${l.slice(1).map(cardJogo).join('')}</div>`
    : `<div class="aba so-e"><button class="dd" data-ir="desafio"><h2>Desafio<br>do dia</h2><span class="bt pt">${feitos === EASY.dia.length ? 'Completo!' : feitos ? 'Continuar' : 'Jogar'}</span>${LAPIS}<span class="leq">${EASY.dia.map((j, i) => `<div class="q${i}">${j.arte}</div>`).join('')}</span></button><h3 class="jv">Jogue à vontade</h3>${EASY.livre.map(cardJogo).join('')}</div>`}</div></section>`;
  },
  desafio: () => {
    const h = diaAgora(), foi = new Set(cad.dias || []), X = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 7l22 19" stroke="#0134a7" stroke-width="4" stroke-linecap="round"/><path d="M26 5L6 27" stroke="#0134a7" stroke-width="4" stroke-linecap="round"/></svg>';
    const cal = [6, 5, 4, 3, 2, 1, 0].map((k) => { const d = h - k, x = foi.has(d); return `<span class="${k ? '' : 'hj'} ${x ? 'x' : ''}"><em>${'STQQSSD'[(d + 3) % 7]}</em><b>${new Date(d * 864e5).getUTCDate()}${x ? X : ''}</b></span>`; }).join('');
    const prox = EASY.dia.find((j) => !acabou(j.id)), algum = EASY.dia.some((j) => EASY_PRISMY.partida(j.id)?.dia === h);
    return `<section id="desafio" class="tela casca"><div class="pagina"><header class="cbp"><button class="vt" data-voltar aria-label="Voltar">${VOLTA}</button><h1>Desafio do dia</h1></header><div class="cal">${cal}</div><div class="tr">${EASY.dia.map((j, i) => { const p = EASY_PRISMY.partida(j.id), hj = p?.dia === h && p.fim; return `<button class="tj" data-jogar="${j.url}"><b>${i + 1}</b>${j.arte}<div><h3>${esc(j.nome)}</h3>${hj ? `<span class="bt ok">${p.desistiu ? 'Desistiu' : relogio(p.seg)}</span>` : ''}</div></button>`; }).join('')}</div>${prox ? `<button class="bt pt bg" data-jogar="${prox.url}">${algum ? 'Continuar' : 'Começar'}</button>` : ''}</div></section>`;
  },
  colecao: () => {
    const abas = [['bichinhos', 'Bichinhos'], ['roupas', 'Roupas'], ['medalhas', 'Medalhas']], tit = (t, a, b) => `<div class="tt"><h2>${t}</h2><em>${a} de ${b}</em></div>`;
    const bi = (t) => { const n = eu?.colecao?.[t] || 0; return `<div class="bi ${n ? '' : 'nao'}"><img src="${imgBichinho(t)}" alt="" loading="lazy">${n > 1 ? `<span class="vz2">${n}x</span>` : ''}<b>${n ? NOMES[t] : '?'}</b></div>`; };
    const grupo = (t, l) => tit(t, l.filter((k) => eu?.colecao?.[k] > 0).length, l.length) + `<div class="g3">${l.map(bi).join('')}</div>`;
    const a = avatarDe(eu), tem = new Set(cad.medalhas || []);
    const corpo = abaCol === 'bichinhos' ? grupo('Turma da máquina', turma()) + grupo('Bicharada', BICHARADA)
      : abaCol === 'roupas' ? `<div class="ves" style="background:${corAvatar(a)}"><img src="${imgBichinho(a)}" alt=""></div>${tit('Roupas', 0, 5)}<div class="g3">${'<div class="ro nao"><i>?</i><b>?</b></div>'.repeat(5)}</div>`
      : tit('Medalhas', MEDALHAS.filter((m) => tem.has(m[0])).length, MEDALHAS.length) + `<div class="g3 gm">${MEDALHAS.map((m) => medalha(m, tem.has(m[0]))).join('')}</div>`;
    return `<section class="tela casca">${nav('inicio')}<div class="pagina">${cab('Coleção')}<div class="seg tri" role="group" aria-label="Coleção">${abas.map(([k, n]) => `<button data-col="${k}" class="${k === abaCol ? 'on' : ''}" aria-pressed="${k === abaCol}">${n}</button>`).join('')}</div>${corpo}</div></section>`;
  },
  horoscopo: () => {
    if (!HORO) return `<section id="horoscopo" class="tela casca"><div class="pagina"><header class="cbp"><button class="vt" data-voltar aria-label="Voltar">${VOLTA}</button><h1>Horóscopo</h1></header><p>Não deu para carregar. Confira a internet e volte aqui.</p></div></section>`;
    const agora = Date.now(), e = HORO.E.find((x) => agora >= Date.parse(x.de) && agora < Date.parse(x.ate)), H = { ...HORO.H, ...(e ? { titulo: e.titulo, ceu: e.ceu } : {}) }, S = H.signos.map((s, i) => ({ ...s, ...(e ? e.textos[i] : {}) }));
    if (signo === null) { const g = localStorage.getItem('prismo-signo'); signo = g !== null && +g >= 0 && +g < 12 ? +g : diaAgora() % 12; }
    const s = S[signo];
    return `<section id="horoscopo" class="tela casca"><div class="pagina"><header class="cbp"><button class="vt" data-voltar aria-label="Voltar">${VOLTA}</button><h1>${esc(H.titulo || 'Horóscopo')}</h1></header><div class="hs"><img src="${imgBichinho('madame')}" alt="Madame Ratô"><p>${esc(H.ceu)}</p></div><div class="sg" role="group" aria-label="Signos">${S.map((x, i) => `<button data-signo="${i}" class="${i === signo ? 'on' : ''}" aria-pressed="${i === signo}"><b>${x.simbolo}\uFE0E</b>${x.nome}</button>`).join('')}</div><div class="le" aria-live="polite"><h2>${s.nome}</h2><small>${s.datas}</small><p>${esc(s.texto)}</p><p><strong>Conselho da Madame:</strong> ${esc(s.dica)}</p></div></div></section>`;
  },
  ranking: () => {
    const R = listaRank(), r = R[jogoRank] || R[0];
    return `<section id="ranking" class="tela casca">${nav('ranking')}<div class="pagina">${cab('Ranking', false)}<div class="lados"><div class="pk">${R.map((x, i) => `<button data-rank="${i}" class="${i === jogoRank ? 'on' : ''}" aria-pressed="${i === jogoRank}">${x.j.arte || capa(x.j)}${esc(x.j.nome)}</button>`).join('')}</div><div><div class="tt"><h2>${esc(r?.j.nome || '')}</h2><em>${{ mes: 'neste mês', semana: 'nesta semana', dia: 'hoje' }[r?.p] || ''}</em></div>${r?.n ? `<div class="fil nv3" style="padding-bottom:12px">${[['facil', 'Fácil'], ['medio', 'Médio'], ['dificil', 'Difícil']].map(([k, n]) => `<button data-nivel="${k}" class="${k === nivel ? 'on' : ''}" aria-pressed="${k === nivel}">${n}</button>`).join('')}</div>` : ''}<ol class="rk" aria-live="polite"><li class="rec">Carregando...</li></ol></div></div></div></section>`;
  },
  perfil: () => {
    const a = avatarDe(eu), it = (t, x) => `<button ${x}>${t}${I('baixo')}</button>`, lk = (t, h, x = '') => `<a href="${h}" ${x}>${t}${I('baixo')}</a>`;
    return `<section class="tela casca">${nav('perfil')}<div class="pagina"><header class="cbp"><h1>Perfil</h1></header><div class="pf"><button class="av" data-f="avatar" aria-label="Trocar avatar" style="background:${corAvatar(a)}"><img src="${imgBichinho(a)}" alt=""></button><div><h2>${esc(eu?.apelido || 'Sem apelido')}</h2><p>${esc(conta?.email || '')}</p></div></div>
    <div class="nu"><div><b>${estrelas()}</b>${estrelas() === 1 ? 'estrela' : 'estrelas'}</div><div><b>${pelucias().length}</b>${pelucias().length === 1 ? 'bichinho' : 'bichinhos'}</div><div><b>${(cad.medalhas || []).length}</b>${(cad.medalhas || []).length === 1 ? 'medalha' : 'medalhas'}</div></div>${faixaInstalar()}
    <div class="li">${it('Trocar avatar', 'data-f="avatar"')}${it('Meus dados', 'data-f="dados"')}${lk('Falar com a PRISMO', WHATS + encodeURIComponent('Oi! Estou no aplicativo da PRISMO e preciso de ajuda.'), 'target="_blank" rel="noopener"')}${lk('Quero um jogo só meu', WHATS + encodeURIComponent('Oi! Vim pelo aplicativo da PRISMO e quero um jogo só meu :)'), 'target="_blank" rel="noopener"')}${lk('Termos de uso', 'termos.html', 'data-doc')}${lk('Privacidade', 'privacidade.html', 'data-doc')}<button class="fr" data-f="sair">Sair da conta</button><button class="fr" data-f="apagar">Apagar minha conta</button></div></div></section>`;
  },
};
const feito = (id) => { const p = EASY_PRISMY.partida(id); return !!p && p.dia === diaAgora() && p.fim && !p.desistiu; };
const acabou = (id) => { const p = EASY_PRISMY.partida(id); return !!p && p.dia === diaAgora() && p.fim; };
function medalha([, n, forma, cor], tem) {
  const F = { estrela: 'M0-46 13-17 45-13 21 8 28 40 0 24-28 40-21 8-45-13-13-17z', coroa: 'M-42 30-46-24-20-4 0-40 20-4 46-24 42 30z', bola: 'M0-42a42 42 0 1 0 .1 0z', quad: 'M-36-36h72v72h-72z', tri: 'M0-40 44 34h-88z' }[forma], y = { estrela: 2, coroa: 12, tri: 14 }[forma] || 0, c = tem ? cor : '#e2d6c6', o = cor === '#0134a7' ? '#fff6e6' : '#171614';
  return `<div class="md ${tem ? '' : 'nao'}"><svg viewBox="-60 -60 120 120" aria-hidden="true"><path d="${F}" fill="${c}" stroke="${c}" stroke-width="14" stroke-linejoin="round"/><g transform="translate(0 ${y})">${tem ? `<ellipse cx="-9" rx="4" ry="7" fill="${o}"/><ellipse cx="9" rx="4" ry="7" fill="${o}"/>` : '<path d="M-14 0q5 6 10 0M4 0q5 6 10 0" fill="none" stroke="#a89d90" stroke-width="3" stroke-linecap="round"/>'}</g></svg><b>${n}</b></div>`;
}

/* ================= ranking: só leitura, direto do banco ================= */
const TETO = 90000, tempoP = (p) => relogio(TETO - p), numero = (p) => p.toLocaleString('pt-BR');
// p: período. mes = pasta por mês | semana = campo "semana" na mesma pasta | dia = pasta por dia. n: tem níveis
const RANKS = {
  'Xeque Miau': { id: 'xeque-miau-tempo', p: 'mes', f: tempoP }, Gatinete: { id: 'gatinete-fuga', p: 'mes' }, Tetris: { id: 'tetris', p: 'mes' }, 'Torre de Lanche': { id: 'torre-de-lanche', p: 'semana' }, 'Paciência': { id: 'paciencia', p: 'mes', f: tempoP }, 'Flap Burger': { id: 'flapburger', p: 'mes' },
  Miaudoku: { id: 'miaudoku', p: 'mes', n: 1, f: tempoP }, 'Campo Minado': { id: 'campo-minado', p: 'mes', n: 1, f: tempoP }, 'Campo Miado': { id: 'campo-miado', p: 'mes', n: 1, f: tempoP }, Flechinha: { id: 'flechinha', p: 'semana' }, 'Chora, Hermano!': { id: 'chora-hermano', p: 'semana' },
};
const RANKS_EASY = { 'Queeeeen!': { id: 'queeeeen-desafio', p: 'dia', f: tempoP }, Ladrilho: { id: 'ladrilho-desafio', p: 'dia', f: tempoP }, 'Linguiça': { id: 'linguica-desafio', p: 'dia', f: tempoP }, Soneca: { id: 'soneca', p: 'mes' }, Jujuba: { id: 'jujuba', p: 'mes' }, Borboleta: { id: 'borboleta', p: 'mes', f: tempoP }, Chiclete: { id: 'chiclete', p: 'mes' }, 'Cobogó': { id: 'cobogo', p: 'mes' }, 'Fry Fly': { id: 'fry-fly', p: 'mes', f: (p) => p + (p === 1 ? ' fase' : ' fases') } };
const EASY_POR_URL = { '/jogos/tetris2/': { id: 'tetris2', p: 'mes' } };
const listaRank = () => [...JOGOS.filter((j) => RANKS[j.nome]).map((j) => ({ j, ...RANKS[j.nome] })), ...EASY.livre.map((j) => { const r = EASY_POR_URL[j.url.split('?')[0]] || RANKS_EASY[j.nome]; return r && { j, ...r }; }).filter(Boolean)];
const mesAgora = () => isoDia(diaAgora()).slice(0, 7);
function semanaAgora() { const h = diaAgora(); return isoDia(h - (h + 3) % 7); }
async function lerRank(r, nv = nivel) {
  const pasta = r.p === 'dia' ? `${r.id}-${isoDia(diaAgora())}` : r.p === 'mes' ? `${r.id}${r.n ? '-' + nv : ''}-${mesAgora()}` : r.id;
  if (DEMO) return [['BIA', 89950], ['TOMAS', 89900], ['KARLA', 89800], ['NINA', 89700], ['LEO', 89650], ['RAFA', 89600], ['DUDA', 89500]].map(([nome, pontos]) => ({ nome, pontos: r.f === tempoP ? pontos : Math.round((pontos - 89000) * 2) }));
  const q = { from: [{ collectionId: 'ranking' }], orderBy: [{ field: { fieldPath: 'pontos' }, direction: 'DESCENDING' }], limit: 100 };
  if (r.p === 'semana') q.where = { fieldFilter: { field: { fieldPath: 'semana' }, op: 'EQUAL', value: { stringValue: semanaAgora() } } };
  const x = await prazo(fetch(`https://firestore.googleapis.com/v1/projects/prismo-jogos/databases/(default)/documents/jogos/${pasta}:runQuery?key=AIzaSyCWDUfZ_1tgsIdJMxrP-di5BKiy0IPPHO0`, { method: 'POST', body: JSON.stringify({ structuredQuery: q }) }), 12000);
  if (!x.ok) throw new Error('banco ' + x.status);
  return (await x.json()).filter((d) => d.document).map(({ document: { fields: f } }) => ({ nome: f.nome?.stringValue || '', pontos: Number(f.pontos?.integerValue) || 0, t: Date.parse(f.quando?.timestampValue || 0) || 0 })).filter((d) => d.nome).sort((a, b) => b.pontos - a.pontos || a.t - b.t);
}
let pedido = 0;
async function mostrarRank() {
  const r = listaRank()[jogoRank], n = ++pedido; if (!r) return; const eunome = chaveNome(eu?.apelido);
  $('.pk .on')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  try {
    const l = await lerRank(r); if (n !== pedido || tela !== 'ranking') return;
    const pos = l.findIndex((x) => chaveNome(x.nome) === eunome), li = (x, i, fora) => `<li class="${i === pos ? 'eu' : ''} ${fora ? 'fora' : ''}"><b>${i + 1}º</b><span>${esc(bonito(x.nome))}</span>${(r.f || numero)(x.pontos)}</li>`;
    $('.rk').innerHTML = l.length ? l.slice(0, 10).map((x, i) => li(x, i)).join('') + (pos > 9 ? li(l[pos], pos, true) : '') : '<li class="rec">Ninguém jogou ainda</li>';
    if (pos >= 0 && !DEMO) ganhar(...[pos < 3 && 'top3', pos === 0 && 'primeiro', r.id === 'xeque-miau-tempo' && 'gata'].filter(Boolean));
  } catch (e) { console.warn(e); if (n === pedido && $('.rk')) $('.rk').innerHTML = '<li class="rec">Não deu para carregar o ranking</li>'; }
}

/* ================= país, estado e cidade ================= */
const UFS = 'AC Acre|AL Alagoas|AP Amapá|AM Amazonas|BA Bahia|CE Ceará|DF Distrito Federal|ES Espírito Santo|GO Goiás|MA Maranhão|MT Mato Grosso|MS Mato Grosso do Sul|MG Minas Gerais|PA Pará|PB Paraíba|PR Paraná|PE Pernambuco|PI Piauí|RJ Rio de Janeiro|RN Rio Grande do Norte|RS Rio Grande do Sul|RO Rondônia|RR Roraima|SC Santa Catarina|SP São Paulo|SE Sergipe|TO Tocantins'.split('|').map((x) => [x.slice(0, 2), x.slice(3)]);
const PAISES = 'AF AL DE AD AO AG SA DZ AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BO BA BW BR BN BG BF BI BT CV CM KH CA QA KZ TD CL CN CY CO KM CG KP KR CI CR HR CU DK DJ DM EG SV AE EC ER SK SI ES US EE SZ ET FJ PH FI FR GA GM GH GE GD GR GT GY GN GQ GW HT HN HU YE IN ID IQ IR IE IS IL IT JM JP JO KI KW LA LS LV LB LR LY LI LT LU MG MY MW MV ML MT MA MH MU MR MX MM FM MZ MD MC MN ME NA NR NP NI NE NG NO NZ OM NL PW PS PA PG PK PY PE PL PT KE KG GB CF MK CD CZ DO RO RW RU WS SM LC KN ST VC SN SL RS SC SG SY SO LK SE CH SD SS SR TH TW TJ TZ TL TG TO TT TN TM TR TV UA UG UY UZ VU VA VE VN ZM ZW'.split(' ');
const nomesPais = (() => { try { const d = new Intl.DisplayNames(['pt-BR'], { type: 'region' }); return PAISES.map((c) => d.of(c)).sort((a, b) => a.localeCompare(b, 'pt')); } catch { return ['Brasil', 'Portugal']; } })();
const opcoes = (l, v, vazio) => (vazio ? `<option value="">${vazio}</option>` : '') + l.map((x) => { const [k, n] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(k)}" ${k === v || n === v ? 'selected' : ''}>${esc(n)}</option>`; }).join('');
let pedCid = 0;
function montarLugar() {
  const p = $('#pais'); if (!p) return; const pais = novo.pais || 'Brasil'; p.innerHTML = opcoes(nomesPais, pais);
  const texto = (id, r) => `<input id="${id}" aria-label="${r}" maxlength="60" autocapitalize="words" value="${esc(novo[id] || '')}">`;
  if (pais !== 'Brasil') { $('#cx-estado').innerHTML = texto('estado', 'Estado'); $('#cx-cidade').innerHTML = texto('cidade', 'Cidade'); return; }
  $('#cx-estado').innerHTML = `<select id="estado" class="${novo.estado ? '' : 'vz'}">${opcoes(UFS, novo.estado, 'Escolha')}</select>${I('baixo')}`; montarCidades();
}
async function montarCidades() {
  const c = $('#cx-cidade'), uf = $('#estado').value, n = ++pedCid; if (!uf) { c.innerHTML = `<select id="cidade" class="vz" disabled><option value="">Escolha</option></select>${I('baixo')}`; return; }
  c.innerHTML = `<select id="cidade" class="vz" disabled><option value="">Carregando...</option></select>${I('baixo')}`;
  try { // lista oficial de municípios do IBGE
    const r = await prazo(fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf}/municipios?orderBy=nome`), 8000), l = (await r.json()).map((x) => x.nome); if (n !== pedCid) return; if (!l.length) throw 0;
    c.innerHTML = `<select id="cidade" class="${novo.cidade ? '' : 'vz'}">${opcoes(l, novo.cidade, 'Escolha')}</select>${I('baixo')}`;
  } catch { if (n === pedCid) c.innerHTML = `<input id="cidade" aria-label="Cidade" maxlength="80" autocapitalize="words" value="${esc(novo.cidade || '')}">`; }
}

/* ================= formulários ================= */
const V = (id) => ($('#' + id)?.value || '').trim();
function erro(t, id, bom) { const e = $('.erro', jan.open ? jan : app); if (e) { e.textContent = t || ''; e.classList.toggle('bom', !!bom); } $$('.cx.mal').forEach((x) => x.classList.remove('mal')); if (id) { const c = $('#' + id)?.closest('.cx'); c?.classList.add('mal'); $('#' + id)?.focus(); } }
const limpo = (s) => s.replace(/\s+/g, ' ').trim(), emailOk = (e) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e);
const DEPOIS = {
  entrar() { const e = ler('app-prismo-email'); if (e) $('#email').value = e; faixaNoLogin(); },
  c1() { ['nome', 'sobrenome', 'apelido'].forEach((k) => { $('#' + k).value = novo[k] || ''; }); },
  c2() { ['email', 'whatsapp', 'senha'].forEach((k) => { if ($('#' + k)) $('#' + k).value = novo[k] || ''; }); },
  c3() { montarLugar(); $('#aceito').checked = !!novo.aceito; }, ranking: mostrarRank, desafio: () => conferirMedalhas(),
};
const guardaTela = () => { for (const k of ['nome', 'sobrenome', 'apelido', 'email', 'whatsapp', 'senha', 'pais', 'estado', 'cidade']) if ($('#' + k)) novo[k] = k === 'senha' ? $('#senha').value : V(k); if ($('#aceito')) novo.aceito = $('#aceito').checked; };
const ENVIAR = {
  async entrar() {
    const email = V('email'), senha = $('#senha').value; if (!emailOk(email)) return erro('Confira o e-mail.', 'email'); if (!senha) return erro('Escreva sua senha.', 'senha');
    const antes = eu; eu = null; try { await B.entrar(email, senha); } catch (e) { eu = antes; throw e; } if (DEMO) eu = B.eu(); guardar('app-prismo-email', email); await entrou();
  },
  async esqueci() { const e = V('email'); if (!emailOk(e)) return erro('Confira o e-mail.', 'email'); await B.esqueci(e); erro('Enviamos o link. Se não chegar em alguns minutos, olhe o spam.', '', true); },
  async c1() {
    guardaTela(); if (!limpo(novo.nome)) return erro('Escreva seu nome.', 'nome'); if (!limpo(novo.sobrenome)) return erro('Escreva seu sobrenome.', 'sobrenome');
    if (!chaveNome(novo.apelido)) return erro('Escolha um apelido com letras ou números.', 'apelido');
    if (!DEMO && chaveNome(novo.apelido) !== chaveNome(eu?.apelido) && !(await prazo(PRISMO_NOMES.checar(novo.apelido), 5000).catch(() => ({ livre: true }))).livre) return erro('Esse apelido já tem dono. Escolha outro.', 'apelido');
    erro(''); ir('c2');
  },
  async c2() {
    guardaTela(); if (!completando) { if (!emailOk(novo.email)) return erro('Confira o e-mail.', 'email'); }
    const z = novo.whatsapp.replace(/\D/g, ''); if (z && z.length < 8) return erro('Confira o WhatsApp ou deixe em branco.', 'whatsapp');
    if (!completando && novo.senha.length < 6) return erro('A senha precisa ter 6 caracteres ou mais.', 'senha'); erro(''); ir('c3');
  },
  async c3() {
    guardaTela(); if (!novo.estado) return erro('Escolha seu estado.', 'estado'); if (!novo.cidade) return erro('Escolha sua cidade.', 'cidade'); if (!novo.aceito) return erro('Para continuar, aceite os termos e a política de privacidade.');
    const d = { nome: limpo(novo.nome), sobrenome: limpo(novo.sobrenome), whatsapp: novo.whatsapp, pais: novo.pais, estado: novo.estado, cidade: novo.cidade, aceite: TERMOS }, ap = limpo(novo.apelido).slice(0, 12);
    if (completando) { if (ap !== eu?.apelido) await B.mudarApelido(ap); await salvarCadastro(d); completando = false; limparNovo(); return comecar(); }
    ocupado = true;
    try { await B.criarConta(novo.email, novo.senha, ap); }
    catch (e) { ocupado = false; conta = B.conta(); if (!logado() && e instanceof Recusa) { const t = /senha/i.test(e.motivo) ? ['c2', 'senha'] : /nome/i.test(e.motivo) ? ['c1', 'apelido'] : /e-mail/i.test(e.motivo) ? ['c2', 'email'] : null; if (t) { ir(t[0]); return erro(e.motivo.replace('Esse nome', 'Esse apelido'), t[1]); } } if (!logado()) throw e; }
    guardar('app-prismo-email', novo.email); conta = B.conta(); await esperar(() => eu?.apelido, 7000); await carregarCadastro(); await salvarCadastro(d); limparNovo(); ocupado = false; comecar();
  },
  async dados() {
    const ap = limpo(V('apelido')).slice(0, 12); if (!chaveNome(ap)) return erro('Escolha um apelido.', 'apelido'); if (ap !== eu?.apelido) await B.mudarApelido(ap);
    await salvarCadastro({ nome: limpo(V('nome')), sobrenome: limpo(V('sobrenome')), whatsapp: V('whatsapp'), pais: V('pais'), estado: V('estado'), cidade: V('cidade') }); limparNovo(); fecharJanela(); pintar(); avisar('Dados salvos');
  },
};
const limparNovo = () => Object.keys(novo).forEach((k) => delete novo[k]);
let ocupado = false, enviando = false;
document.addEventListener('submit', async (e) => {
  e.preventDefault(); const k = e.target.id.slice(2); if (enviando || !ENVIAR[k]) return; const b = $('.bt.az', e.target); enviando = true; if (b) b.disabled = true; erro('');
  try { await ENVIAR[k](); } catch (x) { console.warn(x); erro(x instanceof Recusa ? x.motivo : 'Não deu certo agora. Tente de novo.'); } finally { enviando = false; if (b) b.disabled = false; }
});
document.addEventListener('change', (e) => {
  if (e.target.id === 'pais') { guardaTela(); novo.estado = novo.cidade = ''; montarLugar(); }
  else if (e.target.id === 'estado' && e.target.matches('select')) { novo.estado = e.target.value; novo.cidade = ''; e.target.classList.toggle('vz', !novo.estado); montarCidades(); }
  else if (e.target.id === 'cidade') e.target.classList.toggle('vz', !e.target.value);
});

const FAZER = {
  async instalar() { if (!instalar) return; instalar.prompt(); await instalar.userChoice; instalar = null; if (tela === 'entrar') faixaNoLogin(); else pintar(); },
  avatar() { const a = avatarDe(eu); janela(`<h2>Escolha seu avatar</h2><div class="ava">${TIPOS_VALIDOS.filter((t) => ['gata', 'pitu', 'madame', 'capuz', 'urso'].includes(t) || eu?.colecao?.[t] > 0 || t === a || !BICHARADA.includes(t) && !NATAL(t)).map((t) => `<button data-ava="${t}" class="${t === a ? 'on' : ''}" aria-label="${NOMES[t]}" style="background:${corAvatar(t)}"><img src="${imgBichinho(t)}" alt="" loading="lazy"></button>`).join('')}</div><button class="bt cl" data-fechar>Fechar</button>`); },
  dados() {
    Object.assign(novo, cad, { pais: cad.pais || 'Brasil' });
    janela(`<h2>Meus dados</h2><form id="f-dados" novalidate>${campo('nome', 'Nome', 'maxlength="40"')}${campo('sobrenome', 'Sobrenome', 'maxlength="60"')}${campo('apelido', 'Apelido', 'maxlength="12"')}${campo('whatsapp', 'WhatsApp (opcional)', 'maxlength="20" inputmode="tel"', 'tel')}<label class="c"><span>País</span><span class="cx"><select id="pais"></select>${I('baixo')}</span></label><label class="c"><span>Estado</span><span class="cx" id="cx-estado"></span></label><label class="c"><span>Cidade</span><span class="cx" id="cx-cidade"></span></label><p class="erro" role="alert"></p><button class="bt az">Salvar</button><button type="button" class="bt cl" data-fechar>Cancelar</button></form>`);
    for (const k of ['nome', 'sobrenome', 'whatsapp']) $('#' + k).value = cad[k] || ''; $('#apelido').value = eu?.apelido || ''; montarLugar();
  },
  sair() { janela('<h2>Sair da conta?</h2><button class="bt az" data-f="sairSim">Sair</button><button class="bt cl" data-fechar style="margin-top:10px">Cancelar</button>'); },
  async sairSim() { fecharJanela(); await B.sair(); },
  apagar() { janela(`<h2>Apagar tudo mesmo?</h2><p style="margin-bottom:16px">Seu cadastro, os bichinhos, as estrelas e as medalhas somem para sempre.</p><p class="erro" role="alert"></p><button class="bt" style="background:#f8135b;color:#fff" data-f="apagarSim">Sim, apagar</button><button class="bt cl" data-fechar style="margin-top:10px">Cancelar</button>`); },
  async apagarSim() { const c = CH(); try { await B.apagarConta(); localStorage.removeItem(c); localStorage.removeItem('app-prismo-email'); fecharJanela(); avisar('Conta apagada'); } catch (e) { erro(e instanceof Recusa ? e.motivo : 'Não deu certo agora. Tente de novo.'); } },
};
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button, a'); if (!b) return; const d = b.dataset;
  if (d.jogar) abrirJogo(d.jogar);
  else if ('doc' in d) { e.preventDefault(); abrirJogo(new URL(b.getAttribute('href'), location.href).pathname); }
  else if (d.ir) { if (d.ir === 'c1') completando = false; ir(d.ir); }
  else if ('voltar' in d) { guardaTela(); if (completando && tela === 'c1') { completando = false; await B.sair(); } else if (history.state?.t && history.length > 1 && !RAIZES.includes(tela)) history.back(); else ir('inicio', false); }
  else if (d.aba) { aba = d.aba; pintar(true); } else if (d.fil) { filtro = d.fil; pintar(); } else if (d.col) { abaCol = d.col; if (abaCol === 'medalhas') conferirMedalhas(); pintar(true); }
  else if (d.signo) { signo = +d.signo; try { localStorage.setItem('prismo-signo', signo); } catch { /* ignora */ } pintar(); $('.le').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
  else if (d.rank) { const x = $('.pk').scrollLeft; jogoRank = +d.rank; pintar(); $('.pk').scrollLeft = x; } else if (d.nivel) { const x = $('.pk').scrollLeft; nivel = d.nivel; pintar(); $('.pk').scrollLeft = x; }
  else if (d.olho) { const i = $('#' + d.olho), v = i.type === 'password'; i.type = v ? 'text' : 'password'; b.setAttribute('aria-label', v ? 'Esconder senha' : 'Mostrar senha'); b.style.color = v ? '#0134a7' : ''; }
  else if ('fechar' in d) fecharJanela(); else if (d.f) FAZER[d.f]();
  else if (d.ava) { fecharJanela(); try { await B.mudarAvatar(d.ava); } catch { avisar('Não deu para trocar agora'); } }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#jogo')) fecharJogo(); });

/* ================= jogo: abre por cima do aplicativo ================= */
// quando o jogo manda a pessoa "para o site", o aplicativo fecha o jogo e volta para a tela em que ela estava
const SAIDAS = /^\/(index\.html|app\/|app\/index\.html|jogos\/easy-prismy\/)?$/;
const ehSaida = (u) => { try { const x = new URL(u); return (x.origin === location.origin || /(^|\.)prismo\.space$/.test(x.hostname)) && SAIDAS.test(x.pathname); } catch { return false; } };
let aberto = null;
function abrirJogo(url) {
  if ($('#jogo')) return; const u = new URL(url, location.origin); if (DEMO && /jogos/.test(u.pathname)) u.searchParams.set('demo', '');
  if (eu?.apelido) try { localStorage.setItem('prismo-nome', chaveNome(eu.apelido)); } catch { /* ignora */ }
  const d = document.createElement('div'); d.id = 'jogo'; const f = document.createElement('iframe');
  f.title = 'Jogo'; f.allow = 'fullscreen; autoplay; microphone; camera; gamepad; accelerometer; gyroscope; screen-wake-lock; clipboard-write; web-share; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.src = u.href; d.append(f); document.body.append(d);
  aberto = { path: u.pathname, em: Date.now() }; history.pushState({ jogo: 1 }, ''); app.inert = true;
  f.addEventListener('load', () => {
    let w; try { w = f.contentWindow; if (ehSaida(w.location.href)) return fecharJogo(); w.navigation?.addEventListener('navigate', (e) => { if (ehSaida(e.destination.url)) { if (e.cancelable) e.preventDefault(); setTimeout(fecharJogo); } }); } catch { return fecharJogo(); }
    // jogos sem botão de sair ganham um do aplicativo
    const D = w.document, tem = [...D.querySelectorAll('a[href]')].some((a) => ehSaida(a.href)) || w.EASY_PRISMY || /embed/.test(w.location.search); $('.fx', d)?.remove();
    if (!tem) { const x = document.createElement('button'); x.className = 'fx'; x.setAttribute('aria-label', 'Sair do jogo'); x.innerHTML = I('x'); x.onclick = () => fecharJogo(); d.append(x); }
    D.addEventListener('click', (e) => { const a = e.target.closest?.('a[href]'); if (a && ehSaida(a.href)) { e.preventDefault(); e.stopPropagation(); fecharJogo(); } }, true);
    f.focus();
  });
}
function fecharJogo(voltar = true) {
  const d = $('#jogo'); if (!d) return; if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  const a = aberto; aberto = null; d.remove(); app.inert = false; if (voltar && history.state?.jogo) history.back();
  if (!logado()) return; if (juntarDias()) { salvarCadastro(); avisar('Você ganhou uma estrela!'); }
  if (a?.path === '/karaoke/' && Date.now() - a.em > 120000) ganhar('karaoke');
  conferirMedalhas(); if (tela !== 'entrar') pintar();
}
addEventListener('message', (e) => { if (e.origin === location.origin && e.data === 'maquina:fechar') fecharJogo(); });

/* ================= começo ================= */
const esperar = async (f, ms) => { const t = Date.now(); while (!f() && Date.now() - t < ms) await new Promise((o) => setTimeout(o, 60)); };
async function entrou() {
  ocupado = true; conta = B.conta(); await esperar(() => eu, 7000); await carregarCadastro(); ocupado = false;
  // conta feita no site: pede só o que falta. Se o banco ainda não aceita o cadastro, deixa jogar
  if (!semBanco && !cad.aceite) { completando = true; limparNovo(); Object.assign(novo, { nome: cad.nome, sobrenome: cad.sobrenome, apelido: eu?.apelido || '', whatsapp: cad.whatsapp || '', pais: cad.pais || 'Brasil', estado: cad.estado, cidade: cad.cidade }); return ir('c1', false); }
  comecar();
}
function comecar() { aba = 'jogos'; history.replaceState({ t: 'inicio' }, ''); tela = 'inicio'; pintar(true); conferirMedalhas(); }
const pronta = () => $('#abre').classList.add('fim');
async function abrir() {
  $('#abre-b').hidden = true; $('#abre-t').textContent = '';
  const g = ler('app-prismo-conteudo'); if (g?.JOGOS?.length) ({ JOGOS, EASY, HORO } = g);
  try {
    const cont = buscarConteudo().then(() => { if (tela === 'inicio' && !$('#jogo')) pintar(); }); if (!JOGOS.length) await cont; else cont.catch(() => {});
    B = await prazo(abrirBanco({ anonimo: false }), 15000);
  } catch (e) { console.warn(e); $('#abre-t').textContent = 'Não deu para conectar. Confira a internet.'; $('#abre-b').hidden = false; return; }
  let primeiro = true;
  B.aoMudarEu((p) => { eu = p; if (!primeiro && logado() && !$('#jogo') && !jan.open && ['inicio', 'colecao', 'perfil'].includes(tela)) pintar(); });
  B.aoMudarConta((c) => { const antes = logado(); conta = c; if (primeiro || ocupado) return; if (antes && !logado()) { cad = {}; completando = false; fecharJogo(); history.replaceState({ t: 'entrar' }, ''); tela = 'entrar'; pintar(true); } });
  if (logado()) await entrou(); else ir('entrar', false);
  primeiro = false; pronta();
}
$('#abre-b').onclick = abrir;
if ('serviceWorker' in navigator && !DEMO) navigator.serviceWorker.register('sw.js').catch(() => {});
document.addEventListener('visibilitychange', () => { if (!document.hidden && logado() && !$('#jogo') && ['inicio', 'desafio'].includes(tela)) pintar(); });
abrir();
