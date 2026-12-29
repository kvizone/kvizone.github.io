// RANKING DA NOITE: componente separado. Não depende de onde aparece na página.
// Para mudar de lugar: chame criarRanking(elemento) no novo lugar e depois .mostrar(noite, meuId).
//   noite = { idDaVez: { u, n, t, a, em, nota, votos, vale, r, tom } }  (salas/<código>/noite no banco)
//   u: pessoa · n: nome · t: música · a: artista · nota: 0 a 100 · vale: teve votos suficientes · r: reações sem tomate · tom: tomates
const limpo = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const LEGIAO = (x) => /\blegiao urbana\b/.test(limpo(x.a)), EVIDENCIAS = (x) => /\bevidencias\b/.test(limpo(x.t));
const vezes = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

export const TITULOS = [
  { id: "melhor", nome: "Melhor da noite", regra: "A maior nota em uma música" },
  { id: "pista", nome: "Rei ou rainha da pista", regra: "Quem mais cantou" },
  { id: "palco", nome: "Dono do palco", regra: "Quem mais recebeu reações" },
  { id: "violao", nome: "Chato do violão", regra: "Quem mais tocou Legião Urbana" },
  { id: "evidencia", nome: "Primeira evidência", regra: "Quem cantou Evidências primeiro" },
  { id: "molho", nome: "Chef do molho", regra: "Quem cantou pior, segundo a plateia" },
];

// devolve { melhor: { quem: [{ u, n }], detalhe }, ... }. Empatou, todos os empatados aparecem.
export function calcularRanking(noite) {
  const l = Object.values(noite || {}).filter((x) => x && x.u && !x.casa).sort((a, b) => a.em - b.em), gente = new Map(), r = {};
  for (const x of l) { const p = gente.get(x.u) || { u: x.u, vezes: 0, r: 0, tom: 0, legiao: 0, notas: [] }; p.n = x.n; p.vezes++; p.r += x.r || 0; p.tom += x.tom || 0; if (LEGIAO(x)) p.legiao++; if (x.vale) p.notas.push(x); gente.set(x.u, p); }
  const ps = [...gente.values()], topo = (f) => { const m = Math.max(0, ...ps.map(f)); return m ? { m, quem: ps.filter((p) => f(p) === m) } : null; };
  // maior nota; no empate, quem repetiu essa nota em mais músicas
  const max = Math.max(-1, ...ps.flatMap((p) => p.notas.map((x) => x.nota)));
  if (max >= 0) {
    const c = ps.map((p) => ({ p, k: p.notas.filter((x) => x.nota === max) })).filter((x) => x.k.length), k = Math.max(...c.map((x) => x.k.length)), quem = c.filter((x) => x.k.length === k);
    r.melhor = { quem: quem.map((x) => x.p), detalhe: `Maior nota da noite: ${max}` + (k > 1 ? ` em ${k} músicas` : quem.length > 1 ? "" : ` em ${quem[0].k[0].t}`) };
  }
  const poe = (id, f, d) => { const t = topo(f); if (t) r[id] = { quem: t.quem, detalhe: d(t.m, t.quem.length > 1) }; };
  poe("pista", (p) => p.vezes, (n, mais) => `${mais ? "Cantaram" : "Cantou"} mais: ${vezes(n, "música", "músicas")}`);
  poe("palco", (p) => p.r, (n, mais) => `${mais ? "Receberam" : "Recebeu"} mais reações: ${n}`);
  poe("violao", (p) => p.legiao, (n, mais) => `${mais ? "Tocaram" : "Tocou"} mais Legião Urbana: ${vezes(n, "música", "músicas")}`);
  poe("molho", (p) => p.tom, (n, mais) => `${mais ? "Cantaram" : "Cantou"} pior: ${vezes(n, "tomate", "tomates")}`);
  const e = l.find(EVIDENCIAS); if (e) r.evidencia = { quem: [gente.get(e.u)], detalhe: "Cantou Evidências primeiro, às " + new Date(e.em).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) };
  return r;
}

export function criarRanking(el) {
  el.classList.add("ranking"); const cria = (tag, cl, txt) => { const e = document.createElement(tag); e.className = cl; e.textContent = txt; return e; };
  return { mostrar(noite, eu) {
    const r = calcularRanking(noite);
    el.replaceChildren(...TITULOS.map(({ id, nome, regra }) => {
      const x = r[id], li = document.createElement("li"), d = document.createElement("div"); li.className = x ? "" : "livre"; li.dataset.t = id;
      const icone = document.createElement("span"); icone.className = "rk-i"; icone.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true"><use href="#k-${id}"/></svg>`;
      d.append(cria("h3", "", nome), cria("p", "rk-q", x ? x.quem.map((p) => p.n + (p.u === eu ? " (você)" : "")).join(", ") : "Ninguém ainda"), cria("p", "rk-d", x ? x.detalhe : regra)); li.append(icone, d); return li;
    }));
  } };
}
