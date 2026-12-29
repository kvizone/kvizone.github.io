import { CONFIG } from "./config.js?v=2";
import { conectar, salaVale } from "./banco.js?v=4";
import { gataViva } from "./gata-viva.js?v=1";
import { fecharPop, cantou, popInicio } from "./popups.js?v=1";
import { NO_APP, soNumeros, bonito, conferir, zapGuardado, anotar, enviar } from "./contato.js?v=1";

const el = (id) => document.getElementById(id), todos = (s) => document.querySelectorAll(s);
const TIPOS = [["amei", "Amei"], ["fogo", "Fogo"], ["chopp", "Chopp"], ["tomate", "Tomate"]];
const ic = (n) => `<svg aria-hidden="true"><use href="#${n}"/></svg>`;
const limpo = (t) => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/['’´`]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const cria = (tag, cl, txt) => { const e = document.createElement(tag); if (cl) e.className = cl; if (txt != null) e.textContent = txt; return e; };

/* ---------- cenas ---------- */
for (const c of todos("[data-cena]")) {
  const g = c.dataset.cena;
  c.innerHTML = `<div class="parede"></div><div class="azulejo"></div><div class="chao"></div><img class="mesa" src="img/mesa.webp" alt=""><img class="engradado" src="img/engradado.webp?v=2" alt=""><img class="${g}" src="img/${g}.webp" alt="">${g === "gata" ? '<img class="nota n1" src="img/nota.webp" alt=""><img class="nota n2" src="img/nota.webp" alt="">' : ""}`;
}
const gataInicio = gataViva(document.querySelector("#inicio .cena"));
// no iPhone, campo com letra pequena dá zoom sozinho ao tocar: isto evita (o zoom com os dedos continua)
if (/iPhone|iPad|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) document.querySelector("meta[name=viewport]").content += ", maximum-scale=1";

/* ---------- estado ---------- */
let banco = null, S = null;            // S: a sala em que estou
let MUSICAS = [], INICIO = [], POR_ID = {};
// as 20 que abrem a lista de escolher música, antes de a pessoa buscar; depois delas vêm as mais populares
const TOPO = `por-supuesto-marina-sena
  birds-of-a-feather-billie-eilish
  k-o
  complicated-avril-lavigne
  i-want-it-that-way
  eu-te-seguro
  pos
  numa-ilha
  golden
  corpo-sensual-vai-passar-mal-pabllo-vittar-mateus-ca
  flash
  i-m-with-you-avril-lavigne
  as-long-as-you-love-me-backstreet-boys
  end-of-beginning-djo
  wildflower
  eu-duvido-guilherme-benuto-panda
  lua-cheia-marina-sena
  die-with-a-smile
  postinho-de-gasolina-joao-gustavo-e-murilo-grelo
  problema-seu-quem-mandou-voce-se-apaixonar-pabllo-vi`.split(/\s+/);
const musica = (id) => POR_ID[id] || { id, nome: "Música", artista: "", videos: [] };
// a lista vem em duas partes: as mais populares abrem logo e o resto chega em seguida, aos poucos, para não travar o celular
let completa = false;
const baixar = (arq) => fetch(arq).then((r) => { if (!r.ok) throw 0; return r.json(); }).then((d) => d.m);
const juntar = (l) => { for (const [id, nome, artista, v] of l) { const m = { id, nome, artista, videos: v.split(" "), t: limpo(nome), a: limpo(artista) }; m.b = ` ${m.t} | ${m.a}`; POR_ID[id] = m; MUSICAS.push(m); } };
const carregarMusicas = baixar("musicas.json?v=7").then((l) => { juntar(l); const topo = TOPO.map((i) => POR_ID[i]).filter(Boolean), ja = new Set(topo); INICIO = [...topo, ...MUSICAS.filter((m) => !ja.has(m))]; });
const carregarResto = carregarMusicas.then(async () => {
  for (let t = 0; ; t++) try {
    const l = await baixar("musicas-mais.json?v=7"); for (let i = 0; i < l.length; i += 2500) { juntar(l.slice(i, i + 2500)); await new Promise((k) => setTimeout(k, 8)); } break;
  } catch (e) { if (t > 4) throw e; await new Promise((k) => setTimeout(k, 3000 * (t + 1))); }
  completa = true; if (S) pintar(); if (!el("busca").hidden && el("q").value) listar();
});
carregarResto.catch(() => {});
carregarMusicas.catch(() => {});
const guarda = CONFIG.firebase.apiKey ? localStorage : sessionStorage;
const lembrar = (v) => { try { v ? guarda.setItem("karaoke-sala", JSON.stringify(v)) : guarda.removeItem("karaoke-sala"); } catch (e) { /* opcional */ } };
const lembrada = () => { try { return JSON.parse(guarda.getItem("karaoke-sala")); } catch (e) { return null; } };
let tRecado; function recado(t, ruim) { const r = el("recado"); r.textContent = t; r.className = "on" + (ruim ? " ruim" : ""); clearTimeout(tRecado); tRecado = setTimeout(() => { r.className = ruim ? "ruim" : ""; }, 3200); }

/* ---------- entrar ---------- */
const chaveNome = (n) => limpo(n).replace(/ /g, "_").toUpperCase().slice(0, 12);
const LETRAS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const novoCodigo = () => Array.from(crypto.getRandomValues(new Uint32Array(4)), (x) => LETRAS[x % LETRAS.length]).join("");
const comPrazo = (p, ms = 12000) => Promise.race([p, new Promise((_, n) => setTimeout(() => n(new Error("prazo")), ms))]);
const viva = (p) => !(p.saiu && p.saiu < banco.agora() - 600000);
function erro(t, campo) { el("erro").textContent = t || ""; el("nome").classList.toggle("ruim", campo === "nome"); el("codigo").classList.toggle("ruim", campo === "codigo"); el("zap").classList.toggle("ruim", campo === "zap"); if (campo) el(campo).focus(); }
let ocupado = false;
async function tentar(f) {
  if (ocupado) return; ocupado = true; el("criar").disabled = el("entrar").disabled = true; erro("");
  try { banco ||= await comPrazo(conectar()); enviar(banco); await comPrazo(carregarMusicas); await f(); }
  catch (e) { console.error(e); erro("Sem conexão agora. Tente de novo."); }
  ocupado = false; el("criar").disabled = el("entrar").disabled = false;
}
function meuNome() {
  const n = el("nome").value.replace(/\s+/g, " ").trim().slice(0, 12);
  if (!chaveNome(n)) { erro("Digite seu nome.", "nome"); gataInicio.erro(); return ""; }
  if (!NO_APP) { const z = soNumeros(el("zap").value), ruim = conferir(z); if (ruim) { erro(ruim, "zap"); gataInicio.erro(); return ""; } anotar(n, z); }
  try { localStorage.setItem("karaoke-nome", n); } catch (e) { /* opcional */ } return n;
}
el("zap").oninput = (e) => { const c = e.target, fim = c.selectionStart === c.value.length; if (fim) c.value = bonito(soNumeros(c.value)); erro(""); };
el("zap").onblur = (e) => { e.target.value = bonito(soNumeros(e.target.value)); };
el("criar").onclick = () => { const n = meuNome(); if (!n) return; gataInicio.criar(); tentar(async () => {
  for (let i = 0; i < 8; i++) {
    const c = novoCodigo(), s = banco.sala(c); if (salaVale(await comPrazo(s.ler("info")), banco.agora())) continue;
    await comPrazo(s.gravar({ "": { info: { dono: banco.uid, criada: banco.agora() }, nomes: { [chaveNome(n)]: banco.uid }, pessoas: { [banco.uid]: { nome: n, entrou: banco.agora() } } } }));
    return abrir(c, s, n, banco.uid);
  }
  throw new Error("sem código");
}); };
el("entrada").onsubmit = (e) => { e.preventDefault(); const n = meuNome(); if (!n) return; const c = el("codigo").value.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (c.length !== 4) { gataInicio.erro(); return erro("O código tem 4 letras ou números.", "codigo"); } tentar(() => entrar(c, n)); };
async function entrar(c, n) {
  const s = banco.sala(c), info = await comPrazo(s.ler("info"));
  if (!salaVale(info, banco.agora())) {   // sem abrir o teclado de novo: ele taparia a gata
    erro("Sala não encontrada. Confira o código."); el("codigo").classList.add("ruim"); if (document.activeElement) document.activeElement.blur(); scrollTo({ top: 0, behavior: "smooth" }); return gataInicio.semSala();
  }
  const ps = (await comPrazo(s.ler("pessoas"))) || {}, eu = ps[banco.uid];
  if (!eu && Object.values(ps).filter(viva).length >= CONFIG.maxPessoas) return erro("Esta sala já está cheia.");
  const k = chaveNome(n);
  if (!(await comPrazo(s.pegarNome(k)))) return erro(`${n} já está nesta sala. Escolha outro nome.`, "nome");
  const m = { ["pessoas/" + banco.uid]: { nome: n, entrou: eu ? eu.entrou : banco.agora() } };
  if (eu && chaveNome(eu.nome) !== k) m["nomes/" + chaveNome(eu.nome)] = null;
  await comPrazo(s.gravar(m)); return abrir(c, s, n, info.dono);
}
el("codigo").oninput = (e) => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""); erro(""); };
el("nome").oninput = () => erro("");

