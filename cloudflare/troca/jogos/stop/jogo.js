import { Rede } from "./rede.js?v=3";

/* ============ CONFIG ============ */
const CONFIG = {
  categorias: ["Nome", "Animal", "Cor", "FVL", "Objeto", "Lugar", "Nome de drag", "Cor de esmalte", "Filme/série/novela", "Banda/cantor", "Artista/famoso"],
  marcadas: 6,                           // quantas já vêm escolhidas, na ordem acima
  letras: "ABCDEFGIJLMNOPRSTUVZ",        // sem H, K, Q, W, X, Y. A ordem é a mesma da roda em img/roda.webp
  letrasCodigo: "ABCDEFGHJMNPRSTUVZ",    // sem O, I e L
  rodadas: [5, 8, 12], segundos: [60, 90, 120],
  minJogadores: 2, maxJogadores: 8, minCategorias: 3,
  msAusente: 15000, msEsquece: 60000,    // sem sinal por 15 s: ausente. Mais 1 minuto: sai da sala (e volta sozinho se reaparecer)
  msRoleta: 3600, msLetra: 1300, msStop: 3300, msTempo: 2000,
  url: /prismo\.space$|^prismo\.prismo-studio\.workers\.dev$/.test(location.hostname) ? location.origin + location.pathname : ""   // endereço que vai no convite
};
const FALAS_CONFERIR = ["Vocês inventaram isso agora?", "Eu vi. Não comento.", "Isso existe mesmo?", "Aceito recurso em peixe.", "Já multei por menos.", "Alguém aqui colou.", "Vou fingir que não li."];
const FALAS_PLACAR = ["O último lugar lava a louça.", "Quem está em último pode culpar o teclado.", "A liderança subiu à cabeça.", "Ainda dá tempo de estudar o alfabeto.", "Anotei tudo na prancheta."];
const PERS = [["pamonha", "#53D37E"], ["pitu", "#FFB11F"], ["madame", "#ff8fb4"], ["gata", "#8fd3ff"], ["capivara", "#8fe0c8"], ["sapo", "#7a5cff"], ["polvo", "#d8ec5a"], ["axolote", "#0134A7"]];
const cara = (p, feliz) => `img/p-${p}${feliz && p !== "madame" ? "-feliz" : ""}.${["capivara", "sapo", "polvo", "axolote"].includes(p) ? "svg" : "webp"}`;

/* ============ UTIL ============ */
const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const app = $("#app");
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const norm = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const sorteia = l => l[Math.floor(Math.random() * l.length)];
const dado = t => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h ^ h >>> 13) >>> 0) % 1000 / 1000; };
const calmo = matchMedia("(prefers-reduced-motion:reduce)").matches;
// a resposta vale para a letra da rodada?
const serve = (t, letra) => { const n = norm(t); return n.length > 1 && n[0] === letra.toLowerCase(); };

/* ============ SOM ============ */
const Som = (() => {
  let c, sai; const liga = () => {
    try {
      if (!c) { c = new (window.AudioContext || webkitAudioContext)(); const k = c.createDynamicsCompressor(); sai = c.createGain(); sai.gain.value = .8; sai.connect(k); k.connect(c.destination); }
      if (c.state !== "running") { c.resume(); const b = c.createBufferSource(); b.buffer = c.createBuffer(1, 1, 22050); b.connect(c.destination); b.start(); }
    } catch {}
  };
  ["pointerdown", "touchend", "click", "keydown"].forEach(e => addEventListener(e, liga, { passive: true, capture: true }));
  const nota = (f, d = .12, v = .2, tipo = "triangle", q = 0, f2) => { if (!c || c.state !== "running") return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + q; o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(sai); o.start(t); o.stop(t + d + .02); };
  const ruido = (d, v, fr, q = 0) => { if (!c || c.state !== "running") return; const n = c.sampleRate * d | 0, b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); f.type = "lowpass"; f.frequency.value = fr; g.gain.value = v; s.buffer = b; s.connect(f); f.connect(g); g.connect(sai); s.start(c.currentTime + q); };
  return {
    toque: () => nota(520, .07, .14, "triangle", 0, 700), entrou: () => { nota(520, .1, .16); nota(780, .14, .16, "triangle", .08); },
    tique: () => nota(1500, .03, .1, "square"), letra: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, .22, .2, "triangle", i * .07)),
    bom: () => nota(880, .09, .12, "triangle", 0, 1180), ruim: () => nota(190, .16, .16, "square", 0, 130),
    stop: () => { ruido(.35, .9, 900); nota(130, .4, .5, "sine", 0, 45); [392, 370].forEach((f, i) => nota(f, .3, .16, "sawtooth", .16 + i * .02)); },
    conta: n => nota(n ? 440 : 880, .16, .2, "square"), pressa: () => nota(980, .05, .12, "square"),
    fim: () => [523, 523, 523, 659, 784, 1047].forEach((f, i) => nota(f, i > 4 ? .6 : .16, .2, "triangle", [0, .12, .24, .38, .52, .68][i]))
  };
})();
const vibra = p => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };

/* ============ ESTADO ============ */
let uid; try { uid = sessionStorage.getItem("stopUid") || Math.random().toString(36).slice(2, 10); sessionStorage.setItem("stopUid", uid); } catch { uid = Math.random().toString(36).slice(2, 10); }
const guarda = (k, v) => { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch {} };
const pega = k => { try { return sessionStorage.getItem(k) || ""; } catch { return ""; } };
let codigo = null, sala = null, jogadores = [], respostas = [], vista = "", relogio = null, ocupado = false, agendado = false, nJog = 0, desde = 0;
const vivos = () => jogadores.filter(j => !j.saiu);
const euSou = () => jogadores.find(j => j.id === uid);
// quem está com o jogo aberto agora. Quem fecha a página ou perde a internet fica ausente, sem perder o lugar
const ausente = j => j.id !== uid && Rede.agora() - (j.visto || 0) > CONFIG.msAusente;
const presentes = () => vivos().filter(j => !ausente(j));
const some = {}, sumido = (j, ms) => ausente(j) && some[j.id] && Rede.agora() - some[j.id] > ms;
const cedo = () => Date.now() - desde < 600;   // segura o segundo toque de quem toca duas vezes no mesmo lugar
const mando = () => !!sala && sala.anfitriao === uid;
const nomeDe = id => (jogadores.find(j => j.id === id) || {}).nome || "";
const respDe = (id, n = sala.rodada) => respostas.find(r => r.uid === id && r.rodada === n);
const letraDe = (n = sala.rodada) => sala.letras[n - 1] || "";
const poeSala = v => Rede.gravar(codigo, "sala", v);

