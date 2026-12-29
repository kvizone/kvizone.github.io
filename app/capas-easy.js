// Capas da Easy Prismy no aplicativo: um desenho só por jogo, para achar rápido.
const P = '#171614', A = '#0134a7', Y = '#ffb11f', R = '#f8135b', V = '#53d37e', L = '#ff472f', C = '#8fb4ff', B = '#fff6e6', X = '#b9a3ff', N = '#24135c';
const olhos = (x, y, d = 11, c = P, r = 1) => `<ellipse cx="${x - d}" cy="${y}" rx="${4.2 * r}" ry="${7.4 * r}" fill="${c}"/><ellipse cx="${x + d}" cy="${y}" rx="${4.2 * r}" ry="${7.4 * r}" fill="${c}"/>`;
const sono = (x, y, d = 13, c = P) => [-1, 1].map((s) => `<path d="M${x + s * d - 7} ${y}q7 8 14 0" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`).join('');
const q = (x, y, w, h, c, r = 9) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const n = (t, x, y, c = P, s = 30) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" fill="${c}">${t}</text>`;
const arte = (fundo, d) => `<svg class="arte" viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="200" height="150" fill="${fundo}"/>${d}</svg>`;
// grade da soneca: 1 dorme
const S=[[0,1,0,0],[1,1,1,0],[0,1,0,0]];
export const CAPAS_EASY = {
  // uma rainha
  queeeeen: arte(V, `<path d="M52 108 42 50l31 22 27-38 27 38 31-22-10 58z" fill="${P}" stroke="${P}" stroke-width="8" stroke-linejoin="round"/>${olhos(100, 88, 13, B)}`),
  // o número diz quantos quadradinhos a peça cobre
  ladrilho:arte(A,`${q(48,23,66,66,L)}${q(118,23,34,104,C)}${q(48,93,66,34,B)}${n(4,81,67,B)}${n(3,135,86,A)}${n(2,81,121,A)}`),
  // um traço só, do 1 ao 3
  linguica:arte(C,`<path d="M50 38h78c26 0 26 37 0 37H72c-26 0-26 37 0 37h78" fill="none" stroke="${L}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="38" r="11" fill="${B}"/><circle cx="150" cy="112" r="11" fill="${B}"/>${n(1,50,44,P,16)}${n(2,150,118,P,16)}`),
  soneca:arte(N,S.map((l,j)=>l.map((d,i)=>q(i*50+2,j*50+2,46,46,d?A:Y,10)+(d?`<g transform="translate(${i*50+25} ${j*50+25}) scale(.72)">${sono(0,-2,13,B)}</g>`:olhos(i*50+25,j*50+25,8,P,.9))).join('')).join('')+n('z',137,69,B,13)+n('z',87,19,B,13)),
  // a cor do canto toma conta dos vizinhos
  jujuba:arte(N,`${[[2,0,C],[3,0,L],[2,1,L],[3,1,A],[0,2,C],[1,2,L],[2,2,A],[3,2,C]].map(([x,y,k])=>q(x*50+2,y*50+2,46,46,k,10)+(x>2||(x==2&&y==2)?olhos(x*50+25,y*50+25,8,k===A?B:P,.85):'')).join('')}
  <path d="M0 0H116C126 10 106 20 112 34 117 46 130 50 122 64 115 76 100 68 94 78 89 88 95 98 86 104 76 110 68 102 68 92 68 82 56 82 55 92V112C55 129 32 129 32 112V104C32 94 20 95 18 104 15 113 6 114 0 111z" fill="${V}"/><path d="M14 14H44M58 14h3" stroke="#b8f5c9" stroke-width="7" stroke-linecap="round"/><path d="M43.500 104v8" stroke="#b8f5c9" stroke-width="5" stroke-linecap="round"/>${olhos(56,44,15,P,1.2)}<path d="M49 62q7 7 14 0" stroke="${P}" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  // o que você faz de um lado, aparece do outro
  borboleta:arte(X,`<path d="M94 74C74 22 28 26 32 56c2 18 30 24 62 18z" fill="${A}"/><path d="M94 78c-34-4-52 8-46 30 6 20 40 12 46-30z" fill="${L}"/><path d="M106 74c20-52 66-48 62-18-2 18-30 24-62 18z" fill="${A}"/><path d="M106 78c34-4 52 8 46 30-6 20-40 12-46-30z" fill="${L}"/>${q(92,40,16,78,P,8)}<path d="M97 42 84 24M103 42l13-18" stroke="${P}" stroke-width="4" stroke-linecap="round"/>`),
  // ligar bolinhas da mesma cor
  chiclete:arte(C,`<path d="M56.1 30.0A19.1 19.1 0 0 0 83.9 30.0L83.9 60.0A19.1 19.1 0 0 0 56.1 60.0z" fill="${R}"/><path d="M115.0 61.1A19.1 19.1 0 0 0 115.0 88.9L85.0 88.9A19.1 19.1 0 0 0 85.0 61.1z" fill="${R}"/><path d="M116.1 90.0A19.1 19.1 0 0 0 143.9 90.0L143.9 120.0A19.1 19.1 0 0 0 116.1 120.0z" fill="${R}"/><circle cx="40" cy="45" r="22" fill="${R}"/><circle cx="100" cy="45" r="22" fill="${R}"/><circle cx="100" cy="105" r="22" fill="${R}"/><circle cx="160" cy="105" r="22" fill="${R}"/><circle cx="160" cy="45" r="22" fill="${A}"/><circle cx="40" cy="105" r="22" fill="${A}"/>`),
  // peça triangular entrando no espaço dela
  cobogo: arte(V, `<path d="M52 27h84L52 111z" fill="${B}" stroke="${B}" stroke-width="8" stroke-linejoin="round"/><path d="M154 46v82H72z" fill="${L}" stroke="${L}" stroke-width="8" stroke-linejoin="round"/>${olhos(131, 104, 9)}`),
  tetris2: arte(L, `${[[49, 40], [83, 40], [117, 40], [83, 74]].map(([x, y]) => q(x, y, 32, 32, B, 6)).join('')}${q(0, 124, 200, 26, P, 0)}`),
  // a batata fugindo do óleo que sobe
  'fry-fly':arte(C,`<path d="M0 116C22 98 40 98 60 112 74 122 82 122 100 110 124 96 142 98 160 110 176 120 188 118 200 110V150H0z" fill="${Y}"/>
  <g transform="rotate(9 100 66)"><path d="M100 34C99 26 100 20 101 14" stroke="#1f9a4a" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M101 17C90 2 74 6 70 14 80 24 94 24 101 17zM101 17C108 0 126 2 131 9 123 21 109 24 101 17z" fill="${V}"/><path d="M100 30c25 0 37 20 37 39 0 21-15 33-37 33S63 90 63 69c0-19 12-39 37-39z" fill="#d99a5b"/><path d="M76 56q4-10 13-14" stroke="#efbf8a" stroke-width="6" stroke-linecap="round" fill="none"/>${olhos(101,66,12)}<path d="M96 80q5 5 10 0" stroke="${P}" stroke-width="3.500" fill="none" stroke-linecap="round"/></g>`),
  // uma boca se fechando no escuro
  buuuuuh: arte(P, `<rect y="-40" width="200" height="54" fill="${R}"/><rect y="136" width="200" height="54" fill="${R}"/>${[0, 50, 100, 150].map((x) => `<path d="M${x + 3} 10h44v16q-4 18-22 24-18-6-22-24z" fill="${B}"/><path d="M${x + 3} 140h44v-16q-4-18-22-24-18 6-22 24z" fill="${B}"/>`).join('')}${olhos(100, 75, 17, B, 1.5)}`),
  // a gata pegando uma bolinha da fila
  'toc-da-gata': arte(Y, `<path d="M-10 128h220" stroke="${B}" stroke-width="46"/>${[[10, R], [46, V], [82, A], [118, R], [154, C], [190, V]].map(([x, c]) => `<circle cx="${x}" cy="128" r="15.500" fill="${c}"/>`).join('')}<g transform="translate(118 64) scale(1.15)"><g stroke="${P}" stroke-linecap="round" stroke-linejoin="round"><path d="M-14 20C-32 34-45 20-41 3" fill="none" stroke-width="9"/><path d="M-24.500-14-23.600-38-6-27zM24.500-14 23.600-38 6-27z" fill="${P}" stroke-width="7"/><path d="M22.500 3 40-11M5.500-22 24.600-33" stroke-width="12"/></g><circle r="31" fill="${P}"/><ellipse cx="-7" cy="-4" rx="4.600" ry="8" fill="${B}"/><ellipse cx="14" cy="-4" rx="4.600" ry="8" fill="${B}"/><circle cx="41" cy="-29" r="13.500" fill="${R}"/><circle cx="43" cy="-14" r="6" fill="${P}"/><circle cx="27" cy="-37" r="6" fill="${P}"/></g>`),
  // pulando de bloco em bloco, na batida
  tuntum: arte('#0f0b1e', `${q(-6, 104, 52, 60, V, 12)}${q(50, 104, 46, 60, Y, 12)}${q(150, 82, 56, 80, C, 12)}<g transform="rotate(10 112 52)"><path d="M84 80V52a28 28 0 0 1 56 0v28q0 6-6 6H90q-6 0-6-6z" fill="${R}"/>${olhos(113, 56, 10)}</g>`),
  // cores descendo nas colunas até a linha
  escala: arte('#0f0b1e', `${[0, 1, 2, 3, 4].map((i) => q(i * 40 + 2, -10, 36, 170, '#1d1635', 0)).join('')}${q(4, 66, 32, 46, '#ff2e7e', 10)}${q(44, 36, 32, 46, '#ffc629', 10)}${q(84, 66, 32, 46, '#5ce1ff', 10)}${q(124, 66, 32, 46, '#3dff8f', 10)}${q(164, -12, 32, 74, '#be78ff', 10)}${olhos(20, 90, 7, P, .9)}${olhos(60, 60, 7, P, .9)}${olhos(100, 90, 7, P, .9)}${olhos(140, 90, 7, P, .9)}${olhos(180, 40, 7, P, .9)}${q(0, 118, 200, 5, B, 2)}`),
  // a peça caindo na tecla preta
  pianinho: arte('#0f0b1e', `${[0, 1, 2, 3].map((i) => q(i * 50 + 2, 70, 46, 90, i === 3 ? '#5ce1ff' : B, 10)).join('')}${q(34, 60, 32, 54, '#0f0b1e', 8)}${q(84, 60, 32, 54, '#ff2e7e', 8)}${q(82, 8, 36, 46, '#ff2e7e', 11)}${olhos(100, 31, 8)}${q(152, -14, 46, 48, '#5ce1ff', 12)}${olhos(175, 12, 9)}`),
};
export const capaEasy = (url) => CAPAS_EASY[url.replace(/^\/jogos\//, '').replace(/[/?].*$/, '')];
