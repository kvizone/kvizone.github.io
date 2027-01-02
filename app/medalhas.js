// Medalhas do aplicativo. Cada linha da lista é uma categoria e vira uma linha na tela, nesta ordem.
// Medalha nova: [código, nome, desenho, cor, como ganhar]. A conta de quantas vezes a pessoa ganhou fica em app.js (CONTAGEM).
export const CATEGORIAS_MEDALHAS = [
  [['desafio', 'Desafio do dia', 'estrela', '#ffb11f', 'Complete um jogo do desafio do dia. Conta uma vez por dia.']],
  [['sete', '7 dias seguidos', 'quad', '#53d37e', 'Jogue o desafio do dia por 7 dias seguidos.'], ['trinta', '30 dias seguidos', 'quad', '#ff472f', 'Jogue o desafio do dia por 30 dias seguidos.'], ['cem', '100 dias seguidos', 'quad', '#0134a7', 'Jogue o desafio do dia por 100 dias seguidos.']],
  [['primeiro', '1º lugar', 'coroa', '#ffb11f', 'Chegue ao 1º lugar de um ranking. Conta uma vez por jogo a cada ranking que recomeça.'], ['top3', 'Top 3 no ranking', 'coroa', '#f8135b', 'Fique entre os 3 primeiros de um ranking. Conta uma vez por jogo a cada ranking que recomeça.']],
  [['pegou', 'Primeiro bichinho', 'urso', '#8fb4ff', 'Pegue um bichinho na máquina.'], ['pegou30', 'Pegou 30 bichinhos', 'trio', '#ffb11f', 'Pegue 30 bichinhos na máquina. A cada 30, conta mais uma vez.'], ['raro', 'Bichinho raro', 'diamante', '#b9a3ff', 'Pegue um bichinho de edição limitada, como os de Natal.'],
   ['bicharada', 'The Animals Game completo', 'bicho', '#f8135b', 'Junte todos os bichinhos do The Animals Game na máquina. Junte tudo de novo e ela conta mais uma vez.']],
  [['jogos', 'Jogou todos os jogos', 'controle', '#53d37e', 'Jogue todos os jogos do aplicativo.'], ['gata', 'Ganhou da gata', 'gata', '#2c2733', 'Vença a gata no Xeque Miau.']],
  // amigos que entraram pelo link da pessoa. Cada uma vale roupinhas do avatar (ROUPINHAS, abaixo)
  [['amigos3', '3 amigos no jogo', 'turma3', '#8fb4ff', 'Chame 3 amigos pelo seu link. Vale 2 itens para o seu avatar.'], ['amigos10', '10 amigos no jogo', 'turma10', '#ffb11f', 'Chame 10 amigos pelo seu link. Vale 3 itens para o seu avatar.'], ['amigos20', '20 amigos no jogo', 'turma20', '#f8135b', 'Chame 20 amigos pelo seu link. Vale 4 itens para o seu avatar.']],
  [['karaoke', 'Cantou no karaokê', 'mic', '#8fb4ff', 'Entre em uma sala do karaokê. Cada sala conta uma vez.'], ['evidencias', 'Cantou Evidências', 'chapeu', '#ffb11f', 'Escolha Evidências no karaokê e cante. A gata que lute.']],
];
export const MEDALHAS = CATEGORIAS_MEDALHAS.flat();
// Roupinhas que cada medalha libera no avatar. Para trocar o prêmio, é só trocar aqui (nomes em avatar/acesso.js)
// A tela de indicar amigos mostra a miniatura (avatar/pecas/<lugar>-<peça>.webp) e o nome de cada uma
export const ROUPINHAS = { amigos3: ['bolsa.gatinha', 'blusa.tiedye'], amigos10: ['blusa.colegial', 'sapato.meia', 'mao.controle'], amigos20: ['blusa.couro', 'sapato.coturno', 'chapeu.cartola', 'calca.cargo'] };
export const NOME_PECA = { 'bolsa.gatinha': 'Mochila da gata', 'blusa.tiedye': 'Tie-dye', 'blusa.colegial': 'Colegial', 'sapato.meia': 'Chinelo com meia', 'mao.controle': 'Controle', 'blusa.couro': 'Jaqueta de couro', 'sapato.coturno': 'Coturno', 'chapeu.cartola': 'Cartola', 'calca.cargo': 'Calça cargo' };