/* ---------- a sala ---------- */
function abrir(c, s, nome, dono) {
  const souDono = dono === banco.uid;
  S = { c, s, nome, dono: souDono, pessoas: {}, fila: [], palco: null, envio: [], vez: "", paradas: [], tela: souDono ? Math.random().toString(36).slice(2) : "", toco: false, chegou: {} };
  lembrar({ c, nome }); history.replaceState(null, "", "?sala=" + c);
  if (window.parent !== window) window.parent.postMessage({ prismo: "karaoke", sala: c }, location.origin);   // medalha no aplicativo
  el("inicio").hidden = true; el("sala").hidden = false; document.body.scrollTop = 0; scrollTo(0, 0);
  for (const i of ["cod-topo", "cod-grande", "cod-cheia"]) el(i).textContent = c;
  el("sala").className = "vazia pode-cheia" + (souDono ? " dono" : "");
  const o = (p, f) => S.paradas.push(s.ouvir(p, (v) => { if (S && S.c === c) f(v); }));
  if (souDono) { S.toco = true; s.gravar({ "info/tela": S.tela }).catch(() => {}); carregarYT().catch(() => {}); }
  o("info", (v) => { if (!v) { if (S.viInfo) fechar("A sala foi fechada."); return; } S.viInfo = true; S.criada = v.criada;
    if (souDono && v.tela && v.tela !== S.tela && S.toco) { S.toco = false; pararVideo(); recado("O vídeo passou para a outra tela."); pintar(); } });
  o("pessoas", (v) => { S.pessoas = v || {}; pintarGente(); });
  o("fila", (v) => { S.fila = Object.entries(v || {}).map(([id, x]) => ({ id, ...x })).sort((a, b) => (a.id < b.id ? -1 : 1)); S.chegou.fila = true; pintar(); conduzir(); });
  o("palco", (v) => { S.palco = v; S.chegou.palco = true; trocouPalco(); contarMusica(); pintar(); conduzir(); });
  let caiu; S.paradas.push(s.presenca("pessoas/" + banco.uid, (on) => { clearTimeout(caiu); if (!on) caiu = setTimeout(() => S && recado("Sem internet. Tentando voltar…", true), 5000); }));
  pintar(); pintarGente();
}
function fechar(msg) {
  if (!S) return; const x = S; S = null; fecharPop(); for (const p of x.paradas) p(); if (x.pararReac) x.pararReac(); clearInterval(x.relogio); x.s.largarPresenca("pessoas/" + banco.uid);
  pararVideo(); lembrar(null); history.replaceState(null, "", location.pathname);
  sairCheia(); el("sala").classList.remove("escolhendo");
  ouvirVotos(); julgar(); for (const i of ["busca", "gente", "certeza", "motivo", "sair", "sala"]) el(i).hidden = true; el("inicio").hidden = false; el("codigo").value = ""; erro(""); if (msg) recado(msg);
}
async function sairDaSala() {
  const x = S; if (!x) return; const m = {};
  if (x.dono) m[""] = null;
  else { m["pessoas/" + banco.uid] = null; m["nomes/" + chaveNome(x.nome)] = null; for (const f of x.fila) if (f.u === banco.uid) m["fila/" + f.id] = null; }
  x.viInfo = false; fechar();
  // a fila primeiro: as regras só deixam mexer nela quem ainda está na sala
  try { const fila = Object.fromEntries(Object.entries(m).filter(([k]) => k.startsWith("fila/"))); if (Object.keys(fila).length) { await x.s.gravar(fila); for (const k in fila) delete m[k]; }
    if (m["nomes/" + chaveNome(x.nome)] === null) { await x.s.gravar({ ["nomes/" + chaveNome(x.nome)]: null }); delete m["nomes/" + chaveNome(x.nome)]; }
    await x.s.gravar(m); } catch (e) { console.warn(e); }
}