/* ============ PEÇAS ============ */
const av = (j, s, feliz, fundo) => { const [p, cor] = PERS[j.av % 8]; return `<span class="av" style="width:${s}px;height:${s}px;background:${fundo || cor}"><img src="${cara(p, feliz)}" alt=""></span>`; };
// a coroa é de quem venceu partidas nesta sala; da segunda em diante, com o número
const comCoroa = (j, a) => j.coroas ? `<span class="cc">${a}<img class="coroa" src="img/coroa.webp" alt="Partidas vencidas: ${j.coroas}">${j.coroas > 1 ? `<i>${j.coroas}</i>` : ""}</span>` : a;
// letra menor para nome comprido, até caber na largura (px)
const tam = (n, base, larg) => { const t = Math.min(base, larg / (n.length * .92)); return `font-size:${Math.max(9, t).toFixed(1)}px${t < 9 ? ";letter-spacing:-.06em" : ""}`; };
const OK = '<svg class="ok" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#53d37e"/><path d="M6.5 12.5l3.6 3.6 7.4-7.8" fill="none" stroke="#171614" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const SAIR = '<button class="ic" id="sair" aria-label="Sair da sala"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#171614" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M9 8l-4 4 4 4M5 12h9"/></svg></button>';
const raios = (cor, n = 18) => { let p = ""; for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n, b = a + Math.PI / n; p += `M50,50L${50 + Math.cos(a) * 75},${50 + Math.sin(a) * 75}L${50 + Math.cos(b) * 75},${50 + Math.sin(b) * 75}Z`; } return `<svg class="raios" viewBox="0 0 100 100" aria-hidden="true"><path d="${p}" fill="${cor}"/></svg>`; };
const fala = t => `<div class="fala"><div class="bu"><img class="aberta2" src="img/busto.webp" alt=""><img class="pisca2" src="img/busto-pisca.webp" alt=""></div><p>${esc(t)}</p></div>`;
const espera = () => `<button class="bt" disabled>Esperando ${esc(nomeDe(sala.anfitriao) || "a sala")}</button>`;
let ultima = "";
function troca(html) { if (html === ultima && app.firstChild) return false; const j = $(".jan"); app.innerHTML = ultima = html; if (j) app.append(j); return true; }
function ligaSair() { const b = $("#sair"); if (b) b.onclick = () => { Som.toque(); pergunta("Sair da sala?", sair); }; }
function pergunta(t, sim) {
  if ($(".jan")) return;
  const d = document.createElement("div"); d.className = "jan"; d.innerHTML = `<div class="entra" role="dialog" aria-modal="true"><h2>${t}</h2><div class="d"><button class="bt" id="nao">Não</button><button class="bt cl" id="sim">Sim</button></div></div>`;
  app.append(d); const some = () => d.remove(); $("#nao", d).onclick = () => { Som.toque(); some(); }; $("#sim", d).onclick = () => { some(); sim(); }; d.onclick = e => { if (e.target === d) some(); }; $("#nao", d).focus({ preventScroll: true });
}

