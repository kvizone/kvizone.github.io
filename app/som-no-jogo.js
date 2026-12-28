// Vigia do som dos jogos dentro do aplicativo.
// O celular desliga o som quando a pessoa troca de aplicativo, bloqueia a tela ou atende uma ligação, e nem todo jogo sabia ligar de volta.
// Aqui, qualquer toque ou a volta para o aplicativo religa. Ao fechar o jogo, o som dele é encerrado para não atrapalhar o próximo.
export function somNoJogo(D) {
  const w = D.defaultView, sons = new Set();
  for (const nome of ['AudioContext', 'webkitAudioContext']) {
    const A = w[nome]; if (!A || A.vigiado) continue;
    const V = class extends A { constructor(...a) { super(...a); sons.add(this); } }; V.vigiado = true; w[nome] = V;
  }
  const marca = new WeakMap();
  const acordar = () => { for (const c of sons) {
    if (c.state === 'closed') { sons.delete(c); continue; }
    if (c.state !== 'running') { c.resume().catch(() => {}); continue; }
    // diz que está tocando, mas o relógio parou: desliga e liga de novo
    const m = marca.get(c), agora = Date.now();
    if (!m || c.currentTime !== m.t) marca.set(c, { t: c.currentTime, em: agora });
    else if (agora - m.em > 2500) { marca.delete(c); c.suspend().then(() => c.resume()).catch(() => {}); }
  } };
  for (const t of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) D.addEventListener(t, acordar, { capture: true, passive: true });
  D.addEventListener('visibilitychange', () => { if (!D.hidden) acordar(); });
  w.addEventListener('pagehide', () => { for (const c of sons) if (c.state !== 'closed') c.close().catch(() => {}); });
}
