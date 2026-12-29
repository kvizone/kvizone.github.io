// NOTA DE VOZ (opcional): o celular de quem canta mede só duas coisas, sem comparar com a música original.
//   firmeza: quanto cada nota fica parada no lugar · variação: quanto a voz passeia entre graves e agudos
// O som não é gravado nem sai do aparelho: só o número de 0 a 100 vai para a sala. Qualquer falha devolve null e a nota fica só com a plateia.
const PASSO = 60, TAM = 1024;                 // um olhar a cada 60 ms
// tom da voz em semitons, ou null se não parecer uma voz cantando (autocorrelação normalizada)
export function tom(b, taxa) {
  let e = 0; for (const x of b) e += x * x; if (Math.sqrt(e / b.length) < .012) return null;
  const min = Math.floor(taxa / 900), max = Math.min(Math.floor(taxa / 75), b.length >> 1), n = b.length - max, r = new Float32Array(max + 1); let melhor = 0;
  for (let k = min; k <= max; k++) { let s = 0, m = 0; for (let i = 0; i < n; i++) { s += b[i] * b[i + k]; m += b[i] * b[i] + b[i + k] * b[i + k]; } r[k] = m ? 2 * s / m : 0; if (r[k] > melhor) melhor = r[k]; }
  if (melhor < .82) return null;
  for (let k = min + 1; k < max; k++) if (r[k] > melhor * .93 && r[k] >= r[k - 1] && r[k] >= r[k + 1]) { const a = r[k - 1], c = r[k + 1], d = a + c - 2 * r[k]; return 69 + 12 * Math.log2(taxa / (k + (d ? (a - c) / (2 * d) : 0)) / 440); }
  return null;
}
// tons: lista com um valor a cada PASSO (null = sem voz)
export function avaliar(tons) {
  const v = tons.filter((x) => x != null); if (v.length < 15000 / PASSO) return null;   // menos de 15 s de voz: não dá para avaliar
  let firmes = 0, total = 0;
  for (let i = 0; i + 4 < tons.length; i++) { const j = tons.slice(i, i + 5); if (j.includes(null)) continue; total++; if (Math.max(...j) - Math.min(...j) < 1) firmes++; }
  if (total < 60) return null;
  const o = [...v].sort((a, b) => a - b), faixa = o[Math.floor(o.length * .9)] - o[Math.floor(o.length * .1)];
  const firmeza = Math.min(1, firmes / total / .7), variacao = Math.min(1, faixa / 9);
  return Math.round(100 * (.6 * firmeza + .4 * variacao));
}
const PEDIDO = { audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } };
export const temMicrofone = () => !!(navigator.mediaDevices?.getUserMedia && (window.AudioContext || window.webkitAudioContext));
// Um só AudioContext, criado num toque da pessoa: o iPhone não deixa ligar o som sem toque
let ctx = null;
function contexto() { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== "running") ctx.resume().catch(() => {}); return ctx; }
export async function pedirPermissao() { try { contexto(); (await navigator.mediaDevices.getUserMedia(PEDIDO)).getTracks().forEach((t) => t.stop()); return true; } catch (e) { return false; } }
// começa a ouvir; .parar() desliga o microfone e devolve a nota (ou null)
export async function ouvirVoz() {
  let som, t, trava, fonte; const tons = [];
  try {
    som = await navigator.mediaDevices.getUserMedia(PEDIDO); contexto();
    const an = ctx.createAnalyser(); an.fftSize = 2048; fonte = ctx.createMediaStreamSource(som); fonte.connect(an); const b = new Float32Array(2048), m = new Float32Array(TAM);
    t = setInterval(() => { if (ctx.state !== "running") return; an.getFloatTimeDomainData(b); for (let i = 0; i < TAM; i++) m[i] = (b[2 * i] + b[2 * i + 1]) / 2; tons.push(tom(m, ctx.sampleRate / 2)); }, PASSO);
    navigator.wakeLock?.request("screen").then((w) => { trava = w; if (!som) w.release(); }).catch(() => {});   // com a tela apagada o celular corta o microfone
  } catch (e) { som?.getTracks().forEach((x) => x.stop()); return null; }
  return { parar() { clearInterval(t); try { som.getTracks().forEach((x) => x.stop()); fonte.disconnect(); trava?.release().catch(() => {}); } catch (e) { /* já parou */ } som = null; try { return avaliar(tons); } catch (e) { return null; } } };
}