const FORMAS = { estrela: 'M0-46 13-17 45-13 21 8 28 40 0 24-28 40-21 8-45-13-13-17z', coroa: 'M-42 30-46-24-20-4 0-40 20-4 46-24 42 30z', quad: 'M-36-36h72v72h-72z' };
const OLHO_Y = { estrela: 2, coroa: 12, bicho: 10, gata: 6, urso: 1, diamante: 8, chapeu: -9 }, APAGADA = '#e2d6c6', TRACO = '#a89d90';
const GATINHOS = { preto: ['#2c2733', '#f8135b', '#ffd13b'], laranja: ['#f39a43', '#ffd9a8', '#fff6e6'], cinza: ['#a59c91', '#d9d2c8', '#fff6e6'] };
// cabecinha de gato, para as medalhas de amigos. s: tamanho
const gatinho = (q, x, y, s, tem) => { const [c, o, e] = tem ? GATINHOS[q] : [APAGADA, '#d3c5b2', TRACO], k = tem ? '#171614' : TRACO;
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-36 2-33-42-9-26zM36 2 33-42 9-26z" fill="${c}" stroke="${tem ? '#fff6e6' : '#efe3d1'}" stroke-width="12" stroke-linejoin="round" paint-order="stroke"/><ellipse cy="8" rx="44" ry="37" fill="${c}" stroke="${tem ? '#fff6e6' : '#efe3d1'}" stroke-width="6" paint-order="stroke"/><path d="M-34-2-32-36-12-24zM34-2 32-36 12-24z" fill="${c}"/><path d="M-29-16-27-31-18-24zM29-16 27-31 18-24z" fill="${o}"/>${!tem ? `<path d="M-26 4q7 7 14 0M12 4q7 7 14 0" fill="none" stroke="${k}" stroke-width="4" stroke-linecap="round"/>` : q === 'preto' ? `<path d="M-29-2h22a11 11 0 0 1-22 0zM7-2h22a11 11 0 0 1-22 0z" fill="${e}"/><path d="M-18-1v8M18-1v8" stroke="${k}" stroke-width="5" stroke-linecap="round"/><path d="M-31-3h26M5-3h26" stroke="#fff6e6" stroke-width="4" stroke-linecap="round"/>` : `<path d="M-27 6q8-12 16 0M11 6q8-12 16 0" fill="none" stroke="${k}" stroke-width="5" stroke-linecap="round"/>`}<path d="M-4 13h8l-4 4z" fill="${tem ? '#f8135b' : TRACO}"/><path d="M-8 20q4 5 8 0 4 5 8 0" fill="none" stroke="${tem && q === 'preto' ? '#fff6e6' : k}" stroke-width="3" stroke-linecap="round"/></g>`; };
export function desenhoMedalha([, , forma, cor], tem) {
  if (forma.startsWith('turma')) {
    const fita = tem ? cor : '#e9dcc7', g = forma === 'turma3' ? gatinho('laranja', -20, -4, .68, tem) + gatinho('preto', 17, 12, .82, tem)
      : forma === 'turma10' ? gatinho('laranja', -27, -10, .62, tem) + gatinho('cinza', 27, -10, .62, tem) + gatinho('preto', 0, 16, .82, tem)
      : gatinho('laranja', -30, 4, .6, tem) + gatinho('cinza', 30, 4, .6, tem) + gatinho('preto', 0, 18, .82, tem) + `<path d="M-23-14-27-43-11-31 0-50 11-31 27-43 23-14z" fill="${tem ? '#ffb11f' : '#d3c5b2'}" stroke="${tem ? '#ffb11f' : '#d3c5b2'}" stroke-width="5" stroke-linejoin="round"/>`;
    return `<svg viewBox="-60 -60 120 120" aria-hidden="true"><circle r="55" fill="${fita}"/>${g}</svg>`;
  }
  const c = tem ? cor : APAGADA, osso = tem ? '#fff6e6' : '#d3c5b2';
  const liso = (d, f = c) => `<path d="${d}" fill="${f}" stroke="${f}" stroke-width="14" stroke-linejoin="round"/>`;
  const corpo = {
    // coelhinho
    bicho: `<path d="M-17-14V-40M17-14V-40" stroke="${c}" stroke-width="22" stroke-linecap="round"/><path d="M-17-18V-38M17-18V-38" stroke="${tem ? '#ff9dbd' : '#d3c5b2'}" stroke-width="8" stroke-linecap="round"/><ellipse cy="15" rx="41" ry="35" fill="${c}"/><path d="M-5 24h10l-5 5z" fill="${tem ? '#171614' : TRACO}" stroke="${tem ? '#171614' : TRACO}" stroke-width="3" stroke-linejoin="round"/>`,
    // a gata de pelúcia da máquina
    gata: `<path d="M-38 0-34-44-10-27zM38 0 34-44 10-27z" fill="${c}" stroke="${c}" stroke-width="8" stroke-linejoin="round"/><path d="M-31-18-29-34-19-26zM31-18 29-34 19-26z" fill="${tem ? '#f8135b' : '#d3c5b2'}"/><ellipse cy="8" rx="46" ry="39" fill="${c}"/>`,
    urso: `<circle cx="-27" cy="-25" r="15" fill="${c}"/><circle cx="27" cy="-25" r="15" fill="${c}"/><circle cx="-27" cy="-25" r="6.500" fill="${tem ? '#0134a7' : '#d3c5b2'}"/><circle cx="27" cy="-25" r="6.500" fill="${tem ? '#0134a7' : '#d3c5b2'}"/><ellipse cy="6" rx="43" ry="38" fill="${c}"/><ellipse cy="20" rx="16" ry="12" fill="${osso}"/><path d="M-5 15h10l-5 5z" fill="${tem ? '#171614' : TRACO}" stroke="${tem ? '#171614' : TRACO}" stroke-width="3" stroke-linejoin="round"/>`,
    // três bichinhos empilhados: coelho, urso e gato
    trio: `<g fill="${tem ? '#f8135b' : '#d3c5b2'}"><path d="M-7-32V-50M7-32V-50" stroke="${tem ? '#f8135b' : '#d3c5b2'}" stroke-width="10" stroke-linecap="round"/><ellipse cy="-22" rx="22" ry="19"/></g><g fill="${tem ? '#8fb4ff' : '#cfc1ad'}"><circle cx="-41" cy="6" r="8"/><circle cx="-13" cy="6" r="8"/><ellipse cx="-27" cy="24" rx="25" ry="22"/></g><g fill="${c}" stroke="${c}" stroke-width="5" stroke-linejoin="round"><path d="M8 20 10 2 24 11zM46 20 44 2 30 11z"/><ellipse cx="27" cy="24" rx="22.500" ry="19.500"/></g>`,
    diamante: liso('M-24-30H24L44-6 0 42-44-6z') + `<path d="M-44-6H44M-24-30-13-6 0-30 13-6 24-30" fill="none" stroke="${osso}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`,
    controle: `<path d="M-26-24H26C44-24 52 6 50 24 48 40 32 40 24 28L18 19H-18L-24 28C-32 40-48 40-50 24-52 6-44-24-26-24z" fill="${c}" stroke="${c}" stroke-width="6" stroke-linejoin="round"/><path d="M-29-13V5M-38-4H-20" stroke="${tem ? '#171614' : TRACO}" stroke-width="6" stroke-linecap="round"/><circle cx="23" cy="2" r="5" fill="${tem ? '#f8135b' : TRACO}"/><circle cx="35" cy="-9" r="5" fill="${tem ? '#0134a7' : TRACO}"/>`,
    chapeu: `<path d="M-29 14C-30-16-22-40-10-38-4-37-3-32 0-32S4-37 10-38C22-40 30-16 29 14z" fill="${c}" stroke="${c}" stroke-width="6" stroke-linejoin="round"/><path d="M-30 6Q0 16 30 6V18Q0 28-30 18z" fill="${tem ? '#f8135b' : '#cbbca8'}"/><path d="M-54 8C-40 20-20 24 0 24S40 20 54 8C58 26 28 40 0 40S-58 26-54 8z" fill="${c}" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>`,
    mic: `<g transform="rotate(38) translate(0 4)"><path d="M-13 6H13L8 50H-8z" fill="${tem ? '#0134a7' : '#d3c5b2'}" stroke="${tem ? '#0134a7' : '#d3c5b2'}" stroke-width="7" stroke-linejoin="round"/><circle cy="-24" r="32" fill="${c}"/><path d="M-19 5H19" stroke="${tem ? '#ffb11f' : '#cbbca8'}" stroke-width="10" stroke-linecap="round"/><path d="M-31-24Q0-12 31-24M-12-53Q-3-36-10-18.500M12-53Q3-36 10-18.500M-26-41Q0-31 26-41" fill="none" stroke="${tem ? '#0134a7' : '#cbbca8'}" stroke-width="3" stroke-linecap="round"/></g>`,
  }[forma] || liso(FORMAS[forma]);
  const y = OLHO_Y[forma] || 0, dorme = (t = TRACO) => `<path d="M-14 0q5 6 10 0M4 0q5 6 10 0" fill="none" stroke="${t}" stroke-width="3" stroke-linecap="round"/>`;
  const olhos = forma === 'mic' || forma === 'controle' ? '' : forma === 'trio' ? [[0, -21], [-27, 23], [27, 23]].map(([a, b]) => tem ? `<ellipse cx="${a - 6}" cy="${b}" rx="2.800" ry="5" fill="#171614"/><ellipse cx="${a + 6}" cy="${b}" rx="2.800" ry="5" fill="#171614"/>` : `<path d="M${a - 10} ${b}q4 4 8 0M${a + 2} ${b}q4 4 8 0" fill="none" stroke="${TRACO}" stroke-width="2.500" stroke-linecap="round"/>`).join('') : !tem ? dorme() : forma === 'gata' ? `<path d="M-29-4h22a11 11 0 0 1-22 0zM7-4h22a11 11 0 0 1-22 0z" fill="#ffd13b"/><path d="M-18-3v8M18-3v8" stroke="#171614" stroke-width="5" stroke-linecap="round"/><path d="M-31-5h26M5-5h26" stroke="#171614" stroke-width="4" stroke-linecap="round"/><path d="M-3 11h6l-3 3z" fill="#ff7d9f" stroke="#ff7d9f" stroke-width="2" stroke-linejoin="round"/><path d="M-7 19q3.500 4 7 0 3.500 4 7 0" fill="none" stroke="${osso}" stroke-width="2.500" stroke-linecap="round"/>` : `<g fill="${cor === '#0134a7' ? '#fff6e6' : '#171614'}"><ellipse cx="-9" rx="4" ry="7"/><ellipse cx="9" rx="4" ry="7"/></g>`;
  const proibido = forma === 'gata' ? `<g fill="none" stroke="${tem ? '#ff472f' : '#cbbca8'}" stroke-width="9" ${tem ? '' : 'opacity=".9"'}><circle r="52"/><path d="M-36.500-36.500 36.500 36.500"/></g>` : '';
  return `<svg viewBox="-60 -60 120 120" aria-hidden="true">${proibido ? `<g transform="translate(0 3) scale(.86)">${corpo}<g transform="translate(0 ${y})">${olhos}</g></g>${proibido}` : `${corpo}<g transform="translate(0 ${y})">${olhos}</g>`}</svg>`;
}

/* A lista guardada na conta mistura três coisas, para caber nas regras do banco sem criar campo novo:
   'karaoke'  = ganhou | 'karaoke:3' = ganhou 3 vezes | '1@tetris-2026-12' e '3@...' = marca de ranking já contado
   'jogou#a,b,c' = jogos que a pessoa já jogou */
export const jogados = (lista) => new Set((lista || []).filter((x) => x.startsWith('jogou#')).flatMap((x) => x.slice(6).split(',')));
export const vezes = (lista, id) => (lista || []).reduce((n, x) => x === id ? Math.max(n, 1) : x.startsWith(id + ':') ? Math.max(n, +x.slice(id.length + 1) || 0) : n, 0);
export function arrumar(lista, contagens = {}, marcas, vale = () => true) {
  const M = marcas || (lista || []).filter((x) => x.includes('@')), por = new Map();
  for (const m of M) { const k = m.slice(2); if (vale(k) && !(por.get(k) === '1')) por.set(k, m[0]); }
  const J = [...jogados(lista)];
  return [...(J.length ? ['jogou#' + J.join(',')] : []), ...MEDALHAS.flatMap(([id]) => { const n = Math.max(vezes(lista, id), contagens[id] || 0); return n > 1 ? [`${id}:${n}`] : n ? [id] : []; }), ...[...por].map(([k, p]) => p + '@' + k).slice(-40)];
}
