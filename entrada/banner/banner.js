// Banner da página de entrada: a gata joga para o alto as peças dos jogos, e a pessoa pode cutucar.
// Física: matter.min.js (o mesmo do Bololô). Gata e gatinhos: gata.js e arte.js (os mesmos do Purr Ball).
(function () {
  'use strict';
  const tela = document.getElementById('banner'), heroi = tela.closest('.hero'), c = tela.getContext('2d');
  const { Engine, Bodies, Body, Composite } = Matter, A = window.Arte, PI = Math.PI;
  const parado = matchMedia('(prefers-reduced-motion: reduce)'), acaso = (a, b) => a + Math.random() * (b - a), lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const K = '#171614', CR = '#fff6e6';
  const texto = heroi.querySelector('.tx');
  let livre = 0, L = 0, H = 0, E = 1, px = 1, largo = false;

  /* ===== peças ===== r: raio na física, l: largura do desenho em relação ao raio */
  const foto = (n) => { const i = new Image(); i.src = '/entrada/' + n + '.webp'; i.onload = () => { if (parado.matches) pintar(0); }; return i; };
  const img = (n, l) => { const i = foto(n); return (r) => { if (!i.naturalWidth) return; const w = r * l, h = w * i.naturalHeight / i.naturalWidth; c.drawImage(i, -w / 2, -h / 2, w, h); }; };
  // gatinhos enrolados: desenhados uma vez só, em uma tela à parte
  const gatinho = (pelo) => { const t = document.createElement('canvas'); t.width = t.height = 240; const q = t.getContext('2d'); A.em(q); A.bolinha(pelo, 120, 120, 98, 'dorme', 0); return (r) => c.drawImage(t, -r * 1.22, -r * 1.22, r * 2.44, r * 2.44); };
  const lobos = (n, f) => (t) => 1 - f * (.5 - .5 * Math.cos(n * t)), lados = (n, k) => (t) => { let s = 0; for (let i = 0; i < n; i++) { const x = Math.cos(t - i * 2 * PI / n); if (x > 0) s += x ** k; } return s ** (-1 / k); };
  const olhos = (r, cor, a) => { c.save(); c.rotate(-a * .8); c.fillStyle = cor; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * r * .24, 0, r * .1, r * .18, 0, 0, 7); c.fill(); } c.restore(); };
  const forma = (f, cor, olho = K) => { let m = 0; for (let i = 0; i < 180; i++) m = Math.max(m, f(i * PI / 90)); const p = new Path2D(); for (let i = 0; i < 120; i++) { const t = i * PI / 60, r = f(t) / m; p.lineTo(Math.cos(t) * r, Math.sin(t) * r); } p.closePath(); return (r, a) => { c.save(); c.scale(r * 1.04, r * 1.04); c.fillStyle = cor; c.fill(p); c.restore(); olhos(r, olho, a); }; };
  const canto = (cor, vira, olho) => (r, a) => { const s = r * .86; c.save(); if (vira) c.rotate(PI); c.beginPath(); c.moveTo(s, -s); c.lineTo(s, s); c.lineTo(-s, s); c.closePath(); c.fillStyle = c.strokeStyle = cor; c.lineJoin = 'round'; c.lineWidth = r * .26; c.fill(); c.stroke(); c.restore(); if (olho) { c.save(); c.translate(r * .28, r * .28); olhos(r * .9, K, a); c.restore(); } };
  // a ordem importa: no celular entram só as primeiras
  const PECAS = [
    ['Stop', 44, img('banner/stop', 2.06)], ['Purr Ball', 33, gatinho('laranja')], ['Bololô', 42, forma(lobos(12, .1), '#ffb11f')], ['Torre de Lanche', 40, img('banner/burger', 1.95)], ['Máquina', 38, img('p-madame', 1.66)], ['Xeque Miau', 32, img('banner/rainha', 1.95)],
    ['Purr Ball', 32, gatinho('tricolor')], ['Stop', 36, img('banner/a', 2.1)], ['Cobogó', 30, canto('#8fb4ff', 0, 1)], ['Karaokê', 32, img('banner/nota', 1.75)], ['Bololô', 32, forma(lobos(5, .17), '#ff8db1')], ['Máquina', 37, img('p-axolote', 2.2)], ['Purr Ball', 32, gatinho('cinza')], ['Bololô', 34, forma(lados(4, 9), '#0134a7', CR)],
    ['Stop', 36, img('banner/m', 2.1)], ['Máquina', 38, img('p-capivara', 1.45)], ['Purr Ball', 32, gatinho('siames')], ['Cobogó', 30, canto(CR, 1)], ['Xeque Miau', 32, img('banner/cavalo', 1.5)], ['Torre de Lanche', 36, img('banner/ketchup', 1.05)], ['Bololô', 30, forma(lobos(4, .2), '#53d37e')], ['Máquina', 36, img('p-pitu', 1.6)], ['Purr Ball', 30, gatinho('pelado')], ['Karaokê', 30, img('banner/nota', 1.75)],
  ];

  /* ===== gata ===== */
  const gata = new Gata(); gata.estado({ le: 2, ld: 7, be: 10, bd: -6, pr: .95, mk: 1, mo: .55, mw: 1.15, den: 1, olh: 0, tv: 1.6, dx: 386, dy: 146, db: -.45, df: 1, ex: -26, ey: 146, eb: -.45, ef: 1, hr: -4, oe: -4, od: 10 });
  for (let i = 0; i < 60; i++) gata.passo(1 / 30);
  let G = { x: 0, y: 0, k: 1 }, empurra = 0, miau = 0; const fotoMiau = foto('banner/miau');

  /* ===== mundo ===== */
  const motor = Engine.create({ positionIterations: 8 }); motor.gravity.scale = .0017; let corpos = [], paredes = [], fila = [], giro = 0, t = 0, proxima = 1.6, vez = 0, falas = [];
  function medir() {
    const b = heroi.getBoundingClientRect(), nl = Math.round(b.width), nh = Math.round(b.height); if (!nl || nl === L && nh === H) return;
    const novo = !L || (nl >= 980) !== largo, dx = nl / (L || nl), dy = nh - (H || nh); L = nl; H = nh; largo = L >= 980; px = Math.min(devicePixelRatio || 1, 2); tela.width = L * px; tela.height = H * px;
    E = largo ? lim(L / 1280, .86, 1.15) : lim(L / 430, .74, 1.1); G.k = largo ? .94 * E : .6 * E; G.x = largo ? L * .71 : L / 2; G.y = H + 34 * G.k;
    livre = largo ? 0 : texto.getBoundingClientRect().bottom - b.top + 8; // no celular, os nomes ficam abaixo do botão
    Composite.remove(motor.world, paredes); const o = { isStatic: true, friction: .5, restitution: .3 };
    paredes = [Bodies.rectangle(L / 2, H + 60, L * 3, 120, o), Bodies.rectangle(-60, H / 2, 120, H * 6, o), Bodies.rectangle(L + 60, H / 2, 120, H * 6, o)];
    if (largo) paredes.push(Bodies.rectangle(L * .36, H + 40, 420, 150, { ...o, angle: .5 })); // no computador a pilha fica do lado da gata, longe do texto
    Composite.add(motor.world, paredes);
    if (novo) { Composite.remove(motor.world, corpos); corpos = []; falas = []; fila = PECAS.slice(0, largo ? 24 : 14).map((p, i) => ({ p, em: t + .25 + i * .1 })); } else corpos.forEach((b) => Body.setPosition(b, { x: b.position.x * dx, y: b.position.y + dy }));
  }
  const forca = () => Math.sqrt(H / 620); // tela mais alta, pulo mais alto
  function nascer([nome, r, desenho]) {
    const R = r * E * (largo ? 1.16 : 1), b = Bodies.circle(G.x + acaso(-70, 70) * E, H - 190 * E, R, { restitution: .5, friction: .25, frictionAir: .008, density: .001, angle: acaso(-.5, .5) });
    b.peca = { nome, R, desenho, amassa: 0 }; Body.setVelocity(b, { x: acaso(-9, 9) * (largo ? 1.25 : .8), y: acaso(-19, -13) * forca() }); Body.setAngularVelocity(b, acaso(-.14, .14)); corpos.push(b); Composite.add(motor.world, b);
  }
  function pular(b, f = 1) { Body.setVelocity(b, { x: lim((L * (largo ? .7 : .5) - b.position.x) * .012, -5, 5) + acaso(-3, 3), y: -acaso(13, 17) * f * forca() }); Body.setAngularVelocity(b, acaso(-.2, .2)); b.peca.amassa = 1; }
  function falar(b) { falas = falas.filter((f) => f.b !== b).slice(-1); falas.push({ b, ate: t + 1.9, de: t }); }
  function batida(f = 1) { empurra = 1; heroi.classList.remove('bate'); void heroi.offsetWidth; heroi.classList.add('bate'); return f; }
  // a gata joga três peças de cada vez e a tela conta de qual jogo é uma delas
  function jogada() { const l = corpos.filter((b) => b.position.y > H * .55); if (!l.length) return; batida(); const q = []; while (q.length < 3 && l.length) q.push(...l.splice(Math.floor(Math.random() * l.length), 1)); q.forEach((b) => pular(b)); const nomes = [...new Set(corpos.map((b) => b.peca.nome))], n = nomes[vez++ % nomes.length]; falar(q.find((b) => b.peca.nome === n) || q[0]); }
  function explodir(x, y) { batida(); corpos.forEach((b) => { const dx = b.position.x - x, dy = b.position.y - y, d = Math.hypot(dx, dy), f = Math.max(0, 1 - d / (260 * E)); if (!f) return; Body.setVelocity(b, { x: b.velocity.x + dx / (d || 1) * 15 * f, y: b.velocity.y - 15 * f * forca() }); Body.setAngularVelocity(b, acaso(-.25, .25) * f); b.peca.amassa = f; }); }

  /* ===== desenho ===== */
  function raios() {
    c.fillStyle = '#f8135b'; c.fillRect(0, 0, L, H); const x = G.x, y = H - 250 * G.k, R = Math.hypot(L, H) * 1.2; c.fillStyle = '#df0d4e'; c.beginPath();
    for (let i = 0; i < 14; i++) { const a = giro + i * PI / 7; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); c.lineTo(x + Math.cos(a + PI / 14) * R, y + Math.sin(a + PI / 14) * R); } c.fill();
  }
  function pilula(f) {
    const b = f.b, q = Math.min(1, (t - f.de) * 7), s = (1 + .25 * Math.sin(Math.min(1, (t - f.de) * 4) * PI)) * q * Math.min(1, (f.ate - t) * 8), T = largo ? 19 : 15; c.save(); c.font = `600 ${T}px U, sans-serif`; const w = c.measureText(b.peca.nome).width + T * 1.5, h = T * 2.1;
    c.translate(lim(b.position.x, w / 2 + 8, L - w / 2 - 8), Math.max(livre + h / 2 + 8, b.position.y - b.peca.R - h * .8)); c.scale(s, s); c.fillStyle = CR; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, h * .32); c.moveTo(-h * .2, h / 2 - 1); c.lineTo(0, h * .74); c.lineTo(h * .2, h / 2 - 1); c.fill(); c.fillStyle = K; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.peca.nome, 0, T * .06); c.restore();
  }
  function pintar(dt) {
    c.setTransform(px, 0, 0, px, 0, 0); raios();
    const h = gata.humor, o = Math.sin(t * 5); h.ey = 150 + o * 12 - empurra * 46; h.dy = 150 - o * 12 - empurra * 46; h.mo = .5 + .12 * Math.sin(t * 7) + empurra * .5; h.hr = -4 + Math.sin(t * 2.5) * 5; if (dt) gata.passo(dt);
    A.em(c); A.gata(gata, G.x, G.y - empurra * 16 * G.k, G.k);
    for (const b of corpos) { const p = b.peca; c.save(); c.translate(b.position.x, b.position.y); const s = p.amassa * .22 * Math.sin(p.amassa * 9); c.scale(1 + s, 1 - s); c.rotate(b.angle); p.desenho(p.R, b.angle); c.restore(); }
    if (miau > 0 && fotoMiau.naturalWidth) { const s = Math.min(1, miau * 5) * (1 + .1 * Math.sin(t * 20)), w = 170 * G.k * 1.5; c.save(); c.translate(lim(G.x + 190 * G.k, 0, L - w / 2 - 6), G.y - 500 * G.k); c.rotate(.1); c.scale(s, s); c.drawImage(fotoMiau, -w / 2, -w * .2, w, w * .407); c.restore(); }
    falas = falas.filter((f) => f.ate > t); falas.forEach(pilula);
  }

  /* ===== relógio ===== */
  function avancar(dt) {
    t += dt; giro += dt * (.1 + empurra * .5); empurra = Math.max(0, empurra - dt * 2.2); miau = Math.max(0, miau - dt);
    while (fila.length && fila[0].em <= t) { nascer(fila.shift().p); empurra = Math.max(empurra, .5); }
    for (const b of corpos) { b.peca.amassa = Math.max(0, b.peca.amassa - dt * 2.4); if (b.position.y > H + 200 || b.position.x < -200 || b.position.x > L + 200) { Body.setPosition(b, { x: G.x, y: H - 200 * E }); Body.setVelocity(b, { x: 0, y: -14 }); } }
    if (!fila.length && t > proxima) { jogada(); proxima = t + 2.7; }
  }
  let rodando = false, antes = 0, resto = 0, visto = true;
  function quadro(ms) { if (!rodando) return; const dt = Math.min(.05, (ms - antes) / 1000 || .016); antes = ms; resto += dt; let n = 0; while (resto >= 1 / 60 && n++ < 3) { Engine.update(motor, 1000 / 60); resto -= 1 / 60; } if (n > 3) resto = 0; avancar(dt); pintar(dt); requestAnimationFrame(quadro); }
  // quem pediu menos movimento vê a pilha pronta, parada
  function estatico() { rodando = false; fila.splice(0).forEach((f) => nascer(f.p)); for (let i = 0; i < 420; i++) Engine.update(motor, 1000 / 60); empurra = 0; falas = []; pintar(0); }
  function ligar() { const quer = visto && !document.hidden && !parado.matches; if (parado.matches) return estatico(); if (quer && !rodando) { rodando = true; antes = performance.now(); requestAnimationFrame(quadro); } else if (!quer) rodando = false; }

  /* ===== toque e mouse ===== */
  const onde = (e) => { const b = tela.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  heroi.addEventListener('click', (e) => {
    if (e.target.closest('a') || parado.matches) return; const [x, y] = onde(e); let b = null, m = 1e9; for (const q of corpos) { const d = Math.hypot(q.position.x - x, q.position.y - y) - q.peca.R; if (d < 12 && d < m) { m = d; b = q; } }
    proxima = t + 3; if (b) { batida(); pular(b, 1.15); falar(b); return; }
    if (Math.hypot(x - G.x, y - (G.y - 385 * G.k)) < 130 * G.k) { miau = 1.1; gata.tocar('susto'); } explodir(x, y);
  });
  let ux = 0, uy = 0;
  heroi.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || parado.matches) return; const [x, y] = onde(e), vx = lim(x - ux, -30, 30), vy = lim(y - uy, -30, 30); ux = x; uy = y; gata.alvo = [lim((x - G.x) / (L * .4), -1, 1), lim((y - (G.y - 385 * G.k)) / (H * .5), -1, 1)];
    for (const b of corpos) if (Math.hypot(b.position.x - x, b.position.y - y) < b.peca.R + 10) { Body.setVelocity(b, { x: b.velocity.x * .5 + vx * .55, y: b.velocity.y * .5 + vy * .55 - 2 }); Body.setAngularVelocity(b, vx * .01); }
  });
  new ResizeObserver(() => { medir(); if (parado.matches) estatico(); }).observe(heroi);
  new IntersectionObserver(([e]) => { visto = e.isIntersecting; ligar(); }).observe(heroi);
  document.addEventListener('visibilitychange', ligar); parado.addEventListener('change', ligar);
  medir(); ligar(); document.fonts?.ready.then(() => { if (parado.matches) pintar(0); });
})();
