// Seta de voltar na tela inicial dos jogos, igual à da Easy Prismy. Só existe dentro do aplicativo e volta para o aplicativo.
// Durante a partida ela some: cada jogo tem o próprio botão de sair, que volta para a tela inicial dele.
// Jogo novo com a tela inicial em #tela-inicio, #inicio ou #menu já funciona. Outro nome: acrescente aqui.
const INICIOS = '#tela-inicio, #inicio, #menu, #start-screen, #modal-start, #lobbyArea, #screen-boot, #screen-lobby, #tela-jogadores, #tela-regras, #girar';
const ESTILO = `:is(${INICIOS}) :is(img.logo, img#marca, img.logo-prismo)[src*="prismo.svg"] { visibility: hidden !important; }
#tela-inicio > img#logo[alt="Gatinete"] { scale: .66; transform-origin: 100% 30%; }
@media (orientation: portrait) { #tela-inicio:has(img[src*="prismo.svg"]) h1 { scale: .84; transform-origin: 68% 100%; } }`;
const aVista = (e) => e.checkVisibility ? e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : !!e.getClientRects().length;

// devolve false quando o jogo não tem uma tela inicial conhecida
export function voltarNoJogo(caixa, iframe, sair) {
  const D = iframe.contentDocument, telas = [...D.querySelectorAll(INICIOS)];
  caixa.querySelector('.volta-jogo')?.remove(); if (!telas.length) return false;
  const s = D.createElement('style'); s.textContent = ESTILO; D.head.append(s);
  const b = document.createElement('button'); b.className = 'volta-jogo'; b.type = 'button'; b.setAttribute('aria-label', 'Voltar para o aplicativo'); b.hidden = true;
  b.innerHTML = '<svg viewBox="0 0 16 26" aria-hidden="true"><path d="M13 3L3 13l10 10" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  b.onclick = sair; caixa.append(b);
  // acompanha a rolagem da tela inicial, como se fizesse parte dela
  D.addEventListener('scroll', (e) => { const r = e.target === D ? D.scrollingElement : e.target; if (r.contains(telas[0]) || telas.includes(r) || r.clientHeight > iframe.clientHeight * .8) b.style.translate = `0 ${-r.scrollTop}px`; }, true);
  // com o celular em pé, ocupa o lugar do logo da PRISMO, dentro da moldura da capa
  const pos = () => {
    const l = telas.map((x) => x.querySelector(':is(img.logo, img#marca)[src*="prismo.svg"]')).find(Boolean), r = l?.getBoundingClientRect(), pe = iframe.clientHeight > iframe.clientWidth;
    const ok = pe && r?.width && r.left < 60 && r.top > 0 && r.top < 90; b.style.left = ok ? Math.max(14, r.left - 2) + 'px' : ''; b.style.top = ok ? Math.max(14, r.top - 2) + 'px' : '';
  };
  const ver = () => { if (!b.isConnected) return clearInterval(t); let v = false; try { v = telas.some(aVista); } catch { /* trocou de página */ } if (b.hidden === v) { b.hidden = !v; b.style.translate = ''; if (v) pos(); } };
  const t = setInterval(ver, 120); ver(); D.defaultView.addEventListener('resize', () => setTimeout(pos, 80)); return true;
}