/* ---------- desenhar ---------- */
function pintar() {
  if (!S) return; const p = S.palco, c = el("sala").classList, tenho = !!p || S.fila.length > 0;
  c.toggle("vazia", !tenho); c.toggle("chamada", !!p && p.fase === "chamada"); c.toggle("cantando", !!p && p.fase === "cantando");
  c.toggle("com-video", !!p && p.fase === "cantando" && S.toco);
  if (p) {
    const m = musica(p.m), eu = p.u === banco.uid;
    el("quem").textContent = p.fase === "chamada" ? (eu ? "É a sua vez!" : `Agora é ${p.n}`) + (S.toco && S.falta ? ` · ${S.falta}` : "") : eu ? "Você está cantando" : `${p.n} está cantando`;
    el("musica").textContent = m.nome; el("artista").textContent = m.artista;
  } else if (tenho) {
    // tem fila, mas o palco ainda não abriu (a tela de quem criou a sala está fechada ou carregando)
    const f = S.fila[0], m = musica(f.m); el("quem").textContent = `Próxima: ${f.n}`; el("musica").textContent = m.nome; el("artista").textContent = m.artista;
  }
  pintarReacoes(); ouvirVotos(); julgar();
  const ol = el("fila"); ol.replaceChildren(...S.fila.map((f, i) => {
    const m = musica(f.m), eu = f.u === banco.uid, li = cria("li", "item" + (eu ? " eu" : "")), d = cria("div");
    d.append(cria("b", "", m.nome), cria("small", "", f.n + (eu ? " (você)" : ""))); li.append(cria("i", "", i + 1), d);
    if (eu || S.dono) { const x = cria("button", "quadrado limpo"); x.type = "button"; x.innerHTML = ic("i-x"); x.setAttribute("aria-label", `Tirar ${m.nome} da fila`); x.onclick = () => S.s.gravar({ ["fila/" + f.id]: null }).catch(falhou); li.append(x); }
    return li;
  }));
  el("fila-vazia").hidden = S.fila.length > 0;
  el("proxima").textContent = S.fila[0] ? `Próxima: ${S.fila[0].n}, ${musica(S.fila[0].m).nome}` : ""; el("endereco").textContent = CONFIG.endereco;
  if (!el("busca").hidden) marcarLista();
}
const falhou = () => recado("Não deu certo. Tente de novo.", true);
function pintarGente() {
  if (!S) return; const l = Object.entries(S.pessoas).filter(([, p]) => viva(p)).sort((a, b) => a[1].nome.localeCompare(b[1].nome, "pt-BR"));
  el("n-gente").textContent = l.length; el("t-gente").textContent = `${l.length} de ${CONFIG.maxPessoas} na sala`;
  el("nomes").replaceChildren(...l.map(([u, p]) => cria("li", u === banco.uid ? "eu" : "", p.nome + (u === banco.uid ? " (você)" : ""))));
}

