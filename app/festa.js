// Festa do pop-up do avatar: palco com raios girando, avatares dançando, confete e uma musiquinha curta.
const CORES = ['#f8135b', '#ffb11f', '#53d37e', '#8fb4ff', '#fff6e6'];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
function confete(tela, caixa) {
  const c = tela.getContext('2d'), px = Math.min(devicePixelRatio || 1, 2), L = caixa.clientWidth, H = caixa.clientHeight; tela.width = L * px; tela.height = H * px; c.scale(px, px);
  const P = [], jato = (x, lado, n) => { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + lado * (.15 + Math.random() * .55), v = 330 + Math.random() * 330; P.push({ x, y: H * .5, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: Math.random() * 7, vg: (Math.random() - .5) * 11, w: 6 + Math.random() * 6, h: 9 + Math.random() * 9, cor: CORES[i % 5], tri: i % 3 === 0, t: 0 }); } };
  jato(0, 1, 34); jato(L, -1, 34); setTimeout(() => { jato(0, 1, 20); jato(L, -1, 20); }, 1100);
  let antes = performance.now(), fim = antes + 5200;
  (function quadro(n) {
    if (!tela.isConnected || n > fim) { c.clearRect(0, 0, L, H); return; }
    const d = Math.min(.04, (n - antes) / 1000); antes = n; c.clearRect(0, 0, L, H);
    for (const p of P) { p.t += d; p.vy += 520 * d; p.vx *= 1 - 1.3 * d; if (p.vy > 130) p.vy = 130; p.x += (p.vx + Math.sin(p.t * 4 + p.g) * 24) * d; p.y += p.vy * d; p.g += p.vg * d;
      c.save(); c.globalAlpha = Math.min(1, Math.max(0, (fim - n) / 700)); c.translate(p.x, p.y); c.rotate(p.g); c.scale(1, Math.cos(p.t * 6 + p.w)); c.fillStyle = p.cor; c.beginPath(); if (p.tri) { c.moveTo(0, -p.h / 2); c.lineTo(p.w / 1.4, p.h / 2); c.lineTo(-p.w / 1.4, p.h / 2); } else c.rect(-p.w / 2, -p.h / 2, p.w, p.h); c.fill(); c.restore(); }
    requestAnimationFrame(quadro);
  })(antes);
}
// fanfarra: sobe a escada, acorde final e estouro de confete
function musica(a) {
  const t0 = a.currentTime + .06, geral = a.createGain(), lim = a.createDynamicsCompressor(); geral.gain.value = .5; geral.connect(lim).connect(a.destination);
  const nota = (f, t, d, v, tipo = 'triangle') => { const o = a.createOscillator(), g = a.createGain(); o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(0, t0 + t); g.gain.linearRampToValueAtTime(v, t0 + t + .012); g.gain.exponentialRampToValueAtTime(.001, t0 + t + d); o.connect(g).connect(geral); o.start(t0 + t); o.stop(t0 + t + d + .05); };
  const chiado = (t, d, v, f) => { const n = Math.floor(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; const s = a.createBufferSource(), q = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; g.gain.value = v; s.connect(q).connect(g).connect(geral); s.start(t0 + t); };
  chiado(0, .22, .9, 1400);
  [[523.25, 0], [659.25, .13], [783.99, .26], [1046.5, .39], [783.99, .58], [1046.5, .71]].forEach(([f, t]) => { nota(f, t, .24, .34); nota(f / 2, t, .2, .16, 'square'); });
  [[523.25], [659.25], [783.99], [1046.5], [1318.5]].forEach(([f]) => nota(f, .9, 1.3, .2)); nota(130.81, .9, 1.1, .34); nota(130.81, 0, .3, .3); nota(196, .39, .3, .3);
  chiado(.9, .5, .8, 3200); chiado(1.1, .3, .5, 1500); [1567.98, 2093, 2637, 3136].forEach((f, i) => nota(f, 1.15 + i * .07, .4, .1, 'sine'));
}
export function festaAvatar(jan, som) {
  const f = jan.querySelector('.fst'); if (!f) return;
  f.innerHTML = '<i class="rai"></i><i class="chao"></i>' + [1, 2, 3].map((n) => `<span class="av${n}"><img src="/app/capas/festa-${n}a.webp?v=1" alt=""><img src="/app/capas/festa-${n}b.webp?v=1" alt=""></span>`).join('');
  f.setAttribute('role', 'img'); f.setAttribute('aria-label', 'Três avatares da PRISMO dançando no palco');
  const tela = document.createElement('canvas'); tela.className = 'cft'; jan.firstElementChild.append(tela); if (!calmo) confete(tela, jan.firstElementChild);
  if (!som) return; const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  // o navegador só deixa tocar depois de algum toque: se ainda não houve nenhum, a música sai no primeiro toque
  const a = new A(); let foi = false; const tocar = () => { if (foi || a.state !== 'running') return; foi = true; musica(a); setTimeout(() => a.close().catch(() => {}), 4000); };
  const toque = () => { a.resume().then(tocar).catch(() => {}); }; a.resume().then(tocar).catch(() => {}); tocar();
  jan.addEventListener('pointerdown', toque, { once: true }); jan.addEventListener('close', () => { jan.removeEventListener('pointerdown', toque); if (!foi) { foi = true; a.close().catch(() => {}); } }, { once: true });
}
