import { CONFIG } from "./config.js?v=5";
import { conectar, salaVale } from "./banco.js?v=5";
import { gataViva } from "./gata-viva.js?v=1";
import { soNumeros, bonito, conferir, zapGuardado, anotar, enviar } from "./contato.js?v=1";

import { desenharQR } from "./qr.js?v=1";
import { criarRanking } from "./ranking.js?v=3";
import { temMicrofone, pedirPermissao, ouvirVoz } from "./voz.js?v=2";

const el = (id) => document.getElementById(id), todos = (s) => document.querySelectorAll(s);
const TIPOS = [["amei", "Amei"], ["fogo", "Fogo"], ["chopp", "Chopp"], ["tomate", "Tomate"]];
const ic = (n) => `<svg aria-hidden="true"><use href="#${n}"/></svg>`;
const limpo = (t) => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/['’´`]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const cria = (tag, cl, txt) => { const e = document.createElement(tag); if (cl) e.className = cl; if (txt != null) e.textContent = txt; return e; };

/* ---------- cenas ---------- */
for (const c of todos("[data-cena]")) {
  const g = c.dataset.cena;
  c.innerHTML = `<div class="parede"></div><div class="azulejo"></div><div class="chao"></div><img class="mesa" src="../karaoke/img/mesa.webp" alt=""><img class="engradado" src="../karaoke/img/engradado.webp?v=2" alt=""><img class="${g}" src="../karaoke/img/${g}.webp" alt="">${g === "gata" ? '<img class="nota n1" src="../karaoke/img/nota.webp" alt=""><img class="nota n2" src="../karaoke/img/nota.webp" alt="">' : ""}`;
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
const carregarMusicas = baixar("../karaoke/musicas.json?v=7").then((l) => { juntar(l); const topo = TOPO.map((i) => POR_ID[i]).filter(Boolean), ja = new Set(topo); INICIO = [...topo, ...MUSICAS.filter((m) => !ja.has(m))]; });
const carregarResto = carregarMusicas.then(async () => {
  for (let t = 0; ; t++) try {
    const l = await baixar("../karaoke/musicas-mais.json?v=7"); for (let i = 0; i < l.length; i += 2500) { juntar(l.slice(i, i + 2500)); await new Promise((k) => setTimeout(k, 8)); } break;
  } catch (e) { if (t > 4) throw e; await new Promise((k) => setTimeout(k, 3000 * (t + 1))); }
  completa = true; if (S) pintar(); if (!el("busca").hidden && el("q").value) listar();
});
carregarResto.catch(() => {});
carregarMusicas.catch(() => {});
const guarda = CONFIG.firebase.apiKey ? localStorage : sessionStorage;
const lembrar = (v) => { try { v ? guarda.setItem("kbar-sala", JSON.stringify(v)) : guarda.removeItem("kbar-sala"); } catch (e) { /* opcional */ } };
const lembrada = () => { try { return JSON.parse(guarda.getItem("kbar-sala")); } catch (e) { return null; } };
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
  { const z = soNumeros(el("zap").value), ruim = conferir(z); if (ruim) { erro(ruim, "zap"); gataInicio.erro(); return ""; } anotar(n, z); }
  try { localStorage.setItem("kbar-nome", n); } catch (e) { /* opcional */ } return n;
}
el("zap").oninput = (e) => { const c = e.target, fim = c.selectionStart === c.value.length; if (fim) c.value = bonito(soNumeros(c.value)); erro(""); };
el("zap").onblur = (e) => { e.target.value = bonito(soNumeros(e.target.value)); };
el("criar").onclick = () => {   // a sala é da casa: só o administrador cria
  if (!banco?.admin) return abrirConta(); gataInicio.criar(); tentar(async () => {
    const ja = await salaAberta(); if (ja) return entrarAdmin(ja);
    for (let i = 0; i < 8; i++) {
      const c = novoCodigo(), s = banco.sala(c); if (salaVale(await comPrazo(s.ler("info")), banco.agora())) continue;
      // criada no celular, a sala espera o computador para mostrar o vídeo
      const info = { dono: banco.uid, criada: banco.agora() }; if (innerWidth >= 600) info.tela = APARELHO;
      await comPrazo(s.gravar({ "": { info } })); await comPrazo(banco.aberta.gravar(c)); return abrir(c, s, "Casa", info);
    }
    throw new Error("sem código");
  });
};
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
  await comPrazo(s.gravar(m)); return abrir(c, s, n, info, m["pessoas/" + banco.uid].entrou);
}
el("codigo").oninput = (e) => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""); erro(""); };
el("nome").oninput = () => erro("");

/* ---------- administrador: a mesma conta pode ficar aberta no computador e no celular ---------- */
const APARELHO = (() => { let i = guarda.getItem("kbar-aparelho"); if (!i) guarda.setItem("kbar-aparelho", i = Math.random().toString(36).slice(2, 12)); return i; })();
let saiuDe = "", paraAberta = null, codAberta = "";
const TESTE = !CONFIG.firebase.apiKey;
async function salaAberta() { const c = await comPrazo(banco.aberta.ler()); return c && salaVale(await comPrazo(banco.sala(c).ler("info")), banco.agora()) ? c : ""; }
async function entrarAdmin(c) { const s = banco.sala(c), info = await comPrazo(s.ler("info")); if (S || !salaVale(info, banco.agora())) return; saiuDe = ""; abrir(c, s, "Casa", info); }
function pintarInicio() {
  const adm = !!banco?.admin; el("inicio").classList.toggle("adm", adm); el("login").querySelector("span").textContent = adm ? "Sair da conta" : "Login";
  el("criar").querySelector("span").textContent = adm && codAberta ? `Abrir a sala ${codAberta}` : "Criar sala";
}
function vigiarAberta() {   // criou no computador, o celular já logado entra sozinho
  if (paraAberta) paraAberta(); paraAberta = null; codAberta = ""; if (!banco?.admin) return pintarInicio();
  paraAberta = banco.aberta.ouvir(async (c) => { try { codAberta = c && (await salaAberta()) || ""; pintarInicio(); if (codAberta && !S && saiuDe !== codAberta && el("conta").hidden) await entrarAdmin(codAberta); } catch (e) { console.warn(e); } }); pintarInicio();
}
function abrirConta() { el("inicio").classList.remove("convidado"); el("erro-conta").textContent = TESTE ? "Versão de teste: qualquer e-mail e senha entram." : ""; el("erro-conta").classList.toggle("dica", TESTE); el("senha").value = ""; abrirJanela("conta", "email"); }
el("login").onclick = async () => {
  if (!banco?.admin) return abrirConta(); if (paraAberta) paraAberta(); paraAberta = null;
  try { await banco.sairConta(); } catch (e) { console.warn(e); } guarda.removeItem("kbar-adm"); banco = null; codAberta = saiuDe = ""; pintarInicio(); recado("Você saiu da conta.");
};
el("conta-x").onclick = () => fecharJanela("conta");
el("f-conta").onsubmit = async (e) => {
  e.preventDefault(); const erroC = (t) => { el("erro-conta").classList.remove("dica"); el("erro-conta").textContent = t; }, email = el("email").value.trim(), senha = el("senha").value;
  if (!/^\S+@\S+\.\S+$/.test(email)) { erroC("Digite seu e-mail."); return el("email").focus(); } if (!senha) { erroC("Digite sua senha."); return el("senha").focus(); }
  if (ocupado) return; ocupado = true; el("conta-ok").disabled = true; erroC("");
  try {
    banco ||= await comPrazo(conectar()); await comPrazo(banco.entrarConta(email, senha)); banco = null; banco = await comPrazo(conectar());
    if (!banco.admin) { await banco.sairConta(); banco = null; erroC("Esta conta não é de administrador."); }
    else { await comPrazo(carregarMusicas); guarda.setItem("kbar-adm", "1"); saiuDe = ""; el("senha").value = ""; fecharJanela("conta"); vigiarAberta(); }
  } catch (x) { console.warn(x); const c = String(x?.code || ""); erroC(/credential|password|user-not|invalid-email|user-disabled/.test(c) ? "E-mail ou senha incorretos." : /too-many/.test(c) ? "Muitas tentativas. Espere um pouco e tente de novo." : "Sem conexão agora. Tente de novo."); }
  ocupado = false; el("conta-ok").disabled = false;
};
// liga ou desliga o vídeo neste aparelho
function tocarAqui(sim) { S.toco = sim; if (S.paraTela) S.paraTela(); S.paraTela = null; S.paraRk?.(); S.paraRk = null; if (sim) { if (S.dono) S.paraRk = S.s.ouvir("noite", (v) => { for (const r of rankingFixo) r.mostrar(v, banco.uid); }); S.conduzindo = ""; S.paraTela = S.s.telaLigada(APARELHO); carregarYT().catch(() => {}); ouvirReac(); } else { clearInterval(S.relogio); S.falta = 0; fecharPlayer(); } }
function assumir() { if (!S?.dono || S.toco) return; S.s.gravar({ "info/tela": APARELHO }).then(() => { if (S && !S.toco) { tocarAqui(true); pintar(); conduzir(); } }).catch(falhou); }
el("assumir").onclick = assumir; el("adm-tela").onclick = () => { fecharJanela("sair"); assumir(); }; el("adm-nao").onclick = () => fecharJanela("sair");
el("adm-sair").onclick = () => { const x = S; if (!x) return; saiuDe = x.c; if (x.toco) x.s.gravar({ "info/telaOn": null }).catch(() => {}); fechar(); };
el("adm-fechar").onclick = async () => { const x = S; if (!x) return; x.viInfo = false; fechar(); codAberta = ""; pintarInicio(); try { await banco.aberta.gravar(null); await x.s.gravar({ "": null }); } catch (e) { falhou(); } };