/* ---------- reações ---------- */
// Reações à vontade e sem contagem: só a animação. Cada toque grava "vazio" e depois o ícone; os outros aparelhos animam quando o ícone aparece.
for (const [t, nome] of TIPOS) {
  const b = cria("button"); b.type = "button"; b.dataset.t = t; b.setAttribute("aria-label", nome); b.innerHTML = ic("r-" + t); el("reacoes").append(b);
  b.onclick = () => { if (!S || !S.palco) return; pular(t); if (S.envio.length < 6) S.envio.push(t); enviarReacoes(); };
}
async function enviarReacoes() {
  const x = S; if (x.enviando) return; x.enviando = true;
  while (S === x && x.palco && x.envio.length) {
    const p = `reac/${x.palco.id}/${banco.uid}`, t = x.envio.shift();
    try { x.s.gravar({ [p]: null }).catch(() => {}); await x.s.gravar({ [p]: t }); } catch (e) { /* uma reação perdida não faz falta */ }
    await new Promise((k) => setTimeout(k, 120));
  }
  x.enviando = false;
}
// pop-ups: conta a música quando ela acaba (pular logo no começo não conta)
function contarMusica() {
  const p = S.palco, x = S, antes = S.tocando; S.tocando = p && p.fase === "cantando" ? { id: p.id, u: p.u, em: antes && antes.id === p.id ? antes.em : p.em } : null;
  if (S.tocando && S.toco) fecharPop();   // a letra vai aparecer nesta tela: o pop-up sai da frente
  if (!antes || (p && p.id === antes.id) || banco.agora() - antes.em < (CONFIG.segundosMusica ?? 40) * 1000) return;
  cantou({ sala: S.c + S.criada, eu: antes.u === banco.uid, dono: S.dono, continua: () => S === x, livre: () => !(S.toco && S.tocando) && el("busca").hidden && !document.querySelector(".veu:not([hidden])") });
}
function pintarReacoes() { for (const b of el("reacoes").children) b.disabled = !S.palco; }
function pular(t) {
  const b = el("reacoes").querySelector(`[data-t=${t}]`), v = el("voos"); b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); if (v.childElementCount > 60) return;
  const d = document.createElement("div"); d.innerHTML = ic("r-" + t); const i = d.firstChild, tam = 28 + Math.random() * 20;
  // sobem pela tela inteira, em tamanhos e tempos diferentes; o vídeo fica na frente (o YouTube não deixa cobrir o player)
  const faixa = Math.max(0, Math.random() * (54 - tam)), x = estaCheia() && Math.random() < .75 ? (Math.random() < .5 ? `left:${faixa}px` : `left:calc(100% - ${tam + faixa}px)`) : `left:calc(${(Math.random() * 100).toFixed(1)}% - ${(Math.random() * tam).toFixed(0)}px)`;
  i.style.cssText = `${x};width:${tam}px;height:${tam}px;--giro:${(Math.random() * 60 - 30).toFixed(0)}deg;--lado:${estaCheia() ? 0 : (Math.random() * 80 - 40).toFixed(0)}px;animation-duration:${(3 + Math.random() * 1.6).toFixed(2)}s`; i.addEventListener("animationend", () => i.remove()); v.append(i);
}
function trocouPalco() {
  const id = S.palco ? S.palco.id : ""; if (id === S.vez) return; S.vez = id; S.envio = []; if (S.pararReac) S.pararReac(); S.pararReac = null; if (!id) return;
  let antes = null;
  S.pararReac = S.s.ouvir("reac/" + id, (v) => { if (!S || S.vez !== id) return; v ||= {}; if (antes) for (const u in v) if (u !== banco.uid && v[u] !== antes[u]) pular(v[u]); antes = v; });
  if (S.palco.u === banco.uid && S.palco.fase === "chamada") { recado("É a sua vez! Vá para o microfone."); if (navigator.vibrate) navigator.vibrate([200, 100, 200]); }
}

/* ---------- joinha: diz se a versão é boa ---------- */
const MOTIVOS = [["v", "O vídeo está ruim"], ["f", "O vídeo não abre"], ["o", "Não é a versão original"], ["l", "A letra está errada ou fora do tempo"], ["c", "Tem a voz de quem canta"]];
let voto = { video: "", para: null, meu: "" }, reclama = "";
function ouvirVotos() {   // acompanha os votos do vídeo que está tocando (palco/v diz qual é, quando não é o primeiro da lista)
  const p = S && S.palco, v = p && p.fase === "cantando" ? p.v || musica(p.m).videos?.[0] || "" : ""; if (v === voto.video) return;
  if (voto.para) voto.para(); const x = voto = { video: v, para: null, meu: "" }; pintarVotos({}); if (v) x.para = banco.votos(v).ouvir((t) => { if (voto === x) pintarVotos(t); });
}
function pintarVotos(t) {
  voto.meu = t[banco.uid] || ""; const n = Object.values(t).filter((x) => x === "bom").length, bom = voto.meu === "bom", ruim = voto.meu.startsWith("ruim");
  for (const [i, on] of [["bom", bom], ["ruim", ruim]]) { el(i).setAttribute("aria-pressed", on); el(i).classList.toggle("on", on); }
  el("n-bom").textContent = n || ""; el("bom").setAttribute("aria-label", "Boa versão" + (n ? `, ${n} ${n === 1 ? "curtida" : "curtidas"}` : ""));
}
async function votar(v, t) { try { await comPrazo(banco.votos(v).gravar(t)); return true; } catch (e) { falhou(); return false; } }
el("bom").onclick = () => { if (voto.video) votar(voto.video, voto.meu === "bom" ? null : "bom"); };
for (const [k, nome] of MOTIVOS) { const b = cria("button", "motivo", nome); b.type = "button"; b.dataset.k = k; b.onclick = () => marcaMotivo(b, b.getAttribute("aria-pressed") !== "true"); el("motivos").append(b); }
function marcaMotivo(b, on) { b.setAttribute("aria-pressed", on); el("motivo-ok").disabled = !el("motivos").querySelector("[aria-pressed=true]"); }
el("ruim").onclick = () => { if (!voto.video) return; if (voto.meu.startsWith("ruim")) return votar(voto.video, null); reclama = voto.video; for (const b of el("motivos").children) marcaMotivo(b, false); abrirJanela("motivo", "motivo-x"); };
el("motivo-x").onclick = () => fecharJanela("motivo");
el("motivo-ok").onclick = async () => { const t = "ruim-" + [...el("motivos").querySelectorAll("[aria-pressed=true]")].map((b) => b.dataset.k).join(""); fecharJanela("motivo"); if (await votar(reclama, t)) recado("Anotado! Vamos revisar esta versão."); };

