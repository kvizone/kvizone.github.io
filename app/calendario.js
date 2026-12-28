// Calendário do mês do Desafio do dia, com o lápis que risca a presença. É o mesmo da página da Easy Prismy.
// dias: lista de dias jogados (número de dias desde 1970, horário de Brasília). hoje: o dia de agora.
const MESES = "Janeiro Fevereiro Março Abril Maio Junho Julho Agosto Setembro Outubro Novembro Dezembro".split(" ");
const LARG = 414, ALT = 372;
const $ = (id) => document.getElementById(id);
export const CALENDARIO = `<svg id="cal" viewBox="-6 -62 436 446" role="img"></svg>`;

export function pintarCalendario(dias, hoje, riscar, aoRiscar) {
    const cal = $("cal"); if (!cal) return; let animando = 0;
    function riscos(x, y, d, a) { // a = altura do risco, menor nos meses de 6 semanas
      let n = 0; const j = (z) => { const v = Math.sin(d * 91.7 + ++n * 37.3) * 9999; return (v - Math.floor(v) - .5) * 2 * z; }, f = (v) => v.toFixed(1);
      const um = (s) => `M${f(x - 13 * s + j(2))} ${f(y - a + j(2))}Q${f(x + j(4))} ${f(y + j(4))} ${f(x + 13 * s + j(2))} ${f(y + a + j(2))}`;
      return [um(1), um(-1)];
    }
    const risco = (p, extra = "") => `<path d="${p}" fill="none" stroke="#0134a7" stroke-width="5" stroke-linecap="round" ${extra}/>`;
    const descanso = () => [344, -46, -78], escala = () => .66;
    function porLapis([x, y, ang], alto = 0) {
      const l = $("cal-lapis"); if (!l) return; const a = ang * Math.PI / 180, k = escala(), d = 152 * k; y -= alto;
      l.setAttribute("transform", `translate(${x} ${y}) rotate(${ang}) scale(${k})`);
      $("cal-lapis-olhos").setAttribute("transform", `translate(${x + d * Math.cos(a) - 3} ${y + d * Math.sin(a) + 3})`);
    }
    const h = new Date(hoje * 86400000), mes = h.getUTCMonth(), dia = h.getUTCDate(), um = hoje - dia + 1, vazias = (um + 3) % 7, total = new Date(Date.UTC(h.getUTCFullYear(), mes + 1, 0)).getUTCDate();
    const foi = new Set(dias.map((d) => d - um + 1).filter((d) => d > 0 && d <= dia)); riscar = riscar && foi.has(dia) && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const linhas = Math.ceil((vazias + total) / 7), alt = Math.min(50, 230 / linhas), X = (c) => 45 + c * 54, Y = (l) => 122 + (l + .5) * alt;
      let o = `<rect width="${LARG}" height="${ALT}" rx="24" fill="#fff"/><path d="M0 76V24a24 24 0 0 1 24-24H${LARG - 24}a24 24 0 0 1 24 24V76Z" fill="#f8135b"/><text x="30" y="53" font-size="30" fill="#171614">${MESES[mes]}</text>`;
      for (const k of [.2, .4, .6, .8]) o += `<rect x="${LARG * k - 6}" y="-15" width="12" height="32" rx="6" fill="#171614"/>`;
      [..."STQQSSD"].forEach((l, i) => { o += `<text x="${X(i)}" y="109" font-size="14.5" text-anchor="middle" fill="#746a5e" style="font-weight:600">${l}</text>`; });
      let xis = [];
      for (let d = 1; d <= total; d++) {
        const c = vazias + d - 1, x = X(c % 7), y = Y(Math.floor(c / 7)), agora = d === dia && riscar;
        o += `<text ${d === dia ? 'id="cal-hoje"' : ""} x="${x}" y="${y + 6}" font-size="16.5" text-anchor="middle" fill="${foi.has(d) && !agora ? "#b9aea0" : "#171614"}" style="font-weight:${d === dia ? 800 : 600}">${d}</text>`;
        if (foi.has(d)) { const p = riscos(x, y, um + d, Math.min(13, alt * .27)); if (agora) xis = p; o += p.map((q, i) => risco(q, agora ? `id="cal-risco${i}" visibility="hidden"` : "")).join(""); }
      }
    cal.innerHTML = `<g transform="rotate(-2 ${LARG / 2} ${ALT / 2})">${o}
        <g id="cal-lapis"><path d="M0 0L64 -33H84V33H64Z" fill="#fff6e6" stroke="#fff6e6" stroke-width="6" stroke-linejoin="round"/><path d="M0 0L24 -12.4V12.4Z" fill="#0134a7" stroke="#0134a7" stroke-width="6" stroke-linejoin="round"/><path d="M62 -36H232V36H62Q78 24 62 12Q78 0 62 -12Q78 -24 62 -36Z" fill="#ffb11f"/><path d="M232 -36h22v72h-22z" fill="#171614"/><path d="M254 -36H280a24 24 0 0 1 24 24V12a24 24 0 0 1-24 24H254Z" fill="#f8135b"/></g>
        <g id="cal-lapis-olhos"><g class="cal-pisca"><ellipse cx="-9.5" rx="4.4" ry="7.8" fill="#171614"/><ellipse cx="9.5" rx="4.4" ry="7.8" fill="#171614"/></g></g></g>`;
    porLapis(descanso());
    const lista = [...foi].sort((a, b) => a - b);
    cal.setAttribute("aria-label", `Calendário de ${MESES[mes]}. ` + (lista.length ? "Dias em que você jogou: " + lista.join(", ") : "Você ainda não jogou neste mês"));
    function animar(hoje) {
      const r = [$("cal-risco0"), $("cal-risco1")]; if (animando || !r[0]) return;
      const L = r.map((e) => e.getTotalLength()), ponto = (i, p) => { const q = r[i].getPointAtLength(L[i] * p); return [q.x, q.y, -42]; };
      r.forEach((e, i) => e.setAttribute("stroke-dasharray", `${L[i]} 99`));
      const trecho = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), suave = (p) => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2, meio = (a, b, p) => a.map((v, i) => v + (b[i] - v) * p);
      let inicio = 0;
      const passo = (agora) => {
        if (!r[0].isConnected) return; // a tela mudou no meio
        inicio = inicio || agora; const t = (agora - inicio) / 1000, D = descanso(); let q = D, s = [0, 0], alto = 0, p;
        if (t < .8) q = D;
        else if (t < 1.45) { p = suave(trecho(t, .8, 1.45)); q = meio(D, ponto(0, 0), p); alto = Math.sin(p * Math.PI) * 22; }
        else if (t < 1.75) { s = [suave(trecho(t, 1.45, 1.75)), 0]; q = ponto(0, s[0]); }
        else if (t < 2) { s = [1, 0]; p = suave(trecho(t, 1.75, 2)); q = meio(ponto(0, 1), ponto(1, 0), p); alto = Math.sin(p * Math.PI) * 12; }
        else if (t < 2.3) { s = [1, suave(trecho(t, 2, 2.3))]; q = ponto(1, s[1]); }
        else if (t < 2.5) { s = [1, 1]; q = ponto(1, 1); }
        else { s = [1, 1]; p = suave(trecho(t, 2.5, 3.2)); q = meio(ponto(1, 1), D, p); alto = p < 1 ? Math.sin(p * Math.PI) * 22 : Math.abs(Math.sin((t - 3.2) * 8)) * 12 * Math.max(0, 1 - (t - 3.2) / .8); }
        s.forEach((v, i) => { r[i].setAttribute("visibility", v > 0 ? "visible" : "hidden"); r[i].setAttribute("stroke-dashoffset", L[i] * (1 - v)); });
        if (s[1] > .5) { $("cal-hoje").setAttribute("fill", "#b9aea0"); aoRiscar(); }
        porLapis(q, alto);
        if (t < 4) animando = requestAnimationFrame(passo); else { animando = 0; porLapis(descanso()); }
      };
      animando = requestAnimationFrame(passo);
    }
    if (riscar) animar(hoje);
}