/* ---------- a sala ---------- */
const linkDaSala = (c) => location.origin + location.pathname.replace(/index\.html$/, "") + "?sala=" + c;
function abrir(c, s, nome, info, entrou = 0) {
  const adm = !!banco.admin;   // dono = administrador; toco = é este aparelho que mostra o vídeo
  S = { c, s, nome, dono: adm, info, pessoas: {}, crua: [], fila: [], palco: null, envio: [], vez: "", paradas: [], toco: false, chegou: {} };
  if (!adm) lembrar({ c, nome, entrou }); history.replaceState(null, "", "?sala=" + c);
  el("inicio").hidden = true; el("sala").hidden = false; document.body.scrollTop = 0; scrollTo(0, 0);
  for (const i of ["cod-topo", "cod-grande", "cod-cheia"]) el(i).textContent = c; for (const e of todos(".cod")) e.textContent = c;
  try { desenharQR(linkDaSala(c)); } catch (e) { console.warn(e); document.body.classList.add("sem-qr"); }
  el("sala").className = "vazia pode-cheia" + (adm ? " dono" : "");
  const o = (p, f) => S.paradas.push(s.ouvir(p, (v) => { if (S && S.c === c) f(v); }));
  if (adm && info.tela === APARELHO) tocarAqui(true);
  o("info", (v) => { if (!v) { if (S.viInfo) fechar("A sala foi fechada."); return; } S.viInfo = true; S.info = v;
    if (S.toco && v.tela && v.tela !== APARELHO) { tocarAqui(false); sairCheia(); recado("O vídeo passou para o outro aparelho."); } pintar(); });
  o("pessoas", (v) => { S.pessoas = v || {}; pintarGente(); });
  // o administrador pode tirar alguém da sala: o aviso vale se for mais novo que a entrada desta pessoa
  if (!adm) o("fora/" + banco.uid, (v) => { if (v && v >= entrou) fechar("O administrador tirou você da sala."); });
  else o("pedidos", (v) => { S.pedidos = v || {}; pintarGente(); });
  o("fila", (v) => { S.crua = Object.entries(v || {}).map(([id, x]) => ({ id, ...x })).sort((a, b) => (a.id < b.id ? -1 : 1)); ordenar(); S.chegou.fila = true; if (adm) { anotarPedidos(); pintarGente(); } pintar(); conduzir(); });
  o("palco", (v) => { S.palco = v; S.chegou.palco = true; ordenar(); trocouPalco(); pintar(); conduzir(); });
  let caiu; S.paradas.push(s.presenca(adm ? "" : "pessoas/" + banco.uid, (on) => { clearTimeout(caiu); if (!on) caiu = setTimeout(() => S && recado("Sem internet. Tentando voltar…", true), 5000); }));
  pintar(); pintarGente();
}
// ninguém canta duas seguidas: se alguém tirar uma música e juntar duas da mesma pessoa, a segunda espera a vez de outra
function emOrdem(lista) { const resto = [...lista], l = []; let ult = S.palco?.u; while (resto.length) { const i = resto.findIndex((f) => f.u !== ult || f.casa), [f] = resto.splice(Math.max(0, i), 1); l.push(f); ult = f.u; } return l; }
function ordenar() { S.fila = emOrdem(S.crua); }
// o administrador troca duas músicas de lugar. Os endereços na fila ficam, o que muda é quem está em cada um
async function mover(id, passo) {
  const x = S, i = x.fila.findIndex((f) => f.id === id), j = i + passo; if (i < 0 || j < 0 || j >= x.fila.length || x.movendo) return;
  const nova = [...x.fila]; [nova[i], nova[j]] = [nova[j], nova[i]];
  const seguidas = (l) => l.filter((f, k) => !f.casa && f.u === (k ? l[k - 1].u : x.palco?.u)).length;
  if (seguidas(nova) > seguidas(x.fila) || emOrdem(nova).some((f, k) => f !== nova[k])) return recado("Assim a mesma pessoa cantaria duas seguidas.", true);
  const tira = {}, poe = {};
  x.crua.forEach((velha, k) => { const f = nova[k]; if (f.id === velha.id) return;
    poe["fila/" + velha.id] = { m: f.m, n: f.n, u: f.u, ...(f.casa ? { casa: true } : {}) };
    if (!velha.casa) tira[`pedidos/${velha.u}/${velha.id}`] = null; if (!f.casa) poe[`pedidos/${f.u}/${velha.id}`] = true; });
  x.movendo = true; try { await comPrazo(x.s.gravar({ ...tira, ...poe })); } catch (e) { console.warn(e); falhou(); } x.movendo = false;
}
function fechar(msg) {
  if (!S) return; fecharPlacar(); S.palco = null; cuidarDaVoz(); pararRevelar(); clearInterval(relogioVoto); S.pararVotos?.(); const x = S; S = null; for (const p of x.paradas) p(); if (x.pararReac) x.pararReac(); clearInterval(x.relogio); if (x.paraTela) x.paraTela(); x.paraRk?.(); if (!x.dono) x.s.largarPresenca("pessoas/" + banco.uid);
  fecharPlayer(); lembrar(null); history.replaceState(null, "", location.pathname);
  sairCheia(); el("sala").classList.remove("escolhendo");
  ouvirVotos(); julgar(); for (const i of ["votacao", "busca", "gente", "certeza", "motivo", "sair", "sala"]) el(i).hidden = true; el("inicio").hidden = false; pintarInicio(); el("codigo").value = ""; erro(""); if (msg) recado(msg);
}
async function sairDaSala() {
  const x = S; if (!x) return; const m = {};
  { m["pessoas/" + banco.uid] = null; m["nomes/" + chaveNome(x.nome)] = null; for (const f of x.fila) if (f.u === banco.uid) m["fila/" + f.id] = null; }
  x.viInfo = false; fechar();
  // a fila primeiro: as regras só deixam mexer nela quem ainda está na sala
  try { const fila = Object.fromEntries(Object.entries(m).filter(([k]) => k.startsWith("fila/"))); if (Object.keys(fila).length) { await x.s.gravar(fila); for (const k in fila) delete m[k]; }
    if (m["nomes/" + chaveNome(x.nome)] === null) { await x.s.gravar({ ["nomes/" + chaveNome(x.nome)]: null }); delete m["nomes/" + chaveNome(x.nome)]; }
    await x.s.gravar(m); } catch (e) { console.warn(e); }
}