/* ============ INÍCIO ============ */
const salaDoLink = () => (new URLSearchParams(location.search).get("sala") || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);
function telaInicio(erro = "") {
  vista = "inicio"; const q = salaDoLink();
  ultima = ""; app.innerHTML = `<div class="tela"><div class="rola" style="padding-top:2px">
    <div class="capa"><img class="fundo" src="img/capa-fundo.webp" alt=""><div class="palco" role="img" aria-label="Stop"><img class="lm" src="img/letra-m.webp" alt=""><img class="la" src="img/letra-a.webp" alt=""><img src="img/capa-corpo.webp" alt=""><div class="placa"><img src="img/capa-placa.webp" alt=""><img src="img/capa-mao.svg" alt=""></div><img class="cab aberta" src="img/capa-cabeca.webp" alt=""><img class="pisca" src="img/capa-pisca.webp" alt=""></div><img class="logo" src="img/prismo-logo.svg" alt="PRISMO"></div>
    <div><label class="lb" for="nome">Nome</label><input class="campo" id="nome" maxlength="10" placeholder="Digite aqui" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done" style="margin-top:6px"></div>
    <button class="bt" id="criar">Criar sala</button>
    <div class="cx" style="background:#dbe3f7;display:flex;flex-direction:column;gap:10px"><label class="lb" for="cod">ou digite o código da sala:</label>
      <div class="cod"><span></span><span></span><span></span><span></span><input id="cod" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" aria-label="Código da sala"></div>
      <button class="bt az p" id="entrar">Entrar na sala</button><p class="erro" id="erro" role="alert" ${erro ? "" : "hidden"}>${esc(erro)}</p></div>
    <p class="marca">Feito por <a href="https://www.prismo.space">PRISMO</a> · <a href="https://www.instagram.com/prismo_studio" target="_blank" rel="noopener">@prismo_studio</a></p>
  </div></div>`;
  const nome = $("#nome"), cod = $("#cod"), casas = $$(".cod span"); nome.value = pega("stopNome");
  const pinta = () => { cod.value = cod.value.toUpperCase().replace(/[^A-Z]/g, ""); casas.forEach((s, i) => { s.textContent = cod.value[i] || ""; s.classList.toggle("vez", document.activeElement === cod && i === Math.min(3, cod.value.length)); }); };
  cod.oninput = () => { $("#erro").hidden = true; pinta(); }; cod.onfocus = cod.onblur = pinta; cod.value = q; pinta();
  const diz = (t, el) => { const e = $("#erro"); if (el === cod) { e.hidden = false; e.textContent = t; setTimeout(() => e.scrollIntoView({ block: "nearest" }), 60); } const x = el === cod ? $(".cod") : el; x.classList.remove("treme"); void x.offsetWidth; x.classList.add("treme"); Som.ruim(); el.focus(); };
  const lerNome = () => { const n = nome.value.trim().replace(/\s+/g, " ").toUpperCase(); if (!n) { diz("", nome); return null; } guarda("stopNome", n); return n; };
  $("#criar").onclick = async () => { const n = lerNome(); if (!n || ocupado) return; ocupado = true; Som.toque(); const b = $("#criar"); b.textContent = "Abrindo a sala"; try { await criarSala(n); } catch (e) { b.textContent = "Criar sala"; diz(falhou(e), cod); } finally { ocupado = false; } };
  $("#entrar").onclick = async () => {
    const n = lerNome(); if (!n || ocupado) return; const c = cod.value; if (c.length < 4) return diz("O código tem 4 letras.", cod);
    ocupado = true; const b = $("#entrar"); b.textContent = "Entrando"; try { const e = await entrarNa(c, n); if (e) diz(e, cod); } catch (e) { diz(falhou(e), cod); } finally { ocupado = false; b.textContent = "Entrar na sala"; }
  };
  nome.onkeydown = e => { if (e.key === "Enter") nome.blur(); }; cod.onkeydown = e => { if (e.key === "Enter") { cod.blur(); $("#entrar").click(); } };
}
const falhou = e => { console.error(e); return /permission/i.test(e && (e.code + e.message)) ? "As salas ainda não foram liberadas." : "Sem conexão. Tente de novo."; };
async function criarSala(nome) {
  let c; do c = Array.from({ length: 4 }, () => sorteia([...CONFIG.letrasCodigo])).join(""); while (await Rede.existe(c));
  await Rede.gravar(c, "sala", { criadaEm: Rede.agora(), anfitriao: uid, estado: "espera", partida: 1, categorias: CONFIG.categorias.slice(0, CONFIG.marcadas), rodadas: 5, segundos: 90, rodada: 0, letras: [], cat: 0 });
  await Rede.gravar(c, "j/" + uid, { nome, av: 0, entrou: Rede.agora(), visto: Rede.agora(), saiu: false });
  assumir(c); Rede.limpaVelhas();
}
async function entrarNa(c, nome) {
  if (!(await Rede.existe(c))) return "Não achei essa sala. Confira o código.";
  const d = Rede.ler(c);
  // quem fechou a página e voltou com o mesmo nome retoma o próprio lugar, até no meio da partida
  if (!d.jogadores.some(j => j.id === uid)) { const v = d.jogadores.find(j => norm(j.nome) === norm(nome) && (j.saiu || ausente(j))); if (v) { uid = v.id; guarda("stopUid", uid); await Rede.gravar(c, "j/" + uid, { visto: Rede.agora(), saiu: false }); assumir(c); return ""; } }
  const eu = d.jogadores.find(j => j.id === uid), l = d.jogadores.filter(j => !j.saiu);
  if (!eu || eu.saiu) {
    if (d.sala.estado !== "espera") return "A partida já começou. Espere a próxima.";
    if (l.length >= CONFIG.maxJogadores) return "A sala está cheia.";
    let n = nome, i = 2; while (l.some(j => norm(j.nome) === norm(n))) n = nome.slice(0, 8) + " " + i++;
    await Rede.gravar(c, "j/" + uid, { nome: n, av: vagaAv(l), entrou: Rede.agora(), visto: Rede.agora(), saiu: false });
  }
  assumir(c); return "";
}
const vagaAv = l => { for (let i = 0; i < 8; i++) if (!l.some(j => j.av === i)) return i; return 0; };
function assumir(c) {
  codigo = c; vista = ""; nJog = 0; guarda("stopSala", c); Rede.entrar(c, muda, uid); clearInterval(relogio); relogio = setInterval(tique, 200);
  history.replaceState(history.state, "", location.pathname); if (!history.state || !history.state.stop) history.pushState({ stop: 1 }, "");   // o botão Voltar do celular pergunta antes de sair
  muda();
}
function larga(erro) { clearInterval(relogio); Rede.sair(); codigo = sala = null; jogadores = []; respostas = []; guarda("stopSala", null); if (history.state && history.state.stop) history.back(); telaInicio(erro); }
addEventListener("popstate", () => { if (!codigo) return; history.pushState({ stop: 1 }, ""); pergunta("Sair da sala?", sair); });
function sair() {   // a tela muda na hora; o aviso para os outros vai em seguida, mesmo que a internet demore
  const c = codigo, dono = mando(), outros = vivos().filter(j => j.id !== uid && !sumido(j, CONFIG.msEsquece)), outro = outros.find(j => !ausente(j)) || outros[0]; larga();
  const manda = p => p.catch(e => console.error(e)); if (!outro) return void manda(Rede.apagar(c, ""));
  if (dono) manda(Rede.gravar(c, "sala", { anfitriao: outro.id })); manda(Rede.gravar(c, "j/" + uid, { saiu: true }));
}

/* ============ PONTOS ============ */
// uma resposta só cai se todos os outros jogadores presentes votarem "Não vale".
// Quando a conferência acaba, o que caiu fica gravado em t["#"], e os pontos da rodada não mudam mais se alguém sair
const jogou = n => jogadores.filter(j => (respDe(j.id, n) || {}).t);
function julga(n, cat) {
  const L = letraDe(n), out = {}, ok = [], rs = respostas.filter(r => r.rodada === n);
  for (const j of jogou(n)) {
    const r = respDe(j.id, n).t, t = r[cat] || "", outros = presentes().filter(x => x.id !== j.id), v = outros.filter(x => rs.some(y => y.uid === x.id && (y.contra || []).includes(j.id + "|" + cat))).length;
    const boa = serve(t, L), corta = r["#"] ? r["#"].includes(cat) : v > 0 && v === outros.length; out[j.id] = { t, v, de: outros.length, pts: 0, boa, corta }; if (boa && !corta) ok.push([j.id, norm(t)]);
  }
  ok.forEach(([u, t]) => out[u].pts = ok.filter(x => x[1] === t).length > 1 ? 5 : 10);
  return out;
}
function placar() {
  const fechadas = sala.estado === "placar" || sala.estado === "fim" ? sala.rodada : sala.rodada - 1, tot = {}, ult = {};
  for (let n = 1; n <= fechadas; n++) for (const c of sala.categorias) { const r = julga(n, c); for (const u in r) { tot[u] = (tot[u] || 0) + r[u].pts; if (n === sala.rodada) ult[u] = (ult[u] || 0) + r[u].pts; } }
  const l = vivos().map(j => ({ ...j, tot: tot[j.id] || 0, ult: ult[j.id] || 0 })).sort((a, b) => b.tot - a.tot || a.entrou - b.entrou);
  l.forEach((j, i) => j.pos = i && l[i - 1].tot === j.tot ? l[i - 1].pos : i + 1); return l;
}

