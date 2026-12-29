// Pop-ups que vendem o karaokê personalizado (e os jogos e sistemas) pelo WhatsApp.
// Na página principal: 1 vez por dia, quando a pessoa rola a página.
// Na sala: depois de cantar 1 música, para quem cantou. Depois de 3, 5, 8, 10, 15 e 20 músicas, só para quem criou a sala.
// Cada sala nova começa a contagem do zero. Textos, mensagens e números: é só mudar abaixo.
const FONE = "5548988715330";
const POPS = {
  inicio: ["Quer um\nkaraokê só seu?", "Fazemos com o nome e as cores da sua festa ou empresa.", "Oi! Vi o karaokê da PRISMO e quero um personalizado."],
  1: ["Leve este karaokê\npara a sua festa", "Com o seu nome na tela, as suas cores e as músicas que não podem faltar.", "Oi! Cantei no karaokê da PRISMO e quero um para a minha festa."],
  3: ["Criamos a função\nque você quiser", "Joguinho com prêmio, placar, recado na tela. Conte a sua ideia.", "Oi! Usei o karaokê da PRISMO e quero um com uma função feita para mim."],
  5: ["Faça um karaokê\ncom a sua marca", "Para festa da empresa, bar ou restaurante. Com logo, placar e cupom.", "Oi! Usei o karaokê da PRISMO e quero um com a minha marca."],
  8: ["Não quer karaokê?\nFazemos jogos", "E também interações e sistemas para a sua empresa ou o seu evento.", "Oi! Conheci a PRISMO pelo karaokê e quero saber dos jogos e sistemas."],
  10: ["Tem outra ideia?\nNós criamos", "Um jogo para a festa, uma ação para a loja ou um sistema para o trabalho.", "Oi! Conheci a PRISMO pelo karaokê e tenho uma ideia para criar com vocês."],
  15: ["Esta turma merece\num karaokê próprio", "Conte a data e a ideia. Nós montamos tudo para você.", "Oi! Minha turma já cantou 15 músicas no karaokê da PRISMO e quer um próprio."],
  20: ["Chame logo\nno WhatsApp!", "Você já viu que funciona. Agora falta o seu, com a sua cara.", "Oi! Já foram 20 músicas no karaokê da PRISMO. Quero o meu!"],
};
const DONO = [3, 5, 8, 10, 15, 20];
const DEPOIS_DE_DOIS_NAOS = [8, 15, 20];   // quem fechou 2 vezes na mesma sala só vê estes

const ler = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* opcional */ } };
const v = document.createElement("div"); v.id = "pop"; v.className = "veu"; v.hidden = true;
v.innerHTML = `<div class="cartao" role="dialog" aria-modal="true" aria-labelledby="pop-t"><button class="pop-x" type="button" aria-label="Fechar"><svg aria-hidden="true"><use href="#i-x"/></svg></button><picture><source media="(min-width: 760px)"><img alt=""></picture><div class="pop-txt"><h2 id="pop-t"></h2><p></p><a class="pop-zap" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.300-4.200A8 8 0 1 1 8.400 19z"/><path d="M9 8.500c0 3.600 2.900 6.500 6.500 6.500l1-1.700-2.200-1.200-1 1a6 6 0 0 1-2.400-2.400l1-1L10.700 7.500z" fill="currentColor" stroke="none"/></svg>Chamar no WhatsApp</a><button class="pop-nao" type="button">Agora não</button></div></div>`;
document.body.append(v);
const q = (s) => v.querySelector(s); let ao = null, foco = null;
export const popAberto = () => !v.hidden;
function abrir(id, resposta) {
  const [t, p, m] = POPS[id]; q("h2").textContent = t; q("p").textContent = p; q("a").href = `https://wa.me/${FONE}?text=${encodeURIComponent(m)}`;
  q("source").srcset = `img/pop/${id}-pc.webp?v=1`; q("img").src = `img/pop/${id}.webp?v=1`; ao = resposta; foco = document.activeElement; v.hidden = false; q(".pop-x").focus({ focusVisible: false });
}
// resposta: "zap", "nao" ou "" (fechou sozinho porque a próxima música começou)
export function fecharPop(resposta = "") { if (v.hidden) return; v.hidden = true; const f = ao; ao = null; if (foco && foco.isConnected) foco.focus({ focusVisible: false }); if (f) f(resposta); }
q("a").addEventListener("click", () => setTimeout(() => fecharPop("zap"), 50));
q(".pop-x").onclick = q(".pop-nao").onclick = () => fecharPop("nao");
v.onclick = (e) => { if (e.target === v) fecharPop("nao"); };
addEventListener("keydown", (e) => { if (v.hidden) return; if (e.key === "Escape") { e.stopImmediatePropagation(); fecharPop("nao"); }
  if (e.key === "Tab") { const l = [...v.querySelectorAll("button, a")], i = l.indexOf(document.activeElement); e.preventDefault(); l[(i + (e.shiftKey ? -1 : 1) + l.length) % l.length].focus(); } }, true);

/* ---------- na sala ---------- */
let espera = 0;
// livre(): dá para mostrar agora? continua(): a pessoa ainda está nesta sala?
export function cantou({ sala, eu, dono, livre, continua }) {
  let e = ler("karaoke-pop"); if (!e || e.sala !== sala) e = { sala, n: 0, cantei: 0, visto: 0, naos: 0, zap: 0 };
  e.n++; if (eu) e.cantei++; guardar("karaoke-pop", e); if (e.zap) return;
  // mostra o maior número já alcançado que ainda não apareceu; o de 1 música é de quem cantou
  const alvo = [...(e.cantei ? [1] : []), ...(dono ? DONO.filter((x) => x <= e.n) : [])].filter((x) => x > e.visto && (e.naos < 2 || DEPOIS_DE_DOIS_NAOS.includes(x))).pop();
  clearInterval(espera); if (!alvo) return; let t = 0;
  const tentar = () => { if (!continua() || ++t > 600) return clearInterval(espera); if (!livre() || !v.hidden) return; clearInterval(espera);
    const x = ler("karaoke-pop") || e; x.visto = alvo; guardar("karaoke-pop", x);
    abrir(alvo, (r) => { const y = ler("karaoke-pop") || x; if (r === "nao") y.naos++; if (r === "zap") y.zap = 1; guardar("karaoke-pop", y); }); };
  espera = setInterval(tentar, 700); setTimeout(tentar, 250);
}

/* ---------- na página principal ---------- */
export function popInicio(podeAbrir) {
  const hoje = new Date(Date.now() - 10800000).toISOString().slice(0, 10); if (ler("karaoke-pop-dia") === hoje) return; let t = 0;
  const f = () => { if (scrollY < innerHeight * .55) return clearTimeout(t); clearTimeout(t); t = setTimeout(() => { if (!podeAbrir() || !v.hidden || scrollY < innerHeight * .55) return; removeEventListener("scroll", f); guardar("karaoke-pop-dia", hoje); abrir("inicio"); }, 900); };
  addEventListener("scroll", f, { passive: true });
}