/* ---------- tela cheia: as 3 próximas, uma de cada vez, passando para o lado ---------- */
const SEGUNDOS_PROXIMA = 6; let feitas = "", vez = 0, quantas = 0;
function andar() { el("proximas").firstElementChild.style.transform = `translateX(-${vez * 100}%)`; }
function pintarProximas() {
  const l = S.fila.slice(0, 3), chave = JSON.stringify(l.map((f) => [f.id, f.n, f.m])); if (chave === feitas) return; feitas = chave; quantas = l.length; vez = 0;
  const ol = el("proximas").firstElementChild; ol.style.transition = "none";
  ol.replaceChildren(...(l.length ? l.map((f, i) => { const m = musica(f.m), li = cria("li"); li.append(cria("small", "", i ? "Na sequência" : "Próxima"), cria("b", "", m.nome), cria("span", "", `${f.n} · ${m.artista}`)); return li; })
    : [Object.assign(cria("li"), { textContent: "A fila está vazia. Escolha a próxima pelo QR Code." })]));
  andar(); ol.offsetWidth; ol.style.transition = "";
}
setInterval(() => { if (S && quantas > 1) { vez = (vez + 1) % quantas; andar(); } }, SEGUNDOS_PROXIMA * 1000);

/* ---------- desenhar ---------- */
function pintar() {
  if (!S) return; const p = S.palco, c = el("sala").classList, tenho = !!p || S.fila.length > 0;
  c.toggle("vazia", !tenho); c.toggle("chamada", !!p && p.fase === "chamada"); c.toggle("cantando", !!p && p.fase === "cantando"); c.toggle("votar", !!p && p.fase === "votar"); c.toggle("nota", !!p && p.fase === "nota"); c.toggle("toco", S.toco);
  pintarNota(); pintarControle(); cuidarDaVoz();
  c.toggle("com-video", !!p && p.fase === "cantando" && S.toco);
  if (p) {
    const m = musica(p.m), eu = p.u === banco.uid;
    el("quem").textContent = p.fase === "chamada" ? (eu ? "É a sua vez!" : `Agora é ${p.n}`) + (S.toco && S.falta ? ` · ${S.falta}` : "") : p.fase === "votar" ? "Votação" : p.fase === "nota" ? "Resultado" : (eu ? "Você está cantando" : `${p.n} está cantando`) + (S.toco && p.fim ? " · votação aberta no celular" : "");
    el("musica").textContent = m.nome; el("artista").textContent = m.artista;
  } else if (tenho) {
    // tem fila, mas o palco ainda não abriu (a tela de quem criou a sala está fechada ou carregando)
    const f = S.fila[0], m = musica(f.m); el("quem").textContent = `Próxima: ${f.n}`; el("musica").textContent = m.nome; el("artista").textContent = m.artista;
  }
  pintarReacoes(); ouvirVotos(); julgar();
  const ol = el("fila"); ol.replaceChildren(...S.fila.map((f, i) => {
    const m = musica(f.m), eu = f.u === banco.uid, li = cria("li", "item" + (eu ? " eu" : "")), d = cria("div");
    d.append(cria("b", "", m.nome), cria("small", "", f.n + (eu ? " (você)" : ""))); li.append(cria("i", "", i + 1), d);
    if (S.dono && S.fila.length > 1) { const s = cria("span", "setas"); for (const [passo, ico, t] of [[-1, "i-cima", "Subir"], [1, "i-baixo", "Descer"]]) { const b = cria("button"); b.type = "button"; b.innerHTML = ic(ico); b.setAttribute("aria-label", `${t} ${m.nome}`); b.disabled = i + passo < 0 || i + passo >= S.fila.length; b.onclick = () => mover(f.id, passo); s.append(b); } li.append(s); }
    if (eu || S.dono) { const x = cria("button", "quadrado limpo"); x.type = "button"; x.innerHTML = ic("i-x"); x.setAttribute("aria-label", `Tirar ${m.nome} da fila`); x.onclick = () => S.s.gravar({ ["fila/" + f.id]: null }).catch(falhou); li.append(x); }
    return li;
  }));
  el("fila-vazia").hidden = S.fila.length > 0;
  pintarProximas();
  el("proxima").textContent = S.fila[0] ? `Próxima: ${S.fila[0].n}, ${musica(S.fila[0].m).nome}` : "";
  if (!el("busca").hidden) marcarLista();
}
// controles do administrador: valem no aparelho do vídeo e no outro
function pintarControle() {
  const p = S.palco, ligada = !!S.info?.telaOn; el("assumir").hidden = !S.dono || S.toco || (ligada && innerWidth < 900);
  if (S.dono && !S.toco) { pintarPausa(!!p && p.fase === "cantando", !!p?.pausa); el("aviso-video").textContent = ligada ? "" : "Nenhuma tela está mostrando o vídeo."; }
  el("adm-tela").hidden = S.toco;
}