/* ============ ATUALIZA ============ */
const ordem = (a, b) => a.entrou - b.entrou || (a.id < b.id ? -1 : 1);
function desempata() { // duas pessoas entraram no mesmo instante: quem chegou depois troca de bichinho e de nome
  const eu = euSou(); if (!eu || eu.saiu || sala.estado !== "espera") return; const l = vivos(), antes = l.slice(0, l.indexOf(eu)), v = {};
  if (antes.some(j => j.av === eu.av)) { const a = vagaAv(l); if (!l.some(j => j.av === a)) v.av = a; }
  if (antes.some(j => norm(j.nome) === norm(eu.nome))) { let i = 2; do v.nome = eu.nome.slice(0, 8).trim() + " " + i++; while (l.some(j => norm(j.nome) === norm(v.nome))); }
  if (v.av !== undefined || v.nome) Rede.gravar(codigo, "j/" + uid, v);
}
function muda() { if (agendado) return; agendado = true; queueMicrotask(() => { agendado = false; le(); }); }
function le() {
  if (!codigo) return; const d = Rede.ler(codigo);
  if (!d.sala) return larga("A sala foi encerrada.");
  sala = d.sala; jogadores = d.jogadores.sort(ordem); respostas = d.respostas.filter(r => r.partida === sala.partida);
  const n = vivos().length; if (sala.estado === "espera" && n > nJog && nJog) Som.entrou(); nJog = n; desempata(); desenha();
}
function fase() { // o que mostrar agora
  if (sala.estado !== "rodada") return sala.estado; const t = Rede.agora();
  if (t < sala.inicioEm) return "roleta"; if (sala.paraEm && t >= sala.paraEm) return "pata"; return "rodada";
}
function desenha() {
  if (!sala) return; const f = fase(), k = f + sala.partida + "-" + sala.rodada + (f === "conferir" ? "-" + sala.cat : "");
  const nova = k !== vista; vista = k; if (nova) desde = Date.now();
  ({ espera: telaSala, roleta: telaRoleta, rodada: telaRodada, pata: telaPata, conferir: telaConferir, placar: telaPlacar, fim: telaFim })[f](nova);
}
function tique() {
  if (!codigo || !sala) return; const t = Rede.agora(), eu = euSou();
  if (!eu) return;
  if (eu.saiu) { if (vivos().length >= CONFIG.maxJogadores) return larga("A sala está cheia."); return void Rede.gravar(codigo, "j/" + uid, { visto: t, saiu: false }); }   // tinha sumido e voltou
  if (t - eu.visto > 6000) Rede.gravar(codigo, "j/" + uid, { visto: t });
  for (const j of jogadores) if (!ausente(j)) delete some[j.id]; else some[j.id] ||= t;
  const f = fase(); if (vista.slice(0, f.length) !== f) desenha(); else if (f === "rodada") pulso(); else if (f === "pata") contagem();
  // o tempo acabou ou alguém gritou stop: o anfitrião avança; se ele não responder, outra pessoa faz isso logo depois
  const h = jogadores.find(j => j.id === sala.anfitriao), fila = presentes().filter(j => j.id !== sala.anfitriao), vez = mando() ? 0 : 1500 + 700 * fila.indexOf(eu);
  if (sala.estado === "rodada") {
    if (!sala.paraEm) { if (t >= sala.fimEm + vez) poeSala({ paraEm: t, por: "" }); }
    else if (t >= sala.paraEm + (sala.por ? CONFIG.msStop : CONFIG.msTempo) + vez) poeSala({ estado: "conferir", cat: 0 });
  }
  if (!mando()) { if ((!h || h.saiu || sumido(h, sala.estado === "espera" ? CONFIG.msEsquece : 4000)) && fila[0] === eu) poeSala({ anfitriao: uid }); return; }
  for (const j of vivos()) if (sumido(j, CONFIG.msEsquece)) Rede.gravar(codigo, "j/" + j.id, { saiu: true });
}