/* ---------- Evidências: a gata pergunta antes e julga durante ---------- */
const ehEvidencias = (m) => /\bevidencias\b/.test(m.t ?? limpo(m.nome || ""));
let querEssa = null;
function perguntar(m) { querEssa = m; pararFala(); el("gata-certeza").src = "img/gata-julga.webp"; abrirJanela("certeza", "certeza-nao"); }
el("certeza-nao").onclick = () => { fecharJanela("certeza"); el("q").value = ""; listar(); };
el("certeza-sim").onclick = () => { fecharJanela("certeza"); if (querEssa) pedir(querEssa, true); };
const FRASES = ["De novo essa...", "Tanta música no mundo...", "Eu avisei.", "São 68 mil músicas. Sessenta e oito mil.", "Já pode pular, viu?", "Ainda falta muito?", "Eu desci do palco para isso?", "Meu ouvido não é de ferro.", "Respira, gata. Respira.", "Alguém esconde esse microfone.", "Vou fingir que não ouvi.", "Quem deixou?"];
let juiza = { vez: "", t: 0, frases: [] };
function julgar() {   // liga quando Evidências começa e desliga quando acaba
  const p = S && S.palco, e = !!p && ehEvidencias(musica(p.m)), vez = e && p.fase === "cantando" ? p.id : "";
  const g = document.querySelector("#tela .gata"), src = "img/gata" + (e ? "-julga" : "") + ".webp"; if (g && g.getAttribute("src") !== src) g.src = src;
  if (vez && vez !== juiza.vez && p.u === banco.uid && window.parent !== window) window.parent.postMessage({ prismo: "evidencias", vez }, location.origin);   // medalha no aplicativo
  if (vez === juiza.vez) return; clearTimeout(juiza.t); el("juiza").classList.remove("on"); el("sala").classList.remove("julgando"); juiza = { vez, t: 0, frases: [] }; if (!vez) return;
  for (const [c, n] of [["a", "gata-espia"], ["b", "gata-espia2"]]) el("juiza").querySelector("." + c).src = `img/${n}.webp`;
  juiza.t = setTimeout(aparecer, 3000);
}
function aparecer() {
  const j = el("juiza"), x = juiza; if (!x.vez) return;
  if (!lugarDaJuiza() || document.querySelector(".veu:not([hidden])")) { x.t = setTimeout(aparecer, 4000); return; }
  if (!x.frases.length) x.frases = [...FRASES].sort(() => Math.random() - .5);
  j.querySelector("b").textContent = x.frases.pop(); j.classList.add("on"); el("sala").classList.add("julgando");
  x.t = setTimeout(() => { j.classList.remove("on"); el("sala").classList.remove("julgando"); x.t = setTimeout(aparecer, 9000 + Math.random() * 7000); }, 5500);
}
// acha um canto livre fora do vídeo (o YouTube não deixa cobrir o player) e longe dos botões; se não couber, ela não aparece
function lugarDaJuiza() {
  const j = el("juiza"), W = innerWidth, H = innerHeight, r = (i) => el(i).getBoundingClientRect(), cheio = el("coluna").classList.contains("cheio"), largo = W >= 900 && H > 480;
  let w, x, y = 0, lado = "e";
  if (cheio && (largo || H <= 480)) {
    const fim = Math.max(...["quem", "musica", "artista"].map((i) => { const a = document.createRange(); a.selectNodeContents(el(i)); return a.getBoundingClientRect().right || 0; })), livre = r("bom").left - fim;
    w = Math.min(H - r("tela").bottom - 4, livre - 30, 200); x = fim + 18; lado = "d"; if (H <= 480) return false;
  } else if (cheio) { w = Math.min(170, H - r("rodape-cheia").bottom - 10); x = W - w - 26; }
  else if (largo) { w = Math.min(172, H - r("agora").bottom - 6); x = r("tela").right - w - 34; }
  else { const pe = r("pe"); w = Math.min(150, (pe.top - r("tela").bottom) * .45); x = W - w - 24; y = H - pe.top - 22; if (H <= 480) w = Math.min(w, 84); }
  if (w < 76) return false; j.style.cssText = `width:${w}px;left:${x}px;bottom:${y}px;--fala:${lado === "d" ? 420 : Math.max(110, Math.min(200, x - 22))}px`; j.classList.toggle("dir", lado === "d"); return true;
}
addEventListener("resize", () => { if (el("juiza").classList.contains("on") && !lugarDaJuiza()) el("juiza").classList.remove("on"); });

/* ---------- quem criou a sala conduz: chama, toca o vídeo e passa para a próxima ---------- */
const novoId = () => Math.round(banco.agora()).toString(36).padStart(9, "0") + Math.random().toString(36).slice(2, 6);
function conduzir() {
  if (!S || !S.dono || !S.toco || !S.chegou.fila || !S.chegou.palco) return; const p = S.palco;
  if (!p) { if (S.fila.length && !S.chamando) chamar(); return; }
  if (S.conduzindo === p.id + p.fase) return; S.conduzindo = p.id + p.fase; clearInterval(S.relogio);
  if (p.fase === "chamada") {
    pararVideo(); S.falta = CONFIG.segundosChamada; pintar();
    S.relogio = setInterval(() => { if (!S) return; S.falta--; if (S.falta <= 0) comecar(); else pintar(); }, 1000);
  } else tocar(p);
}
async function chamar() {
  const x = S, f = x.fila[0], velho = x.palco; if (!f) return; x.chamando = true;
  try { await x.s.gravar({ palco: { id: novoId(), m: f.m, n: f.n, u: f.u, fase: "chamada", em: banco.agora() }, ["fila/" + f.id]: null, ...(velho ? { ["reac/" + velho.id]: null } : {}) }); } catch (e) { falhou(); }
  x.chamando = false;
}
function comecar() { if (!S || !S.palco) return; clearInterval(S.relogio); S.falta = 0; if (S.palco.fase === "chamada") S.s.gravar({ "palco/fase": "cantando", "palco/em": banco.agora() }).catch(falhou); }
async function proxima() {
  if (!S || !S.dono || S.passando) return; const x = S; x.passando = true; pararVideo(); clearInterval(x.relogio);
  try { if (x.fila.length) await chamar(); else if (x.palco) await x.s.gravar({ palco: null, ["reac/" + x.palco.id]: null }); } catch (e) { falhou(); } x.passando = false;
}
el("comecar").onclick = comecar; el("pular").onclick = () => { S.toco = true; proxima(); };