/* ---------- votação e resultado ---------- */
const nPalco = () => S?.palco, cantaAqui = () => !!S?.palco && S.palco.u === banco.uid && !S.dono, daCasa = (p) => p.u === S.info?.dono;
for (const e of todos(".r-e")) for (let i = 0; i < 5; i++) e.insertAdjacentHTML("beforeend", ic("estrela"));
for (let i = 1; i < 6; i++) { const b = cria("button"); b.type = "button"; b.setAttribute("role", "radio"); b.innerHTML = ic("estrela"); b.setAttribute("aria-label", i + (i > 1 ? " estrelas" : " estrela")); b.onclick = () => { if (S && !S.votei) { S.escolha = i; pintarNota(); } }; el("vt-e").append(b); }
// "fim" é a hora prevista para a música acabar: só é gravado quando faltam os últimos segundos, e é o que abre a votação
const restam = (p) => Math.max(0, Math.ceil(p.fase === "cantando" ? (p.fim - banco.agora()) / 1000 + CONFIG.nota.segundosDepois : (p.fim ? CONFIG.nota.segundosDepois : CONFIG.nota.segundosVotar) - (banco.agora() - p.em) / 1000));
// o voto sai na hora. Se não der (internet, por exemplo), fica guardado no celular e tenta de novo quando a música acabar
async function enviarVoto() {
  const x = S, p = x?.palco, chave = p && p.id + p.fase; if (!p || !x.votei || x.recebido === p.id || x.enviado === chave || x.enviando2) return; x.enviado = chave; x.enviando2 = true;
  const c = `aval/${p.id}/${banco.uid}`, n = x.votei; let ok = false;
  try { await comPrazo(x.s.gravar({ [c]: n })); ok = true; } catch (e) { ok = (await comPrazo(x.s.ler(c)).catch(() => null)) === n; }
  x.enviando2 = false; if (S !== x || x.palco?.id !== p.id) return; if (ok) { x.recebido = p.id; return pintarNota(); }
  if (x.palco.fase !== p.fase) return enviarVoto(); if (p.fase === "votar") { x.votei = 0; x.enviado = ""; pintarNota(); el("vt-s").textContent = "Não deu certo. Toque de novo."; }
}
el("vt-ok").onclick = () => {   // um voto só, sem troca
  const p = nPalco(), x = S; if (!p || !(p.fase === "votar" || (p.fase === "cantando" && p.fim)) || x.votei || !x.escolha) return; x.votei = x.escolha; pintarNota();
};
const fecharVotacao = () => { el("votacao").hidden = true; if (S) S.fechouVoto = S.palco ? S.palco.id + S.palco.fase : ""; if (S.votei && S.palco) S.fechouVoto = S.palco.id + "votei"; };
el("votacao-x").onclick = fecharVotacao; el("votar-aqui").onclick = () => { S.fechouVoto = ""; pintarNota(); };
let relogioVoto = 0;
// enquanto a nota aparece, a próxima pessoa já é chamada: assim a música seguinte entra direto
function chamarSeguinte() {
  const x = S, p = x.palco, f = (p?.fase === "votar" || p?.fase === "nota") && x.fila[0], e = el("nota").querySelector(".r-p");
  e.textContent = f && p.fase === "nota" ? `A seguir: ${f.n}, com ${musica(f.m).nome}` + (x.toco && x.falta ? ` · ${x.falta}` : "") : "";
  if (!f || p.fase !== "nota") x.anuncio = null; else if (x.anuncio?.id !== f.id) x.anuncio = { id: f.id, em: Date.now() };
  if (f && f.u === banco.uid && !x.dono && x.avisei !== f.id) { x.avisei = f.id; recado("Você canta a seguir! Vá para o microfone."); if (navigator.vibrate) navigator.vibrate([200, 100, 200]); }
}
function pintarNota() {
  chamarSeguinte();
  const p = S.palco, eu = cantaAqui(), antes = p?.fase === "cantando" && !!p.fim && !S.dono && !eu, votar = p?.fase === "votar" || antes, res = p?.fase === "nota", on = votar || res, plateia = on && !S.dono, modal = el("votacao");
  if (S.vezVoto !== (p?.id || "")) { S.vezVoto = p?.id || ""; S.escolha = S.votei = 0; }
  el("nota").hidden = !on; clearInterval(relogioVoto);
  if (!on) { pararRevelar(); modal.hidden = true; return; }
  const abre = plateia && !(votar && eu) && S.fechouVoto !== p.id + p.fase && !(votar && S.fechouVoto === p.id + "votei");
  if (abre && modal.hidden) { if (document.activeElement) document.activeElement.blur(); modal.hidden = false; } else if (!abre) modal.hidden = true;
  el("vt-voto").hidden = !votar; el("vt-res").hidden = !votar ? false : true; el("votar-aqui").hidden = !(votar && plateia && !eu && !S.votei);
  if (votar) {
    enviarVoto(); pararRevelar(); el("vt-t").textContent = `Que nota ${p.n} merece?`; el("vt-m").textContent = musica(p.m).nome; const n = S.votei || S.escolha || 0;
    [...el("vt-e").children].forEach((b, i) => { b.classList.toggle("on", i < n); b.setAttribute("aria-checked", i + 1 === n); b.disabled = !!S.votei; }); el("vt-ok").hidden = !!S.votei; el("vt-ok").disabled = !n;
    const t = el("nota"); t.dataset.passo = "votar"; t.querySelector(".r-t").textContent = eu ? "A plateia está votando" : `Que nota ${p.n} merece?`;
    const seg = () => { if (!S || S.palco !== p) return clearInterval(relogioVoto); const r = restam(p), ja = antes ? "Voto registrado! A nota sai no fim da música." : "Voto registrado! Aguarde a nota."; el("vt-s").textContent = S.votei ? ja : antes ? "A nota sai no fim da música." : `Vote em até ${r} s`; t.querySelector(".r-s").textContent = eu ? `Sua nota sai em até ${r} s` : S.dono ? `Vote pelo celular · ${r}` : S.votei ? ja : ""; t.querySelector(".r-d").textContent = S.toco && S.aptos ? `${S.votaram || 0} de ${S.aptos} votaram` : ""; };
    seg(); relogioVoto = setInterval(seg, 500); return;
  }
  revelar(p);
}
// revelação: suspense, a nota sobe, e depois ficam a frase e os detalhes com tempo para ler
const FRASE = [[90, "A casa veio abaixo!"], [75, "Pode pedir bis!"], [60, "Mandou bem!"], [40, "A plateia curtiu a coragem!"], [0, "Quem canta seus males espanta!"]];
let revela = { id: "", q: 0 };
function pararRevelar() { cancelAnimationFrame(revela.q); clearTimeout(revela.t); revela = { id: "", q: 0 }; for (const e of todos(".confete")) e.remove(); }
function revelar(p) {
  if (revela.id === p.id) return; pararRevelar(); const x = revela = { id: p.id, q: 0 }, alvos = [el("nota"), el("vt-res")], cada = (f) => alvos.forEach((e) => f((c) => e.querySelector(c), e)), tem = p.votos > 0, vale = p.votos >= CONFIG.nota.minimoVotos;
  const eu = cantaAqui(), estrelas = (v) => cada((q) => [...q(".r-e").children].forEach((s, i) => s.classList.toggle("on", i < v)));
  const fim = () => { estrelas(Math.round(p.nota / 20)); cada((q, e) => { q(".r-n").textContent = p.nota; e.dataset.passo = "fim"; q(".r-t").textContent = eu ? "Sua nota" : p.n; q(".r-s").textContent = FRASE.find(([n]) => p.nota >= n)[1];
    q(".r-d").textContent = (p.voz != null ? `Plateia ${p.plateia} · Voz ${p.voz}. ` : "") + (daCasa(p) ? (p.votos === 1 ? "1 voto" : `${p.votos} votos`) : vale ? `Com ${p.votos} votos, entrou no ranking!` : `${p.votos === 1 ? "Foi 1 voto" : `Foram ${p.votos} votos`}. Com ${CONFIG.nota.minimoVotos}, a nota entra no ranking.`);
    if (p.nota >= 75) confete(e); }); };
  if (!tem) return cada((q, e) => { e.dataset.passo = "sem"; q(".r-t").textContent = p.n; q(".r-n").textContent = ""; q(".r-s").textContent = "Desta vez ninguém votou."; q(".r-d").textContent = "Na próxima, vote pelo celular."; });
  cada((q, e) => { e.dataset.passo = "suspense"; q(".r-t").textContent = eu ? "Sua nota é…" : `A nota de ${p.n} é…`; q(".r-n").textContent = "0"; q(".r-s").textContent = q(".r-d").textContent = ""; }); estrelas(0);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return fim();
  x.t = setTimeout(() => { const t0 = performance.now(), passo = (t) => { if (revela !== x) return; const k = Math.min(1, Math.max(0, (t - t0) / 2600)), v = Math.round(p.nota * (1 - (1 - k) ** 3)); cada((q) => { q(".r-n").textContent = v; }); estrelas(Math.floor(v / 20 + .2)); if (k < 1) x.q = requestAnimationFrame(passo); else fim(); }; x.q = requestAnimationFrame(passo); }, 1300);
}
function confete(e) { const c = cria("div", "confete"); c.setAttribute("aria-hidden", "true"); for (let i = 0; i < 26; i++) { const s = cria("i"); s.style.cssText = `left:${(i * 3.9 + Math.random() * 3).toFixed(1)}%;background:${["#ffb11f", "#f8135b", "#53d37e", "#fff6e6"][i % 4]};animation-delay:${(Math.random() * .9).toFixed(2)}s;--g:${Math.round(Math.random() * 500 - 250)}deg`; c.append(s); } e.prepend(c); }