/* ============ SALA ============ */
// Cada parte da tela só é refeita quando muda. Assim nada pisca, e o campo de categoria não perde o que a pessoa está digitando.
let partes = {}, chegou = new Set();
const parte = (id, html) => { if (partes[id] === html) return false; partes[id] = html; $("#" + id).innerHTML = html; return true; };
const extras = () => sala.categorias.filter(c => !CONFIG.categorias.includes(c));
function telaSala(nova) {
  const m = mando(), l = vivos();
  if (nova || !$("#lobby") || $("#lobby").dataset.m !== String(m)) {
    partes = {}; chegou = new Set(l.map(j => j.id));
    ultima = ""; app.innerHTML = `<div class="tela" id="lobby" data-m="${m}"><div class="top" style="justify-content:flex-start">${SAIR}<h2 style="font-size:17px" id="dono"></h2></div><div class="rola">
    <div class="codigo"><span style="font-size:12px">Código da sala</span><strong>${codigo}</strong><button class="bt p" id="copiar">Copiar convite</button></div>
    <div class="cx"><div class="lb" style="display:flex;justify-content:space-between"><span>Jogadores</span><span id="quantos"></span></div><div class="lug" id="lug"></div></div>
    <div style="display:flex;gap:12px;flex:none" id="segs"></div>
    <div class="cx"><div class="lb">${m ? "Selecione as categorias" : "Categorias"}</div><div class="chips" id="chips"></div>${m ? '<form class="mais" id="mais"><input id="outra" maxlength="28" placeholder="Outra categoria" aria-label="Outra categoria" autocomplete="off" spellcheck="false" enterkeyhint="done"><button aria-label="Adicionar categoria">+</button></form>' : ""}</div>
</div><div id="pe" style="flex:none"></div></div>`; ligaSair(); ligaSala(m);
  }
  const seg = (n, op, v) => `<div style="flex:1"><div class="lb" style="padding-left:4px">${n}</div><div class="seg">${op.map(x => `<button data-${n.toLowerCase()}="${x}" class="${x === v ? "on" : ""}" ${m ? "" : "disabled"}>${x}</button>`).join("")}</div></div>`;
  const lug = l.map(j => `<div data-id="${j.id}"${ausente(j) ? ' class="fora"' : ""}>${comCoroa(j, av(j, 54))}<span class="nm" style="${tam(j.nome, 11.5, (app.clientWidth - 56) / 4)}">${esc(j.nome)}</span></div>`);
  parte("dono", "Sala de " + esc(nomeDe(sala.anfitriao))); parte("quantos", `${l.length} de ${CONFIG.maxJogadores}`);
  if (parte("lug", lug.join(""))) $$("#lug [data-id]").forEach(e => { if (!chegou.has(e.dataset.id)) { chegou.add(e.dataset.id); e.classList.add("entra"); } });
  parte("segs", seg("Rodadas", CONFIG.rodadas, sala.rodadas) + seg("Segundos", CONFIG.segundos, sala.segundos));
  parte("chips", m ? CONFIG.categorias.map(c => { const on = sala.categorias.includes(c); return `<button class="chip ${on ? "on" : ""}" aria-pressed="${on}" data-cat="${esc(c)}">${esc(c)}</button>`; }).join("") + extras().map(c => `<button class="chip on" data-cat="${esc(c)}" aria-label="Tirar ${esc(c)}">${esc(c)}<b>×</b></button>`).join("") : sala.categorias.map(c => `<span class="chip on">${esc(c)}</span>`).join(""));
  const falta = presentes().length < CONFIG.minJogadores; parte("pe", m ? `<button class="bt" id="comecar" ${falta ? "disabled" : ""}>${falta ? "Faltam jogadores" : "Começar"}</button>` : espera());
}
function ligaSala(m) {
  $("#copiar").onclick = async e => { const b = e.currentTarget, link = `Vamos jogar Stop? Entre com o código ${codigo}` + (CONFIG.url ? `: ${CONFIG.url}?sala=${codigo}` : ""); Som.toque(); try { await navigator.clipboard.writeText(link); } catch { const i = document.createElement("textarea"); i.value = link; document.body.append(i); i.select(); try { document.execCommand("copy"); } catch {} i.remove(); } b.textContent = "Copiado!"; setTimeout(() => { if (b.isConnected) b.textContent = "Copiar convite"; }, 1500); };
  if (!m) return;
  const treme = e => { Som.ruim(); e.classList.remove("treme"); void e.offsetWidth; e.classList.add("treme"); };
  $("#lobby").onclick = e => {
    const b = e.target.closest("button"); if (!b || b.disabled) return; const d = b.dataset;
    if (d.cat) { const n = [...CONFIG.categorias.filter(x => sala.categorias.includes(x) !== (x === d.cat)), ...extras().filter(x => x !== d.cat)]; if (n.length < CONFIG.minCategorias) return treme(b); Som.toque(); poeSala({ categorias: n }); }
    else if (d.rodadas) { Som.toque(); poeSala({ rodadas: +d.rodadas }); }
    else if (d.segundos) { Som.toque(); poeSala({ segundos: +d.segundos }); }
    else if (b.id === "comecar" && !cedo()) { Som.toque(); proximaRodada(1); }
  };
  const campo = $("#outra"); campo.onfocus = () => setTimeout(() => campo.scrollIntoView({ block: "center" }), 300);
  $("#mais").onsubmit = e => {
    e.preventDefault(); let c = campo.value.replace(/[|<>_]/g, "").trim().replace(/\s+/g, " "); if (!norm(c)) return treme(campo); c = c[0].toUpperCase() + c.slice(1);
    const igual = CONFIG.categorias.find(x => norm(x) === norm(c)); if (extras().some(x => norm(x) === norm(c)) || (igual && sala.categorias.includes(igual))) return treme(campo);
    Som.bom(); campo.value = ""; const nova = igual || c; poeSala({ categorias: [...CONFIG.categorias.filter(x => sala.categorias.includes(x) || x === nova), ...extras(), ...(igual ? [] : [c])] }); setTimeout(() => campo.scrollIntoView({ block: "nearest" }), 60);
  };
}
async function proximaRodada(n) {
  if (sala.estado === "rodada") return; const usadas = sala.letras || []; let l = [...CONFIG.letras].filter(x => !usadas.includes(x)); if (!l.length) l = [...CONFIG.letras];
  const t = Rede.agora() + 250, ini = t + (calmo ? 700 : CONFIG.msRoleta) + CONFIG.msLetra;
  await poeSala({ estado: "rodada", rodada: n, letras: [...usadas, sorteia(l)], sorteioEm: t, inicioEm: ini, fimEm: ini + sala.segundos * 1000, paraEm: 0, por: "", cat: 0 });
}