/* ---------- vídeo do YouTube ---------- */
let YTok = null, player = null, videoAtual = null;
function carregarYT() {
  return YTok ||= new Promise((ok, ruim) => { if (window.YT && YT.Player) return ok(); window.onYouTubeIframeAPIReady = ok; const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; s.onerror = () => { YTok = null; ruim(new Error("youtube")); }; document.head.append(s); });
}
carregarMusicas.then(() => {}, () => {});
// os controles do YouTube ficam escondidos (é neles que aparecem as sugestões de outros vídeos); a pausa é nossa
let pausado = false;
function pintarPausa(mostra, p) { pausado = p; el("pausa").hidden = !mostra; el("pausa").innerHTML = ic(p ? "i-toca" : "i-pausa"); el("pausa").setAttribute("aria-label", p ? "Continuar" : "Pausar"); }
el("pausa").onclick = () => { try { if (pausado) player.playVideo(); else player.pauseVideo(); } catch (e) { /* vídeo ainda abrindo */ } };
function pararVideo() { videoAtual = null; pintarPausa(false, false); el("aviso-video").textContent = ""; if (player) { try { player.destroy(); } catch (e) { /* já foi */ } player = null; } el("video").replaceChildren(); }
async function tocar(p) {
  const v = videoAtual = { id: p.id, i: 0 }; el("aviso-video").textContent = "";
  if (!POR_ID[p.m] && !completa) { try { await comPrazo(carregarResto, 20000); } catch (e) { /* segue sem ela */ } if (videoAtual !== v || !S) return; }
  const m = musica(p.m);
  try { await comPrazo(carregarYT(), 15000); } catch (e) { if (videoAtual === v) el("aviso-video").textContent = "O YouTube não abriu. Confira a internet e toque em Pular."; return; }
  if (videoAtual !== v || !S) return;
  const alvo = cria("div"); el("video").replaceChildren(alvo); const ativo = () => videoAtual === v;
  const vigia = () => { clearTimeout(v.t); v.t = setTimeout(() => { if (!ativo()) return; let e = -1; try { e = player.getPlayerState(); } catch (x) { /* ainda abrindo */ } if (e !== 1 && e !== 3) el("aviso-video").textContent = "Toque no vídeo para começar."; }, 5000); };
  player = new YT.Player(alvo, { width: "100%", height: "100%", videoId: m.videos[0], playerVars: { autoplay: 1, playsinline: 1, controls: 0, disablekb: 1, iv_load_policy: 3, rel: 0, fs: 0, origin: location.origin }, events: {   // fs: 0 tira o botão de tela cheia do YouTube (o nosso faz isso)
    onReady: (e) => { if (ativo()) { e.target.playVideo(); vigia(); } },
    onStateChange: (e) => { if (!ativo()) return; if (e.data === 1) { el("aviso-video").textContent = ""; pintarPausa(true, false); } if (e.data === 2) pintarPausa(true, true); if (e.data === 0) proxima(); },
    onError: (e) => { if (!ativo()) return; if ([100, 101, 150].includes(e?.data)) banco.votos(m.videos[v.i]).gravar("ruim-f").catch(() => {});   // vídeo fora do ar: já fica anotado para a revisão
      v.i++; if (v.i < m.videos.length) { S.s.gravar({ "palco/v": m.videos[v.i] }).catch(() => {}); player.loadVideoById(m.videos[v.i]); vigia(); } else { recado(`O vídeo de ${m.nome} não abriu. Vamos para a próxima.`, true); proxima(); } },
  } });
}

