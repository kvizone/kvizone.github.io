/* A gata articulada. Tudo é desenhado no canvas a partir de um esqueleto fixo:
   braços com dois ossos de tamanho constante (não esticam), cabeça e orelhas girando em volta de um pino
   e partes pretas que se sobrepõem nas juntas (não abre buraco). Medidas no espaço 540 x 570 do desenho original. */
(function () {
  "use strict";
  const PRETO = "#171614", CREME = "#fff6e6", AMARELO = "#fbe44d", ROSA = "#f8135b", CINZA = "#7a7872", LINHA = "#45413c", G = Math.PI / 180;
  const lim = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const EASE = {
    s: (t) => t * t * (3 - 2 * t), sai: (t) => 1 - Math.pow(1 - t, 3), entra: (t) => t * t * t, l: (t) => t,
    mola: (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2),
  };
  // ruído fixo: dá a borda de papel recortado sem tremer de um quadro para o outro
  const R = []; { let s = 7; for (let i = 0; i < 1024; i++) { s = (s * 16807) % 2147483647; R.push(s / 1073741823.5 - 1); } }
  function ruido(i, sem) { const a = Math.floor(i), f = i - a; return mix(R[(a + sem * 97) & 1023], R[(a + 1 + sem * 97) & 1023], f * f * (3 - 2 * f)); }

  // contorno suave (Catmull-Rom fechado) já com a aspereza, calculado uma vez só
  function forma(pts, amp, sem, cantos) {
    const o = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i + n - 1) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n], d = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), q = Math.max(1, Math.round(d / 7));
      for (let k = 0; k < q; k++) {
        const t = k / q; if (cantos) { o.push([mix(p1[0], p2[0], t), mix(p1[1], p2[1], t)]); continue; }
        const f = (a, b, c, e) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - e) * t * t + (3 * b - a - 3 * c + e) * t * t * t);
        o.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
      }
    }
    return o.map((p, i) => { const a = o[(i + o.length - 1) % o.length], b = o[(i + 1) % o.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, r = ruido(i * 0.9, sem) * amp; return [p[0] - dy / l * r, p[1] + dx / l * r]; });
  }
  const esp = (pts) => pts.map(([x, y]) => [360 - x, y]).reverse();
  const cranioE = [[180, 288], [135, 281], [98, 262], [70, 232], [58, 192], [55, 150], [59, 112], [74, 86], [96, 69], [132, 63], [180, 62]];
  const CRANIO = forma(cranioE.concat(cranioE.slice(1, -1).map(([x, y]) => [360 - x, y]).reverse()), 2.4, 1);
  const orelha = [[49, 23], [74, 36], [102, 56], [132, 71], [120, 120], [72, 150], [56, 128], [54, 80]];
  const OREL_E = forma(orelha, 2, 2, true), OREL_D = forma(esp(orelha), 2, 3, true);
  const DENTRO_E = forma([[72, 66], [113, 92], [78, 115]], 1.5, 4, true), DENTRO_D = forma([[288, 66], [246, 92], [285, 115]], 1.5, 5, true);
  const corpoE = [[180, 250], [128, 262], [96, 292], [74, 330], [62, 380], [52, 440], [50, 500], [50, 600], [180, 604]];
  const CORPO = forma(corpoE.concat(corpoE.slice(1, -1).map(([x, y]) => [360 - x, y]).reverse()), 2.6, 6);
  const oval = (cx, cy, rx, ry, n) => Array.from({ length: n || 14 }, (_, i) => { const a = i / (n || 14) * 2 * Math.PI; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  const BARRIGA = forma(oval(180, 431, 51, 78), 2.2, 7), PATA = forma(oval(0, 0, 35, 31), 1.8, 8), NARIZ = forma([[167, 220], [192, 218], [180, 235]], 0.8, 9, true);

  const OSSO = 95, OMBRO = { e: [106, 350], d: [254, 350] };
  // pose neutra. lid: 0 = pálpebra na metade (cara de sempre), -34 = arregalado, 33 = fechado. br: + = bravo, - = triste/deboche
  const BASE = {
    x: 0, y: 0, rot: 0, sx: 1, sy: 1, hx: 0, hy: 0, hr: 0, fx: 0, fy: 0, oe: 0, od: 0,
    le: 0, ld: 0, be: 0, bd: 0, px: 0, py: 0, pr: 1, ri: 0, mk: -1, mo: 0, mw: 1, den: 0, olh: 1,
    ex: 102, ey: 536, eb: 1, ef: 0, dx: 258, dy: 536, db: 1, df: 0, g: 0, tw: 1, tv: 1, tf: 0, tx: 0, rv: 0, lag: 0, co: 0,
  };

  function caminho(c, p) { c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.closePath(); }
  function cheio(c, p, cor) { caminho(c, p); c.fillStyle = cor; c.fill(); }
  function traco(c, cor, w, f) { c.beginPath(); f(c); c.strokeStyle = cor; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; c.stroke(); }

  // fita de largura controlada ao longo de uma curva (braço e rabo)
  function fita(c, curva, larg, sem, contorno) {
    const N = 26, A = [], B = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, p = curva(t), a = curva(Math.max(0, t - 0.02)), b = curva(Math.min(1, t + 0.02)), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, [w, r] = larg(t);
      const wa = w + ruido(i * 1.3, sem) * r, wb = w + ruido(i * 1.3 + 60, sem) * r; A.push([p[0] - dy / l * wa, p[1] + dx / l * wa]); B.push([p[0] + dy / l * wb, p[1] - dx / l * wb]);
    }
    cheio(c, A.concat(B.slice().reverse()), PRETO);
    for (const t of [0, 1]) { const p = curva(t), w = larg(t)[0]; c.beginPath(); c.arc(p[0], p[1], w, 0, 7); c.fillStyle = PRETO; c.fill(); }
    if (contorno > 0.02) { c.globalAlpha = contorno; for (const L of [A, B]) traco(c, LINHA, 3, (k) => { L.forEach((p, i) => { if (i === 7) k.moveTo(p[0], p[1]); else if (i > 7) k.lineTo(p[0], p[1]); }); }); c.globalAlpha = 1; }
  }

  function braco(c, p, lado, ombro) {
    const s = lado === "e" ? 1 : -1; let X = p[lado + "x"], Y = p[lado + "y"]; const b = p[lado + "b"];
    let dx = X - ombro[0], dy = Y - ombro[1], d = Math.hypot(dx, dy) || 1; const mx = OSSO * 2 - 3;
    if (d > mx) { X = ombro[0] + dx / d * mx; Y = ombro[1] + dy / d * mx; dx = X - ombro[0]; dy = Y - ombro[1]; d = mx; }
    const h = Math.sqrt(OSSO * OSSO - d * d / 4) * b * s, ux = dx / d, uy = dy / d, E = [(ombro[0] + X) / 2 - uy * h, (ombro[1] + Y) / 2 + ux * h];
    const C = [2 * E[0] - (ombro[0] + X) / 2, 2 * E[1] - (ombro[1] + Y) / 2], q = (t) => [(1 - t) * (1 - t) * ombro[0] + 2 * t * (1 - t) * C[0] + t * t * X, (1 - t) * (1 - t) * ombro[1] + 2 * t * (1 - t) * C[1] + t * t * Y];
    const repouso = Math.hypot(p[lado + "x"] - BASE[lado + "x"], p[lado + "y"] - BASE[lado + "y"]), vis = lim((repouso - 25) / 60, 0, 1);
    fita(c, q, () => [24, 2], lado === "e" ? 11 : 12, vis);
    const k = q(0.9), ang = Math.atan2(Y - k[1], X - k[0]);
    c.save(); c.translate(X, Y); c.rotate(ang);
    if (p.g > 0.03) for (const a of [-0.55, 0, 0.55]) { c.save(); c.rotate(a); c.beginPath(); c.moveTo(24, -6.5); c.lineTo(32 + 20 * p.g, 0); c.lineTo(24, 6.5); c.closePath(); c.fillStyle = CREME; c.fill(); c.restore(); }
    cheio(c, PATA, PRETO);
    if (vis > 0.02) {
      c.globalAlpha = vis; traco(c, LINHA, 3, (z) => { z.ellipse(0, 0, 34, 30, 0, -2.2, 2.2); });
      for (const v of [-9, 9]) traco(c, CREME, 3.4, (z) => { z.moveTo(17, v); z.lineTo(29, v * 1.12); }); c.globalAlpha = 1;
    }
    c.restore();
  }

  function olho(c, cx, cy, lado, p) {
    const lid = p[lado === "e" ? "le" : "ld"], ang = p[lado === "e" ? "be" : "bd"] * (lado === "e" ? 1 : -1) * G;
    if (p.ri > 0.5) { traco(c, AMARELO, 9.5, (k) => { k.moveTo(cx - 34, cy + 16); k.quadraticCurveTo(cx, cy - 30, cx + 34, cy + 16); }); return; } // olhinho de riso
    if (lid > 27) { traco(c, AMARELO, 9, (k) => { k.moveTo(cx - 33, cy + 8); k.quadraticCurveTo(cx, cy + 28, cx + 33, cy + 8); }); return; }
    const ox = -Math.sin(ang), Lx = Math.cos(ang), Ly = Math.sin(ang), sobe = Math.max(0, -lid);
    c.save(); // tudo que é olho só aparece abaixo da linha da pálpebra
    c.beginPath(); c.moveTo(cx - 90 * Lx, cy + lid - 90 * Ly); c.lineTo(cx + 90 * Lx, cy + lid + 90 * Ly); c.lineTo(cx + 90 * Lx - 160 * Ly, cy + lid + 90 * Ly + 160 * Lx); c.lineTo(cx - 90 * Lx - 160 * Ly, cy + lid - 90 * Ly + 160 * Lx); c.closePath(); c.clip();
    c.beginPath(); c.ellipse(cx, cy, 36.5, 33.5, 0, 0, 7); c.fillStyle = AMARELO; c.fill(); c.clip();
    c.fillStyle = PRETO; const w = 12 * p.pr, h = 17 * Math.sqrt(p.pr), X = cx + lim(p.px, -18, 18), Y = cy + 13 + lim(p.py, -14, 12) - sobe * 0.32;
    c.beginPath(); if (c.roundRect) c.roundRect(X - w, Y - h, w * 2, h * 2, Math.min(w, 8 + (p.pr > 1.2 ? 8 : 0))); else c.rect(X - w, Y - h, w * 2, h * 2); c.fill(); c.restore();
    const L = 43, ey = cy + lid - 2 - sobe * 0.25 + ox * 0; // pálpebra que vira sobrancelha quando abre
    traco(c, CREME, 8.5, (k) => { k.moveTo(cx - L * Lx, ey - L * Ly); k.lineTo(cx + L * Lx, ey + L * Ly); });
  }

  function boca(c, p) {
    const x = 180, y = 250, w = 26 * p.mw, k = p.mk, prof = p.mo * 34;
    if (prof < 2.5) { traco(c, CREME, 6.5, (z) => { z.moveTo(x - w, y - k * 5); z.quadraticCurveTo(x, y + k * 14, x + w, y - k * 5); }); return; }
    const cam = (z) => { z.moveTo(x - w, y - k * 5); z.quadraticCurveTo(x, y + k * 9, x + w, y - k * 5); z.bezierCurveTo(x + w * 0.95, y + prof * 1.05, x + w * 0.5, y + prof * 1.25, x, y + prof * 1.25); z.bezierCurveTo(x - w * 0.5, y + prof * 1.25, x - w * 0.95, y + prof * 1.05, x - w, y - k * 5); z.closePath(); };
    c.save(); c.beginPath(); cam(c); c.fillStyle = "#a3083a"; c.fill(); c.clip();
    c.beginPath(); c.ellipse(x, y + prof * 1.3, w * 0.72, prof * 0.62, 0, 0, 7); c.fillStyle = ROSA; c.fill();
    if (p.den > 0.02) { c.fillStyle = CREME; for (const s of [-1, 1]) { const a = x + s * w * 0.52, t = y - 3 + k * 4, d = Math.min(prof * 0.75, 17) * p.den; c.beginPath(); c.moveTo(a - 8, t - 6); c.lineTo(a + 8, t - 6); c.lineTo(a, t + d); c.closePath(); c.fill(); } }
    c.restore(); traco(c, CREME, 5.5, cam);
  }

  function cabeca(c, p) {
    c.save(); c.translate(180 + p.hx, 278 + p.hy); c.rotate(p.hr * G); c.translate(-180, -278);
    for (const f of [0, 1]) { for (const [O, D, px, r] of [[OREL_E, DENTRO_E, 104, -p.oe], [OREL_D, DENTRO_D, 256, p.od]]) { c.save(); c.translate(px, 104); c.rotate(r * G); c.translate(-px, -104); cheio(c, f ? D : O, f ? ROSA : PRETO); c.restore(); } if (!f) cheio(c, CRANIO, PRETO); }
    if (p.co > 0.5) coroa(c);
    if (p.mo > 0.4) { c.beginPath(); c.ellipse(180, 262 + p.mo * 12, 74, 32, 0, 0, 7); c.fillStyle = PRETO; c.fill(); }
    c.save(); c.translate(p.fx, p.fy);
    const bi = p.mo * 5 * (p.mk > 0 ? -1 : 1);
    for (const s of [-1, 1]) { const X = (v) => 180 + s * (v - 180); traco(c, CREME, 5.5, (k) => { k.moveTo(X(268), 234); k.lineTo(X(331), 221 + bi); }); traco(c, CREME, 5.5, (k) => { k.moveTo(X(267), 249); k.lineTo(X(328), 265 + bi); }); }
    if (p.olh > 0.02) { c.globalAlpha = p.olh; for (const s of [-1, 1]) { const X = (v) => 180 + s * (v - 180); traco(c, CINZA, 9, (k) => { k.moveTo(X(201), 227); k.quadraticCurveTo(X(230), 243, X(259), 228); }); } c.globalAlpha = 1; }
    olho(c, 129, 176, "e", p); olho(c, 231, 176, "d", p); cheio(c, NARIZ, ROSA); boca(c, p);
    if (p.lag > 0.02) for (const s of [-1, 1]) { const x = 180 + s * 99, y = 200 + p.lag * 10, r = 9 * Math.min(1, p.lag * 1.5); c.beginPath(); c.moveTo(x, y - r * 1.9); c.bezierCurveTo(x + r * 1.3, y - r * 0.2, x + r, y + r, x, y + r); c.bezierCurveTo(x - r, y + r, x - r * 1.3, y - r * 0.2, x, y - r * 1.9); c.fillStyle = "#8fc1ff"; c.fill(); }
    c.restore();
    if (p.rv > 0.02) { c.save(); c.translate(205, 104); c.scale(p.rv * 0.9, p.rv * 0.9); for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); traco(c, ROSA, 6.5, (k) => { k.moveTo(5, 18); k.quadraticCurveTo(5, 5, 18, 5); }); } c.restore(); }
    c.restore();
  }

  // coroa torta, presa na cabeça (só aparece na capa)
  const COROA = forma([[128, 76], [118, 14], [148, 42], [178, 2], [208, 42], [238, 14], [230, 76]], 1.6, 21, true);
  function coroa(c) {
    c.save(); c.translate(180, 76); c.rotate(-7 * G); c.translate(-180, -72); caminho(c, COROA); c.lineJoin = "round"; c.strokeStyle = PRETO; c.lineWidth = 17; c.stroke(); c.fillStyle = "#ffb11f"; c.fill();
    c.save(); caminho(c, COROA); c.clip(); c.fillStyle = "#e8930c"; c.fillRect(100, 60, 160, 30); c.restore();
    for (const [x, y, r, k] of [[118, 12, 9, ROSA], [178, 0, 10, ROSA], [238, 12, 9, ROSA]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = k; c.strokeStyle = PRETO; c.lineWidth = 7; c.stroke(); c.fill(); }
    c.beginPath(); c.moveTo(178, 34); c.lineTo(188, 47); c.lineTo(178, 60); c.lineTo(168, 47); c.closePath(); c.fillStyle = CREME; c.fill(); c.restore();
  }

  function rabo(c, p, t) {
    const o = Math.sin(t * 1.7 * p.tv) * p.tw, o2 = Math.sin(t * 1.7 * p.tv - 0.9) * p.tw, P0 = [282, 500], P1 = [402, 496], P2 = [372 + o * 9 + p.tx * 0.5, 402], P3 = [400 + o2 * 26 + p.tx, 296 - Math.abs(o2) * 3];
    const q = (u) => { const v = 1 - u; return [0, 1].map((i) => v * v * v * P0[i] + 3 * v * v * u * P1[i] + 3 * v * u * u * P2[i] + u * u * u * P3[i]); };
    fita(c, q, (u) => [25 + p.tf * 13 * Math.sin(Math.PI * lim(u * 1.05, 0, 1)), 2 + p.tf * 7], 13, 0);
  }

  class Gata {
    constructor() { this.t = 0; this.p = { ...BASE }; this.humor = {}; this.clipe = null; this.pisca = 2; this.piscando = 0; this.olhar = [0, 0]; this.alvo = [0, 0]; this.falando = 0; this.tique = 5; this.tiq = 0; this.aoEvento = null; this.fumaca = []; }
    estado(h) { this.humor = h || {}; }
    tocar(nome, depois) { const c = CLIPES[nome]; if (!c) return; this.clipe = { c, t: 0, de: { ...this.p }, nome, ev: 0, depois }; }
    parar() { this.clipe = null; }
    olhe(x, y) { this.alvo = [lim(x, -1, 1), lim(y, -1, 1)]; }
    fale(s) { this.falando = s; }
    passo(dt) {
      this.t += dt; const alvo = { ...BASE, ...this.humor }; let q = null, forca = 1 - Math.exp(-dt * 9);
      if (this.clipe) {
        const k = this.clipe, C = k.c; k.t += dt; let t = k.t;
        while (C.ev && k.ev < C.ev.length && C.ev[k.ev][0] <= k.t) { const n = C.ev[k.ev++][1]; if (this.aoEvento) this.aoEvento(n); if (this.clipe !== k) return; }
        if (t >= C.dur && C.volta != null) { const l = C.dur - C.volta, n = Math.floor((t - C.volta) / l); t = C.volta + (t - C.volta) % l; if (n !== k.n) { k.n = n; if (C.evVolta) k.ev2 = 0; } if (C.evVolta) while (k.ev2 < C.evVolta.length && C.evVolta[k.ev2][0] <= t) { const e = C.evVolta[k.ev2++][1]; if (this.aoEvento) this.aoEvento(e); } }
        else if (t >= C.dur) { const d = k.depois; this.clipe = null; if (typeof d === "string") this.tocar(d); else if (d) d(); }
        if (this.clipe === k || !this.clipe) {
          let ant = k.de, ta = 0; q = { ...alvo }; const chaves = Object.keys(BASE); let prox = null, tb = 0, es = "s";
          for (const key of C.chaves) { const cheia = key.cheia || (key.cheia = { ...BASE, ...key[1] }); if (key[0] <= t) { ant = cheia; ta = key[0]; } else { prox = cheia; tb = key[0]; es = key[2] || "s"; break; } }
          if (prox) { const u = EASE[es]((t - ta) / (tb - ta)); for (const n of chaves) q[n] = mix(ant[n], prox[n], u); } else q = { ...ant };
          if (t < 0.0001) q = { ...k.de }; q.ri = prox && prox.ri !== ant.ri ? ((t - ta) / (tb - ta) > 0.5 ? prox.ri : ant.ri) : ant.ri; q.ef = Math.max(ant.ef, prox ? prox.ef : 0); q.df = Math.max(ant.df, prox ? prox.df : 0);
          if (C.f) C.f(q, t); this.p = q;
        }
      } else { for (const n in BASE) this.p[n] = n === "ri" || n === "ef" || n === "df" ? alvo[n] : mix(this.p[n], alvo[n], forca); }
      // camadas de vida: respira, pisca, segue a jogada com os olhos, mexe a orelha
      const v = this.vivo = { ...this.p }; v.sy *= 1 + Math.sin(this.t * 2.1) * 0.006; v.hy += Math.sin(this.t * 2.1 - 0.4) * 1.2;
      this.olhar[0] = mix(this.olhar[0], this.alvo[0], 1 - Math.exp(-dt * 8)); this.olhar[1] = mix(this.olhar[1], this.alvo[1], 1 - Math.exp(-dt * 8));
      const livre = this.clipe && !this.clipe.c.olha ? 0 : 1; v.px += this.olhar[0] * 13 * livre; v.py += this.olhar[1] * 9 * livre; v.fx += this.olhar[0] * 4 * livre; v.fy += this.olhar[1] * 3 * livre; v.hr += this.olhar[0] * 1.6 * livre;
      this.pisca -= dt; if (this.pisca < 0) { this.pisca = 2.4 + Math.random() * 3.6; this.piscando = 0.2; }
      if (this.piscando > 0) { this.piscando -= dt; const f = Math.sin(lim(this.piscando / 0.2, 0, 1) * Math.PI); if (!this.clipe || this.clipe.c.olha) { v.le = mix(v.le, 34, f); v.ld = mix(v.ld, 34, f); } }
      this.tique -= dt; if (this.tique < 0) { this.tique = 4 + Math.random() * 7; this.tiq = 0.32; this.qual = Math.random() < 0.5 ? "oe" : "od"; } if (this.tiq > 0) { this.tiq -= dt; v[this.qual] += Math.sin(this.tiq / 0.32 * Math.PI * 2) * 7; }
      if (this.falando > 0) { this.falando -= dt; if (!this.clipe || this.clipe.c.olha) { v.mo = Math.max(v.mo, 0.42 * Math.abs(Math.sin(this.t * 11)) * Math.min(1, this.falando * 4)); v.mw = Math.min(v.mw, 0.82); } }
      for (const f of this.fumaca) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.97; } this.fumaca = this.fumaca.filter((f) => f.t < f.d);
    }
    bufar() { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) this.fumaca.push({ x: 180 + s * (125 + i * 9), y: 92 - i * 12, vx: s * (90 + i * 26), vy: -50 - i * 22, t: -i * 0.05, d: 0.75, r: 13 + i * 3 }); }
    // frente: desenha só os braços que passam na frente da mesa
    desenhar(c, frente) {
      const p = this.vivo || this.p; c.save(); c.translate(180 + p.x, 560 + p.y); c.rotate(p.rot * G); c.scale(p.sx, p.sy); c.translate(-180, -560);
      if (!frente) { rabo(c, p, this.t); cheio(c, CORPO, PRETO); cheio(c, BARRIGA, CREME); }
      if (!frente) cabeca(c, p);
      for (const l of ["e", "d"]) if (!!p[l + "f"] === !!frente || (frente && p[l + "f"])) braco(c, p, l, OMBRO[l]);
      c.restore();
      if (frente) for (const f of this.fumaca) if (f.t > 0) { const u = f.t / f.d; c.globalAlpha = 1 - u * u; c.beginPath(); c.arc(f.x, f.y, f.r * (0.5 + u), 0, 7); c.fillStyle = CREME; c.fill(); c.globalAlpha = 1; }
    }
  }

  /* ===== Animações ===== cada linha: [segundo, pose, curva] */
  const BRAVA = { be: 17, bd: 17, le: -4, ld: -4, pr: 0.55, mk: -1.15, oe: 30, od: 30, rv: 1, tf: 0.8, tw: 1.7, tv: 2.6, olh: 1 };
  const CRUZA = { ex: 226, ey: 446, eb: 0.75, dx: 134, dy: 402, db: 0.8 };
  const EMBURRADA = { ...BRAVA, ...CRUZA, rv: 0, tf: 0.35, tv: 1.9, pr: 0.8, px: 15, py: -3, fx: 11, fy: -5, hr: 5, hx: 4, oe: 24, od: 18, le: 3, ld: 3, be: 13, bd: 13, mk: -1.2 };
  const RI = { ri: 1, mk: 1, mo: 0.8, mw: 1.3, den: 1, olh: 0, oe: 8, od: 8, tw: 1.4, tv: 2 };
  const BARR = { ex: 176, ey: 448, eb: 1 };
  const ha = (t, v) => Math.pow(Math.abs(Math.sin(t * Math.PI * v)), 0.7);
  const CLIPES = {
    pega: { dur: 1, olha: true, chaves: [[0.16, { dx: 296, dy: 470, db: 0.7, df: 0, y: 3, hr: 3 }], [0.36, { dx: 312, dy: 506, db: 0.8, df: 1, y: 8, hr: 6, hy: 4, g: 0.5 }, "sai"], [0.52, { dx: 312, dy: 506, db: 0.8, df: 1, y: 8, hr: 6, hy: 4, g: 0.5, le: 6, ld: 6 }], [0.78, { dx: 306, dy: 452, db: 0.7, df: 0, mk: 0.4, le: 4, ld: 4 }], [1, { mk: 0.4, le: 4, ld: 4 }]], ev: [[0.36, "pegou"]] },
    // cutuca o peão duas vezes, olha para a pessoa e empurra
    empurra: {
      dur: 3.3, chaves: [[0.35, { dx: 318, dy: 455, db: 0.6, df: 1, px: 16, py: 4, fx: 9, hr: 5 }], [0.6, { dx: 334, dy: 462, db: 0.5, df: 1, px: 16, py: 4, fx: 9, hr: 6 }, "sai"], [0.85, { dx: 318, dy: 455, db: 0.6, df: 1, px: 16, py: 4, fx: 9, hr: 5 }], [1.1, { dx: 334, dy: 462, db: 0.5, df: 1, px: 16, py: 4, fx: 9, hr: 6 }, "sai"], [1.35, { dx: 326, dy: 458, db: 0.5, df: 1, px: 0, py: -2, le: -3, ld: -3 }],
        [2.05, { dx: 326, dy: 458, db: 0.5, df: 1, px: 0, py: -2, le: 2, ld: 2, mk: -0.3 }], [2.35, { dx: 392, dy: 452, db: 0.2, df: 1, px: 0, py: -2, le: 2, ld: 2, mk: 0.3, rot: 2 }, "s"], [2.7, { dx: 392, dy: 452, db: 0.2, df: 1, px: 14, py: 6, le: 0, ld: 0, mk: 0.4, rot: 2 }], [3.3, { mk: 0.4 }]], ev: [[0.6, "cutuca"], [1.1, "cutuca"], [2.2, "derruba"]],
    },
    devolve: { dur: 1.1, olha: true, chaves: [[0.35, { dx: 330, dy: 498, db: 0.7, df: 1, y: 5, hr: 4 }], [0.6, { dx: 318, dy: 506, db: 0.8, df: 1, y: 7, hr: 4 }], [1.1, {}]], ev: [[0.4, "devolveu"]] },
    susto: { dur: 0.7, chaves: [[0.12, { le: -36, ld: -36, pr: 0.5, y: -14, sy: 1.04, sx: 0.98, oe: -7, od: -7, mk: -0.4, mw: 0.6, tf: 0.7, tw: 0.3, olh: 0.5 }, "sai"], [0.55, { le: -34, ld: -34, pr: 0.5, y: -8, sy: 1.02, oe: -6, od: -6, mk: -0.4, mw: 0.6, tf: 0.7, tw: 0.3, olh: 0.5 }], [0.7, {}]] },
    carinho: { dur: 1.3, olha: true, chaves: [[0.2, { le: 33, ld: 33, mk: 0.7, hr: -5, oe: 10, od: 10, olh: 0.4 }], [0.8, { le: 33, ld: 33, mk: 0.8, hr: 4, oe: 10, od: 10, olh: 0.4 }], [1, { le: 0, ld: 0, mk: -0.6, be: 6, bd: 6 }], [1.3, {}]] },
    comemora: { dur: 1.1, chaves: [[0.2, { le: 12, ld: -4, mk: 0.9, hr: 4, be: -6, bd: 8 }], [0.8, { le: 12, ld: -4, mk: 1, hr: 4, be: -6, bd: 8 }], [1.1, {}]] },
    /* DERROTA DA GATA: incrédula, ferve, ergue as patas, bate na mesa, varre o que sobrou e emburra */
    furia: {
      dur: 5.1, volta: null,
      chaves: [
        [0.14, { le: -36, ld: -36, pr: 0.42, y: -16, sy: 1.045, sx: 0.98, oe: -8, od: -8, mk: -0.3, mw: 0.5, tw: 0.1, tf: 0.5, olh: 0.4 }, "sai"],
        [0.8, { le: -35, ld: -35, pr: 0.38, y: -12, sy: 1.035, sx: 0.985, oe: -6, od: -6, mk: -0.5, mw: 0.5, tw: 0.1, tf: 0.6, olh: 0.4 }],
        [1.15, { ...BRAVA, be: 12, bd: 12, y: 4, sy: 0.98, sx: 1.015, hy: 5, rv: 0.3 }],
        [1.85, { ...BRAVA, be: 21, bd: 21, y: 9, sy: 0.965, sx: 1.025, hy: 8, mk: -1.4, mw: 1.15, rv: 1.15, oe: 38, od: 38, tf: 1, eb: 0.1, db: 0.1 }],
        [1.97, { ...BRAVA, be: 21, bd: 21, ex: 30, ey: 486, eb: 0, dx: 330, dy: 486, db: 0, g: 0.3, oe: 38, od: 38, tf: 1, y: 6 }, "entra"],
        [2.05, { ...BRAVA, be: 21, bd: 21, ex: -50, ey: 400, eb: 0, dx: 410, dy: 400, db: 0, g: 0.6, oe: 38, od: 38, tf: 1, y: 2 }, "entra"],
        [2.22, { ...BRAVA, be: 22, bd: 22, ex: 22, ey: 192, eb: -0.6, dx: 338, dy: 192, db: -0.6, g: 1, y: -14, sy: 1.05, sx: 0.975, hy: -4, fy: -9, mo: 0.95, mw: 1.35, mk: -0.7, den: 1, oe: 40, od: 40, tf: 1, le: -8, ld: -8 }, "sai"],
        [2.46, { ...BRAVA, be: 22, bd: 22, ex: 24, ey: 186, eb: -0.6, dx: 336, dy: 186, db: -0.6, g: 1, y: -18, sy: 1.06, sx: 0.97, hy: -5, fy: -10, mo: 1, mw: 1.4, mk: -0.7, den: 1, oe: 40, od: 40, tf: 1, le: -8, ld: -8 }],
        [2.6, { ...BRAVA, be: 22, bd: 22, ex: 64, ey: 498, eb: 0.35, ef: 1, dx: 296, dy: 498, db: 0.35, df: 1, g: 1, y: 22, sy: 0.93, sx: 1.05, hy: 14, fy: 6, mo: 0.75, mw: 1.35, mk: -1, den: 1, oe: 42, od: 42, tf: 1 }, "entra"],
        [2.9, { ...BRAVA, be: 22, bd: 22, ex: 64, ey: 496, eb: 0.35, ef: 1, dx: 296, dy: 496, db: 0.35, df: 1, g: 1, y: 14, sy: 0.96, sx: 1.03, hy: 9, fy: 3, mo: 0.3, mw: 1.2, mk: -1.2, den: 1, oe: 40, od: 40, tf: 1 }],
        [3.1, { ...BRAVA, be: 22, bd: 22, ex: 66, ey: 500, eb: 0.35, ef: 1, dx: 172, dy: 500, db: 0.55, df: 1, g: 1, y: 12, sy: 0.97, sx: 1.02, hx: -8, hy: 7, hr: -7, rot: -3, px: -12, fx: -9, mo: 0.4, mw: 1.2, mk: -1.1, den: 1, tf: 1 }],
        [3.34, { ...BRAVA, be: 22, bd: 22, ex: 74, ey: 500, eb: 0.35, ef: 1, dx: 382, dy: 472, db: 0.15, df: 1, g: 1, y: 8, hx: 10, hy: 4, hr: 7, rot: 3.5, px: 14, fx: 11, mo: 0.95, mw: 1.35, mk: -0.7, den: 1, tf: 1, le: -7, ld: -7 }, "sai"],
        [3.75, { ...BRAVA, ex: 80, ey: 500, eb: 0.35, ef: 1, dx: 366, dy: 486, db: 0.2, df: 1, g: 0.6, y: 10, hy: 8, mo: 0.35, mw: 1, mk: -1, den: 1, tf: 0.8, px: 0 }],
        [4.3, { ...BRAVA, ex: 118, ey: 462, eb: 0.9, dx: 246, dy: 462, db: 0.9, y: 4, hy: 4, mo: 0.12, mk: -1.1, tf: 0.6, rv: 0.6, g: 0 }],
        [5.1, EMBURRADA],
      ],
      ev: [[1.5, "bufa"], [1.9, "bufa"], [2.2, "urra"], [2.6, "baque"], [3.2, "varre"]],
      f(p, t) { if (t > 0.95 && t < 2.05) { const k = lim((t - 0.95) * 1.6, 0, 1) * 2.6; p.x += Math.sin(t * 88) * k; p.hx += Math.sin(t * 71 + 1) * k * 0.7; } if (t > 3.5 && t < 4.6) { const r = Math.sin((t - 3.5) * 13); p.y += r * 4; p.sy *= 1 - r * 0.012; } if (t > 2.2 && t < 2.5) p.hx += Math.sin(t * 90) * 2.4; },
    },
    emburrada: { dur: 6, volta: 0.2, chaves: [[0.2, EMBURRADA], [2.6, EMBURRADA], [2.8, { ...EMBURRADA, px: -4, py: 2, fx: 3, hr: 1, le: 5, ld: 5 }], [3.7, { ...EMBURRADA, px: -4, py: 2, fx: 3, hr: 1, le: 5, ld: 5 }], [3.95, { ...EMBURRADA, px: 17, fx: 14, hr: 8, hy: -5, fy: -9 }], [4.5, { ...EMBURRADA, px: 17, fx: 14, hr: 8, hy: -5, fy: -9 }], [6, EMBURRADA]] },
    /* VITÓRIA DA GATA: sorrisinho, segura, explode de rir, bate na mesa, enxuga a lágrima e volta a rir */
    gargalhada: {
      dur: 6.6, volta: 1.5,
      chaves: [
        [0.25, { le: 8, ld: -6, bd: 9, be: -5, mk: 0.8, hr: 5, hx: 3, olh: 0.6 }],
        [0.75, { le: 8, ld: -6, bd: 9, be: -5, mk: 1, mw: 1.15, hr: 6, hx: 3, olh: 0.5 }],
        [1.0, { ...RI, mo: 0, mw: 1.1, ...BARR, y: 8, sy: 0.965, sx: 1.02, hy: 8, hr: 0 }],
        [1.18, { ...RI, ...BARR, mo: 1, y: -10, sy: 1.035, hr: -8, hx: -5, fy: -13, hy: -4 }, "sai"],
        [1.5, { ...RI, ...BARR, hr: -8, hx: -5, fy: -13, hy: -2, dx: 322, dy: 490, db: 0.4 }],
        [1.75, { ...RI, ...BARR, hr: -8, hx: -5, fy: -13, hy: -2, dx: 386, dy: 440, db: 0.1, lag: 0.15 }],
        [2.0, { ...RI, ...BARR, hr: -9, hx: -6, fy: -13, hy: -2, dx: 392, dy: 286, db: -0.5, lag: 0.3 }],
        [2.09, { ...RI, ...BARR, hr: -3, hx: -2, fy: -5, hy: 4, dx: 416, dy: 415, db: 0, lag: 0.4 }],
        [2.16, { ...RI, ...BARR, hr: 3, hx: 3, fy: 3, hy: 10, y: 10, sy: 0.965, sx: 1.02, dx: 334, dy: 500, db: 0.3, df: 1, lag: 0.5 }, "entra"],
        [2.42, { ...RI, ...BARR, hr: 1, hx: 2, fy: -2, hy: 5, y: 3, dx: 398, dy: 372, db: -0.3, df: 1, lag: 0.7 }, "sai"],
        [2.58, { ...RI, ...BARR, hr: 4, hx: 4, fy: 4, hy: 10, y: 10, sy: 0.965, sx: 1.02, dx: 334, dy: 500, db: 0.3, df: 1, lag: 0.8 }, "entra"],
        [2.84, { ...RI, ...BARR, hr: 1, hx: 2, fy: -2, hy: 5, y: 3, dx: 398, dy: 372, db: -0.3, df: 1, lag: 0.9 }, "sai"],
        [3.0, { ...RI, ...BARR, hr: 4, hx: 4, fy: 4, hy: 10, y: 10, sy: 0.965, sx: 1.02, dx: 334, dy: 500, db: 0.3, df: 1, lag: 1 }, "entra"],
        [3.5, { ...RI, ...BARR, hr: -6, hx: -4, fy: -11, hy: -2, dx: 322, dy: 490, db: 0.4, lag: 1 }],
        [4.2, { ...RI, ...BARR, hr: 7, hx: 5, fy: -9, hy: 0, dx: 330, dy: 480, db: 0.3, lag: 1, mo: 0.6 }],
        [4.42, { ...RI, ...BARR, mo: 0.4, mw: 1.1, hr: 8, hx: 4, hy: 3, dx: 408, dy: 350, db: -0.4, lag: 1 }],
        [4.65, { ...RI, ...BARR, mo: 0.3, mw: 1.1, hr: 8, hx: 4, hy: 3, dx: 308, dy: 232, db: -1, lag: 0.9 }],
        [5.05, { ...RI, ...BARR, mo: 0.25, mw: 1.1, hr: 9, hx: 4, hy: 3, dx: 322, dy: 208, db: -1, lag: 0 }],
        [5.25, { ...RI, ...BARR, mo: 0.1, mk: 1, mw: 1.05, hr: 5, dx: 408, dy: 380, db: -0.1 }],
        [5.45, { ...RI, ...BARR, ri: 0, le: 4, ld: 4, mo: 0, mk: 1, mw: 1, hr: 2, dx: 312, dy: 496, db: 0.4 }],
        [5.8, { ...RI, ...BARR, ri: 0, le: 0, ld: 0, mo: 0, mk: 1, mw: 1.1, hr: 0, y: 6, sy: 0.97, dx: 312, dy: 496, db: 0.4 }],
        [6.0, { ...RI, ...BARR, mo: 1, y: -10, sy: 1.03, hr: -8, hx: -5, fy: -13, hy: -4, dx: 312, dy: 496, db: 0.4 }, "sai"],
        [6.6, { ...RI, ...BARR, hr: -8, hx: -5, fy: -13, hy: -2, dx: 322, dy: 490, db: 0.4 }],
      ],
      ev: [[1.1, "ha"], [2.16, "tapa"], [2.58, "tapa"], [3.0, "tapa"], [3.3, "ha"], [6.0, "ha"]], evVolta: [[1.55, "ha"], [2.16, "tapa"], [2.58, "tapa"], [3.0, "tapa"], [3.3, "ha"], [6.0, "ha"]],
      f(p, t) { const forte = t > 1.18 && t < 4.4 ? 1 : t >= 4.4 && t < 5.1 ? 0.35 : t > 6.0 ? 1 : 0; if (forte) { const h = ha(t, 5.2); p.mo *= mix(1, 0.5 + 0.5 * h, 1); p.y += (0.5 - h) * 7 * forte; p.sy *= 1 + (h - 0.5) * 0.018 * forte; p.hy += (0.5 - h) * 5 * forte; if (p.ey > 430 && p.ex > 150) p.ey += (h - 0.5) * 5 * forte; } if (t > 0.75 && t < 1.05) p.hx += Math.sin(t * 95) * 1.6; },
    },
    risinho: { dur: 2.2, volta: 0.3, chaves: [[0.3, { ...RI, mo: 0.35, hr: -3 }], [1.2, { ...RI, mo: 0.35, hr: 4 }], [2.2, { ...RI, mo: 0.35, hr: -3 }]], f(p, t) { p.y += Math.sin(t * 26) * 2; } },
    tedio: { dur: 5, volta: 0.4, chaves: [[0.4, { le: 9, ld: 9, py: 6, hr: 6, hy: 5, mk: -0.6 }], [2.4, { le: 9, ld: 9, py: -12, px: 10, hr: 6, hy: 4, mk: -0.6 }], [2.9, { le: 9, ld: 9, py: -12, px: -10, hr: 5, hy: 4, mk: -0.6 }], [5, { le: 9, ld: 9, py: 6, hr: 6, hy: 5, mk: -0.6 }]] },
  };
  // capa: cutuca o rei branco com a pata esquerda, de olho em quem está olhando
  const CP = { co: 1, dx: 280, dy: 500, db: 0.35, df: 1, ef: 1, mk: 0.55, mw: 1.05, olh: 1, tv: 0.9 };
  CLIPES.capa = {
    dur: 6.4, volta: 0, chaves: [
      [0.01, { ...CP, ex: -14, ey: 452, eb: 0.35, px: 0 }], [0.5, { ...CP, ex: -8, ey: 450, eb: 0.35, px: -13, py: 3, fx: -6, hr: -4 }],
      [0.66, { ...CP, ex: -30, ey: 452, eb: 0.2, px: -13, py: 3, fx: -6, hr: -5 }, "sai"], [0.9, { ...CP, ex: -8, ey: 450, eb: 0.35, px: -13, py: 3, fx: -6, hr: -4 }],
      [1.5, { ...CP, ex: -8, ey: 450, eb: 0.35, px: -13, py: 3, fx: -6, hr: -4 }], [1.66, { ...CP, ex: -34, ey: 452, eb: 0.15, px: -13, py: 3, fx: -6, hr: -6 }, "sai"], [1.95, { ...CP, ex: -10, ey: 450, eb: 0.35, px: -13, py: 3, fx: -6, hr: -4 }],
      [2.5, { ...CP, ex: -12, ey: 451, eb: 0.35, px: 0, hr: 3, hx: 2 }], [3.2, { ...CP, ex: -12, ey: 451, eb: 0.35, px: 0, hr: 3, hx: 2, bd: 9, ld: -7, le: 5, mk: 0.9 }], [4.6, { ...CP, ex: -12, ey: 451, eb: 0.35, px: 0, hr: 4, hx: 2, bd: 9, ld: -7, le: 5, mk: 0.9 }],
      [5.2, { ...CP, ex: -14, ey: 452, eb: 0.35, px: 13, fx: 6, hr: 3 }], [6.0, { ...CP, ex: -14, ey: 452, eb: 0.35, px: 13, fx: 6, hr: 3 }], [6.4, { ...CP, ex: -14, ey: 452, eb: 0.35, px: 0 }],
    ],
  };
  window.Gata = Gata; window.Gata.CLIPES = CLIPES; window.Gata.BASE = BASE;
})();
