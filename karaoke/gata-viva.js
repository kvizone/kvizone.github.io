// A gata da tela inicial do karaokê: respira, pisca, mexe a cauda, acena, fala num balão e quase cai do engradado quando o código não existe.
// Falas: é só mudar os textos abaixo. Sem áudio.
const FALAS = {
  oi: ["Oi! Quem canta hoje?", "Chegou a voz que faltava.", "Eu já aqueci. E você?"],
  sozinha: ["São 68 mil músicas. Escolha uma.", "Quem criar a sala escolhe primeiro.", "Desafinou? Ninguém viu.", "Tem o código? Digite ali embaixo.", "O microfone é meu. Eu empresto."],
  nome: ["Nome de artista, hein?", "Já vi isso num cartaz."],
  codigo: ["Quatro letrinhas. Com calma.", "Confira na tela de quem criou."],
  sala: ["Essa sala não existe! Quase caí.", "Ui! Código errado, gente.", "Nenhuma sala com esse código."],
  erro: ["Opa. Falta alguma coisa.", "Hmm. Confira aí."],
  criar: ["Partiu!", "Abre a cortina!"],
  toque: ["Ei! Cuidado com o chapéu.", "Autógrafo só depois do show.", "Mais um passo e eu caio daqui."],
};
const im = (n, x, y, w, h) => `<image class="p-${n}" href="img/gata/${n}.webp?v=1" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const DESENHO = `<svg class="gata viva" viewBox="0 0 692 1100" aria-hidden="true"><g class="v-tudo"><g class="v-rabo">${im("rabo", 400, 680, 267, 237)}</g><g class="v-tronco">${im("corpo", 145, 470, 360, 629)}<g class="v-cab">${im("cabeca", 62, 0, 514, 547)}<g class="v-olhos">${im("olhos", 170, 308, 300, 100)}</g>${im("olheira", 212, 400, 232, 35)}<g class="v-brava">${im("olhos-brava", 168, 262, 308, 178)}</g><g class="v-boca">${im("boca-calada", 282, 451, 97, 40)}${im("boca-fala", 268, 430, 124, 110)}${im("boca-grito", 252, 424, 168, 128)}${im("boca-triste", 279, 460, 141, 79)}</g></g><g class="v-mic">${im("mic", 0, 452, 253, 284)}</g><g class="v-pata">${im("pata", 428, 410, 264, 254)}</g></g></g></svg><p class="fala-gata" aria-hidden="true"><span></span></p>`;

export function gataViva(cena) {
  cena.querySelector(".gata").outerHTML = DESENHO; cena.classList.add("com-viva");
  const g = cena.querySelector(".gata"), b = cena.querySelector(".fala-gata"), t = b.firstElementChild, casa = document.getElementById("inicio");
  const viva = () => !casa.hidden && !document.hidden, ult = {}; let falar = 0, sumir = 0, quieta = 0, fim = 0;
  const boca = (n) => { g.dataset.boca = n; }; boca("calada");
  function calar() { clearInterval(falar); clearTimeout(sumir); clearTimeout(quieta); b.classList.remove("on"); g.classList.remove("falando"); }
  function diga(tipo, grita) {
    calar(); quieta = setTimeout(function de() { if (viva()) diga("sozinha"); else quieta = setTimeout(de, 4000); }, 12000);
    if (!viva()) return; const l = FALAS[tipo], i = ult[tipo] = ((ult[tipo] ?? Math.floor(Math.random() * l.length)) + 1) % l.length, txt = l[i]; let n = 0;
    b.classList.add("on"); g.classList.add("falando");
    // o texto inteiro já ocupa o lugar: o balão não muda de tamanho enquanto ela fala
    const pinta = () => { const v = document.createElement("i"), r = document.createElement("i"); v.textContent = txt.slice(0, n); r.textContent = txt.slice(n); r.style.opacity = 0; t.replaceChildren(v, r); }; pinta();
    falar = setInterval(() => { n++; pinta(); boca(/[\s.,!?]/.test(txt[n - 1] || " ") || n % 4 > 1 ? "calada" : grita ? "grito" : "fala");
      if (n >= txt.length) { clearInterval(falar); boca(grita ? "triste" : "calada"); g.classList.remove("falando"); sumir = setTimeout(() => { b.classList.remove("on"); boca("calada"); }, 3400); } }, 45);
  }
  const mexe = (c, ms) => { clearTimeout(fim); cena.classList.remove("cai", "pula", "nega"); g.classList.remove("susto"); void g.getBoundingClientRect(); cena.classList.add(c); fim = setTimeout(() => { cena.classList.remove(c); g.classList.remove("susto"); }, ms); };
  g.addEventListener("click", () => { mexe("pula", 700); diga("toque"); });
  document.getElementById("nome").addEventListener("change", (e) => { if (e.target.value.trim()) diga("nome"); });
  document.getElementById("codigo").addEventListener("focus", () => { if (!cena.classList.contains("cai")) diga("codigo"); });
  setTimeout(() => diga("oi"), 900);
  return {
    // código de sala que não existe: treme, perde o equilíbrio e se segura na beirada
    semSala() { calar(); mexe("cai", 2300); g.classList.add("susto"); boca("grito"); setTimeout(() => diga("sala", true), 1500); },
    erro() { mexe("nega", 600); diga("erro"); },
    criar() { mexe("pula", 700); diga("criar"); },
  };
}