/* ---------- escolher música ---------- */
function pontua(m, ps, q) { let n = 0; const nome = " " + m.t, art = " " + m.a; for (const p of ps) { if (nome.includes(" " + p)) n += 3; else if (art.includes(" " + p)) n += 3; else if (nome.includes(p) || art.includes(p)) n += 1; else return 0; } return n + (m.t.startsWith(q) ? 5 : 0) + (m.t === q ? 5 : 0); }
// se nada bate, aceita um errinho de digitação por palavra (ex.: "avrl lavine")
function quase(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i), y = b.slice(i); return x.slice(1) === y.slice(1) || x === y.slice(1) || x.slice(1) === y || (x.length > 1 && x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}
function parecida(m, ps) { const w = (m.t + " " + m.a).split(" "); return ps.every((p) => w.some((x) => (p.length < 4 ? x === p : x.startsWith(p) || quase(p, x)))); }
function achar(q) {
  const ps = q.split(" ").filter(Boolean); if (!ps.length) return INICIO;
  const l = []; MUSICAS.forEach((m, i) => { for (const p of ps) if (!m.b.includes(p)) return; l.push([pontua(m, ps, q), i, m]); });
  const r = l.sort((a, b) => b[0] - a[0] || a[1] - b[1]).map((x) => x[2]);
  // siglas e nomes juntos ou separados: "acdc", "ymca", "bluejeans"
  const jt = ps.join(""); if (!r.length && jt.length > 3) for (const m of MUSICAS) if (m.t[0] === jt[0] && m.t.replaceAll(" ", "").startsWith(jt) || m.a[0] === jt[0] && m.a.replaceAll(" ", "").startsWith(jt)) r.push(m);
  if (!r.length && ps.some((p) => p.length > 3)) for (const m of MUSICAS) if (parecida(m, ps)) r.push(m);
  return r;
}
function listar() {
  const l = achar(limpo(el("q").value)); el("limpa").hidden = !el("q").value;
  achadas = l; el("lista").replaceChildren(...(l.length ? [] : [cria("li", "nada", completa ? "Não achamos essa. Tente outro nome ou o artista." : "Procurando…")])); el("lista").scrollTop = 0; maisLista();
}
let achadas = [];
// a lista tem milhares de músicas: desenha de 60 em 60, conforme a pessoa rola
function maisLista() {
  const ul = el("lista"), i = ul.querySelectorAll("[data-m]").length;
  ul.append(...achadas.slice(i, i + 60).map((m) => { const li = cria("li", "item"), d = cria("div"), b = cria("button", "quadrado"); li.dataset.m = m.id; d.append(cria("b", "", m.nome), cria("small", "", m.artista)); b.type = "button"; b.onclick = () => pedir(m); li.append(d, b); return li; })); marcarLista();
}
el("lista").addEventListener("scroll", () => { const u = el("lista"); if (u.scrollHeight - u.scrollTop - u.clientHeight < 900) maisLista(); }, { passive: true });
function marcarLista() {
  const na = new Set(S ? S.fila.map((f) => f.m) : []);
  for (const li of el("lista").children) { const b = li.lastChild, foi = na.has(li.dataset.m); if (!li.dataset.m || (b.dataset.f === String(foi))) continue; b.dataset.f = foi; b.classList.toggle("foi", foi); b.innerHTML = ic(foi ? "i-ok" : "i-mais"); b.setAttribute("aria-label", (foi ? "Já está na fila: " : "Colocar na fila: ") + musica(li.dataset.m).nome); }
}
async function pedir(m, certeza) {
  if (!S || S.pedindo) return; if (S.fila.some((f) => f.m === m.id)) return recado("Essa já está na fila.");
  if (ehEvidencias(m) && !certeza) return perguntar(m); S.pedindo = true;
  const livre = !S.palco && !S.fila.length, pos = S.fila.length + 1;
  try { await comPrazo(S.s.gravar({ ["fila/" + novoId()]: { m: m.id, n: S.nome, u: banco.uid } })); if (livre) fecharBusca(); else recado(`Na fila! Você é a ${pos}ª pessoa.`); } catch (e) { falhou(); }
  if (S) S.pedindo = false;
}
let focoAntes = null;
function abrirBusca() { focoAntes = document.activeElement; el("q").value = ""; el("busca").hidden = false; el("sala").classList.add("escolhendo"); listar(); if (matchMedia("(min-width: 900px) and (pointer: fine)").matches) el("q").focus(); else el("busca-volta").focus({ focusVisible: false }); }
function fecharBusca() { pararFala(); el("busca").hidden = true; el("sala").classList.remove("escolhendo"); if (focoAntes) focoAntes.focus({ focusVisible: false }); }
for (const b of todos(".escolher")) b.onclick = abrirBusca;
el("busca-volta").onclick = fecharBusca; el("q").oninput = () => { if (ouvindo) pararFala(); listar(); }; el("limpa").onclick = () => { el("q").value = ""; listar(); el("q").focus(); };

/* ---------- busca por voz: quem transforma a fala em texto é o próprio navegador ---------- */
const Fala = window.SpeechRecognition || window.webkitSpeechRecognition; let ouvindo = null;
// "quero cantar complicated da avril lavigne" -> "complicated avril lavigne"
const soMusica = (t) => limpo(t).replace(/^(eu )?(quero|queria|vou|bora|pode|coloca|coloque|toca|toque|procura|procure|busca|busque)( (cantar|ouvir|colocar|tocar|a|o|uma?))*( musica)? /, "").replace(/^(a )?musica /, "");
function melhorFala(frases) {
  for (const f of frases) { const q = limpo(f); if (q && achar(q).length) return f; }
  const curtas = frases.map((f) => soMusica(f)).filter(Boolean);
  for (const q of curtas) if (achar(q).length) return q;
  const sem = curtas.map((q) => q.split(" ").filter((p) => !/^(a|o|as|os|da|do|das|dos|de|e|by|the|com|no|na)$/.test(p)));
  for (const p of sem) if (p.length && achar(p.join(" ")).length) return p.join(" ");
  // o navegador às vezes erra uma palavra: tenta sem ela
  for (const p of sem) if (p.length > 2) for (let i = p.length - 1; i >= 0; i--) { const q = p.filter((_, k) => k !== i).join(" "); if (achar(q).length) return q; }
  return frases[0] || "";
}
function pararFala() { if (ouvindo) { const o = ouvindo; ouvindo = null; try { o.abort(); } catch (e) { /* já parou */ } } el("falar").setAttribute("aria-pressed", "false"); el("falar").setAttribute("aria-label", "Buscar por voz"); el("q").placeholder = "Música ou artista"; }
el("falar").hidden = !Fala;
el("falar").onclick = () => {
  if (ouvindo) return pararFala(); const o = new Fala(); o.lang = "pt-BR"; o.interimResults = true; o.maxAlternatives = 5; let veio = false;
  o.onresult = (e) => { if (ouvindo !== o) return; const r = e.results[e.results.length - 1], frases = [...r].map((x) => x.transcript.trim()).filter(Boolean); if (!frases.length) return; veio = true; el("q").value = r.isFinal ? melhorFala(frases) : frases[0]; if (r.isFinal) { listar(); pararFala(); } };
  o.onerror = (e) => { if (ouvindo !== o) return; pararFala(); if (e.error !== "aborted") recado({ "not-allowed": "Permita o uso do microfone no navegador para buscar por voz.", "service-not-allowed": "Este navegador não liberou a busca por voz.", "audio-capture": "Não encontramos um microfone.", "no-speech": "Não ouvimos nada. Tente de novo.", network: "A busca por voz precisa de internet." }[e.error] || "A busca por voz falhou. Tente de novo.", true); };
  o.onend = () => { if (ouvindo !== o) return; pararFala(); if (veio) listar(); };
  el("q").blur(); el("q").value = ""; listar(); ouvindo = o; el("falar").setAttribute("aria-pressed", "true"); el("falar").setAttribute("aria-label", "Parar de ouvir"); el("q").placeholder = "Fale a música…";
  try { o.start(); } catch (e) { pararFala(); recado("A busca por voz falhou. Tente de novo.", true); }
};
el("q").onkeydown = (e) => { if (e.key === "Enter") el("q").blur(); };

