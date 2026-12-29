// QR Code para entrar na sala: desenha em todo elemento com a classe .qr. A conta é feita aqui, sem mandar nada para fora.
import qrcode from "./qr-lib.js?v=1";
export function desenharQR(texto, onde = document.querySelectorAll(".qr")) {
  const q = qrcode(0, "L"); q.addData(texto); q.make(); const n = q.getModuleCount(); let d = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) { let w = 1; while (x + w < n && q.isDark(y, x + w)) w++; d += `M${x} ${y}h${w}v1h-${w}z`; x += w; }
  // a margem de 4 quadradinhos em volta é obrigatória: sem ela a câmera se perde
  for (const e of onde) e.innerHTML = `<svg viewBox="-4 -4 ${n + 8} ${n + 8}" shape-rendering="crispEdges" aria-hidden="true"><path d="M-4 -4h${n + 8}v${n + 8}h-${n + 8}z" fill="#fff"/><path d="${d}" fill="#171614"/></svg>`;
}
