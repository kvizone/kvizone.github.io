// Capas da Easy Prismy no aplicativo: um desenho só por jogo, para achar rápido.
const P = '#171614', A = '#0134a7', Y = '#ffb11f', R = '#f8135b', V = '#53d37e', L = '#ff472f', C = '#8fb4ff', B = '#fff6e6';
const olhos = (x, y, d = 11, c = P, r = 1) => `<ellipse cx="${x - d}" cy="${y}" rx="${4.2 * r}" ry="${7.4 * r}" fill="${c}"/><ellipse cx="${x + d}" cy="${y}" rx="${4.2 * r}" ry="${7.4 * r}" fill="${c}"/>`;
const sono = (x, y, d = 13, c = P) => [-1, 1].map((s) => `<path d="M${x + s * d - 7} ${y}q7 8 14 0" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`).join('');
const q = (x, y, w, h, c, r = 9) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const n = (t, x, y, c = P, s = 30) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" fill="${c}">${t}</text>`;
const arte = (fundo, d) => `<svg class="arte" viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="200" height="150" fill="${fundo}"/>${d}</svg>`;
export const CAPAS_EASY = {
  // uma rainha
  queeeeen: arte(V, `<path d="M52 108 42 50l31 22 27-38 27 38 31-22-10 58z" fill="${P}" stroke="${P}" stroke-width="8" stroke-linejoin="round"/>${olhos(100, 88, 13, B)}`),
  // o número diz quantos quadradinhos a peça cobre
  ladrilho: arte(A, `${q(47, 22, 68, 68, Y)}${q(119, 22, 34, 106, R)}${q(47, 94, 68, 34, B)}${n(4, 81, 67)}${n(3, 136, 86, B)}${n(2, 81, 122)}`),
  // um traço só, do 1 ao 3
  linguica: arte(Y, `<path d="M50 38h78c26 0 26 37 0 37H72c-26 0-26 37 0 37h78" fill="none" stroke="${R}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="38" r="11" fill="${B}"/><circle cx="150" cy="112" r="11" fill="${B}"/>${n(1, 50, 44, P, 16)}${n(2, 150, 118, P, 16)}`),
  soneca: arte(A, `${q(56, 34, 82, 82, C, 20)}${sono(97, 72)}${n('z', 156, 46, B, 30)}${n('z', 174, 28, B, 20)}`),
  // a cor do canto toma conta dos vizinhos
  jujuba: arte(B, `<path d="M0 0h150v50h-50v50H50v50H0z" fill="${V}" stroke="${V}" stroke-width="10" stroke-linejoin="round"/>${q(153, 3, 60, 44, R)}${q(103, 53, 44, 44, Y)}${q(153, 53, 60, 44, A)}${q(53, 103, 44, 50, A)}${q(103, 103, 44, 50, R)}${q(153, 103, 60, 50, Y)}${olhos(48, 48, 13)}`),
  // o que você faz de um lado, aparece do outro
  borboleta: arte(R, `<path d="M94 74C74 22 28 26 32 56c2 18 30 24 62 18zM94 78c-34-4-52 8-46 30 6 20 40 12 46-30z" fill="${Y}"/><path d="M106 74c20-52 66-48 62-18-2 18-30 24-62 18zM106 78c34-4 52 8 46 30-6 20-40 12-46-30z" fill="${Y}"/>${q(92, 40, 16, 78, P, 8)}<path d="M97 42 84 24M103 42l13-18" stroke="${P}" stroke-width="4" stroke-linecap="round"/>`),
  // ligar bolinhas da mesma cor
  chiclete: arte(C, `<path d="M56 104V46h88" fill="none" stroke="${R}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><circle cx="56" cy="104" r="23" fill="${R}"/><circle cx="56" cy="46" r="23" fill="${R}"/><circle cx="144" cy="46" r="23" fill="${R}"/><circle cx="144" cy="104" r="23" fill="${A}"/>`),
  // peça triangular entrando no espaço dela
  cobogo: arte(V, `<path d="M52 27h84L52 111z" fill="${B}" stroke="${B}" stroke-width="8" stroke-linejoin="round"/><path d="M154 46v82H72z" fill="${L}" stroke="${L}" stroke-width="8" stroke-linejoin="round"/>${olhos(131, 104, 9)}`),
  tetris2: arte(L, `${[[49, 40], [83, 40], [117, 40], [83, 74]].map(([x, y]) => q(x, y, 32, 32, B, 6)).join('')}${q(0, 124, 200, 26, P, 0)}`),
  // a batata fugindo do óleo que sobe
  'fry-fly': arte(C, `<path d="M0 108c25-12 42-12 66 0s42 12 68 0 42-12 66 0v42H0z" fill="${Y}"/><path d="M100 18c24 0 34 21 34 41 0 21-14 33-34 33S66 80 66 59c0-20 10-41 34-41z" fill="#dba063"/>${olhos(100, 54, 11)}`),
};
export const capaEasy = (url) => CAPAS_EASY[url.replace(/^\/jogos\//, '').replace(/[/?].*$/, '')];