/* ============ ROLETA ============ */
function telaRoleta(nova) {
  if (!nova) return; const L = letraDe(), n = CONFIG.letras.length, passo = 360 / n, i = CONFIG.letras.indexOf(L), fim = -(360 * 5 + i * passo), dur = calmo ? 700 : CONFIG.msRoleta, t0 = sala.sorteioEm;
  document.activeElement && document.activeElement.blur();
  ultima = ""; app.innerHTML = `<div class="cheia" style="background:var(--azul)">${raios("#1a50c8", 20)}<div class="rol"><div class="tit"><div style="font-size:15px">Rodada ${sala.rodada} de ${sala.rodadas}</div><h1 id="val" aria-live="polite">Qual vai ser?</h1></div>
    <img class="roda" src="img/roda.webp" alt=""><img class="seta" src="img/seta.webp" alt=""><img class="miolo" src="img/miolo.webp" alt=""><div class="lt" id="lt">?</div>
    <img class="br" src="img/guarda-braco.webp" alt=""><img class="corpo" src="img/guarda-corpo.webp" alt=""><img class="cb" src="img/guarda-cabeca.webp" alt=""></div></div>`;
  const r = $(".rol"), cabe = () => { const e = Math.min(app.clientWidth / 390, app.clientHeight / 720, 1.25); r.style.transform = `translate(-50%,${Math.max(0, 844 * e - app.clientHeight)}px) scale(${e})`; }; cabe();
  const roda = $(".roda"), seta = $(".seta"), br = $(".br"), k = vista; let ultimo = 0, bate = 0, achou = false;
  (function anda() {
    if (vista !== k || !roda.isConnected) return; const u = Math.min(1, Math.max(0, (Rede.agora() - t0) / dur)), a = fim * (1 - (1 - u) ** 3.4);
    roda.style.transform = `rotate(${a}deg)`; const s = Math.floor(-a / passo + .5); if (s !== ultimo) { ultimo = s; bate = 1; Som.tique(); } bate *= .82; seta.style.transform = `rotate(${-bate * 16}deg)`;
    br.style.transform = `rotate(${u < .12 ? 14 * Math.sin(u / .12 * Math.PI) - 10 * u / .12 : -10 * (1 - Math.min(1, (u - .12) / .3))}deg)`;
    if (u >= 1 && !achou) { achou = true; const lt = $("#lt"); lt.textContent = L; lt.classList.add("pop"); $("#val").textContent = `Valendo ${L}!`; $(".cb").src = "img/guarda-ve.webp"; seta.style.transform = ""; Som.letra(); vibra(40); return; }
    requestAnimationFrame(anda);
  })();
}

/* ============ RODADA ============ */
let salvaT = 0, segAnt = -1;
function telaRodada(nova) {
  if (!nova) return; const L = letraDe(), meu = (respDe(uid) || {}).t || {}; segAnt = -1;
  ultima = ""; app.innerHTML = `<div class="tela" id="jogo"><div class="cab">${SAIR.replace('class="ic"', 'class="ic so-sem"')}<div class="oct" aria-label="Letra ${L}">${L}</div><div class="rel" id="rel"><div><b id="tempo"></b><span class="so-sem">Rodada ${sala.rodada} de ${sala.rodadas}</span></div><div class="barra"><i id="fio"></i></div></div><button class="stopp" id="stop2" aria-label="Stop">STOP!<small></small></button></div>
    <div class="rola"><div class="fs" style="padding-top:3px">${sala.categorias.map((c, i) => `<label class="f ${c.length > 8 ? "longa" : ""}"><span>${esc(c)}</span><input data-i="${i}" maxlength="34" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="words" enterkeyhint="next" value="${esc(meu[c] || "")}"><em class="av2" style="font-style:normal">Começa com ${L}</em>${OK}</label>`).join("")}</div></div>
    <button class="bt ro so-sem" id="stop" disabled>STOP!</button></div>`;
  const cs = $$(".f input"); let foco = 0; $(".rola").addEventListener("touchmove", () => clearTimeout(foco), { passive: true }); // se o dedo já está rolando, a tela não puxa de volta
  const marca = i => { const f = i.closest(".f"), b = serve(i.value, L), n = norm(i.value), era = f.classList.contains("bom"); f.classList.toggle("bom", b); f.classList.toggle("ruim", !!n && n[0] !== L.toLowerCase()); if (b && !era) Som.bom(); };
  cs.forEach((i, x) => {
    if (i.value) marca(i);
    i.oninput = () => { marca(i); clearTimeout(salvaT); salvaT = setTimeout(salva, 220); botao(); };
    i.onblur = salva; i.onfocus = () => { clearTimeout(foco); foco = setTimeout(() => i.closest(".f").scrollIntoView({ block: "center", behavior: calmo ? "auto" : "smooth" }), 260); };
    i.onkeydown = e => { if (e.key !== "Enter") return; e.preventDefault(); const p = [...cs.slice(x + 1), ...cs.slice(0, x)].find(y => !serve(y.value, L)); p ? p.focus() : i.blur(); };
  });
  for (const s of ["#stop", "#stop2"]) { $(s).onpointerdown = e => e.preventDefault(); $(s).onclick = gritaStop; }
  Rede.gravar(codigo, "r/" + sala.rodada + "_" + uid, { uid, rodada: sala.rodada, partida: sala.partida, t: meu }); ligaSair(); botao(); pulso(); teclado();
  if (matchMedia("(hover:hover) and (pointer:fine)").matches) cs[0].focus();
}
const lerCampos = () => Object.fromEntries($$(".f input").map(i => [sala.categorias[+i.dataset.i], i.value.trim()]));
function salva(fecha) { clearTimeout(salvaT); if (!sala || !$("#jogo") || sala.estado !== "rodada" || (sala.paraEm && fecha !== true)) return; Rede.gravar(codigo, "r/" + sala.rodada + "_" + uid, { uid, rodada: sala.rodada, partida: sala.partida, t: lerCampos() }); }
function botao() { const L = letraDe(), n = $$(".f input").filter(i => serve(i.value, L)).length, tudo = n === sala.categorias.length; $("#stop").disabled = !tudo; const b = $("#stop2"); b.classList.toggle("vale", tudo); $("small", b).textContent = n + " de " + sala.categorias.length; }
function gritaStop() { const L = letraDe(); if (sala.paraEm || $$(".f input").some(i => !serve(i.value, L))) return; $("#stop").disabled = true; salva(); poeSala({ paraEm: Rede.agora(), por: uid }); }
function pulso() {
  const t = $("#tempo"); if (!t) return; const ms = Math.max(0, sala.fimEm - Rede.agora()), s = Math.ceil(ms / 1000); $("#fio").style.transform = `scaleX(${ms / sala.segundos / 1000})`;
  if (s === segAnt) return; segAnt = s; t.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; $("#rel").classList.toggle("pouco", s <= 10); if (s <= 10 && s > 0) Som.pressa();
}