/* ---------- voz na nota: só no celular de quem canta. Quem dá a permissão é a janela do próprio navegador ---------- */
let escutando = null, pediuVoz = false;
function prepararVoz() { if (pediuVoz || !S || S.dono || !temMicrofone()) return; pediuVoz = true; pedirPermissao(); }
function cuidarDaVoz() {   // liga quando a música começa e entrega o número quando acaba. Se algo falhar, a nota fica só com a plateia
  const p = S?.palco, minha = !!p && cantaAqui();
  if (temMicrofone() && minha && p.fase === "cantando" && !escutando) escutando = { vez: p.id, s: S.s, o: ouvirVoz().catch(() => null) };
  else if (escutando && !(minha && p.id === escutando.vez && p.fase === "cantando")) { const e = escutando; escutando = null; e.o.then((o) => { const n = o ? o.parar() : null; if (n != null && minha && p.id === e.vez && p.fase === "votar") e.s.gravar({ ["voz/" + e.vez]: n }).catch(() => {}); }); }

}

/* ---------- ranking da noite: o componente está em ranking.js; aqui só abre e fecha ---------- */
const ranking = criarRanking(el("ranking")); let paraRanking = null;
const rankingFixo = [...todos(".rk-fixo ul")].map(criarRanking);   // o que fica sempre à vista na tela do vídeo
function abrirPlacar() { if (!S) return; if (!el("busca").hidden) fecharBusca(); if (S.toco) scrollTo(0, 0); el("sala").classList.add("escolhendo"); paraRanking?.(); paraRanking = S.s.ouvir("noite", (v) => ranking.mostrar(v, banco.uid)); abrirJanela("placar", "placar-x"); }
function fecharPlacar() { if (el("placar").hidden) return; paraRanking?.(); paraRanking = null; el("sala").classList.remove("escolhendo"); fecharJanela("placar"); }
el("ver-placar").onclick = () => (el("placar").hidden ? abrirPlacar() : fecharPlacar()); el("placar-x").onclick = fecharPlacar;
const falhou = () => recado("Não deu certo. Tente de novo.", true);
// quantas músicas cada um já pediu (quem anota é o aparelho do administrador, que vê a fila mudar)
function anotarPedidos() {
  const x = S, m = {}; x.anotados ||= new Set();
  for (const f of x.crua) if (!f.casa && !x.anotados.has(f.id) && !x.pedidos?.[f.u]?.[f.id]) { x.anotados.add(f.id); m[`pedidos/${f.u}/${f.id}`] = true; }
  if (Object.keys(m).length) x.s.gravar(m).catch((e) => console.warn(e));
}
const pediu = (u) => new Set([...Object.keys(S.pedidos?.[u] || {}), ...S.crua.filter((f) => f.u === u).map((f) => f.id)]).size;
const haQuanto = (t) => { const m = Math.max(0, Math.floor((banco.agora() - t) / 60000)); return m < 1 ? "entrou agora" : m < 60 ? `na sala há ${m} min` : `na sala há ${Math.floor(m / 60)} h ${m % 60} min`; };
function pintarGente() {
  if (!S) return; const l = Object.entries(S.pessoas).filter(([, p]) => viva(p)).sort((a, b) => a[1].nome.localeCompare(b[1].nome, "pt-BR"));
  el("n-gente").textContent = l.length; el("t-gente").textContent = `${l.length} de ${CONFIG.maxPessoas} na sala`; el("nomes").classList.toggle("adm", S.dono);
  if (!S.dono) return el("nomes").replaceChildren(...l.map(([u, p]) => cria("li", u === banco.uid ? "eu" : "", p.nome + (u === banco.uid ? " (você)" : ""))));
  // administrador: quem ainda não pediu nada vem primeiro, do mais antigo para o mais novo
  l.sort((a, b) => pediu(a[0]) - pediu(b[0]) || a[1].entrou - b[1].entrou);
  el("nomes").replaceChildren(...l.map(([u, p]) => {
    const n = pediu(u), li = cria("li", n ? "" : "zero"), d = cria("div"), certo = S.confirma === u, x = cria("button", certo ? "tirar certo" : "tirar");
    d.append(cria("b", "", p.nome), cria("small", "", haQuanto(p.entrou))); x.type = "button"; x.innerHTML = certo ? "Remover" : ic("i-lixo"); x.setAttribute("aria-label", `Remover ${p.nome} da sala`);
    x.onclick = () => { if (S.confirma === u) return remover(u, p); S.confirma = u; pintarGente(); setTimeout(() => { if (S?.confirma === u) { S.confirma = ""; pintarGente(); } }, 4000); };
    li.append(d, cria("span", "quantas", `${n} ${n === 1 ? "música" : "músicas"}`), x); return li;
  }));
}
async function remover(u, p) {
  const x = S; x.confirma = ""; const m = { ["pessoas/" + u]: null, ["nomes/" + chaveNome(p.nome)]: null, ["fora/" + u]: banco.agora() };
  for (const f of x.crua) if (f.u === u) m["fila/" + f.id] = null;
  try { await x.s.gravar(m); recado(`${p.nome} saiu da sala.`); } catch (e) { console.warn(e); falhou(); }
}
setInterval(() => { if (S?.dono && !el("gente").hidden) pintarGente(); }, 30000);

