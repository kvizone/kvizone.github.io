// Medalhas do aplicativo. Cada linha da lista é uma categoria e vira uma linha na tela, nesta ordem.
// Medalha nova: [código, nome, desenho, cor, como ganhar]. A conta de quantas vezes a pessoa ganhou fica em app.js (CONTAGEM).
export const CATEGORIAS_MEDALHAS = [
  [['desafio', 'Desafio do dia', 'estrela', '#ffb11f', 'Complete um jogo do desafio do dia. Conta uma vez por dia.']],
  [['sete', '7 dias seguidos', 'quad', '#53d37e', 'Jogue o desafio do dia por 7 dias seguidos.'], ['trinta', '30 dias seguidos', 'quad', '#ff472f', 'Jogue o desafio do dia por 30 dias seguidos.']],
  [['primeiro', '1º lugar', 'coroa', '#ffb11f', 'Chegue ao 1º lugar de um ranking. Conta uma vez por jogo a cada ranking que recomeça.'], ['top3', 'Top 3 no ranking', 'coroa', '#f8135b', 'Fique entre os 3 primeiros de um ranking. Conta uma vez por jogo a cada ranking que recomeça.']],
  [['bicharada', 'The Animals Game completo', 'bicho', '#f8135b', 'Junte todos os bichinhos do The Animals Game na máquina. Junte tudo de novo e ela conta mais uma vez.']],
  [['gata', 'Ganhou da gata', 'gata', '#2c2733', 'Vença a gata no Xeque Miau.']],
  [['karaoke', 'Cantou no karaokê', 'mic', '#8fb4ff', 'Entre em uma sala do karaokê. Cada sala conta uma vez.']],
];
export const MEDALHAS = CATEGORIAS_MEDALHAS.flat();

const FORMAS = { estrela: 'M0-46 13-17 45-13 21 8 28 40 0 24-28 40-21 8-45-13-13-17z', coroa: 'M-42 30-46-24-20-4 0-40 20-4 46-24 42 30z', quad: 'M-36-36h72v72h-72z' };
const OLHO_Y = { estrela: 2, coroa: 12, bicho: 10, gata: 6 }, APAGADA = '#e2d6c6', TRACO = '#a89d90';
export function desenhoMedalha([, , forma, cor], tem) {
  const c = tem ? cor : APAGADA, osso = tem ? '#fff6e6' : '#d3c5b2';
  const liso = (d, f = c) => `<path d="${d}" fill="${f}" stroke="${f}" stroke-width="14" stroke-linejoin="round"/>`;
  const corpo = {
    // coelhinho
    bicho: `<path d="M-17-14V-40M17-14V-40" stroke="${c}" stroke-width="22" stroke-linecap="round"/><path d="M-17-18V-38M17-18V-38" stroke="${tem ? '#ff9dbd' : '#d3c5b2'}" stroke-width="8" stroke-linecap="round"/><ellipse cy="15" rx="41" ry="35" fill="${c}"/><path d="M-5 24h10l-5 5z" fill="${tem ? '#171614' : TRACO}" stroke="${tem ? '#171614' : TRACO}" stroke-width="3" stroke-linejoin="round"/>`,
    // a gata de pelúcia da máquina
    gata: `<path d="M-38 0-34-44-10-27zM38 0 34-44 10-27z" fill="${c}" stroke="${c}" stroke-width="8" stroke-linejoin="round"/><path d="M-31-18-29-34-19-26zM31-18 29-34 19-26z" fill="${tem ? '#f8135b' : '#d3c5b2'}"/><ellipse cy="8" rx="46" ry="39" fill="${c}"/>`,
    mic: `<g transform="rotate(38) translate(0 4)"><path d="M-13 6H13L8 50H-8z" fill="${tem ? '#0134a7' : '#d3c5b2'}" stroke="${tem ? '#0134a7' : '#d3c5b2'}" stroke-width="7" stroke-linejoin="round"/><circle cy="-24" r="32" fill="${c}"/><path d="M-19 5H19" stroke="${tem ? '#ffb11f' : '#cbbca8'}" stroke-width="10" stroke-linecap="round"/><path d="M-31-24Q0-12 31-24M-12-53Q-3-36-10-18.500M12-53Q3-36 10-18.500M-26-41Q0-31 26-41" fill="none" stroke="${tem ? '#0134a7' : '#cbbca8'}" stroke-width="3" stroke-linecap="round"/></g>`,
  }[forma] || liso(FORMAS[forma]);
  const y = OLHO_Y[forma] || 0, dorme = (t = TRACO) => `<path d="M-14 0q5 6 10 0M4 0q5 6 10 0" fill="none" stroke="${t}" stroke-width="3" stroke-linecap="round"/>`;
  const olhos = forma === 'mic' ? '' : !tem ? dorme() : forma === 'gata' ? `<path d="M-29-4h22a11 11 0 0 1-22 0zM7-4h22a11 11 0 0 1-22 0z" fill="#ffd13b"/><path d="M-18-3v8M18-3v8" stroke="#171614" stroke-width="5" stroke-linecap="round"/><path d="M-31-5h26M5-5h26" stroke="#171614" stroke-width="4" stroke-linecap="round"/><path d="M-3 11h6l-3 3z" fill="#ff7d9f" stroke="#ff7d9f" stroke-width="2" stroke-linejoin="round"/><path d="M-7 19q3.500 4 7 0 3.500 4 7 0" fill="none" stroke="${osso}" stroke-width="2.500" stroke-linecap="round"/>` : '<ellipse cx="-9" rx="4" ry="7" fill="#171614"/><ellipse cx="9" rx="4" ry="7" fill="#171614"/>';
  const proibido = forma === 'gata' ? `<g fill="none" stroke="${tem ? '#ff472f' : '#cbbca8'}" stroke-width="9" ${tem ? '' : 'opacity=".9"'}><circle r="52"/><path d="M-36.500-36.500 36.500 36.500"/></g>` : '';
  return `<svg viewBox="-60 -60 120 120" aria-hidden="true">${proibido ? `<g transform="translate(0 3) scale(.86)">${corpo}<g transform="translate(0 ${y})">${olhos}</g></g>${proibido}` : `${corpo}<g transform="translate(0 ${y})">${olhos}</g>`}</svg>`;
}

/* A lista guardada na conta mistura três coisas, para caber nas regras do banco sem criar campo novo:
   'karaoke'  = ganhou | 'karaoke:3' = ganhou 3 vezes | '1@tetris-2026-12' e '3@...' = marca de ranking já contado */
export const vezes = (lista, id) => (lista || []).reduce((n, x) => x === id ? Math.max(n, 1) : x.startsWith(id + ':') ? Math.max(n, +x.slice(id.length + 1) || 0) : n, 0);
export function arrumar(lista, contagens = {}, marcas, vale = () => true) {
  const M = marcas || (lista || []).filter((x) => x.includes('@')), por = new Map();
  for (const m of M) { const k = m.slice(2); if (vale(k) && !(por.get(k) === '1')) por.set(k, m[0]); }
  return [...MEDALHAS.flatMap(([id]) => { const n = Math.max(vezes(lista, id), contagens[id] || 0); return n > 1 ? [`${id}:${n}`] : n ? [id] : []; }), ...[...por].map(([k, p]) => p + '@' + k).slice(-40)];
}