/* ---------- janelas, convite, tela cheia ---------- */
const abrirJanela = (id, foco) => { focoAntes = document.activeElement; el(id).hidden = false; el(foco).focus({ focusVisible: false }); }, fecharJanela = (id) => { el(id).hidden = true; if (focoAntes) focoAntes.focus({ focusVisible: false }); };
el("ver-gente").onclick = () => { pintarGente(); abrirJanela("gente", "gente-x"); }; el("gente-x").onclick = () => fecharJanela("gente");
const perguntaSair = () => { el("gente").hidden = true; el("t-sair").textContent = S.dono ? "Sair e fechar a sala?" : "Sair da sala?"; abrirJanela("sair", "sair-nao"); };
el("sair-topo").onclick = el("sair-gente").onclick = perguntaSair; el("sair-nao").onclick = () => fecharJanela("sair"); el("sair-sim").onclick = sairDaSala;
for (const v of todos(".veu:not(#pop)")) v.onclick = (e) => { if (e.target === v) fecharJanela(v.id); };
addEventListener("keydown", (e) => { if (e.key !== "Escape") return; for (const i of ["certeza", "sair", "motivo", "gente"]) if (!el(i).hidden) return fecharJanela(i); if (!el("busca").hidden) return fecharBusca(); if (el("coluna").classList.contains("cheio")) sairCheia(); });
for (const b of todos(".convidar")) b.onclick = async () => {
  const url = location.origin + location.pathname + "?sala=" + S.c, text = `Entre no karaokê com o código ${S.c}`;
  if (navigator.share && matchMedia("(pointer: coarse)").matches) { try { await navigator.share({ title: "Karaokê", text, url }); return; } catch (e) { if (e.name === "AbortError") return; } }
  try { await navigator.clipboard.writeText(`${text}: ${url}`); recado("Convite copiado. Cole no grupo."); } catch (e) { recado(`Código da sala: ${S.c}`); }
};
// Tablet e celular: o palco ocupa a página inteira sem usar a tela cheia do navegador, que cobre os botões com um aviso demorado.
// Computador: tela cheia de verdade.
const TOQUE = matchMedia("(pointer: coarse)").matches || !document.fullscreenEnabled, estaCheia = () => !!document.fullscreenElement || el("coluna").classList.contains("cheio");
function pintarCheia() { const on = estaCheia(); el("cheia").innerHTML = ic(on ? "i-menor" : "i-cheia"); el("cheia").setAttribute("aria-label", on ? "Sair da tela cheia" : "Tela cheia"); }
function sairCheia() { el("coluna").classList.remove("cheio", "folga"); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); pintarCheia(); }
// A página inteira vai para a tela cheia (assim as janelas e os avisos continuam aparecendo). Onde o navegador não deixa, como no iPhone, o palco ocupa só a página.
// Aberto pelo ícone da tela inicial já não tem barra nenhuma: não pede ao navegador e o aviso dele não aparece.
const APP = matchMedia("(display-mode: fullscreen), (display-mode: standalone)").matches && !document.fullscreenElement; let folga;
el("cheia").onclick = () => {
  if (estaCheia()) return sairCheia(); if (!el("busca").hidden) fecharBusca(); el("coluna").classList.add("cheio"); pintarCheia(); const d = document.documentElement; if (APP || !d.requestFullscreen) return;
  // no tablet, o navegador mostra um aviso embaixo por alguns segundos (o site não consegue tirar): os botões sobem enquanto isso
  if (TOQUE) { el("coluna").classList.add("folga"); clearTimeout(folga); folga = setTimeout(() => el("coluna").classList.remove("folga"), 6500); }
  d.requestFullscreen({ navigationUI: "hide" }).catch(() => el("coluna").classList.remove("folga"));
};
document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement) el("coluna").classList.remove("cheio", "folga"); pintarCheia(); });

// a animação dos exemplos só roda quando está à vista
{ const e = document.querySelector(".empresa"); if (e && "IntersectionObserver" in window) new IntersectionObserver(([x]) => e.classList.toggle("parado", !x.isIntersecting)).observe(e); }

/* ---------- começo ---------- */
{
  const g = lembrada(), c = (new URLSearchParams(location.search).get("sala") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
  try { el("nome").value = localStorage.getItem("karaoke-nome") || ""; } catch (e) { /* opcional */ } el("codigo").value = c; el("zap").value = bonito(zapGuardado());
  if (NO_APP) el("inicio").classList.add("no-app");
  popInicio(() => !S && !ocupado && !/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || ""));
  // recarregou a página no meio da festa: volta para a mesma sala
  if (g && (!c || c === g.c)) tentar(async () => { const i = await comPrazo(banco.sala(g.c).ler("info")); if (salaVale(i, banco.agora())) await entrar(g.c, g.nome); else lembrar(null); });
}