/* ============ STOP ============ */
let contaAnt = null;
function telaPata(nova) {
  if (!nova) return; if ($("#jogo")) salva(true); document.activeElement && document.activeElement.blur(); contaAnt = null;
  const q = jogadores.find(j => j.id === sala.por);
  ultima = ""; app.innerHTML = `<div class="cheia pata novo" style="background:var(--rosa)">${raios("#ff4a82")}<div class="bra"><img src="img/pata.webp" alt=""></div><div class="titulo"><img src="img/t-${q ? "stop" : "tempo"}.webp" alt="${q ? "Stop!" : "Tempo!"}"></div><div class="base">${q ? `<div class="quem">${av(q, 54, true)}<span>${esc(q.nome)} parou!</span></div><div class="conta" id="conta"></div>` : ""}</div></div>`;
  Som.stop(); vibra([90, 40, 140]); contagem();
}
function contagem() { const c = $("#conta"); if (!c) return; const n = Math.max(1, Math.ceil((sala.paraEm + CONFIG.msStop - 300 - Rede.agora()) / 1000)); if (n === contaAnt) return; if (contaAnt !== null) Som.conta(n); contaAnt = n; c.textContent = n; c.classList.remove("b"); void c.offsetWidth; c.classList.add("b"); }

/* ============ CONFERIR ============ */
// uma tela por categoria, com a resposta de cada jogador. sala.cat é a posição da categoria na lista
function telaConferir(nova) {
  const n = sala.categorias.length, i = Math.min(sala.cat, n - 1), cat = sala.categorias[i], ult = i === n - 1, r = julga(sala.rodada, cat), meu = (respDe(uid) || {}).contra || [], rolo = $(".rola") && !nova ? $(".rola").scrollTop : 0;
  const frase = FALAS_CONFERIR[Math.floor(dado(codigo + sala.rodada) * 7 + i) % FALAS_CONFERIR.length];
  if (!troca(`<div class="tela"><div class="top">${SAIR}<span>${i + 1} de ${n}</span></div><div class="faixa"><div class="oct">${letraDe()}</div><b style="${tam(cat, 26, app.clientWidth - 136)}">${esc(cat)}</b></div>
    <div class="rola"><div class="fs">${jogou(sala.rodada).map(j => { const a = r[j.id], k = j.id + "|" + cat, on = meu.includes(k);
      return `<div class="rs ${a.pts ? "" : "nao"}">${av(j, 42)}<div class="m"><small>${esc(j.nome)}</small>${a.t ? `<b class="${a.t.length > 13 ? "med" : ""}">${esc(a.t)}</b>` : '<span class="vz">Em branco</span>'}</div><span class="pt">${a.pts}</span>${!a.boa ? '<span class="eu"></span>' : j.id === uid ? `<span class="eu">${a.v ? `${a.v} de ${a.de}` : "Você"}</span>` : `<button class="nv ${on ? "on" : ""}" aria-pressed="${on}" data-k="${esc(k)}">Não vale${a.v ? `<b>${a.v} de ${a.de}</b>` : ""}</button>`}</div>`; }).join("")}</div></div>
    ${fala(frase)}${mando() ? `<button class="bt" id="prox">${ult ? "Ver placar" : "Próxima"}</button>` : espera()}</div>`)) return;
  $(".rola").scrollTop = rolo; ligaSair(); if (nova) { Som.toque(); surge($$(".rs"), x => x * 60); }
  $$("[data-k]").forEach(b => b.onclick = () => { const k = b.dataset.k, tem = meu.includes(k); tem ? Som.toque() : Som.ruim(); Rede.gravar(codigo, "r/" + sala.rodada + "_" + uid, { uid, rodada: sala.rodada, partida: sala.partida, contra: tem ? meu.filter(x => x !== k) : [...meu, k] }); });
  if (mando()) $("#prox").onclick = () => { if (!cedo()) ult ? fechaRodada() : poeSala({ cat: i + 1 }); };
}
const surge = (l, ms) => l.forEach((e, x) => { e.classList.add("entra"); e.style.animationDelay = ms(x) + "ms"; });
function fechaRodada() {
  const n = sala.rodada, l = jogou(n), caiu = Object.fromEntries(l.map(j => [j.id, []])); for (const c of sala.categorias) { const r = julga(n, c); for (const u in r) if (r[u].corta) caiu[u].push(c); }
  for (const j of l) Rede.gravar(codigo, "r/" + n + "_" + j.id, { t: { ...respDe(j.id, n).t, "#": caiu[j.id] } }); poeSala({ estado: "placar" });
}