/* ---------- reações ---------- */
// Cada pessoa grava o total dela por tipo; os outros aparelhos animam a diferença. O tomate fica à parte: só durante a música e com um intervalo.
let esfria = 0;
for (const [t, nome] of TIPOS) {
  const b = cria("button"); b.type = "button"; b.dataset.t = t; b.setAttribute("aria-label", nome); b.innerHTML = ic("r-" + t); el("reacoes").append(b);
  b.onclick = () => { if (!S || !S.palco) return; if (t === "tomate") return jogarTomate(); pular(t); S.envio.push(t); enviarReacoes(); };
}
async function jogarTomate() {
  const x = S, p = x.palco; if (p.fase !== "cantando" || banco.agora() < esfria) return; esfria = banco.agora() + CONFIG.segundosTomate * 1000; pular("tomate"); pintarReacoes(); setTimeout(() => S && pintarReacoes(), CONFIG.segundosTomate * 1000 + 60);
  const c = `tomate/${p.id}/${banco.uid}`; try { if (x.nTom?.id !== p.id) x.nTom = { id: p.id, n: (await x.s.ler(c))?.n || 0 }; await x.s.gravar({ [c]: { n: x.nTom.n + 1, em: banco.hora() } }); x.nTom.n++; } catch (e) { x.nTom = null; }
}
async function enviarReacoes() {
  const x = S; if (x.enviando) return; x.enviando = true;
  while (S === x && x.palco && x.envio.length) {
    const id = x.palco.id, c = `reac/${id}/${banco.uid}`;
    try { if (x.meus?.id !== id) x.meus = { id, ...(await x.s.ler(c)) }; const m = {}; for (const t of x.envio.splice(0)) { x.meus[t] = (x.meus[t] || 0) + 1; m[`${c}/${t}`] = x.meus[t]; } await x.s.gravar(m); } catch (e) { /* uma reação perdida não faz falta */ }
    await new Promise((k) => setTimeout(k, 350));
  }
  x.enviando = false;
}
function pintarReacoes() { const p = S.palco; for (const b of el("reacoes").children) b.disabled = !p || (b.dataset.t === "tomate" && (p.fase !== "cantando" || banco.agora() < esfria)); }
function pular(t) {
  const b = el("reacoes").querySelector(`[data-t=${t}]`), v = el("voos"); b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); if (v.childElementCount > 60) return;
  const d = document.createElement("div"); d.innerHTML = ic("r-" + t); const i = d.firstChild, tam = 28 + Math.random() * 20;
  // sobem pela tela inteira, em tamanhos e tempos diferentes; o vídeo fica na frente (o YouTube não deixa cobrir o player)
  const faixa = Math.max(0, Math.random() * (54 - tam)), x = estaCheia() && Math.random() < .75 ? (Math.random() < .5 ? `left:${faixa}px` : `left:calc(100% - ${tam + faixa}px)`) : `left:calc(${(Math.random() * 100).toFixed(1)}% - ${(Math.random() * tam).toFixed(0)}px)`;
  i.style.cssText = `${x};width:${tam}px;height:${tam}px;--giro:${(Math.random() * 60 - 30).toFixed(0)}deg;--lado:${estaCheia() ? 0 : (Math.random() * 80 - 40).toFixed(0)}px;animation-duration:${(3 + Math.random() * 1.6).toFixed(2)}s`; i.addEventListener("animationend", () => i.remove()); v.append(i);
}
function trocouPalco() {
  const id = S.palco ? S.palco.id : ""; if (id === S.vez) return; S.vez = id; S.envio = []; if (S.pararReac) S.pararReac(); S.pararReac = null; if (!id) return;
  ouvirReac();
  if (S.palco.u === banco.uid && !S.dono && S.palco.fase === "chamada") { recado("É a sua vez! Vá para o microfone."); if (navigator.vibrate) navigator.vibrate([200, 100, 200]); }
}
function ouvirReac() {   // com a sala cheia, só a tela do vídeo mostra as reações dos outros: 100 celulares recebendo tudo gastaria dados à toa
  const id = S.vez; if (S.pararReac) S.pararReac(); S.pararReac = null; if (!id || (!S.toco && Object.keys(S.pessoas).length > 30)) return; let antes = null;
  const voa = (t, n) => { for (let i = 0; i < Math.min(n, 6); i++) setTimeout(() => S && S.vez === id && pular(t), i * 110); };
  const p1 = S.s.ouvir("reac/" + id, (v) => { if (!S || S.vez !== id) return; v ||= {}; if (antes) for (const u in v) if (u !== banco.uid) for (const t in v[u]) voa(t, v[u][t] - (antes[u]?.[t] || 0)); antes = v; }); let antesT = null;
  const p2 = S.s.ouvir("tomate/" + id, (v) => { if (!S || S.vez !== id) return; v ||= {}; if (antesT) for (const u in v) if (u !== banco.uid) voa("tomate", v[u].n - (antesT[u]?.n || 0)); antesT = v; });
  S.pararReac = () => { p1(); p2(); };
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
function perguntar(m) { querEssa = m; pararFala(); el("gata-certeza").src = "../karaoke/img/gata-julga.webp"; abrirJanela("certeza", "certeza-nao"); }
el("certeza-nao").onclick = () => { fecharJanela("certeza"); el("q").value = ""; listar(); };
el("certeza-sim").onclick = () => { fecharJanela("certeza"); if (querEssa) pedir(querEssa, true); };
const FRASES = ["De novo essa...", "Tanta música no mundo...", "Eu avisei.", "São 68 mil músicas. Sessenta e oito mil.", "Já pode pular, viu?", "Ainda falta muito?", "Eu desci do palco para isso?", "Meu ouvido não é de ferro.", "Respira, gata. Respira.", "Alguém esconde esse microfone.", "Vou fingir que não ouvi.", "Quem deixou?"];
let juiza = { vez: "", t: 0, frases: [] };
function julgar() {   // liga quando Evidências começa e desliga quando acaba
  const p = S && S.palco, e = !!p && ehEvidencias(musica(p.m)), vez = e && p.fase === "cantando" ? p.id : "";
  const g = document.querySelector("#tela .gata"), src = "../karaoke/img/gata" + (e ? "-julga" : "") + ".webp"; if (g && g.getAttribute("src") !== src) g.src = src;
  if (vez === juiza.vez) return; clearTimeout(juiza.t); el("juiza").classList.remove("on"); el("sala").classList.remove("julgando"); juiza = { vez, t: 0, frases: [] }; if (!vez) return;
  for (const [c, n] of [["a", "gata-espia"], ["b", "gata-espia2"]]) el("juiza").querySelector("." + c).src = `../karaoke/img/${n}.webp`;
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
  if (!p) { if (videoAtual) pararVideo(); clearInterval(S.relogio); S.conduzindo = ""; if (S.fila.length && !S.chamando) chamar(); return; }
  if (videoAtual && p.fase === "cantando") aplicarPausa();
  if (S.conduzindo === p.id + p.fase) return; S.conduzindo = p.id + p.fase; clearInterval(S.relogio);
  if (p.fase === "chamada") {
    pararVideo(); S.falta = CONFIG.segundosChamada; pintar(); if (navigator.userActivation && !navigator.userActivation.hasBeenActive) recado("Clique em qualquer lugar da tela para liberar o som.");
    S.relogio = setInterval(() => { if (!S) return; S.falta--; if (S.falta <= 0) comecar(); else pintar(); }, 1000);
  } else if (p.fase === "votar") { pararVideo(); ouvirVotacao(p); contar(Math.max(1, restam(p)), darResultado); }
  else if (p.fase === "nota") { pararVideo(); contar(p.votos || S.fila.length ? CONFIG.nota.segundosMostrar : 6, proxima); }
  else tocar(p);
}
function contar(seg, fim) { S.falta = seg; pintar(); S.relogio = setInterval(() => { if (!S) return; S.falta--; if (S.falta <= 0) { clearInterval(S.relogio); fim(); } else pintar(); }, 1000); }
async function acabou() { const p = S?.palco; if (!p || p.fase !== "cantando") return proxima(); try { await S.s.gravar({ "palco/fase": "votar", "palco/em": banco.agora(), "palco/pausa": null }); } catch (e) { falhou(); } }
// fecha antes se todos os que estão conectados já votaram
function ouvirVotacao(p) {
  const x = S; x.pararVotos?.(); x.votos = {}; const ve = () => { if (S !== x || x.palco?.id !== p.id || x.palco.fase !== "votar") { x.pararVotos?.(); x.pararVotos = null; return; }
    const aptos = Object.entries(x.pessoas).filter(([u, g]) => u !== p.u && !g.saiu).map(([u]) => u), tem = Object.keys(x.votos); x.aptos = new Set([...aptos, ...tem]).size; x.votaram = tem.length;
    if (aptos.every((u) => u in x.votos) && !x.fechando) { x.fechando = true; setTimeout(() => { x.fechando = false; if (S === x && x.palco?.id === p.id) darResultado(); }, 2000); } };
  const a = x.s.ouvir("aval/" + p.id, (v) => { x.votos = v || {}; ve(); }), t = setInterval(ve, 1000); x.pararVotos = () => { a(); clearInterval(t); };
}
async function darResultado() {
  const x = S, p = x?.palco; if (!p || p.fase !== "votar" || x.apurando) return; x.apurando = true;
  try {
    const le = (c) => comPrazo(x.s.ler(c + "/" + p.id), 6000).catch(() => null), [aval, voz, reac, tom] = await Promise.all(["aval", "voz", "reac", "tomate"].map(le));
    if (S !== x || x.palco?.id !== p.id || x.palco.fase !== "votar") return;
    const v = Object.entries(aval || {}).filter(([u, n]) => u !== p.u && n >= 1 && n <= 5).map(([, n]) => n), votos = v.length, plateia = votos ? v.reduce((a, b) => a + b, 0) / votos * 20 : 0, comVoz = votos > 0 && Number.isFinite(voz);
    const nota = Math.round(comVoz ? plateia * (1 - CONFIG.nota.pesoVoz) + voz * CONFIG.nota.pesoVoz : plateia), dos = (o, f) => Object.entries(o || {}).reduce((s, [u, y]) => s + (u === p.u ? 0 : f(y)), 0);
    const r = { nota, votos, plateia: Math.round(plateia), ...(comVoz ? { voz } : {}) }, m = musica(p.m);
    await x.s.gravar({ palco: { ...p, fase: "nota", em: banco.agora(), ...r }, ["noite/" + p.id]: { u: p.u, n: p.n, m: p.m, t: m.nome, a: m.artista, em: p.id ? parseInt(p.id.slice(0, 9), 36) : banco.agora(), ...r, vale: votos >= CONFIG.nota.minimoVotos, r: dos(reac, (y) => Math.min(CONFIG.maxReacoes, Object.values(y).reduce((a, b) => a + b, 0))), tom: dos(tom, (y) => y.n || 0), ...(daCasa(p) ? { casa: true } : {}) } });
  } catch (e) { falhou(); } finally { x.apurando = false; }
}
async function chamar(ja) {
  const x = S, f = x.fila[0], velho = x.palco; if (!f) return; x.chamando = true;
  // já foi chamada durante a nota: começa direto. Se entrou na fila no último instante, tem o tempo normal para chegar ao microfone
  const direto = ja || (velho?.fase === "nota" && x.anuncio?.id === f.id && Date.now() - x.anuncio.em > 7000);
  try { await x.s.gravar({ palco: { id: novoId(), m: f.m, n: f.n, u: f.u, fase: direto ? "cantando" : "chamada", em: banco.agora() }, ["fila/" + f.id]: null, ...(velho ? { ["reac/" + velho.id]: null, ["aval/" + velho.id]: null, ["voz/" + velho.id]: null, ["tomate/" + velho.id]: null } : {}) }); } catch (e) { falhou(); }
  x.chamando = false;
}
function comecar() { if (!S || !S.palco) return; clearInterval(S.relogio); S.falta = 0; if (S.palco.fase === "chamada") S.s.gravar({ "palco/fase": "cantando", "palco/em": banco.agora(), "palco/pausa": null }).catch(falhou); }
async function proxima(ja) {
  if (!S || !S.dono || S.passando) return; const x = S; x.passando = true; pararVideo(); clearInterval(x.relogio);
  try { if (x.fila.length) await chamar(ja === true); else if (x.palco) await x.s.gravar({ palco: null, ["reac/" + x.palco.id]: null, ["aval/" + x.palco.id]: null, ["voz/" + x.palco.id]: null, ["tomate/" + x.palco.id]: null }); } catch (e) { falhou(); } x.passando = false;
}
el("comecar").onclick = comecar; // pulou só o finzinho: ainda tem nota. Pulou no começo: vai direto para a próxima
el("pular").onclick = () => { const p = S?.palco; if (!S?.dono) return; if (p && p.fase === "cantando" && banco.agora() - p.em >= CONFIG.nota.segundosParaValer * 1000) acabou(); else if (p?.fase === "votar") darResultado(); else proxima(p?.fase === "nota"); };

// quando faltam os últimos segundos, avisa a sala a que horas a música acaba: os celulares abrem a votação
setInterval(() => {
  const p = S?.palco; if (!S?.dono || !S.toco || p?.fase !== "cantando" || p.pausa || !videoAtual?.desde || Date.now() - videoAtual.desde < 5000) return;
  let total = 0, falta = 0; try { total = player.getDuration(); falta = total - player.getCurrentTime(); } catch (e) { return; }
  if (!(total >= 60 && falta > 0 && falta <= CONFIG.nota.segundosAntes)) return;
  const fim = Math.round(banco.agora() + falta * 1000); if (!p.fim || Math.abs(p.fim - fim) > 4000) S.s.gravar({ "palco/fim": fim }).catch(() => {});
}, 1000);

/* ---------- vídeo do YouTube ---------- */
let YTok = null, player = null, videoAtual = null;
function carregarYT() {
  return YTok ||= new Promise((ok, ruim) => { if (window.YT && YT.Player) return ok(); window.onYouTubeIframeAPIReady = ok; const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; s.onerror = () => { YTok = null; ruim(new Error("youtube")); }; document.head.append(s); });
}
carregarMusicas.then(() => {}, () => {});
// os controles do YouTube ficam escondidos (é neles que aparecem as sugestões de outros vídeos); a pausa é nossa
let pausado = false;
function pintarPausa(mostra, p) { pausado = p; el("pausa").hidden = !mostra; el("pausa").innerHTML = ic(p ? "i-toca" : "i-pausa"); el("pausa").setAttribute("aria-label", p ? "Continuar" : "Pausar"); }
// a pausa passa pelo banco: assim funciona também no celular do administrador
el("pausa").onclick = () => { const p = S?.palco; if (S?.dono && p && p.fase === "cantando") S.s.gravar({ "palco/pausa": pausado ? null : true }).catch(falhou); };
function aplicarPausa() { const q = !!S.palco.pausa; if (q === pausado) return; try { if (q) player.pauseVideo(); else player.playVideo(); } catch (e) { /* vídeo ainda abrindo */ } }
const anotarPausa = (q) => { const p = S?.palco; if (S?.toco && p?.fase === "cantando" && !!p.pausa !== q) S.s.gravar({ "palco/pausa": q || null }).catch(() => {}); };
// O player é um só a noite toda: o Safari e o iPad só deixam o som tocar sozinho no player em que alguém já tocou uma vez
let pronto = false, nasceuCom = "";
const travou = (sim) => { el("toque").hidden = !sim; };
function pararVideo() { const v = videoAtual; videoAtual = null; if (v) clearTimeout(v.t); travou(false); pintarPausa(false, false); el("aviso-video").textContent = ""; if (player && pronto) try { player.stopVideo(); } catch (e) { /* já parado */ } }
function fecharPlayer() { pararVideo(); if (player) try { player.destroy(); } catch (e) { /* já foi */ } player = null; pronto = false; el("video").replaceChildren(); }
const estadoVideo = () => { try { return player.getPlayerState(); } catch (e) { return -1; } };
const naoToca = () => { const p = S?.palco; if (!videoAtual || !p || p.fase !== "cantando" || p.pausa) return false; const e = estadoVideo(); return e !== 1 && e !== 3; };
function insistir() { if (!pronto || !naoToca()) return; try { player.playVideo(); } catch (e) { /* ainda abrindo */ } }
function vigia(v) { clearTimeout(v.t); v.t = setTimeout(() => { if (videoAtual !== v) return; if (naoToca()) { insistir(); travou(true); } vigia(v); }, 2500); }
// qualquer toque na página já libera o som e começa a música
for (const t of ["pointerup", "keydown"]) document.addEventListener(t, (e) => { if (!e.target.closest?.("#pausa, #pular")) insistir(); }, true);
function porVideo(v, id) {
  v.video = id; v.desde = 0; vigia(v);
  if (player) { if (pronto) player.loadVideoById(id); return; }   // se ainda está abrindo, o onReady cuida
  const alvo = cria("div"); el("video").replaceChildren(alvo); nasceuCom = id;
  player = new YT.Player(alvo, { width: "100%", height: "100%", videoId: id, playerVars: { autoplay: 1, playsinline: 1, controls: 0, disablekb: 1, iv_load_policy: 3, rel: 0, fs: 0, origin: location.origin }, events: {   // fs: 0 tira o botão de tela cheia do YouTube (o nosso faz isso)
    onReady: (e) => { pronto = true; const v = videoAtual; if (!v) return e.target.stopVideo(); if (v.video !== nasceuCom) e.target.loadVideoById(v.video); else e.target.playVideo(); },
    onAutoplayBlocked: () => { if (videoAtual) travou(true); },
    onStateChange: (e) => {
      const v = videoAtual; if (!v) { if (e.data === 1) player.stopVideo(); return; }
      if (e.data === 1) { v.desde ||= Date.now(); travou(false); el("aviso-video").textContent = ""; pintarPausa(true, false); anotarPausa(false); }
      if (!v.desde) return;   // antes de tocar de verdade, "pausado" é só o navegador segurando o som
      if (e.data === 2) { pintarPausa(true, true); anotarPausa(true); } if (e.data === 0) acabou();
    },
    onError: (e) => { const v = videoAtual; if (!v) return; if ([100, 101, 150].includes(e?.data)) banco.votos(v.video).gravar("ruim-f").catch(() => {});   // vídeo fora do ar: já fica anotado para a revisão
      v.i++; if (v.i < v.m.videos.length) { S.s.gravar({ "palco/v": v.m.videos[v.i] }).catch(() => {}); porVideo(v, v.m.videos[v.i]); } else { recado(`O vídeo de ${v.m.nome} não abriu. Vamos para a próxima.`, true); proxima(); } },
  } });
}
async function tocar(p) {
  const v = videoAtual = { id: p.id, i: 0 }; el("aviso-video").textContent = "";
  if (!POR_ID[p.m] && !completa) { try { await comPrazo(carregarResto, 20000); } catch (e) { /* segue sem ela */ } if (videoAtual !== v || !S) return; }
  v.m = musica(p.m);
  try { await comPrazo(carregarYT(), 15000); } catch (e) { if (videoAtual === v) el("aviso-video").textContent = "O YouTube não abriu. Confira a internet e toque em Pular."; return; }
  if (videoAtual === v && S) porVideo(v, v.m.videos[0]);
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
// uma música não repete enquanto está tocando ou esperando na fila
const tocandoAgora = (id) => !!S?.palco && S.palco.m === id && (S.palco.fase === "chamada" || S.palco.fase === "cantando");
function marcarLista() {
  const na = new Set(S ? S.fila.map((f) => f.m) : []);
  for (const li of el("lista").children) {
    const id = li.dataset.m; if (!id) continue; const estado = tocandoAgora(id) ? "Tocando agora" : na.has(id) ? "Já está na fila" : "", b = li.lastChild; if (b.dataset.f === estado) continue;
    const m = musica(id); b.dataset.f = estado; b.classList.toggle("foi", !!estado); b.innerHTML = ic(estado ? "i-ok" : "i-mais"); b.setAttribute("aria-label", (estado ? estado + ": " : "Colocar na fila: ") + m.nome);
    li.classList.toggle("presa", !!estado); li.querySelector("small").textContent = estado ? `${estado} · ${m.artista}` : m.artista;
  }
}
async function pedir(m, certeza) {
  if (!S || S.pedindo) return; if (tocandoAgora(m.id)) return recado("Essa está tocando agora. Escolha outra.", true); if (S.fila.some((f) => f.m === m.id)) return recado("Essa já está na fila. Escolha outra.", true);
  // nada de duas seguidas: a última da fila (ou quem está cantando, se a fila estiver vazia) não pode ser você
  const ult = S.fila.at(-1) || S.palco; if (!S.dono && ult && ult.u === banco.uid) return recado("Você não pode colocar duas seguidas. Espere outra pessoa escolher.", true);
  if (ehEvidencias(m) && !certeza) return perguntar(m); S.pedindo = true; prepararVoz();
  const livre = !S.palco && !S.fila.length, pos = S.fila.length + 1;
  try { await comPrazo(S.s.gravar({ ["fila/" + novoId()]: { m: m.id, n: S.nome, u: banco.uid, ...(S.dono ? { casa: true } : {}) } })); if (livre) fecharBusca(); else recado(`Na fila! Sua música é a ${pos}ª.`); } catch (e) { falhou(); }
  if (S) S.pedindo = false;
}
let focoAntes = null;
function abrirBusca() { fecharPlacar(); focoAntes = document.activeElement; el("q").value = ""; el("busca").hidden = false; el("sala").classList.add("escolhendo"); listar(); if (matchMedia("(min-width: 900px) and (pointer: fine)").matches) el("q").focus(); else el("busca-volta").focus({ focusVisible: false }); }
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
const perguntaSair = () => { el("gente").hidden = true; el("t-sair").textContent = S.dono ? `Sala ${S.c}` : "Sair da sala?"; el("sair").classList.toggle("adm", S.dono); abrirJanela("sair", S.dono ? "adm-nao" : "sair-nao"); };
el("sair-topo").onclick = el("sair-gente").onclick = perguntaSair; el("sair-nao").onclick = () => fecharJanela("sair"); el("sair-sim").onclick = sairDaSala;
for (const v of todos(".veu")) v.onclick = (e) => { if (e.target !== v) return; if (v.id === "votacao") { if (!S?.palco || S.palco.fase === "nota" || S.votei) fecharVotacao(); } else fecharJanela(v.id); };
addEventListener("keydown", (e) => { if (e.key !== "Escape") return; if (!el("votacao").hidden) return fecharVotacao(); for (const i of ["conta", "certeza", "sair", "motivo", "gente"]) if (!el(i).hidden) return fecharJanela(i); if (!el("busca").hidden) return fecharBusca(); if (!el("placar").hidden) return fecharPlacar(); if (el("coluna").classList.contains("cheio")) sairCheia(); });
for (const b of todos(".convidar")) b.onclick = async () => {
  const url = linkDaSala(S.c), text = `Entre no karaokê com o código ${S.c}`;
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


/* ---------- começo ---------- */
{
  const g = lembrada(), c = (new URLSearchParams(location.search).get("sala") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
  try { el("nome").value = localStorage.getItem("kbar-nome") || ""; } catch (e) { /* opcional */ } el("codigo").value = c; el("zap").value = bonito(zapGuardado());
  if (c.length === 4) el("inicio").classList.add("convidado");   // chegou pelo QR Code ou pelo convite: só falta nome e WhatsApp
  pintarInicio();
  // recarregou a página no meio da festa: volta para a mesma sala (o administrador volta para a sala aberta)
  if (guarda.getItem("kbar-adm")) tentar(async () => { if (banco.admin) vigiarAberta(); });
  else if (g && (!c || c === g.c)) tentar(async () => { const s = banco.sala(g.c), i = await comPrazo(s.ler("info")), fora = await comPrazo(s.ler("fora/" + banco.uid)); if (salaVale(i, banco.agora()) && !(fora && fora >= (g.entrou || 0))) await entrar(g.c, g.nome); else lembrar(null); });
}
