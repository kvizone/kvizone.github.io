// Aplicativo PRISMO.
// Conta, bichinhos e ranking são os mesmos do site (banco prismo-jogos, em /jogos/maquina/banco.js).
// A lista de jogos sai da página /lista/ (a antiga página principal) e a dos minijogos sai da Easy Prismy: jogo novo lá aparece aqui sozinho.
// Para testar sem mexer no banco de verdade: /app/?demo
import { abrirBanco, Recusa, TIPOS_VALIDOS, NOMES, BICHARADA, chaveNome, trocaApelidoEm } from '/jogos/maquina/banco.js?v=32';
import { imgBichinho, corAvatar, avatarDe } from '/jogos/maquina/conta.js?v=32';
import { CATEGORIAS_MEDALHAS, MEDALHAS, ROUPINHAS, desenhoMedalha, vezes, arrumar, jogados } from './medalhas.js?v=4';
import { festaAvatar } from './festa.js?v=1';
import { capaEasy } from './capas-easy.js?v=6';
import { arteGata, acordarGata } from './gata-login.js?v=1';
import { CALENDARIO, pintarCalendario } from './calendario.js?v=1';
import { nomeNoJogo } from './nome-no-jogo.js?v=4';
import { amigos, telaAmigos } from './amigos.js?v=3';
import { somLigado, ligarSom } from './som-no-jogo.js?v=2';
import { DE_GRACA, PRECO, soGraca, livre, marcarAssinante, CADEADO, convite, fechado, telaAssinar } from './plano.js?v=2';
import { voltarNoJogo } from './voltar-no-jogo.js?v=2';

const NO_APP = matchMedia('(display-mode: standalone)').matches || !!navigator.standalone;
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
  casa: '<path d="M4 11 12 4.500l8 6.500v8.500h-5.500V14h-5v5.500H4z"/>', cora: '<path d="M12 20C5.500 15.500 3 12 3 8.700 3 6 5 4.200 7.400 4.200c1.900 0 3.600 1.100 4.600 2.900 1-1.800 2.700-2.900 4.600-2.900C19 4.200 21 6 21 8.700c0 3.300-2.500 6.800-9 11.300z"/>',
  taca: '<path d="M7.500 4h9v6a4.500 4.500 0 0 1-9 0z"/><path d="M7.500 6H4c0 3 1.300 4.500 3.700 4.700M16.500 6H20c0 3-1.300 4.500-3.700 4.700M12 14.500V19M8.500 20h7" fill="none"/>', eu: '<circle cx="12" cy="8" r="3.800"/><path d="M4.500 20c.6-4.300 3.600-6.200 7.500-6.200s6.900 1.900 7.500 6.200"/>',
  olho: '<path d="M2.500 12c4.500-7.500 14.500-7.500 19 0-4.500 7.500-14.500 7.500-19 0z"/><circle cx="12" cy="12" r="2.600"/>', baixo: '<path d="m6 9.500 6 6 6-6"/>', volta: '<path d="m14.500 5-7 7 7 7"/>', ok: '<path d="m5.500 12.500 4.500 4.500 9-10"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  baixar: '<path d="M12 4v11M7 10.500l5 5 5-5M5 20h14"/>', presente: '<path d="M4.500 9.500h15v4h-15zM6 13.500h12V20H6zM12 9.500V20M12 9.500C8 9.500 7 7.800 7.500 6.300 8.200 4.300 11.500 4.800 12 9.500c.5-4.700 3.800-5.200 4.500-3.200.5 1.500-.5 3.200-4.500 3.200z"/>', link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1"/>',
  lapis: '<path d="M4.500 19.500l1-4.300L16.300 4.400a1.700 1.700 0 0 1 2.400 0l.9.900a1.700 1.700 0 0 1 0 2.400L8.800 18.500zM14.300 6.400l3.300 3.300"/>', estrela: '<path d="m12 3.800 2.500 5.200 5.700.8-4.100 4 1 5.700-5.100-2.700-5.100 2.700 1-5.700-4.100-4 5.700-.8z"/>',
  coroa: '<path d="M4 18 3 7.500l5 4L12 5l4 6.500 5-4L20 18z"/>', lado: '<path d="m9.500 5 7 7-7 7"/>',
  bicho: '<path d="M5.500 4.500 9 7.200a11 11 0 0 1 6 0l3.500-2.700.3 6.300c1.200 5-1.800 8.700-6.800 8.700s-8-3.700-6.800-8.700z"/><path d="M9.300 12.300v.6M14.700 12.300v.6"/>', medalha: '<circle cx="12" cy="14.500" r="5"/><path d="M9.300 10.300 6.500 4h4l1.500 3.500L13.500 4h4l-2.800 6.300"/>',
};
const I = (k) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
const VOLTA = I('volta');
const LOGO = '<img class="logo" src="/prismo-logo.svg" alt="PRISMO">';
const nav = (qual) => `<nav class="nav" aria-label="Principal">${[['inicio', 'casa', 'Início'], ['favoritos', 'cora', 'Favoritos'], ['ranking', 'taca', 'Ranking'], ['colecao', 'bicho', 'Coleção']].map(([t, i, n]) => `<button data-ir="${t}" class="${t === qual ? 'on' : ''}" ${t === qual ? 'aria-current="page"' : ''}>${I(i)}<em>${n}</em></button>`).join('')}</nav>`;
// coroa ao lado da foto. Quem assina: amarela, só um sinal. Quem não assina: vazada, e leva para a tela de assinar
const selo = () => (premium() ? `<span class="prem" role="img" aria-label="Assinante Premium">${I('coroa')}</span>` : VENDE ? `<button class="prem nao" data-ir="assinar" aria-label="Assinar o Premium">${I('coroa')}</button>` : '');
// avatar montado pela pessoa (foto do rosto); quem ainda não montou continua com o bichinho de antes
const temFoto = () => /^data:image\/(webp|png);base64,[A-Za-z0-9+/=]+$/.test(cad?.foto || ''), fotoAv = () => (temFoto() ? cad.foto : imgBichinho(avatarDe(eu))), corAv = () => (temFoto() ? '#8fd9f2' : corAvatar(avatarDe(eu)));
const topoDir = () => `<span class="dir">${selo()}<button class="av ${temFoto() ? 'ft' : ''}" data-ir="perfil" aria-label="Perfil" style="background:${corAv()}"><img src="${fotoAv()}" alt=""></button></span>`;
const cab = (t, volta = true) => `<header class="cbp">${volta ? `<button type="button" class="vt" data-voltar aria-label="Voltar">${VOLTA}</button>` : ''}<h1>${t}</h1></header>`;

// Capas do aplicativo: sem o nome do jogo, que já vem escrito embaixo. Jogo sem capa em app/capas usa a do site.
const CAPAS = 'campo-miado campo-minado cat-robot chora-hermano flap-burger flechinha gatinete life-snake miaudoku paciencia perdidos-no-espaco picking-panic purr-ball se-vira stop tacada blocos torre-de-lanche wobble-pad xeque-miau'.split(' ');
const apelidoDe = (nome) => nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const capa = (j) => j.arte || (j.easy && capaEasy(j.url)) || `<img class="capa" src="${CAPAS.includes(apelidoDe(j.nome)) ? 'capas/' + apelidoDe(j.nome) + '.webp?v=3' : esc(j.img)}" alt="" loading="lazy">`;
// Subtítulo curto de cada jogo. Jogo novo sem linha aqui usa a frase do site.
const SUB = {
  'xeque-miau': 'Xadrez contra a gata', gatinete: 'Fuga sobre rodas', blocos: 'Antes que o chão suba', 'torre-de-lanche': 'Empilhe sem derrubar', 'wobble-pad': 'Desenhos que tremem', 'se-vira': 'Situações hipotéticas', stop: 'Uma letra, dez categorias', paciencia: 'Cartas contra a gata', tacada: 'Sinuca em 3D', 'flap-burger': 'Voe entre as caixas', miaudoku: 'Sudoku em três níveis',
  'campo-minado': 'Ache as minas com a Pitú', 'campo-miado': 'Limpe a caixa de areia', 'cat-robot': 'Pegue pombas, fuja das IAs', 'picking-panic': 'Pedidos contra o relógio', 'life-snake': 'A cobrinha clássica', flechinha: 'Arco, flecha e balões', 'perdidos-no-espaco': 'Mímica em grupo', 'chora-hermano': 'Defenda o gol',
  'e-queeeeen': 'Uma rainha por cor', 'e-ladrilho': 'Cubra toda a grade', 'e-linguica': 'Um traço só, em ordem', 'e-soneca': 'Ponha todos para dormir', 'e-jujuba': 'Tudo da mesma cor', 'e-borboleta': 'Um lado copia o outro', 'e-chiclete': 'Ligue as cores iguais', 'e-cobogo': 'Encaixe os triângulos', 'e-blocos-2': 'Linhas em 60 segundos', 'e-fry-fly': 'Escape do óleo quente', 'e-buuuuuh': 'Fuja por 50 labirintos', 'e-tuntum': 'Pule no ritmo da música', 'e-escala': 'Toque as cores no ritmo', 'e-pianinho': 'Toque piano no ritmo', 'e-toc-da-gata': 'Arrume a fila de bolinhas', 'e-bololo': 'Junte as formas iguais', 'purr-ball': 'Junte três gatos iguais',
};
const sub = (j) => SUB[(j.easy ? 'e-' : '') + apelidoDe(j.nome)] || (j.desc || '').split('. ')[0];

