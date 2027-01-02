// Vigia do som dos jogos dentro do aplicativo.
// O celular desliga o som quando a pessoa troca de aplicativo, bloqueia a tela ou atende uma ligação, e nem todo jogo sabia ligar de volta.
// Aqui, qualquer toque ou a volta para o aplicativo religa. Ao fechar o jogo, o som dele é encerrado para não atrapalhar o próximo.
// Perfil > "Som dos jogos": desligado, todo jogo aberto pelo aplicativo fica mudo, sem mexer no jogo. Vale para este aparelho.
const CHAVE = 'prismo-app-som';
// ficam sempre com som: o karaokê e os jogos de música
const COM_SOM = /^\/(karaoke[^/]*|jogos\/(tuntum|escala|pianinho))\//;
export const somLigado = () => { try { return localStorage.getItem(CHAVE) !== '0'; } catch { return true; } };
export const ligarSom = (sim) => { try { localStorage.setItem(CHAVE, sim ? '1' : '0'); } catch { /* ignora */ } };
function calar(w) {
  // tudo o que iria para o alto-falante passa por um volume zero. O relógio do som continua andando, e o jogo não percebe
  const P = w.BaseAudioContext?.prototype, d = P && Object.getOwnPropertyDescriptor(P, 'destination'), mudos = new WeakMap();
  if (d) Object.defineProperty(P, 'destination', { ...d, get() {
    const real = d.get.call(this); if (w.OfflineAudioContext && this instanceof w.OfflineAudioContext) return real;
    if (!mudos.has(this)) { const g = this.createGain(); g.gain.value = 0; g.connect(real); mudos.set(this, g); } return mudos.get(this);
  } });
  const M = w.HTMLMediaElement.prototype, m = Object.getOwnPropertyDescriptor(M, 'muted'), tocar = M.play;
  M.play = function () { m.set.call(this, true); return tocar.call(this); };
  Object.defineProperty(M, 'muted', { ...m, set() { m.set.call(this, true); } });
}
export function somNoJogo(D) {
  const w = D.defaultView, sons = new Set();
  if (!somLigado() && !COM_SOM.test(w.location.pathname)) calar(w);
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