/* ============ PLACAR E FIM ============ */
const linha = (j, s, um) => `<div class="pl ${um ? "um" : ""}"><b class="n">${j.pos}</b>${s > 40 ? comCoroa(j, av(j, s, um, um ? "#FFF6E6" : "")) : av(j, s)}<div class="q"><b>${esc(j.nome)}</b>${s > 40 ? `<span class="g">+${j.ult}</span>` : ""}</div><b class="t">${j.tot}</b></div>`;
function telaPlacar(nova) {
  const p = placar(), ult = sala.rodada >= sala.rodadas;
  if (!troca(`<div class="tela"><div class="top">${SAIR}<span>Rodada ${sala.rodada} de ${sala.rodadas}</span></div><h1 style="font-size:32px;padding-left:4px">Placar</h1><div class="rola" style="margin-top:-12px;padding-top:16px"><div class="fs">${p.map(j => linha(j, 46, j.pos === 1 && j.tot > 0)).join("")}</div></div>
    ${fala(FALAS_PLACAR[Math.floor(dado(codigo) * 5 + sala.rodada) % FALAS_PLACAR.length])}${mando() ? `<button class="bt" id="prox">${ult ? "Finalizar" : "Próxima rodada"}</button>` : espera()}</div>`)) return;
  ligaSair(); if (nova) { Som.entrou(); surge($$(".pl"), x => (p.length - x) * 90); } if (mando()) $("#prox").onclick = () => { if (cedo()) return; Som.toque(); ult ? encerra() : proximaRodada(sala.rodada + 1); };
}
async function encerra() { // quem venceu a partida ganha uma coroa. No empate, todos do primeiro lugar ganham
  if (sala.estado !== "placar") return; for (const j of placar().filter(j => j.pos === 1 && j.tot > 0)) await Rede.gravar(codigo, "j/" + j.id, { coroas: (j.coroas || 0) + 1 });
  poeSala({ estado: "fim" });
}
function telaFim(nova) {
  const p = placar(), topo = p.filter(j => j.pos === 1), cores = ["#FFB11F", "#8fd3ff", "#ff8fb4"], alt = [46, 37, 29], lado = ["35%", "4%", "66%"];
  const chave = p.map(j => j.id).join() + sala.anfitriao; if (!nova && $("#podio") && $("#podio").dataset.k === chave) return;
  ultima = ""; app.innerHTML = `<div class="tela fim"><div class="podio" id="podio" data-k="${chave}">${raios("#7fe39f").replace('class="raios"', 'class="raios" style="top:60%"')}<h1>${topo.length > 1 ? "Empate!" : esc(topo[0] ? topo[0].nome : "") + " venceu!"}</h1>${p.slice(0, 3).map((j, i) => `<div class="bl ${j.pos === 1 ? "p1" : ""}" style="left:${lado[i]};height:${alt[j.pos - 1] || 31}%;background:${cores[j.pos - 1]};animation-delay:${[.5, .25, 0][i]}s"><div class="per"><img src="${cara(PERS[j.av][0], j.pos === 1)}" alt="">${j.pos === 1 ? '<img class="cor" style="top:${{ gata: -5, pitu: -8, pamonha: -19, madame: -20, capivara: -24, sapo: -5, polvo: -17, axolote: -4 }[PERS[j.av][0]]}%" src="img/coroa.webp" alt="">' : ""}</div><b>${j.pos}</b><span style="${tam(j.nome, 14, app.clientWidth * .3 - 16)}">${esc(j.nome)}</span><span>${j.tot}</span></div>`).join("")}<canvas id="conf"></canvas></div>
    <div class="resto">${p.slice(3).map(j => linha(j, 34)).join("")}</div>${mando() ? '<button class="bt" id="denovo">Jogar de novo</button>' : espera()}<button class="bt cl p" id="sai">Sair</button></div>`;
  $("#sai").onclick = () => { Som.toque(); sair(); }; if (mando()) $("#denovo").onclick = async () => { if (cedo()) return; Som.toque(); await poeSala({ estado: "espera", partida: sala.partida + 1, rodada: 0, letras: [], cat: 0 }); Rede.apagar(codigo, "r/"); };
  if (nova) { Som.fim(); vibra([60, 60, 120]); } confete();
}
function confete() {
  const c = $("#conf"); if (!c || calmo) return; const w = c.width = c.clientWidth, h = c.height = c.clientHeight, x = c.getContext("2d"), cs = ["#FFB11F", "#F8135B", "#FFF6E6", "#8fd3ff", "#FF472F"];
  const p = Array.from({ length: 70 }, () => ({ x: Math.random() * w, y: -Math.random() * h * 1.4, v: 60 + Math.random() * 90, r: Math.random() * 6, g: 2 + Math.random() * 5, s: 6 + Math.random() * 6, c: sorteia(cs) })); let a = performance.now(); const t0 = a;
  (function anda(t) { if (!c.isConnected) return; const d = Math.min(.05, (t - a) / 1000); a = t; x.clearRect(0, 0, w, h); for (const q of p) { q.y += q.v * d; q.r += q.g * d; if (q.y > h + 10 && t - t0 < 9000) { q.y = -12; q.x = Math.random() * w; } x.save(); x.translate(q.x + Math.sin(q.r) * 8, q.y); x.rotate(q.r); x.fillStyle = q.c; x.fillRect(-q.s / 2, -q.s * .3, q.s, q.s * .6); x.restore(); } if (t - t0 < 16000) requestAnimationFrame(anda); })(a);
}

/* ============ TECLADO DO CELULAR ============ */
const vv = window.visualViewport; let maior = 0, larg = 0;
function teclado() {
  const w = innerWidth, h = vv ? vv.height : innerHeight; if (w !== larg) { larg = w; maior = 0; } maior = Math.max(maior, h, innerHeight);
  const ed = document.activeElement && document.activeElement.tagName === "INPUT", ab = ed && maior - h > 130 && (!vv || vv.scale < 1.05);
  document.documentElement.style.setProperty("--alto", ab ? Math.round(h) + "px" : "100dvh"); app.style.top = ab && vv && w < 600 ? vv.offsetTop + "px" : ""; const j = $("#jogo"); if (j) j.classList.toggle("tec", !!ab);
}
addEventListener("scroll", () => { if (scrollY) scrollTo(0, 0); }); if (vv) { vv.addEventListener("resize", teclado); vv.addEventListener("scroll", teclado); } addEventListener("resize", teclado);
addEventListener("focusout", () => setTimeout(teclado, 60));

/* ============ COMEÇO ============ */
["roda", "miolo", "seta", "guarda-corpo", "guarda-braco", "guarda-cabeca", "guarda-ve", "pata", "t-stop", "t-tempo", "busto", "busto-pisca", "coroa", "p-madame"].forEach(n => { new Image().src = `img/${n}.webp`; }); PERS.forEach(([p]) => { new Image().src = cara(p); new Image().src = cara(p, true); });
telaInicio();
// recarregou a página no meio do jogo: volta para a mesma sala
const volta = pega("stopSala"), convite = salaDoLink(); if (volta) (async () => {
  ocupado = true; try { const la = await Rede.existe(volta) && Rede.ler(volta).jogadores.some(j => j.id === uid);
    if (la && (!convite || convite === volta)) assumir(volta); else { guarda("stopSala", null); if (la) await Rede.gravar(volta, "j/" + uid, { saiu: true }); } } catch (e) { console.error(e); } finally { ocupado = false; }
})();