/* ================= conteúdo que vem do site ================= */
let JOGOS = [], EASY = { dia: [], livre: [] }, HORO = null;
const dentro = (h) => { const u = new URL(h, location.origin); return u.hostname.endsWith('prismo.space') ? u.pathname + u.search : u.origin === location.origin ? u.pathname + u.search : u.href; };
const svgDe = (li) => li.querySelector('svg.arte')?.outerHTML || '';
const comCapa = (j) => ({ ...j, easy: true, arte: capaEasy(j.url) || j.arte });
async function pagina(url) { const r = await fetch(url); if (!r.ok) throw new Error(url); return r.text(); }
async function buscarConteudo() {
  const [site, ez] = await Promise.all([pagina('/lista/'), pagina('/jogos/easy-prismy/')]), P = new DOMParser(), a = P.parseFromString(site, 'text/html'), b = P.parseFromString(ez, 'text/html');
  const jogos = $$('.grade .jogo', a).map((c) => { const h = $('h3', c), tag = $('.tag', h)?.textContent.trim() || ''; $('.tag', h)?.remove(); return { nome: h.textContent.trim(), desc: $('p', c)?.textContent.trim() || '', url: dentro(c.getAttribute('href')), img: '/' + $('img', c).getAttribute('src').replace(/^\//, ''), novo: !!$('.novo', c), tag }; });
  const eDia = $$('.dia li[data-jogo]', b).map((li) => ({ id: li.dataset.jogo, nome: $('h3', li).textContent.trim(), url: '/jogos/' + li.dataset.jogo + '/', arte: svgDe(li) })).map(comCapa);
  const eLivre = $$('.livre li.box', b).map((li) => ({ nome: $('h3', li).textContent.trim(), url: new URL($('h3 a', li).getAttribute('href'), location.origin + '/jogos/easy-prismy/').href.replace(location.origin, ''), arte: svgDe(li) })).map(comCapa);
  if (jogos.length) JOGOS = jogos; if (eLivre.length) EASY = { dia: eDia, livre: eLivre };
  const s = site, i = s.indexOf('const HOROSCOPO = {'), f = s.indexOf('(() => {', i);
  let H = null; try { H = new Function(s.slice(i, f) + '; return { H: HOROSCOPO, E: HORO_ESPECIAIS };')(); H.E = H.E.map(({ deco, rata, ...x }) => x); } catch (e) { console.warn('horóscopo', e); }
  if (H) HORO = H;
  guardar('app-prismo-conteudo-3', { JOGOS, EASY, HORO });
}

// Jogos oficiais que ainda não têm card no site: aparecem só no aplicativo. Quando o jogo ganhar card lá, sai daqui sozinho.
// Para pôr um jogo em teste, acrescente teste: true (aparece a etiqueta "Teste").
// Em ajustes, fora do catálogo desde 02/01/2027: tuntum, escala e pianinho. Para voltarem, é só pôr aqui.
const SO_NO_APP = [{ nome: 'Purr Ball', url: '/jogos/purr-ball/', tag: '1 player', novo: true }, { ...comCapa({ nome: 'Toc da gata', url: '/jogos/toc-da-gata/' }), novo: true }]; // o Purr Ball não é Easy Prismy
const soNoApp = () => SO_NO_APP.filter((t) => ![...JOGOS, ...EASY.livre].some((j) => j.url.split('?')[0] === t.url));
// Capas grandes no alto da tela inicial, chamando para testar os jogos, na ordem de DESTAQUES. Com mais de uma, desliza para o lado.
const DESTAQUES = ['/jogos/purr-ball/', '/jogos/xeque-miau/', '/jogos/stop/', '/jogos/toc-da-gata/'];
const ARTE_DESTAQUE = {
  '/jogos/stop/': () => '<img src="capas/stop-destaque.webp?v=2" alt="">',
  '/jogos/purr-ball/': () => '<img src="capas/purr-ball-destaque.webp?v=1" alt="">',
  '/jogos/xeque-miau/': () => '<img src="capas/xeque-miau-destaque.webp?v=1" alt="">',
  '/jogos/toc-da-gata/': () => {
    const cores = ['#f8135b', '#0134a7', '#53d37e', '#8db4ff', '#f8135b', '#53d37e', '#0134a7', '#8db4ff', '#53d37e', '#f8135b', '#8db4ff', '#0134a7', '#53d37e', '#f8135b', '#0134a7', '#8db4ff'];
    const fila = cores.map((c, i) => { const a = i * Math.PI / 8; return `<circle cx="${(84 * Math.cos(a)).toFixed(1)}" cy="${(84 * Math.sin(a)).toFixed(1)}" r="14" fill="${c}"/>`; }).join('');
    return `<svg viewBox="0 0 390 190" preserveAspectRatio="xMaxYMax meet" aria-hidden="true"><g transform="translate(324 98)"><circle r="84" fill="none" stroke="#fff6e6" stroke-width="36"/><g class="roda">${fila}</g><g transform="translate(-6 6) scale(1.08)"><g stroke="#171614" stroke-linecap="round" stroke-linejoin="round"><path d="M-14 20C-32 34-45 20-41 3" fill="none" stroke-width="9"/><path d="M-24.500-14-23.600-38-6-27zM24.500-14 23.600-38 6-27z" fill="#171614" stroke-width="7"/><path d="M22.500 3 40-11M5.500-22 24.600-33" stroke-width="12"/></g><circle r="31" fill="#171614"/><ellipse cx="-7" cy="-4" rx="4.600" ry="8" fill="#fff6e6"/><ellipse cx="14" cy="-4" rx="4.600" ry="8" fill="#fff6e6"/><circle class="joga" cx="41" cy="-29" r="13.500" fill="#f8135b"/><circle cx="43" cy="-14" r="6" fill="#171614"/><circle cx="27" cy="-37" r="6" fill="#171614"/></g></g></svg>`;
  },
};
function destaque() {
  const l = DESTAQUES.map((u) => todos().find((x) => chaveJogo(x) === u)).filter(Boolean); if (!l.length) return '';
  return `<div class="dqs">${l.map((j) => `<button class="dq dq-${apelidoDe(j.nome)}" data-jogar="${esc(j.url)}">${ARTE_DESTAQUE[chaveJogo(j)]?.() || ''}<span><em>Novo jogo</em><h2>${esc(j.nome)}</h2><small>${esc(sub(j))}</small></span></button>`).join('')}</div>`;
}
// todos os jogos juntos, em ordem alfabética
// Os primeiros da lista, nesta ordem. Os outros ficam em ordem alfabética
const PRIMEIROS = ['/jogos/gatinete/', '/jogos/sinuca/', '/jogos/paciencia/', '/jogos/torre-de-lanche/', '/jogos/xeque-miau/', '/jogos/stop/'];
const DA_GATA = [...PRIMEIROS.filter((u) => !/torre/.test(u)), '/jogos/campo-miado/', '/cat.robot/', '/jogos/miaudoku/', '/jogos/purr-ball/', '/jogos/toc-da-gata/'];
const lugarDe = (j) => { const i = PRIMEIROS.indexOf(chaveJogo(j)); return i < 0 ? 99 : i; };
const todos = () => [...JOGOS, ...EASY.livre, ...soNoApp()].sort((a, b) => lugarDe(a) - lugarDe(b) || a.nome.localeCompare(b.nome, 'pt'));
const chaveJogo = (j) => j.url.split('?')[0];
const ehFav = (j) => (cad.favoritos || []).includes(chaveJogo(j));

/* ================= conta, estrelas e medalhas ================= */
/* Assinatura: quem escreve no banco é só o sistema de pagamento (assinaturas/<uid>); o aplicativo só lê.
   { status: 'ativa' ou 'cancelada', valor: 'R$ 9,90', desde: '2027-01-02', proximo: '2027-02-02', ate: '2027-02-02' (só se cancelou) }
   Enquanto "link" estiver vazio, a coroa e o botão de assinar não aparecem para ninguém. */
const ASSINATURA = { valor: PRECO, link: '', gerenciar: '' };
const VENDE = !!ASSINATURA.link; // por enquanto tudo é de graça: sem link, nada de assinatura aparece
let ass = null;
const premium = () => ass?.status === 'ativa' || (ass?.status === 'cancelada' && ass.ate >= isoDia(diaAgora()));
async function carregarAssinatura() { ass = null; try { ass = await prazo(B.lerAssinatura?.() ?? null, 6000) || null; } catch (e) { console.warn('assinatura', e?.code || e); } marcarAssinante(premium()); }
function assinatura() {
  const l = (t, v) => (v ? `<div><dt>${t}</dt><dd>${esc(v)}</dd></div>` : '');
  if (premium()) return `<div class="dl as"><div class="tt"><h2>${I('coroa')}Premium</h2></div><dl>${l('Valor', `${ass.valor || ASSINATURA.valor} por mês`)}${l('Assinante desde', verData(ass.desde))}${ass.status === 'ativa' ? l('Próximo pagamento', verData(ass.proximo)) : l('Cancelada. Vale até', verData(ass.ate))}</dl>${ASSINATURA.gerenciar || DEMO ? '<button class="bt cl bg" data-f="gerenciar">Gerenciar assinatura</button>' : ''}</div>`;
  return VENDE ? `<div class="dl as"><div class="tt"><h2>Assinatura</h2><em>${ASSINATURA.valor} por mês</em></div><p>Todos os jogos, karaokê e roupas exclusivas para o seu avatar.</p><button class="bt am bg" data-ir="assinar">Assinar</button></div>` : '';
}
let B = null, conta = null, eu = null, cad = {}, semBanco = false; // semBanco: as regras novas ainda não estão no Firebase
const logado = () => !!conta && !conta.anonima;
const CH = () => 'app-prismo-' + (conta?.uid || '');
const unir = (a, b) => [...new Set([...(a || []), ...(b || [])])];
const estrelas = () => (cad.dias || []).length;
async function carregarCadastro() {
  cad = ler(CH()) || {}; let la = null; semBanco = false;
  try { la = await prazo(B.lerCadastro(), 7000); } catch (e) { semBanco = true; console.warn('cadastro', e?.code || e); }
  if (la) { const { quando, ...x } = la; if (cad.falta && cad.favoritos) delete x.favoritos; if (cad.falta && cad.look) { delete x.look; delete x.foto; } cad = { ...cad, ...x, dias: unir(cad.dias, x.dias), medalhas: arrumar(unir(cad.medalhas, x.medalhas), {}, null, rankVale) }; }
  juntarDias(); if (!semBanco && cad.falta) salvarCadastro(); await carregarAssinatura();
}
const prazo = (p, ms) => Promise.race([p, new Promise((_, n) => setTimeout(() => n(new Error('demorou')), ms))]);
async function salvarCadastro(novo = {}) {
  Object.assign(cad, novo); cad.falta = true; guardar(CH(), cad); const { falta, ...d } = JSON.parse(JSON.stringify(cad));
  try { await prazo(B.gravarCadastro(d), 8000); cad.falta = false; guardar(CH(), cad); semBanco = false; }
  catch (e) {
    console.warn('cadastro', e?.code || e);
    // regras do banco ainda sem avatar e nascimento: o resto é salvo e os dois ficam no aparelho até a regra nova entrar
    if (e?.code === 'permission-denied' && (d.look || d.nascimento)) { const { look, foto, nascimento, ...r } = d; try { await prazo(B.gravarCadastro(r), 8000); semBanco = false; return; } catch { /* segue */ } }
    // regras do banco sem "favoritos": o resto é salvo e os favoritos ficam no aparelho até a regra nova entrar
    if (e?.code === 'permission-denied' && d.favoritos) { const { favoritos, ...r } = d; try { await prazo(B.gravarCadastro(r), 8000); semBanco = false; return; } catch { /* segue */ } }
    semBanco = true;
  }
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
const NATAL = (t) => t.endsWith('_natal');
// quantas vezes cada medalha já foi ganha, quando dá para calcular. As outras chegam por acontecimento: ranking, karaokê e Xeque Miau
function sequenciasDe(n) { let q = 0, a = 0, ant = -9; for (const d of cad.dias || []) { a = d === ant + 1 ? a + 1 : 1; ant = d; if (a % n === 0) q++; } return q; }
const pegos = () => Math.max(eu?.ganhas || 0, Object.values(eu?.colecao || {}).reduce((a, b) => a + b, 0));
// raro = edição limitada. Hoje são os de Natal
const listaJogos = () => [...new Map([...todos().filter((j) => !j.teste), ...EASY.dia].map((j) => [chaveJogo(j), j])).values()], nomeCurto = (p) => p.split('/').filter(Boolean).pop();
const faltaJogar = () => { const J = jogados(cad.medalhas), l = listaJogos(); return l.length < 10 ? l : l.filter((j) => !J.has(nomeCurto(chaveJogo(j)))); };
const CONTAGEM = { amigos3: () => +(amigos.total() >= 3), amigos10: () => +(amigos.total() >= 10), amigos20: () => +(amigos.total() >= 20), desafio: () => estrelas(), sete: () => sequenciasDe(7), trinta: () => sequenciasDe(30), cem: () => sequenciasDe(100), pegou: () => pegos() > 0 ? 1 : 0, pegou30: () => Math.floor(pegos() / 30), raro: () => Object.entries(eu?.colecao || {}).reduce((a, [t, n]) => a + (NATAL(t) ? n : 0), 0), jogos: () => faltaJogar().length ? 0 : 1, bicharada: () => eu ? Math.min(...BICHARADA.map((t) => eu.colecao?.[t] || 0)) : 0 };
const tenho = (id) => vezes(cad.medalhas, id), minhasMedalhas = () => MEDALHAS.filter((m) => tenho(m[0])).length;
const rankVale = (k) => [mesAgora(), semanaAgora(), isoDia(diaAgora())].some((p) => k.endsWith('-' + p));
let recado = '';
// n: { código: total de vezes }. O total só sobe
function contar(n, marcas) {
  if (!logado()) return; const subiu = MEDALHAS.filter(([id]) => (n[id] || 0) > tenho(id)), nova = subiu.find(([id]) => !tenho(id)) || subiu.find(([id]) => id !== 'desafio');
  if (!subiu.length && !marcas) return;
  cad.medalhas = arrumar(cad.medalhas, n, marcas, rankVale); salvarCadastro();
  if (nova) { const t = tenho(nova[0]) > 1 ? `Medalha ${nova[1]}: ${tenho(nova[0])}x` : 'Medalha nova: ' + nova[1]; if ($('#jogo')) recado = t; else avisar(t); }
}
const ganhar = (id) => contar({ [id]: tenho(id) + 1 });
const conferirMedalhas = () => logado() && contar(Object.fromEntries(Object.entries(CONTAGEM).map(([k, f]) => [k, f()])));
// posição num ranking: cada jogo conta uma vez por período (mês, semana ou dia). Subir do 3º para o 1º conta só o 1º lugar a mais
function contarRank(r, pos) {
  if (pos < 0 || pos > 2 || DEMO) return; const k = `${r.id}-${{ mes: mesAgora, semana: semanaAgora, dia: () => isoDia(diaAgora()) }[r.p]()}`, M = (cad.medalhas || []).filter((x) => x.includes('@')), ja = M.find((x) => x.slice(2) === k)?.[0], p = pos === 0 ? '1' : '3';
  if (ja === '1' || ja === p) return;
  // medalha de antes da contagem existir: a primeira marca é ela mesma
  const velha = !M.length, soma = (id) => velha && tenho(id) ? tenho(id) : tenho(id) + 1, n = {}; if (!ja) n.top3 = soma('top3'); if (p === '1') n.primeiro = soma('primeiro');
  contar(n, [...M.filter((x) => x.slice(2) !== k), p + '@' + k]);
}
// ao sair de um jogo com ranking, vê se a pessoa entrou no pódio (lê só os 3 primeiros)
async function conferirPodio(path) {
  const r = listaRank().find((x) => chaveJogo(x.j) === path), nome = chaveNome(eu?.apelido); if (!r || !nome || DEMO) return;
  let pos = -1; for (const nv of r.n ? ['facil', 'medio', 'dificil'] : [nivel]) try { const i = (await lerRank(r, nv, 3)).findIndex((x) => chaveNome(x.nome) === nome); if (i >= 0 && (pos < 0 || i < pos)) pos = i; } catch { /* sem internet: confere na próxima */ }
  if (logado()) contarRank(r, pos);
}

/* ================= avisos e janelas ================= */
let tAviso = 0;
function avisar(t) { const e = $('#ti'); e.textContent = t; e.classList.add('on'); clearTimeout(tAviso); tAviso = setTimeout(() => e.classList.remove('on'), 3200); }
function janela(html) { jan.innerHTML = html; if (!jan.open) { jan.showModal(); history.pushState({ jan: 1 }, ''); } }
const fecharJanela = () => { if (jan.open) { jan.close(); if (history.state?.jan) history.back(); } };
jan.addEventListener('cancel', (e) => { e.preventDefault(); fecharJanela(); });
jan.addEventListener('click', (e) => { if (e.target === jan) fecharJanela(); });

/* ================= telas ================= */
let tela = '', filtro = 'todos', abaCol = 'bichinhos', jogoRank = '', editando = false, nivel = 'facil', signo = null;
const CLARO = '#fff6e6', FUNDO = { entrar: '#ffb11f', horoscopo: '#1d1147' };
const FORA = ['entrar', 'esqueci', 'cadastro']; // telas de quem ainda não entrou
const RAIZES = ['inicio', 'favoritos', 'ranking', 'colecao', 'entrar']; // o perfil abre pela foto, no alto da tela inicial
function ir(t, novo = true) {
  if (novo && t !== tela) RAIZES.includes(t) && t !== 'inicio' && tela !== 'entrar' && t !== 'entrar' || !RAIZES.includes(t) ? history.pushState({ t }, '') : history.replaceState({ t }, '');
  tela = t; editando = false; pintar(true);
}
function pintar(topo) {
  const antes = $('.pagina, .cad', app), y = topo ? 0 : antes?.scrollTop || 0;
  app.innerHTML = TELAS[tela]();
  const r = $('.pagina, .cad', app); if (r) r.scrollTop = y;
  $('meta[name=theme-color]').content = FUNDO[tela] || CLARO; document.body.style.background = FUNDO[tela] || CLARO; DEPOIS[tela]?.();
}
addEventListener('popstate', (e) => {
  if (jan.open) { jan.close(); return; }
  if ($('#avatar')) { fecharAvatar(false); return; }
  if ($('#jogo')) { fecharJogo(false); return; }
  const t = e.state?.t || (logado() ? 'inicio' : 'entrar'); tela = logado() === FORA.includes(t) && !completando ? (logado() ? 'inicio' : 'entrar') : t; editando = false; pintar(true);
});

const arteE = arteGata((NO_APP ? '' : `<a class="sai" href="/?entrada" aria-label="Voltar para a página de entrada">${VOLTA}</a>`) + LOGO);
const campo = (id, r, x = '', t = 'text') => `<label class="c"><span>${r}</span><span class="cx"><input id="${id}" type="${t}" ${x}>${t === 'password' ? `<button type="button" data-olho="${id}" aria-label="Mostrar senha">${I('olho')}</button>` : ''}</span></label>`;
const form = (id, dentro, simples) => `<section class="tela entra ${simples ? 'cad' : ''}">${simples ? '' : arteE}<form class="form" id="f-${id}" novalidate>${dentro}</form></section>`;
const lugar = `<label class="c"><span>País</span><span class="cx"><select id="pais" autocomplete="country-name"></select>${I('baixo')}</span></label><div class="dois"><label class="c"><span>Estado</span><span class="cx" id="cx-estado"></span></label><label class="c"><span>Cidade</span><span class="cx" id="cx-cidade"></span></label></div>`;
let instalar = null; const instalado = NO_APP;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); instalar = e; if (tela === 'inicio' || tela === 'perfil' && !editando) pintar(); });
addEventListener('appinstalled', () => { instalar = null; if (tela === 'inicio' || tela === 'perfil' && !editando) pintar(); });
// no login a faixa entra sem redesenhar a tela, para não apagar o que a pessoa já escreveu
// Faixa no topo da tela inicial, só para quem abriu no navegador. O X esconde até a próxima visita
const semFaixa = () => { try { return !!sessionStorage.getItem('prismo-sem-faixa'); } catch { return false; } };
const faixaBaixar = () => instalado || semFaixa() ? '' : `<div class="bx"><i><img src="/entrada/p-gata.webp" alt=""></i><span><b>Instale o app</b><small>Tenha uma melhor experiência baixando o app</small></span><button class="bt" data-f="baixar">Baixar</button><button class="bxx" data-f="fecharFaixa" aria-label="Fechar">${I('x')}</button></div>`;

const novo = {}; let completando = false; // dados do cadastro em andamento
const TERMOS = '2027-01-02';
const jogosDoFiltro = () => todos().filter((j) => filtro === 'todos' || (filtro === 'gata' ? DA_GATA.includes(chaveJogo(j)) : filtro === 'easy' ? j.easy : filtro === '1' ? j.easy || /^1/.test(j.tag) : filtro === '2' ? /2|grupo/i.test(j.tag) : /grupo/i.test(j.tag)));
const botaoFav = (j) => { const f = ehFav(j); return `<button class="fv ${f ? 'on' : ''}" data-fav="${esc(chaveJogo(j))}" aria-pressed="${f}" aria-label="${f ? 'Tirar' : 'Guardar'} ${esc(j.nome)} ${f ? 'dos' : 'nos'} favoritos">${I('cora')}</button>`; };
const cardJogo = (j) => `<div class="m"><button class="ir" data-jogar="${esc(j.url)}">${capa(j)}<b>${esc(j.nome)}</b><small>${esc(sub(j))}</small></button>${!livre(j.url) ? `<span class="nv cad" role="img" aria-label="Para assinantes">${CADEADO}</span>` : j.teste ? '<span class="nv">Teste</span>' : j.novo ? '<span class="nv">Novo</span>' : ''}<span class="lf">${botaoFav(j)}</span></div>`;
const bolha = (t, img, k, x) => `<button class="s" ${x}><i><img class="${k}" src="${img}" alt=""></i>${/data-jogar/.test(x) && soGraca() ? `<u>${CADEADO}</u>` : ''}<em>${t}</em></button>`;
const AJUDA = WHATS + encodeURIComponent('Oi! Estou no aplicativo da PRISMO e preciso de ajuda.');
const SAC = () => `<a class="s" href="${AJUDA}" target="_blank" rel="noopener" aria-label="SAC no WhatsApp"><i class="sac"><svg viewBox="0 0 60 60" aria-hidden="true"><path d="M30 14c-10.500 0-18 6.500-18 15 0 4.700 2.300 8.700 6 11.400L16.500 48l8.200-4.500c1.700.4 3.500.5 5.300.5 10.500 0 18-6.500 18-15s-7.500-15-18-15z" fill="#fff6e6"/><g fill="#171614"><ellipse cx="24" cy="29" rx="2.700" ry="4.700"/><ellipse cx="36" cy="29" rx="2.700" ry="4.700"/></g></svg></i><em>SAC</em></a>`;
const fil = (l, atual, dado, r) => `<div class="fil" role="group" aria-label="${r}">${l.map(([k, n]) => `<button data-${dado}="${k}" class="${atual === k ? 'on' : ''}" aria-pressed="${atual === k}">${n}</button>`).join('')}</div>`;
const EMAIL = campo('email', 'E-mail', 'autocomplete="email" inputmode="email" autocapitalize="none"', 'email');
// data escrita só com números; as barras entram sozinhas. Guardada como 1990-12-31
const NASC = campo('nascimento', 'Nascimento', 'autocomplete="bday" inputmode="numeric" maxlength="10" placeholder="dd/mm/aaaa"');
const lerData = (t) => { const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(t || ''); if (!m) return ''; const d = `${m[3]}-${m[2]}-${m[1]}`, x = new Date(d + 'T12:00:00'); return !isNaN(x) && x.getDate() === +m[1] && x.getMonth() === m[2] - 1 && +m[3] >= 1900 && d < isoDia(diaAgora()) ? d : ''; }, verData = (d) => (d ? String(d).slice(0, 10).split('-').reverse().join('/') : '');
const ZAP = campo('whatsapp', 'WhatsApp', 'autocomplete="tel" inputmode="tel" maxlength="20" placeholder="(41) 90000-0000"', 'tel');
const dataCurta = (d) => d.toLocaleDateString('pt-BR');

const INDIQUE = () => `<button class="cv" data-ir="amigos"><img src="/entrada/gata-oi.webp?v=1" alt=""><span><h2>Indique amigos</h2><small>Ganhe roupinhas para o seu avatar</small></span>${I('presente')}</button>`;
// quem não assina: os jogos de graça primeiro, depois a assinatura e os jogos fechados
const inicioGraca = () => `<div class="tt"><h2>Jogue de graça</h2></div><div class="grade gra">${DE_GRACA.map((u) => todos().find((j) => chaveJogo(j) === u)).filter(Boolean).map(cardJogo).join('')}</div>${convite()}${INDIQUE()}<div class="tt"><h2>Para assinantes</h2></div>`;

const ACEITE = `<label class="tm"><input type="checkbox" id="aceito"><i>${I('ok')}</i><span>Li e aceito os <a href="termos.html" data-doc>termos de uso</a> e a <a href="privacidade.html" data-doc>política de privacidade</a></span></label>`;
const ETAPAS = [3, 10, 20].map((q) => { const m = MEDALHAS.find((x) => x[0] === 'amigos' + q); return { q, r: ROUPINHAS[m[0]].length, arte: (tem) => desenhoMedalha(m, tem) }; });
// menor de 18: aparece mais uma caixa, e o aceite fica guardado com "+resp" no fim
const RESP = `<label class="tm" id="cx-resp" hidden><input type="checkbox" id="resp"><i>${I('ok')}</i><span>Meu responsável leu os termos e a política de privacidade e autorizou esta conta</span></label>`;
const idade = (d) => { const h = isoDia(diaAgora()); return +h.slice(0, 4) - +d.slice(0, 4) - (h.slice(5) < d.slice(5) ? 1 : 0); };
const menor = (t) => { const d = lerData(t); return !!d && idade(d) < 18; };
const atualizando = () => completando && !!(cad.aceite && cad.nome && cad.sobrenome && cad.estado && cad.cidade && eu?.apelido);
const verResp = () => { const c = $('#cx-resp'); if (c) c.hidden = !menor($('#nascimento').value); };

const TELAS = {
  entrar: () => form('entrar', `<h1>Bora jogar?</h1>${EMAIL}${campo('senha', 'Senha', 'autocomplete="current-password"', 'password')}<button type="button" class="esq" data-ir="esqueci">Esqueci a senha</button><p class="erro" role="alert"></p><button class="bt az">Entrar</button><button type="button" class="bt cl" data-ir="cadastro">Criar conta</button>`),
  esqueci: () => form('esqueci', `${cab('Nova senha')}${EMAIL}<p class="erro" role="alert"></p><button class="bt az">Enviar link</button>`, true),
  // quem já tem conta completa só informa o que falta (o nascimento) e aceita os termos novos
  cadastro: () => atualizando() ? form('cadastro', `${cab('Atualize seu cadastro')}<div class="cena-a atu"><img src="/entrada/p-pitu.webp" alt=""><img src="/entrada/p-gata.webp" alt=""><img src="/entrada/p-madame.webp" alt=""></div><p class="atp">Para continuar jogando, informe sua data de nascimento. É só desta vez.</p>${NASC}${cad.whatsapp ? '' : ZAP}${RESP}${ACEITE}<p class="erro" role="alert"></p><button class="bt az">Salvar e continuar</button>`, true) : form('cadastro', `${cab(completando ? 'Complete sua conta' : 'Crie sua conta')}${campo('apelido', 'Apelido', 'autocomplete="nickname" maxlength="12" placeholder="Aparece no ranking"')}<div class="dois">${campo('nome', 'Nome', 'autocomplete="given-name" maxlength="40" autocapitalize="words"')}${campo('sobrenome', 'Sobrenome', 'autocomplete="family-name" maxlength="60" autocapitalize="words"')}</div>${completando ? '' : `${EMAIL}${campo('senha', 'Senha', 'autocomplete="new-password" placeholder="6 caracteres ou mais"', 'password')}`}<div class="dois">${NASC}${ZAP}</div>${lugar}${RESP}${ACEITE}<p class="erro" role="alert"></p><button class="bt az">${completando ? 'Salvar' : 'Criar conta'}</button>`, true),

  inicio: () => {
    return `<section id="inicio" class="tela casca">${nav('inicio')}<div class="pagina">${faixaBaixar()}<header class="top">${LOGO}<div class="sto">${bolha('Karaokê', '/karaoke/img/gata.webp', 'g', 'data-jogar="/karaoke/"')}${bolha('Máquina', '/img/maquina.webp', 'q', 'data-jogar="/jogos/maquina/?embed"')}${bolha('Horóscopo', imgBichinho('madame'), '', 'data-ir="horoscopo"')}${SAC()}</div>${topoDir()}</header>
    ${soGraca() ? inicioGraca() : destaque() + INDIQUE()}
    <div class="filx">${fil([['todos', 'Todos'], ['gata', 'Jogos da gata'], ['easy', 'Easy Prismy'], ['1', '1 player'], ['2', '2 players'], ['g', 'Em grupo']], filtro, 'fil', 'Filtrar jogos')}<button class="fseta" data-f="maisFiltros" aria-label="Ver mais categorias">${I('lado')}</button></div><div class="grade">${jogosDoFiltro().filter((j) => !soGraca() || !livre(j.url)).map(cardJogo).join('')}</div></div></section>`;
  },
  favoritos: () => {
    const l = todos().filter(ehFav);
    return `<section id="favoritos" class="tela casca">${nav('favoritos')}<div class="pagina">${cab('Favoritos', false)}${l.length ? `<div class="grade" style="padding-top:0">${l.map(cardJogo).join('')}</div>` : `<div class="vazio">${I('cora')}<h2>Nenhum favorito ainda</h2><p>Toque no coração de um jogo para ele ficar aqui.</p><button class="bt az" data-ir="inicio">Ver os jogos</button></div>`}</div></section>`;
  },
  desafio: () => {
    const h = diaAgora();
    const prox = EASY.dia.find((j) => !acabou(j.id)), algum = EASY.dia.some((j) => EASY_PRISMY.partida(j.id)?.dia === h);
    return `<section id="desafio" class="tela casca"><div class="pagina">${cab('Desafio do dia')}<div class="dia"><div class="cal">${CALENDARIO}</div><div>${EASY.dia.map((j) => { const p = EASY_PRISMY.partida(j.id), hj = p?.dia === h && p.fim; return `<button class="tj" data-jogar="${j.url}">${j.arte}<div><h3>${esc(j.nome)}</h3><small>${esc(sub(j))}</small></div>${hj ? `<span class="ok">${p.desistiu ? 'Desistiu' : relogio(p.seg)}</span>` : ''}</button>`; }).join('')}${prox ? `<button class="bt az bg" data-jogar="${prox.url}">${algum ? 'Continuar' : 'Começar'}</button>` : ''}</div></div></div></section>`;
  },
  colecao: () => {
    const abas = [['bichinhos', 'Bichinhos'], ['medalhas', 'Medalhas']], tit = (t, a, b) => `<div class="tt"><h2>${t}</h2><em>${a} de ${b}</em></div>`;
    const bi = (t) => { const n = eu?.colecao?.[t] || 0; return `<div class="bi ${n ? '' : 'nao'}"><i><img src="${imgBichinho(t)}" alt="" loading="lazy"></i>${n > 1 ? `<span class="vz2">${n}x</span>` : ''}<b>${n ? NOMES[t] : '?'}</b></div>`; };
    const grupo = (t, l) => tit(t, l.filter((k) => eu?.colecao?.[k] > 0).length, l.length) + `<div class="g3">${l.map(bi).join('')}</div>`;
    const corpo = abaCol === 'bichinhos' ? grupo('Bichinhos', TIPOS_VALIDOS.filter((t) => !BICHARADA.includes(t))) + grupo('The Animals Game', BICHARADA)
      : tit('Medalhas', minhasMedalhas(), MEDALHAS.length) + `<div class="cm">${CATEGORIAS_MEDALHAS.map((l) => `<div class="g3 gm">${l.map(medalha).join('')}</div>`).join('')}</div>`;
    return `<section class="tela casca">${nav('colecao')}<div class="pagina">${cab('Coleção', false)}<div class="abas" role="group" aria-label="Coleção">${abas.map(([k, n]) => `<button data-col="${k}" class="${k === abaCol ? 'on' : ''}" aria-pressed="${k === abaCol}">${n}</button>`).join('')}</div>${corpo}</div></section>`;
  },
  assinar: () => `<section id="assinar" class="tela casca"><div class="pagina">${cab('Assinatura')}${telaAssinar(I, todos().filter((j) => !DE_GRACA.includes(chaveJogo(j))).length)}</div></section>`,
  amigos: () => `<section id="amigos" class="tela casca"><div class="pagina">${cab('Indique amigos')}${telaAmigos(I, ETAPAS)}</div></section>`,
  horoscopo: () => {
    if (!HORO) return `<section id="horoscopo" class="tela casca"><div class="pagina">${cab('Horóscopo')}<p>Não deu para carregar. Confira a internet e volte aqui.</p></div></section>`;
    const agora = Date.now(), e = HORO.E.find((x) => agora >= Date.parse(x.de) && agora < Date.parse(x.ate)), H = { ...HORO.H, ...(e ? { titulo: e.titulo, ceu: e.ceu } : {}) }, S = H.signos.map((s, i) => ({ ...s, ...(e ? e.textos[i] : {}) }));
    if (signo === null) { const g = localStorage.getItem('prismo-signo'); signo = g !== null && +g >= 0 && +g < 12 ? +g : diaAgora() % 12; }
    const s = S[signo];
    return `<section id="horoscopo" class="tela casca"><div class="pagina">${cab(esc(H.titulo || 'Horóscopo'))}<div class="hs"><img src="${imgBichinho('madame')}" alt="Madame Ratô"><p>${esc(H.ceu)}</p></div><div class="sg" role="group" aria-label="Signos">${S.map((x, i) => `<button data-signo="${i}" class="${i === signo ? 'on' : ''}" aria-pressed="${i === signo}"><b>${x.simbolo}\uFE0E</b>${x.nome}</button>`).join('')}</div><div class="le" aria-live="polite"><h2>${s.nome}</h2><small>${s.datas}</small><p>${esc(s.texto)}</p><p><strong>Conselho da Madame:</strong> ${esc(s.dica)}</p></div></div></section>`;
  },
  ranking: () => {
    const R = listaRank(), r = rankAtual();
    return `<section id="ranking" class="tela casca">${nav('ranking')}<div class="pagina">${cab('Ranking', false)}<div class="lados"><div class="pk">${R.map((x) => { const on = x === r || x.id === r?.id; return `<button data-rank="${x.id}" class="${on ? 'on' : ''}" aria-pressed="${on}">${capa(x.j)}${ehFav(x.j) ? `<i>${I('cora')}</i>` : ''}<span>${esc(x.j.nome)}</span></button>`; }).join('')}</div><div><div class="tt rt"><h2>${esc(r?.j.nome || '')}</h2><em>${{ mes: 'neste mês', semana: 'nesta semana', dia: 'hoje' }[r?.p] || ''}</em>${r ? botaoFav(r.j) : ''}</div>${r?.n ? `<div class="nv3">${fil([['facil', 'Fácil'], ['medio', 'Médio'], ['dificil', 'Difícil']], nivel, 'nivel', 'Nível')}</div>` : ''}<ol class="rk" aria-live="polite"><li class="rec">Carregando...</li></ol></div></div></div></section>`;
  },
  perfil: () => {
    const n = [[estrelas(), 'estrela', 'estrelas', 'estrela'], [pelucias().length, 'bichinho', 'bichinhos', 'bicho'], [minhasMedalhas(), 'medalha', 'medalhas', 'medalha']], trava = trocaApelidoEm(eu);
    const linha = (t, v) => `<div><dt>${t}</dt><dd>${esc(v || 'Não informado')}</dd></div>`, uf = UFS.find((u) => u[0] === cad.estado)?.[1] || cad.estado;
    const dados = editando ? `<form class="form" id="f-dados" novalidate>${campo('apelido', 'Apelido', `maxlength="12" ${trava ? 'disabled' : ''}`).replace('</label>', `<small>${trava ? `Você pode trocar de novo em ${dataCurta(trava)}.` : 'Aparece no ranking. Dá para trocar uma vez por mês.'}</small></label>`)}<div class="dois">${campo('nome', 'Nome', 'maxlength="40" autocapitalize="words"')}${campo('sobrenome', 'Sobrenome', 'maxlength="60" autocapitalize="words"')}</div>${ZAP}${lugar}<p class="erro" role="alert"></p><div class="dois"><button type="button" class="bt cl" data-f="cancelar">Cancelar</button><button class="bt az">Salvar</button></div></form>`
      : `<dl>${linha('Apelido', eu?.apelido)}${linha('Nome', cad.nome)}${linha('Sobrenome', cad.sobrenome)}${linha('Nascimento', verData(cad.nascimento))}${linha('E-mail', conta?.email)}${linha('WhatsApp', cad.whatsapp)}${linha('País', cad.pais)}${linha('Estado', uf)}${linha('Cidade', cad.cidade)}</dl>`;
    return `<section id="perfil" class="tela casca">${nav('perfil')}<div class="pagina">${cab('Perfil')}<div class="pf"><button class="foto" data-f="avatar" aria-label="Trocar avatar"><span class="av ${temFoto() ? 'ft' : ''}" style="background:${corAv()}"><img src="${fotoAv()}" alt=""></span>${I('lapis')}</button><div><h2>${esc(eu?.apelido || 'Sem apelido')}</h2><p>${esc(conta?.email || '')}</p></div></div>
    <div class="nu" role="group" aria-label="Conquistas">${n.map(([q, um, mais, ic]) => `<span>${I(ic)}<b>${q}</b>${q === 1 ? um : mais}</span>`).join('')}</div>${assinatura()}<button class="bt cl ind" data-ir="amigos">${I('presente')}Indique amigos</button>
    <div class="dl"><div class="tt"><h2>Meus dados</h2>${editando ? '' : `<button class="lap" data-f="editar" aria-label="Editar meus dados">${I('lapis')}</button>`}</div>${dados}</div>
    <button class="lig" role="switch" aria-checked="${somLigado()}" data-f="som"><span><b>Som dos jogos</b><small>Vale para todos, menos o karaokê</small></span><i></i></button>
    <div class="li"><a href="termos.html" data-doc>Termos de uso</a><a href="privacidade.html" data-doc>Privacidade</a><a href="${AJUDA}" target="_blank" rel="noopener">Falar com a PRISMO</a><button data-f="sair">Sair da conta</button><button class="fr" data-f="apagar">Apagar minha conta</button></div></div></section>`;
  },
};
const feito = (id) => { const p = EASY_PRISMY.partida(id); return !!p && p.dia === diaAgora() && p.fim && !p.desistiu; };
const acabou = (id) => { const p = EASY_PRISMY.partida(id); return !!p && p.dia === diaAgora() && p.fim; };
function medalha(m) {
  const n = tenho(m[0]); return `<button class="md ${n ? '' : 'nao'}" data-med="${m[0]}">${desenhoMedalha(m, n > 0)}${n > 1 ? `<span class="vz2">${n}x</span>` : ''}<b>${m[1]}</b></button>`;
}
function abrirMedalha(id) {
  const m = MEDALHAS.find((x) => x[0] === id), n = tenho(id), falta = id === 'jogos' && !n ? faltaJogar() : [], total = listaJogos().length;
  const quanto = id === 'jogos' && !n ? `Você já jogou ${total - falta.length} de ${total}.${falta.length <= 5 ? ' Falta ' + falta.map((j) => esc(j.nome)).join(', ') + '.' : ''}` : id === 'pegou30' ? `Você já pegou ${pegos()}.` : '';
  janela(`<div class="jm">${desenhoMedalha(m, n > 0)}<h2>${m[1]}</h2><p>${m[4]}</p>${quanto ? `<p>${quanto}</p>` : ''}<p><b>${n ? `Você já ganhou ${n === 1 ? 'uma vez' : n + ' vezes'}.` : 'Você ainda não ganhou esta.'}</b></p></div><button class="bt cl" data-fechar>Fechar</button>`);
}

/* ================= ranking: só leitura, direto do banco ================= */
const TETO = 90000, tempoP = (p) => relogio(TETO - p), numero = (p) => p.toLocaleString('pt-BR');
// p: período. mes = pasta por mês | semana = campo "semana" na mesma pasta | dia = pasta por dia. n: tem níveis
const RANKS = {
  'Xeque Miau': { id: 'xeque-miau-tempo', p: 'mes', f: tempoP }, Gatinete: { id: 'gatinete-fuga', p: 'mes' }, Blocos: { id: 'tetris', p: 'mes' }, 'Torre de Lanche': { id: 'torre-de-lanche', p: 'mes' }, 'Paciência': { id: 'paciencia', p: 'mes', f: tempoP }, 'Flap Burger': { id: 'flapburger', p: 'mes' },
  Miaudoku: { id: 'miaudoku', p: 'mes', n: 1, f: tempoP }, 'Campo Minado': { id: 'campo-minado', p: 'mes', n: 1, f: tempoP }, 'Campo Miado': { id: 'campo-miado', p: 'mes', n: 1, f: tempoP }, Flechinha: { id: 'flechinha', p: 'mes' }, 'Chora, Hermano!': { id: 'chora-hermano', p: 'mes' }, 'Purr Ball': { id: 'purr-ball', p: 'mes' },
  // a Tacada guarda todos os meses na mesma pasta, e ganha quem usa menos tacadas
  Tacada: { id: 'sinuca', p: 'mes', pasta: 'sinuca', menos: 1, f: (p) => p + (p === 1 ? ' tacada' : ' tacadas') },
};
const RANKS_EASY = { 'Queeeeen!': { id: 'queeeeen-desafio', p: 'dia', f: tempoP }, Ladrilho: { id: 'ladrilho-desafio', p: 'dia', f: tempoP }, 'Linguiça': { id: 'linguica-desafio', p: 'dia', f: tempoP }, Soneca: { id: 'soneca', p: 'mes' }, Jujuba: { id: 'jujuba', p: 'mes' }, Borboleta: { id: 'borboleta', p: 'mes', f: tempoP }, Chiclete: { id: 'chiclete', p: 'mes' }, 'Cobogó': { id: 'cobogo', p: 'mes' }, 'Bololô': { id: 'bololo', p: 'mes' }, 'Fry Fly': { id: 'fry-fly-fases', p: 'mes', f: (p) => p + (p === 1 ? ' fase' : ' fases') }, 'Toc da gata': { id: 'toc-da-gata', p: 'mes' }, Escala: { id: 'escala', p: 'mes' }, Pianinho: { id: 'pianinho', p: 'mes' }, 'Buuuuuh!': { id: 'buuuuuh', p: 'mes', f: (p) => p > 50 ? 'escapou' : 'fase ' + p },
};
const EASY_POR_URL = { '/jogos/tetris2/': { id: 'tetris2', p: 'mes' } };
// favoritos primeiro, depois em ordem alfabética
const listaRank = () => todos().map((j) => { const r = j.easy ? EASY_POR_URL[chaveJogo(j)] || RANKS_EASY[j.nome] : RANKS[j.nome]; return r && { j, ...r }; }).filter(Boolean).sort((a, b) => ehFav(b.j) - ehFav(a.j) || a.j.nome.localeCompare(b.j.nome, 'pt'));
const rankAtual = () => { const R = listaRank(); return R.find((x) => x.id === jogoRank) || R[0]; };
const mesAgora = () => isoDia(diaAgora()).slice(0, 7);
function semanaAgora() { const h = diaAgora(); return isoDia(h - (h + 3) % 7); }
// Cada linha lida do banco gasta a cota do dia: lê só os 10 primeiros e, se a pessoa não estiver neles, a linha dela e a posição
const BANCO = 'https://firestore.googleapis.com/v1/projects/prismo-jogos/databases/(default)/documents/jogos/', CHAVE_BANCO = '?key=AIzaSyCWDUfZ_1tgsIdJMxrP-di5BKiy0IPPHO0';
const pastaRank = (r, nv) => r.pasta || (r.p === 'dia' ? `${r.id}-${isoDia(diaAgora())}` : r.p === 'mes' ? `${r.id}${r.n ? '-' + nv : ''}-${mesAgora()}` : r.id);
const onde = (campo, op, value) => ({ fieldFilter: { field: { fieldPath: campo }, op, value } }), juntos = (l) => l.length > 1 ? { compositeFilter: { op: 'AND', filters: l } } : l[0];
const daSemana = (r) => r.pasta ? [onde('semana', 'EQUAL', { stringValue: mesAgora() + '-01' })] : r.p === 'semana' ? [onde('semana', 'EQUAL', { stringValue: semanaAgora() })] : [];
const DE = [{ collectionId: 'ranking' }], ordem = (r) => [{ field: { fieldPath: 'pontos' }, direction: r.menos ? 'ASCENDING' : 'DESCENDING' }];
async function perguntar(pasta, acao, corpo) { const x = await prazo(fetch(`${BANCO}${pasta}:${acao}${CHAVE_BANCO}`, { method: 'POST', body: JSON.stringify(corpo) }), 12000); if (!x.ok) throw new Error('banco ' + x.status); return x.json(); }
const linhasRank = (j) => j.filter((d) => d.document).map(({ document: { fields: f } }) => ({ nome: f.nome?.stringValue || '', pontos: Number(f.pontos?.integerValue) || 0, t: Date.parse(f.quando?.timestampValue || 0) || 0 })).filter((d) => d.nome);
async function lerRank(r, nv = nivel, ate = 10) {
  if (DEMO) return [['BIA', 89950], ['TOMAS', 89900], ['KARLA', 89800], ['NINA', 89700], ['LEO', 89650], ['RAFA', 89600], ['DUDA', 89500]].map(([nome, pontos]) => ({ nome, pontos: r.f === tempoP ? pontos : r.menos ? Math.round((90040 - pontos) / 5) : Math.round((pontos - 89000) * 2) }));
  const f = daSemana(r), q = { from: DE, orderBy: ordem(r), limit: ate, ...(f.length ? { where: juntos(f) } : {}) };
  return linhasRank(await perguntar(pastaRank(r, nv), 'runQuery', { structuredQuery: q })).sort((a, b) => (r.menos ? a.pontos - b.pontos : b.pontos - a.pontos) || a.t - b.t);
}
async function meuLugar(r, nv, nome) {
  const pasta = pastaRank(r, nv), minha = linhasRank(await perguntar(pasta, 'runQuery', { structuredQuery: { from: DE, where: juntos([onde('nome', 'EQUAL', { stringValue: nome }), ...daSemana(r)]), limit: 1 } }))[0]; if (!minha) return null;
  const n = await perguntar(pasta, 'runAggregationQuery', { structuredAggregationQuery: { structuredQuery: { from: DE, where: juntos([...daSemana(r), onde('pontos', r.menos ? 'LESS_THAN' : 'GREATER_THAN', { integerValue: String(minha.pontos) })]), orderBy: ordem(r) }, aggregations: [{ alias: 'n', count: {} }] } });
  return { ...minha, pos: Math.max(10, Number(n[0]?.result?.aggregateFields?.n?.integerValue) || 0) };
}
// guarda por 5 minutos o que já leu. Sair de um jogo limpa, para o ponto novo aparecer na hora
const rankLido = new Map();
function rankDaTela(r, nv, nome) {
  const k = pastaRank(r, nv) + '|' + mesAgora() + '|' + nome, g = rankLido.get(k); if (g && Date.now() - g.em < 300000) return g.p;
  const p = (async () => { const l = await lerRank(r, nv), fora = nome && !DEMO && l.length > 9 && !l.some((x) => chaveNome(x.nome) === nome); return { l, eu1: fora ? await meuLugar(r, nv, nome).catch((e) => { console.warn('posição', e); return null; }) : null }; })();
  rankLido.set(k, { em: Date.now(), p }); p.catch(() => rankLido.delete(k)); return p;
}
let pedido = 0;
async function mostrarRank() {
  const r = rankAtual(), n = ++pedido; if (!r) return; const eunome = chaveNome(eu?.apelido);
  $('.pk .on')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  try {
    const { l, eu1 } = await rankDaTela(r, nivel, eunome); if (n !== pedido || tela !== 'ranking') return;
    const pos = l.findIndex((x) => chaveNome(x.nome) === eunome), li = (x, i, fora) => `<li class="${i === pos || fora ? 'eu' : ''} ${fora ? 'fora' : ''}"><b>${i + 1}º</b><span>${esc(bonito(x.nome))}</span>${(r.f || numero)(x.pontos)}</li>`;
    $('.rk').innerHTML = l.length ? l.slice(0, 10).map((x, i) => li(x, i)).join('') + (eu1 ? li(eu1, eu1.pos, true) : '') : '<li class="rec">Ninguém jogou ainda</li>';
    contarRank(r, pos); if ((pos >= 0 || eu1) && !DEMO && r.id === 'xeque-miau-tempo' && !tenho('gata')) ganhar('gata');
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
  entrar() { const e = ler('app-prismo-email'); if (e) $('#email').value = e; acordarGata(app); },
  cadastro() { for (const k of ['apelido', 'nome', 'sobrenome', 'nascimento', 'email', 'whatsapp', 'senha']) if ($('#' + k)) $('#' + k).value = novo[k] || ''; montarLugar(); $('#aceito').checked = !!novo.aceito; $('#resp').checked = !!novo.resp; verResp(); },
  inicio() { const f = $('.fil'), s = $('.fseta'), v = () => { s.hidden = f.scrollLeft + f.clientWidth > f.scrollWidth - 12; }; f.addEventListener('scroll', v, { passive: true }); v(); },
  ranking: mostrarRank, desafio() { conferirMedalhas(); const h = diaAgora(), k = 'easy-prismy-riscado'; pintarCalendario(cad.dias || [], h, ler(k) !== h, () => guardar(k, h)); },
  perfil() { if (!editando) return; for (const k of ['nome', 'sobrenome', 'whatsapp']) $('#' + k).value = cad[k] || ''; $('#apelido').value = eu?.apelido || ''; montarLugar(); },
};
const guardaTela = () => { for (const k of ['nome', 'sobrenome', 'nascimento', 'apelido', 'email', 'whatsapp', 'senha', 'pais', 'estado', 'cidade']) if ($('#' + k)) novo[k] = k === 'senha' ? $('#senha').value : V(k); if ($('#aceito')) { novo.aceito = $('#aceito').checked; novo.resp = $('#resp').checked; } };
const ENVIAR = {
  async entrar() {
    const email = V('email'), senha = $('#senha').value; if (!emailOk(email)) return erro('Confira o e-mail.', 'email'); if (!senha) return erro('Escreva sua senha.', 'senha');
    const antes = eu; eu = null; try { await B.entrar(email, senha); } catch (e) { eu = antes; throw e; } if (DEMO) eu = B.eu(); guardar('app-prismo-email', email); await entrou();
  },
  async esqueci() { const e = V('email'); if (!emailOk(e)) return erro('Confira o e-mail.', 'email'); await B.esqueci(e); erro('Enviamos o link. Se não chegar em alguns minutos, olhe o spam.', '', true); },
  async cadastro() {
    guardaTela(); const ap = limpo(novo.apelido).slice(0, 12), z = novo.whatsapp.replace(/\D/g, '');
    if (!chaveNome(ap)) return erro('Escolha um apelido com letras ou números.', 'apelido'); if (!limpo(novo.nome)) return erro('Escreva seu nome.', 'nome'); if (!limpo(novo.sobrenome)) return erro('Escreva seu sobrenome.', 'sobrenome');
    const nasc = lerData(novo.nascimento);
    if (!completando) { if (!emailOk(novo.email)) return erro('Confira o e-mail.', 'email'); if (novo.senha.length < 6) return erro('A senha precisa ter 6 caracteres ou mais.', 'senha'); }
    if (!nasc) return erro('Confira a data de nascimento. Exemplo: 31/12/1990.', 'nascimento'); if (z && z.length < 8) return erro('Confira o WhatsApp ou deixe em branco.', 'whatsapp'); if (!novo.estado) return erro('Escolha seu estado.', 'estado'); if (!novo.cidade) return erro('Escolha sua cidade.', 'cidade'); if (!novo.aceito) return erro('Para continuar, aceite os termos e a política de privacidade.'); if (menor(novo.nascimento) && !novo.resp) return erro('Você tem menos de 18 anos. Peça para o seu responsável ler e autorizar.');
    if (!DEMO && chaveNome(ap) !== chaveNome(eu?.apelido) && !(await prazo(PRISMO_NOMES.checar(ap), 5000).catch(() => ({ livre: true }))).livre) return erro('Esse apelido já tem dono. Escolha outro.', 'apelido');
    const d = { nome: limpo(novo.nome), sobrenome: limpo(novo.sobrenome), nascimento: nasc, whatsapp: novo.whatsapp, pais: novo.pais, estado: novo.estado, cidade: novo.cidade, aceite: TERMOS + (menor(novo.nascimento) ? '+resp' : '') };
    if (completando) { if (ap !== eu?.apelido) await B.mudarApelido(ap); await salvarCadastro(d); completando = false; limparNovo(); return comecar(); }
    ocupado = true;
    try { await B.criarConta(novo.email, novo.senha, ap); }
    catch (e) { ocupado = false; conta = B.conta(); if (!logado() && e instanceof Recusa) return erro(e.motivo.replace('Esse nome', 'Esse apelido'), /senha/i.test(e.motivo) ? 'senha' : /nome/i.test(e.motivo) ? 'apelido' : /e-mail/i.test(e.motivo) ? 'email' : ''); if (!logado()) throw e; }
    guardar('app-prismo-email', novo.email); conta = B.conta(); await esperar(() => eu?.apelido, 7000); await carregarCadastro(); await salvarCadastro(d); limparNovo(); ocupado = false; comecar();
  },
  async dados() {
    const ap = limpo(V('apelido')).slice(0, 12), z = V('whatsapp').replace(/\D/g, ''); if (!chaveNome(ap)) return erro('Escolha um apelido com letras ou números.', 'apelido');
    if (!limpo(V('nome'))) return erro('Escreva seu nome.', 'nome'); if (z && z.length < 8) return erro('Confira o WhatsApp ou deixe em branco.', 'whatsapp');
    const d = { nome: limpo(V('nome')), sobrenome: limpo(V('sobrenome')), whatsapp: V('whatsapp'), pais: V('pais'), estado: V('estado'), cidade: V('cidade') };
    if (ap !== eu?.apelido) { try { await B.mudarApelido(ap); } catch (e) { if (e instanceof Recusa) return erro(e.motivo.replace('Esse nome', 'Esse apelido').replace('trocou o nome', 'trocou o apelido'), 'apelido'); throw e; } if (DEMO) eu = B.eu(); }
    await salvarCadastro(d); limparNovo(); editando = false; pintar(); avisar('Dados salvos');
  },
};
const limparNovo = () => Object.keys(novo).forEach((k) => delete novo[k]);
let ocupado = false, enviando = false;
document.addEventListener('submit', async (e) => {
  e.preventDefault(); const k = e.target.id.slice(2); if (enviando || !ENVIAR[k]) return; const b = $('.bt.az', e.target); enviando = true; if (b) b.disabled = true; erro('');
  try { await ENVIAR[k](); } catch (x) { console.warn(x); erro(x instanceof Recusa ? x.motivo : 'Não deu certo agora. Tente de novo.'); } finally { enviando = false; if (b) b.disabled = false; }
});
document.addEventListener('input', (e) => { if (e.target.id !== 'nascimento') return; const n = e.target.value.replace(/\D/g, '').slice(0, 8), apagou = e.inputType?.startsWith('delete'); e.target.value = n.length > 4 ? `${n.slice(0, 2)}/${n.slice(2, 4)}/${n.slice(4)}` : n.length > 2 ? `${n.slice(0, 2)}/${n.slice(2)}` : n + (n.length === 2 && !apagou ? '/' : '');  verResp(); });
document.addEventListener('change', (e) => {
  if (e.target.id === 'pais') { guardaTela(); novo.estado = novo.cidade = ''; montarLugar(); }
  else if (e.target.id === 'estado' && e.target.matches('select')) { novo.estado = e.target.value; novo.cidade = ''; e.target.classList.toggle('vz', !novo.estado); montarCidades(); }
  else if (e.target.id === 'cidade') e.target.classList.toggle('vz', !e.target.value);
});

const FAZER = {
  assinar() { if (!jan.open) return ir('assinar'); addEventListener('popstate', () => setTimeout(() => ir('assinar')), { once: true }); fecharJanela(); },
  pagar() { if (ASSINATURA.link) open(ASSINATURA.link, '_blank', 'noopener'); else avisar('Prévia: o pagamento ainda não está ligado'); },
  baixar() { if (instalar) return FAZER.instalar(); location.href = '/app/instalar/'; },
  fecharFaixa() { try { sessionStorage.setItem('prismo-sem-faixa', '1'); } catch { /* ignora */ } $('.bx')?.remove(); },
  async convidar() { const l = amigos.link(); if (!l) return buscarAmigos(true); const d = { title: 'PRISMO', text: 'Vem jogar comigo na PRISMO!', url: l }; if (navigator.share) { try { await navigator.share(d); return; } catch (e) { if (e.name === 'AbortError') return; } } FAZER.copiar(); },
  async copiar() { const l = amigos.link(); if (!l) return; try { await navigator.clipboard.writeText(l); avisar('Link copiado'); } catch { const c = $('#meu-link'); c?.focus(); c?.select(); avisar('Segure no link para copiar'); } },
  async tentarAmigos() { buscarAmigos(true); },
  async instalar() { if (!instalar) return; instalar.prompt(); await instalar.userChoice; instalar = null; if (tela !== 'entrar') pintar(); },
  maisFiltros() { const f = $('.fil'); f.scrollBy({ left: f.clientWidth * 0.7, behavior: 'smooth' }); },
  som() { ligarSom(!somLigado()); $('.lig').setAttribute('aria-checked', somLigado()); },
  gerenciar() { if (ASSINATURA.gerenciar) open(ASSINATURA.gerenciar, '_blank', 'noopener'); else avisar('Ainda não dá para gerenciar por aqui'); },
  criarAvatar() { const abre = () => { removeEventListener('popstate', abre); if (!$('#avatar')) setTimeout(abrirAvatar, 30); }; addEventListener('popstate', abre); fecharJanela(); },
  avatar() { abrirAvatar(); },
  editar() { limparNovo(); Object.assign(novo, { pais: cad.pais || 'Brasil', estado: cad.estado, cidade: cad.cidade }); editando = true; pintar(); },
  cancelar() { editando = false; limparNovo(); pintar(); },
  sair() { janela('<h2>Sair da conta?</h2><button class="bt az" data-f="sairSim">Sair</button><button class="bt cl" data-fechar style="margin-top:10px">Cancelar</button>'); },
  async sairSim() { fecharJanela(); await B.sair(); },
  apagar() { janela(`<h2>Apagar tudo mesmo?</h2><p style="margin-bottom:16px">Seu cadastro, os bichinhos, as estrelas e as medalhas somem para sempre.</p><p class="erro" role="alert"></p><button class="bt" style="background:#b80038;color:#fff" data-f="apagarSim">Sim, apagar</button><button class="bt cl" data-fechar style="margin-top:10px">Cancelar</button>`); },
  async apagarSim() { const c = CH(); try { const cr = await B.cracha?.().catch(() => null); await B.apagarConta(); await amigos.apagar(cr); localStorage.removeItem('prismo-entrou'); localStorage.removeItem(c); localStorage.removeItem('app-prismo-email'); fecharJanela(); avisar('Conta apagada'); } catch (e) { erro(e instanceof Recusa ? e.motivo : 'Não deu certo agora. Tente de novo.'); } },
};
function favoritar(k, b) {
  const l = cad.favoritos || [], tinha = l.includes(k), y = $('.pk')?.scrollLeft; if (tela === 'ranking') jogoRank = rankAtual().id;
  cad.favoritos = tinha ? l.filter((x) => x !== k) : [...l, k];
  if (tela === 'inicio') { b.classList.toggle('on', !tinha); b.setAttribute('aria-pressed', !tinha); } else { pintar(); if ($('.pk')) $('.pk').scrollLeft = y; }
  avisar(tinha ? 'Saiu dos favoritos' : 'Foi para os favoritos'); salvarCadastro();
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button, a'); if (!b) return; const d = b.dataset;
  if (d.jogar) abrirJogo(d.jogar);
  else if ('doc' in d) { e.preventDefault(); abrirJogo(new URL(b.getAttribute('href'), location.href).pathname); }
  else if (d.ir) { if (d.ir === 'cadastro') completando = false; ir(d.ir); }
  else if ('voltar' in d) { guardaTela(); if (completando && tela === 'cadastro') { completando = false; await B.sair(); } else if (history.state?.t && history.length > 1 && !RAIZES.includes(tela)) history.back(); else ir('inicio', false); }
  else if (d.fav) favoritar(d.fav, b); else if (d.fil) { const x = $('.fil').scrollLeft; filtro = d.fil; pintar(); $('.fil').scrollLeft = x; } else if (d.col) { abaCol = d.col; if (abaCol === 'medalhas') conferirMedalhas(); pintar(true); }
  else if (d.signo) { signo = +d.signo; try { localStorage.setItem('prismo-signo', signo); } catch { /* ignora */ } pintar(); $('.le').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
  else if (d.rank) { const x = $('.pk').scrollLeft; jogoRank = d.rank; pintar(); $('.pk').scrollLeft = x; } else if (d.nivel) { const x = $('.pk').scrollLeft; nivel = d.nivel; pintar(); $('.pk').scrollLeft = x; }
  else if (d.olho) { const i = $('#' + d.olho), v = i.type === 'password'; i.type = v ? 'text' : 'password'; b.setAttribute('aria-label', v ? 'Esconder senha' : 'Mostrar senha'); b.style.color = v ? '#0134a7' : ''; }
  else if (d.med) abrirMedalha(d.med); else if ('fechar' in d) fecharJanela(); else if (d.f) FAZER[d.f]();
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#jogo')) fecharJogo(); });

/* ================= avatar: a tela de montar o visual abre por cima do aplicativo ================= */
// a tela (app/avatar/) lê o visual daqui e devolve o que a pessoa salvou, junto com a foto do rosto
function abrirAvatar() {
  if ($('#avatar')) return;
  window.PRISMO_AVATAR = { look: cad.look || '', tem: [...(cad.pecas || []), ...Object.entries(ROUPINHAS).flatMap(([id, l]) => (tenho(id) ? l : []))], fechar: () => fecharAvatar(), async salvar(look, foto) { await salvarCadastro({ look, foto }); } };
  const d = document.createElement('div'); d.id = 'avatar'; const f = document.createElement('iframe'); f.title = 'Seu avatar'; f.src = '/app/avatar/?v=1'; d.append(f); document.body.append(d); app.inert = true; history.pushState({ avatar: 1 }, ''); f.addEventListener('load', () => f.focus());
}
function fecharAvatar(voltar = true) { const d = $('#avatar'); if (!d) return; d.remove(); app.inert = false; if (voltar && history.state?.avatar) history.back(); pintar(); }

/* ================= jogo: abre por cima do aplicativo ================= */
// quando o jogo manda a pessoa "para o site", o aplicativo fecha o jogo e volta para a tela em que ela estava
const SAIDAS = /^\/(index\.html|app\/|app\/index\.html|jogos\/easy-prismy\/)?$/;
const ehSaida = (u) => { try { const x = new URL(u); return (x.origin === location.origin || /(^|\.)prismo\.space$/.test(x.hostname)) && SAIDAS.test(x.pathname); } catch { return false; } };
let aberto = null;
function abrirJogo(url) {
  if ($('#jogo')) return;
  if (!livre(url)) { const j = todos().find((x) => chaveJogo(x) === url.split('?')[0]), k = /karaoke/.test(url); return janela(j ? fechado(esc(j.nome), capa(j)) : fechado(k ? 'O karaokê' : 'A máquina de bichinhos', `<img class="capa" src="/entrada/${k ? 'karaoke' : 'maquina'}.webp" alt="">`)); }
  const u = new URL(url, location.origin); if (DEMO && /jogos/.test(u.pathname)) u.searchParams.set('demo', '');
  // jogo antigo lê "prismo-nome"; jogo com login lê "prismo-meu-nome" (PRISMO_NOMES.meuNome)
  if (eu?.apelido) try { localStorage.setItem('prismo-nome', chaveNome(eu.apelido)); localStorage.setItem('prismo-meu-nome', chaveNome(eu.apelido)); } catch { /* ignora */ }
  // endereço sempre diferente, para o aparelho não abrir uma versão antiga guardada
  if (u.origin === location.origin) u.searchParams.set('app', Date.now().toString(36));
  const d = document.createElement('div'); d.id = 'jogo'; d.className = 'abrindo'; const f = document.createElement('iframe');
  f.title = 'Jogo'; f.allow = 'fullscreen; autoplay; microphone; camera; gamepad; accelerometer; gyroscope; screen-wake-lock; clipboard-write; web-share; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.src = u.href; d.append(f); document.body.append(d); nomeNoJogo(f, () => eu?.apelido || '', () => d.classList.remove('abrindo'));
  aberto = { path: u.pathname, em: Date.now() }; history.pushState({ jogo: 1 }, ''); app.inert = true;
  f.addEventListener('load', () => {
    let w; try { w = f.contentWindow; if (ehSaida(w.location.href)) return fecharJogo(); w.navigation?.addEventListener('navigate', (e) => { if (ehSaida(e.destination.url)) { if (e.cancelable) e.preventDefault(); setTimeout(fecharJogo); } }); } catch { return fecharJogo(); }
    // jogos sem botão de sair ganham um do aplicativo
    const D = w.document, tem = [...D.querySelectorAll('a[href]')].some((a) => ehSaida(a.href)) || w.EASY_PRISMY || /embed/.test(w.location.search); $('.fx', d)?.remove(); const seta = !w.EASY_PRISMY && !/embed/.test(w.location.search) && voltarNoJogo(d, f, () => fecharJogo());
    if (!tem && !seta) { const x = document.createElement('button'); x.className = 'fx'; x.setAttribute('aria-label', 'Sair do jogo'); x.innerHTML = I('x'); x.onclick = () => fecharJogo(); d.append(x); }
    D.addEventListener('click', (e) => { const a = e.target.closest?.('a[href]'); if (a && ehSaida(a.href)) { e.preventDefault(); e.stopPropagation(); fecharJogo(); } }, true);
    f.focus();
  });
}
function fecharJogo(voltar = true) {
  const d = $('#jogo'); if (!d) return; if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  const a = aberto; aberto = null; rankLido.clear(); d.remove(); app.inert = false; if (voltar && history.state?.jogo) history.back();
  if (!logado()) return; if (juntarDias()) { salvarCadastro(); avisar('Você ganhou uma estrela!'); }
  // jogou de verdade: ficou pelo menos 20 segundos
  if (a && Date.now() - a.em > 20000) { const n = nomeCurto(a.path); if (listaJogos().some((j) => nomeCurto(chaveJogo(j)) === n) && !jogados(cad.medalhas).has(n)) { cad.medalhas = arrumar([...(cad.medalhas || []), 'jogou#' + n], {}, null, rankVale); salvarCadastro(); } }
  conferirMedalhas(); if (recado) { avisar(recado); recado = ''; } if (tela !== 'entrar') pintar();
  if (a && Date.now() - a.em > 15000) conferirPodio(a.path);
}
addEventListener('message', (e) => {
  if (e.origin !== location.origin) return; if (e.data === 'maquina:fechar') return fecharJogo();
  // abre a coleção só depois que o histórico do celular voltou, senão a tela pisca e volta para o início
  if (e.data === 'maquina:colecao' && $('#jogo')) { let foi = false; const f = () => { if (foi) return; foi = true; abaCol = 'bichinhos'; ir('colecao'); }; addEventListener('popstate', () => setTimeout(f), { once: true }); setTimeout(f, 700); fecharJogo(); return; }
  if (e.source !== $('#jogo iframe')?.contentWindow || !e.data?.prismo) return;
  if (e.data.prismo === 'venceu-gata') ganhar('gata');
  if (e.data.prismo === 'evidencias' && ler('app-prismo-evidencias') !== e.data.vez) { guardar('app-prismo-evidencias', e.data.vez); ganhar('evidencias'); }
  // recarregar ou voltar para a mesma sala não conta de novo
  if (e.data.prismo === 'karaoke') { const s = `${conta?.uid}-${e.data.sala}-${diaAgora()}`; if (ler('app-prismo-sala') !== s) { guardar('app-prismo-sala', s); ganhar('karaoke'); } }
});

/* ================= começo ================= */
const esperar = async (f, ms) => { const t = Date.now(); while (!f() && Date.now() - t < ms) await new Promise((o) => setTimeout(o, 60)); };
async function entrou() {
  ocupado = true; conta = B.conta(); await esperar(() => eu, 7000); await carregarCadastro(); ocupado = false;
  // conta feita no site: pede só o que falta. Se o banco ainda não aceita o cadastro, deixa jogar
  if (!semBanco && (!cad.aceite || !cad.nascimento)) { completando = true; limparNovo(); Object.assign(novo, { nome: cad.nome, sobrenome: cad.sobrenome, apelido: eu?.apelido || '', nascimento: verData(cad.nascimento), whatsapp: cad.whatsapp || '', pais: cad.pais || 'Brasil', estado: cad.estado, cidade: cad.cidade }); return ir('cadastro', false); }
  comecar();
}
function comecar() {
  history.replaceState({ t: 'inicio' }, ''); tela = 'inicio'; pintar(true); conferirMedalhas(); try { localStorage.setItem('prismo-entrou', '1'); } catch { /* ignora */ }
  buscarAmigos(); if (destino) { const u = destino; destino = null; abrirJogo(u); } else setTimeout(convidarAvatar, 1400);
}
// ficha no servidor da PRISMO: link de convite, amigos que entraram e peças ganhas
async function buscarAmigos(avisa) {
  const de = conta?.uid; try { await amigos.buscar(B, de); } catch (e) { console.warn('amigos', e); if (avisa) avisar('Não deu para conectar. Tente de novo.'); }
  if (conta?.uid === de) conferirMedalhas();
  if (conta?.uid === de && !$('#jogo') && !jan.open && (tela === 'amigos' || tela === 'perfil' && !editando)) pintar();
}
// quem tocou em um jogo na página de entrada cai nele depois do login
const LEVA = { stop: '/jogos/stop/', 'purr-ball': '/jogos/purr-ball/', cobogo: '/jogos/cobogo/', bololo: '/jogos/bololo/', karaoke: '/karaoke/', maquina: '/jogos/maquina/?embed' };
const P0 = new URLSearchParams(location.search); let NOVIDADE = P0.has('novidade'); // /app/?novidade mostra de novo o pop-up do avatar, para conferir
 let destino = Object.hasOwn(LEVA, P0.get('jogar') || '') ? LEVA[P0.get('jogar')] : null;
{ const c = (P0.get('c') || '').toUpperCase(); if (/^[A-Z0-9]{6}$/.test(c)) try { localStorage.setItem('prismo-convite', c); } catch { /* ignora */ } if (P0.has('jogar') || P0.has('c')) history.replaceState(history.state, '', DEMO ? '?demo' : location.pathname); }
// convite para montar o avatar: uma vez por conta, só para quem ainda não montou
function convidarAvatar() {
  const k = 'app-prismo-convite-avatar-' + conta?.uid, ver = NOVIDADE; if (!logado() || !ver && (cad.look || ler(k)) || jan.open || $('#jogo') || $('#avatar') || tela !== 'inicio') return; guardar(k, 1); NOVIDADE = false;
  janela('<div class="cvt"><div class="fst"></div><h2>Agora você tem um avatar</h2><p>Escolha cabelo, roupa e acessório, ou vire um bichinho.</p><button class="bt az" data-f="criarAvatar">Criar meu avatar</button><button class="bt" data-fechar>Depois</button></div>'); festaAvatar(jan, somLigado());
}
const chegou = Date.now(), pronta = () => setTimeout(() => $('#abre').classList.add('fim'), Math.max(0, 1100 - (Date.now() - chegou))); // dá tempo de ver a gata dançar
async function abrir() {
  $('#abre-b').hidden = true; $('#abre-t').textContent = '';
  const g = ler('app-prismo-conteudo-3'); if (g?.JOGOS?.length) ({ JOGOS, EASY, HORO } = g);
  try {
    const cont = buscarConteudo().then(() => { if (tela === 'inicio' && !$('#jogo')) pintar(); }); if (!JOGOS.length) await cont; else cont.catch(() => {});
    B = await prazo(abrirBanco({ anonimo: false }), 15000);
  } catch (e) { console.warn(e); $('#abre-t').textContent = 'Não deu para conectar. Confira a internet.'; $('#abre-b').hidden = false; return; }
  let primeiro = true;
  B.aoMudarEu((p) => { eu = p; if (!primeiro && logado() && !$('#jogo') && !jan.open && !editando && ['inicio', 'colecao', 'perfil'].includes(tela)) pintar(); });
  B.aoMudarConta((c) => { const antes = logado(); conta = c; if (primeiro || ocupado) return; if (antes && !logado()) { amigos.esquecer(); try { localStorage.removeItem('prismo-entrou'); } catch { /* ignora */ } cad = {}; completando = false; fecharJogo(); history.replaceState({ t: 'entrar' }, ''); tela = 'entrar'; pintar(true); } });
  if (logado()) await entrou(); else { try { localStorage.removeItem('prismo-entrou'); } catch { /* ignora */ } ir('entrar', false); }
  primeiro = false; pronta();
}
$('#abre-b').onclick = abrir;
if ('serviceWorker' in navigator && !DEMO) navigator.serviceWorker.register('sw.js').catch(() => {});
document.addEventListener('visibilitychange', () => { if (!document.hidden && logado() && !$('#jogo') && ['inicio', 'desafio'].includes(tela)) pintar(); });
abrir();
