// Som dos jogos dentro do aplicativo.
// 1) Botão de som: os jogos não precisam saber de nada. Todo som deles passa por uma "torneira" que o aplicativo abre ou fecha.
// 2) Vigia: o celular desliga o som quando a pessoa troca de aplicativo, bloqueia a tela ou atende uma ligação, e nem todo jogo sabia ligar de volta.
//    Qualquer toque ou a volta para o aplicativo religa. Ao fechar o jogo, o som dele é encerrado para não atrapalhar o próximo.
const K = 'prismo-sem-som', torneiras = new Set(), midias = new Set();
let mudo = false; try { mudo = localStorage.getItem(K) === '1'; } catch { /* sem memória */ }
export const somLigado = () => !mudo;
export function ligarSom(sim) {
  mudo = !sim; try { localStorage.setItem(K, mudo ? '1' : '0'); } catch { /* sem memória */ }
  for (const t of torneiras) t.gain.value = mudo ? 0 : 1; for (const m of midias) m.muted = mudo;
}
export function somNoJogo(D) {
  const w = D.defaultView, sons = new Set(), minhas = [];
  for (const nome of ['AudioContext', 'webkitAudioContext']) {
    const A = w[nome]; if (!A || A.vigiado) continue;
    const V = class extends A {
      constructor(...a) { super(...a); sons.add(this); const t = this.createGain(); t.gain.value = mudo ? 0 : 1; t.connect(super.destination); this.torneira = t; torneiras.add(t); minhas.push(t); }
      get destination() { return this.torneira || super.destination; }
    }; V.vigiado = true; w[nome] = V;
  }
  // arquivos de som e vídeo, se algum jogo usar
  const M = w.HTMLMediaElement?.prototype, tocar = M?.play;
  if (tocar) M.play = function (...a) { if (!midias.has(this)) { midias.add(this); minhas.push(this); } if (mudo) this.muted = true; return tocar.apply(this, a); };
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
  w.addEventListener('pagehide', () => { for (const c of sons) if (c.state !== 'closed') c.close().catch(() => {}); for (const x of minhas) { torneiras.delete(x); midias.delete(x); } });
}
