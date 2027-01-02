// Banner da página de entrada: a gata faz malabarismo com os jogos.
// De tempos em tempos uma peça chega no alto, tudo fica em câmera lenta e o nome do jogo aparece.
// Gata e gatinho: gata.js e arte.js (os mesmos do Purr Ball).
(function () {
  'use strict';
  const tela = document.getElementById('banner'), heroi = tela.closest('.hero'), texto = heroi.querySelector('.tx'), c = tela.getContext('2d'), A = window.Arte, PI = Math.PI;
  const parado = matchMedia('(prefers-reduced-motion: reduce)'), lim = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const K = '#171614', CR = '#fff6e6', FUNDO = '#e60d52', RAIO = '#d60848';
  let L = 0, H = 0, px = 1, largo = false;

  /* ===== peças ===== todas em pé. o número é a altura do desenho em relação ao tamanho da peça */
  const foto = (n) => { const i = new Image(); i.onload = () => { if (parado.matches) pintar(0); }; i.src = '/entrada/' + n + '.webp'; return i; };
  const img = (n, a) => { const i = foto(n); return (r) => { if (!i.naturalWidth) return; const h = r * a, w = h * i.naturalWidth / i.naturalHeight; c.drawImage(i, -w / 2, -h / 2, w, h); }; };
  const gatinho = (pelo) => { const t = document.createElement('canvas'); t.width = t.height = 320; const q = t.getContext('2d'); A.em(q); A.bolinha(pelo, 160, 160, 132, 'dorme', 0); return (r) => c.drawImage(t, -r * 1.2, -r * 1.2, r * 2.4, r * 2.4); };
  const flor = (() => { const p = new Path2D(); for (let i = 0; i < 180; i++) { const t = i * PI / 90, r = 1 - .1 * (.5 - .5 * Math.cos(12 * t)); p.lineTo(Math.cos(t) * r, Math.sin(t) * r); } p.closePath(); return (r) => { c.save(); c.scale(r, r); c.lineWidth = .17; c.lineJoin = 'round'; c.strokeStyle = K; c.stroke(p); c.fillStyle = '#ffb11f'; c.fill(p); c.fillStyle = K; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * .25, -.02, .1, .18, 0, 0, 7); c.fill(); } c.restore(); }; })();
  const PECAS = [['Stop', img('banner/stop', 2.2)], ['Purr Ball', gatinho('laranja')], ['Torre de Lanche', img('banner/burger', 2.15)], ['Máquina de bichinhos', img('p-madame', 2.5)], ['Bololô', flor], ['Xeque Miau', img('banner/rainha', 2.1)], ['Karaokê', img('banner/nota', 2.15)]];
  const N = PECAS.length, AR = .8; // parte da volta que a peça passa no ar; no resto ela cruza de uma pata para a outra

  /* ===== gata ===== */
  const SAPECA = { olh: 0, mk: 1, mw: 1.35, den: 1, mo: .55, le: -24, ld: 3, bd: 14, be: -6, pr: .9, df: 1, ef: 1, oe: -4, od: 12, tv: 1.5, dx: 392, dy: 236, db: -.4, ex: -32, ey: 236, eb: -.4 };
  const gata = new Gata(); gata.estado(SAPECA); for (let i = 0; i < 60; i++) gata.passo(1 / 30);
  const G = { x: 0, y: 0, k: 1 }, mx = (x) => G.x + (x - 180) * G.k, my = (y) => G.y + (y - 560) * G.k; // medidas da gata para a tela

  function medir() {
    const b = heroi.getBoundingClientRect(), nl = Math.round(b.width), nh = Math.round(b.height); if (!nl || (nl === L && nh === H)) return;
    L = nl; H = nh; largo = L >= 980; px = Math.min(devicePixelRatio || 1, 2); tela.width = L * px; tela.height = H * px;
    // espaço livre para a cena: no celular, do botão para baixo; no computador, o lado direito inteiro
    const livre = largo ? H - 56 : H - (texto.getBoundingClientRect().bottom - b.top) - 34;
    G.k = Math.min(livre / 700, (largo ? L * .46 : L - 16) / 590); G.x = largo ? L * .745 : L / 2; G.y = H + 100 * G.k;
  }

  /* ===== malabarismo ===== */
  let volta = 0, t = 0, ritmo = 1, destaque = -1, desde = 0, prox = 2.6, vez = 0, impulso = 0, miau = 0, giro = 0; const fotoMiau = foto('banner/miau');
  const fase = (i) => (((volta + i / N) % 1) + 1) % 1, TAM = () => 56 * G.k;
  // onde a peça está: sobe da pata direita, passa por cima da cabeça, cai na esquerda e cruza pela barriga
  function lugar(i) {
    const u = fase(i);
    if (u < AR) { const a = u / AR * PI; return { x: mx(180 + 220 * Math.cos(a)), y: my(226 - 375 * Math.sin(a)), alto: Math.sin(a), u }; }
    const q = (u - AR) / (1 - AR), e = q * q * (3 - 2 * q); return { x: mx(mix(-40, 400, e)), y: my(226 + Math.sin(q * PI) * 150), alto: 0, u };
  }
  function raios() {
    c.fillStyle = FUNDO; c.fillRect(0, 0, L, H); const x = G.x, y = my(210), R = Math.hypot(L, H) * 1.2; c.fillStyle = RAIO; c.beginPath();
    for (let i = 0; i < 12; i++) { const a = giro + i * PI / 6; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); c.lineTo(x + Math.cos(a + PI / 12) * R, y + Math.sin(a + PI / 12) * R); } c.fill();
  }
  function peca(i, p, foco) {
    const s = 1 + .55 * foco, b = Math.sin(t * 3 + i * 2) * .1 + (p.u < AR ? (p.u / AR - .5) * -.5 : 0);
    c.save(); c.translate(p.x, p.y); c.rotate(b * (1 - foco)); c.scale(s, s); PECAS[i][1](TAM()); c.restore();
  }
  function nome(i, p, foco) {
    const T = largo ? 24 : 18, q = lim(foco * 1.6 - .3, 0, 1); if (q <= 0) return; c.save(); c.font = `600 ${T}px U, sans-serif`; const w = c.measureText(PECAS[i][0]).width + T * 1.6, h = T * 2.1, s = q < 1 ? q * (1 + .25 * Math.sin(q * PI)) : 1;
    c.translate(lim(p.x, w / 2 + 10, L - w / 2 - 10), p.y + TAM() * 1.72 + h * .5); c.scale(s, s);
    c.fillStyle = CR; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, h * .32); c.fill(); c.fillStyle = K; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(PECAS[i][0], 0, T * .06); c.restore();
  }
  function pintar(dt) {
    c.setTransform(px, 0, 0, px, 0, 0); raios();
    const P = PECAS.map((_, i) => lugar(i)), foco = destaque < 0 ? 0 : lim(1 - (ritmo - .05) / .95, 0, 1);
    if (destaque >= 0) P.forEach((p, i) => { const d = P[destaque], dx = p.x - d.x, dy = p.y - d.y, m = Math.hypot(dx, dy) || 1, e = TAM() * .75 * foco * lim(1.9 - m / (TAM() * 3), 0, 1); if (i !== destaque) { p.x += dx / m * e; p.y += dy / m * e; } }); // abre espaço para a peça em destaque
    // as patas dão um tapinha para cima a cada peça que sai e a cada peça que chega
    const perto = (alvo) => Math.max(0, ...P.map((p) => { const d = Math.abs(p.u - alvo), e = Math.min(d, 1 - d); return 1 - e / .05; }));
    const sai = perto(0), chega = perto(AR), h = gata.humor, olha = destaque >= 0 ? P[destaque] : P.reduce((a, b) => b.alto > a.alto ? b : a);
    h.dy = 236 - sai * 40; h.ey = 236 - chega * 26; h.hr = lim((olha.x - G.x) / (150 * G.k), -1, 1) * 5; h.px = lim((olha.x - G.x) / (190 * G.k), -1, 1) * 14; h.py = -11; h.mo = .5 + .2 * sai + .4 * foco + impulso * .3; h.y = -6 * sai; if (dt) gata.passo(dt);
    P.forEach((p, i) => { if (i !== destaque && p.u < AR) peca(i, p, 0); });
    A.em(c); A.gata(gata, G.x, G.y - impulso * 14 * G.k, G.k);
    P.forEach((p, i) => { if (i !== destaque && p.u >= AR) peca(i, p, 0); });
    if (destaque >= 0) { peca(destaque, P[destaque], foco); nome(destaque, P[destaque], foco); }
    if (miau > 0 && fotoMiau.naturalWidth) { const s = Math.min(1, miau * 5), w = 190 * G.k; c.save(); c.translate(mx(372), my(165)); c.rotate(.12); c.scale(s, s); c.drawImage(fotoMiau, -w / 2, -w * .2, w, w * .407); c.restore(); }
  }
  function soltar() { destaque = -1; heroi.classList.remove('lento', 'soco'); void heroi.offsetWidth; heroi.classList.add('soco'); impulso = Math.max(impulso, .5); }
  function avancar(dt) {
    t += dt; impulso = Math.max(0, impulso - dt * 2); miau = Math.max(0, miau - dt); giro += dt * (.05 + .1 * ritmo + impulso * .5);
    // câmera lenta: começa quando a peça da vez chega perto do alto e dura o tempo de ler o nome
    const f = fase(vez % N); if (destaque < 0 && t > prox && f > AR * .41 && f < AR * .47) { destaque = vez++ % N; desde = t; heroi.classList.add('lento'); }
    if (destaque >= 0 && t - desde > 2.3) { soltar(); prox = t + 2.4; }
    const alvo = destaque >= 0 ? .05 : 1 + impulso * 1.6; ritmo += (alvo - ritmo) * Math.min(1, dt * (alvo < ritmo ? 9 : 7)); volta += dt * ritmo / 4.6;
  }

  /* ===== relógio ===== */
  let rodando = false, antes = 0, visto = true;
  function quadro(ms) { if (!rodando) return; const dt = lim((ms - antes) / 1000, .001, .05); antes = ms; avancar(dt); pintar(dt); requestAnimationFrame(quadro); }
  function ligar() { if (parado.matches) { rodando = false; volta = .03; destaque = -1; pintar(0); return; } const quer = visto && !document.hidden; if (quer && !rodando) { rodando = true; antes = performance.now(); requestAnimationFrame(quadro); } else if (!quer) rodando = false; }

  /* ===== toque ===== na peça: ela ganha o destaque. na gata: miau. no fundo: acelera tudo */
  heroi.addEventListener('click', (e) => {
    if (e.target.closest('a') || parado.matches) return; const b = tela.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let q = -1, m = 1e9;
    PECAS.forEach((_, i) => { const p = lugar(i), d = Math.hypot(p.x - x, p.y - y); if (p.u < AR && d < TAM() * 1.5 && d < m) { m = d; q = i; } });
    if (q >= 0) { if (destaque === q) return soltar(); destaque = q; desde = t; heroi.classList.add('lento'); return; }
    if (Math.hypot(x - mx(180), y - my(190)) < 125 * G.k) { miau = 1.1; gata.tocar('susto'); return; }
    if (destaque >= 0) soltar(); impulso = 1; prox = t + 2.5;
  });
  new ResizeObserver(() => { medir(); if (parado.matches) pintar(0); }).observe(heroi);
  new IntersectionObserver(([e]) => { visto = e.isIntersecting; ligar(); }).observe(heroi);
  document.addEventListener('visibilitychange', ligar); parado.addEventListener('change', ligar);
  medir(); ligar(); document.fonts?.ready.then(() => { L = 0; medir(); if (parado.matches) pintar(0); });
})();
