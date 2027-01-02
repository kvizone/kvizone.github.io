// Avatar da PRISMO: pessoinha e bichinho no MESMO corpo do Plushover. Roupa feita uma vez serve em todos.
import { ELENCO, ALTURA_CHAO } from './bonecos.js?v=12';
import { THREE, toon, pelo, malha, casca, tinta, oval, linhaCurva, tubo, bola, par, pinta, assar, matContorno, traco, costura, esferaP } from './base.js?v=12';

import { BLUSAS, CALCAS, SAPATOS, CHAPEUS, BOLSAS, MAOS, INICIAL, ENCAIXES, gordura, PERNA, vesteTronco, vesteBraco, vesteQuadril, vestePerna, pecaSolta } from './roupas.js?v=2';
export { ENCAIXES, INICIAL };

// o Ursinho da máquina, no corpo de todo mundo
ELENCO.urso = { nome: 'Ursinho', fundo: '#ffb3c7', cor: 0xc98a4b, unha: 0xf6dcb0,
  cabeca(g, h) { par((s) => { bola(g, 0xc98a4b, [s * 0.168, 0.285, -0.02], [0.08, 0.08, 0.034], 0.024); bola(g, 0xf6dcb0, [s * 0.168, 0.285, 0.006], [0.048, 0.048, 0.014], 0); });
    h.add(casca((x, w, hh) => { const cy = hh * 0.5; oval(x, 256, cy + 62, 76, 55, '#f6dcb0'); par((s) => { oval(x, 256 + s * 84, cy, 21, 26, tinta); oval(x, 256 + s * 84 + 7, cy - 9, 8, 8, '#fff'); oval(x, 256 + s * 128, cy + 42, 24, 13, 'rgba(255,111,154,.75)'); }); oval(x, 256, cy + 38, 26, 18, tinta); oval(x, 248, cy + 32, 8, 5, 'rgba(255,255,255,.7)'); linhaCurva(x, [[256, cy + 54], [256, cy + 74]], 7); linhaCurva(x, [[226, cy + 78], [241, cy + 92], [256, cy + 74]], 7); linhaCurva(x, [[256, cy + 74], [271, cy + 92], [286, cy + 78]], 7); }));
    const n = casca((x, w, hh) => costura(x, [[256, 60], [256, 200], [256, hh - 50]], '#a56c35')); n.rotation.y = Math.PI; h.add(n); },
  rabo: (g) => bola(g, 0xc98a4b, [0, -0.215, -0.165], [0.042, 0.042, 0.04], 0.016) };

export const PELES = ['#fde3d2', '#f8cfae', '#e9b48a', '#d1935f', '#b0713f', '#8c5130', '#6b3b25', '#4f2b1d'];
export const CORES = [['Preto', '#2b2530'], ['Castanho-escuro', '#4f3021'], ['Castanho', '#87502c'], ['Ruivo', '#d2592a'], ['Loiro', '#f3c45a'], ['Grisalho', '#c9c6d2'], ['Rosa', '#ff7fb0'], ['Roxo', '#8f6bff'], ['Azul', '#3f7bf0'], ['Verde', '#3fbf74']];
export const BICHOS = Object.keys(ELENCO).map((id) => [id, ELENCO[id].nome]);
export const PADRAO = { tipo: 'pessoa', pele: 2, cabelo: 'franja', cor: 1, bicho: 'gata', veste: { ...INICIAL } };
const P = [0, 0.125, 0], R = [0.235, 0.2, 0.2], G = Math.PI / 180;
const sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const hex = (c) => new THREE.Color(c).getHex();

// contorno do cabelo: fica sempre atrás das outras peças, para só desenhar a beirada de fora
const linhaCab = new THREE.MeshBasicMaterial({ color: 0x241a2e, side: THREE.BackSide, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: 60000 });

// ---------- cabelo ----------
// Casca em volta da cabeça. fim(f): até que ângulo ela desce (0 = topo, 90 = meio); cai(f): quanto continua caindo reto; g(f, a): grossura.
// f é a direção em graus: 0 = rosto, 90 = lados, 180 = nuca.
function concha(g, cor, { fim, cai = () => 0, grosso = () => 0.12, abre = 0 }) {
  const NA = 144, NT = 44, NL = 5, L = NT + NL + 1, pos = [], ind = [];
  for (let i = 0; i <= NA; i++) { const fi = i / NA * 360 - 180, sx = Math.sin(fi * G), cz = Math.cos(fi * G), F = fim(fi), q = cai(fi), A = q > 0.001 ? Math.min(F, 96) : F, tot = A * G * 0.2 + q;
    const ponto = (a, r, y = 0, ab = 0) => { const s = Math.sin(a * G) * (r + ab); pos.push(P[0] + R[0] * sx * s, P[1] + R[1] * Math.cos(a * G) * r - y, P[2] + R[2] * cz * s); };
    for (let j = 0; j <= NT; j++) { const d = tot * j / NT, a = Math.min(A, d / 0.2 / G), y = Math.max(0, d - A * G * 0.2); ponto(a, 1 + grosso(fi, a, y), y, q ? abre * y / 0.3 : 0); }
    const gf = grosso(fi, A, q); for (let k = 1; k <= NL; k++) { const u = k / NL * Math.PI / 2; const r = k === NL ? 0.95 : 1 + gf * Math.cos(u); if (q > 0.001) ponto(A, r, q + 0.012 * Math.sin(u), abre * q / 0.3); else ponto(A + gf * 26 * Math.sin(u), r); } }
  for (let i = 0; i < NA; i++) for (let j = 0; j < L - 1; j++) { const a = i * L + j, b = a + L; ind.push(a, a + 1, b, b, a + 1, b + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(ind); geo.computeVertexNormals();
  const N = geo.attributes.normal, v = new THREE.Vector3(), w = new THREE.Vector3(); for (let j = 0; j < L; j++) { v.fromBufferAttribute(N, j).add(w.fromBufferAttribute(N, NA * L + j)).normalize(); N.setXYZ(j, v.x, v.y, v.z); N.setXYZ(NA * L + j, v.x, v.y, v.z); }
  for (let i = 0; i <= NA; i++) N.setXYZ(i * L, 0, 1, 0);
  g.add(new THREE.Mesh(geo, pelo(cor)));
  const fora = geo.clone(), FP = fora.attributes.position; for (let i = 0; i < FP.count; i++) FP.setXYZ(i, FP.getX(i) + N.getX(i) * 0.02, FP.getY(i) + N.getY(i) * 0.02, FP.getZ(i) + N.getZ(i) * 0.02); g.add(new THREE.Mesh(fora, linhaCab));
  g.add(new THREE.Mesh(geo, toon(new THREE.Color(cor).multiplyScalar(0.6).getHex(), { side: THREE.BackSide })));
}
const ab = Math.abs, mecha = (fi, n, k) => k * ab(Math.sin(fi * G * n / 2)) ** 0.7;   // pontas arredondadas da franja
const onda = (fi, n, k) => k * Math.cos(fi * G * n);
const justo = (f) => (c) => (fi, a, y) => (c && a < 74 ? 0.03 : f(fi, a, y));        // com chapéu, o cabelo de cima encolhe
const preso = { fim: (f) => 56 + 32 * sm(25, 75, ab(f)) + 24 * sm(95, 150, ab(f)), grosso: justo((f) => 0.085 + onda(f, 18, 0.007)) };
const elastico = (g, p, r, rot = [0, 0, 0]) => { const t = malha(new THREE.TorusGeometry(r, 0.024, 8, 24), pelo(0xf8135b), p, [1, 1, 1], 0); t.rotation.set(...rot); g.add(t); };
const fios = (g, cor, lista, r0, r1) => { for (const p of lista) tubo(g, cor, p, r0, r1, 0.014); };
const mola = (x, y, z, h, r = 0.02, n = 2.6) => Array.from({ length: 22 }, (_, i) => { const u = i / 21, t = u * n * Math.PI * 2; return [x + Math.cos(t) * r, y - h * u, z + Math.sin(t) * r]; });
// feito(g, cor, chapeu): "chapeu" avisa que tem algo na cabeça, e aí some o que fica no topo
export const CABELOS = {
  curto: { nome: 'Curto', faz: (g, c, h) => { concha(g, c, { fim: (f) => 60 + mecha(f + 8, 11, 11) * (1 - sm(50, 70, ab(f))) + 8 * Math.sin(f * G) * (1 - sm(40, 70, ab(f))) + 24 * sm(50, 80, ab(f)) + 32 * sm(95, 150, ab(f)), grosso: justo((f, a) => 0.13 + onda(f, 11, 0.012) * sm(20, 60, a))(h) }); } },
  franja: { nome: 'Chanel', faz: (g, c, h) => concha(g, c, { fim: (f) => 68 + mecha(f, 14, 8) * (1 - sm(44, 56, ab(f))) + 30 * sm(46, 60, ab(f)), cai: (f) => 0.115 * sm(50, 64, ab(f)) + 0.02 * sm(100, 160, ab(f)), grosso: justo((f, a) => 0.13 + onda(f, 14, 0.008) * sm(20, 60, a))(h), abre: 0.1 }) },
  longo: { nome: 'Longo', faz: (g, c, h) => concha(g, c, { fim: (f) => 48 + 34 * sm(0, 46, ab(f)) + 16 * sm(46, 60, ab(f)), cai: (f) => 0.25 * sm(48, 66, ab(f)) + 0.05 * sm(100, 150, ab(f)), grosso: justo((f, a) => 0.12 + onda(f, 16, 0.008) * sm(20, 60, a) - 0.05 * Math.exp(-((f / 7) ** 2)) * sm(4, 20, a))(h), abre: 0.05 }) },
  black: { nome: 'Black power', faz: (g, c, h) => concha(g, c, { fim: (f) => 60 + 32 * sm(35, 78, ab(f)) + 30 * sm(95, 150, ab(f)), grosso: (f, a) => { const d = [R[0] * Math.sin(a * G) * Math.sin(f * G), R[1] * Math.cos(a * G), R[2] * Math.sin(a * G) * Math.cos(f * G)], cy = 0.06, cz = -0.03, q = d[0] ** 2 + d[1] ** 2 + d[2] ** 2, m = d[1] * cy + d[2] * cz, r = (m + Math.sqrt(m * m - q * (cy * cy + cz * cz - 0.3 ** 2))) / q; if (h) return 0.03 + (r - 1.03) * sm(62, 80, a); return r - 1 + 0.03 * Math.cos(f * G * 10) * Math.cos(a * G * 10) * sm(8, 30, a); } }) },
  cachos: { nome: 'Cacheado', faz: (g, c, h) => concha(g, c, { fim: (f) => 60 + mecha(f, 9, 13) * (1 - sm(36, 50, ab(f))) + 36 * sm(40, 62, ab(f)), cai: (f) => (0.12 + 0.02 * Math.cos(f * G * 9)) * sm(44, 66, ab(f)) + 0.05 * sm(100, 160, ab(f)), grosso: (f, a, y) => (h && a < 74 ? 0.03 : 0.2 + 0.05 * Math.cos(f * G * 9) * sm(15, 55, a) + 0.045 * Math.cos(a * G * 9 + y * 85) * sm(20, 50, a) * sm(30, 60, ab(f)) + 0.05 * sm(0, 0.1, y)) }) },
  dreads: { nome: 'Dreads', faz: (g, c, h) => { concha(g, c, { ...preso, grosso: justo((f, a) => 0.11 + onda(f, 15, 0.02) * sm(15, 50, a))(h) });
    fios(g, c, [76, 96, 116, 136, 156, 172, 188, 204, 224, 244, 264, 284].map((f, i) => { const x = Math.sin(f * G), z = Math.cos(f * G), q = (i % 2) * 0.035; return [[x * 0.23, 0.2, z * 0.195], [x * 0.277, 0.1, z * 0.235], [x * 0.285, -0.02, z * 0.245], [x * 0.283, -0.13 - q, z * 0.25]]; }), 0.029, 0.024);
    } },
  coque: { nome: 'Coque', faz: (g, c, h) => { concha(g, c, { ...preso, grosso: preso.grosso(h) }); if (!h) { bola(g, c, [0, 0.415, -0.03], [0.105, 0.09, 0.1], 0.022); elastico(g, [0, 0.345, -0.03], 0.066, [Math.PI / 2, 0, 0]); } } },
  chiquinha: { nome: 'Chiquinha', faz: (g, c, h) => { concha(g, c, { fim: (f) => 50 + 30 * sm(0, 50, ab(f)) + 8 * sm(50, 80, ab(f)) + 20 * sm(95, 150, ab(f)), grosso: justo((f, a) => 0.095 - 0.045 * Math.exp(-((f / 7) ** 2)) * sm(4, 20, a))(h) }); const y = h ? -0.085 : 0; par((s) => { tubo(g, c, [[s * 0.24, 0.215 + y, -0.03], [s * 0.335, 0.235 + y, -0.03], [s * 0.375, 0.13 + y, -0.02], [s * 0.35, y, 0]], 0.066, 0.026, 0.018); elastico(g, [s * 0.262, 0.222 + y, -0.03], 0.055, [0, Math.PI / 2, s * 0.2]); }); } },
  rabo: { nome: 'Rabo de cavalo', faz: (g, c, h) => { concha(g, c, { ...preso, grosso: preso.grosso(h) }); const p = h ? [[0.03, 0.14, -0.2], [0.1, 0.13, -0.29], [0.2, 0.0, -0.28], [0.24, -0.14, -0.22]] : [[0.05, 0.31, -0.1], [0.15, 0.41, -0.15], [0.29, 0.34, -0.16], [0.335, 0.17, -0.13], [0.3, 0.03, -0.1]]; tubo(g, c, p, 0.075, 0.028, 0.018); if (!h) elastico(g, [0.075, 0.335, -0.112], 0.064, [Math.PI / 2, 0.2, -0.7]); } },
  trancas: { nome: 'Tranças', faz: (g, c, h) => { concha(g, c, { fim: (f) => 50 + 32 * sm(0, 50, ab(f)) + 10 * sm(50, 80, ab(f)) + 20 * sm(95, 150, ab(f)), grosso: justo((f, a) => 0.1 - 0.05 * Math.exp(-((f / 7) ** 2)) * sm(4, 20, a))(h) }); par((s) => { for (let i = 0; i < 4; i++) bola(g, c, [s * (0.262 - i * 0.008), 0.03 - i * 0.05, 0.035 + i * 0.022], [0.05 - i * 0.004, 0.038, 0.044 - i * 0.003], 0.015, [0, 0, s * (i % 2 ? 0.4 : -0.4)]); elastico(g, [s * 0.234, -0.157, 0.114], 0.026, [Math.PI / 2, 0, 0]); bola(g, c, [s * 0.232, -0.186, 0.118], [0.03, 0.034, 0.028], 0.014); }); } },
  raspado: { nome: 'Raspado', faz: (g, c, h, pele) => concha(g, new THREE.Color(c).lerp(new THREE.Color(pele), 0.28).getHex(), { fim: (f) => 58 + 30 * sm(38, 62, ab(f)) + 28 * sm(95, 150, ab(f)), grosso: () => 0.04 }) },
  careca: { nome: 'Careca', faz: () => {} },
};

// ---------- carinha da pessoa (a do Pamonha) ----------
function rostoPessoa(g, h, pele, corCab, humor) {
  const esc = new THREE.Color(pele).getHSL({}).l < 0.3, fio = '#' + new THREE.Color(corCab).multiplyScalar(0.7).getHexString();
  h.add(casca((x, w, hh) => { const cy = hh * 0.55; par((s) => { const cx = 256 + s * 74;
    if (humor === 'pisca') linhaCurva(x, [[cx - 24, cy + 2], [cx, cy + 16], [cx + 24, cy + 2]], 10);
    else if (humor === 'alegre') linhaCurva(x, [[cx - 27, cy + 12], [cx, cy - 30], [cx + 27, cy + 12]], 11);
    else { if (esc) oval(x, cx, cy, 25, 32, 'rgba(255,240,225,.6)'); oval(x, cx, cy, 21, 28, tinta); oval(x, cx + 7, cy - 10, 8, 9, '#fff'); oval(x, cx - 7, cy + 12, 4, 5, 'rgba(255,255,255,.8)'); }
    linhaCurva(x, [[cx - 22, cy - 46 + (s > 0 ? 0 : 3)], [cx, cy - 56], [cx + 22, cy - 46 + (s > 0 ? 3 : 0)]], 9, esc ? '#1d1210' : fio); oval(x, 256 + s * 130, cy + 42, 27, 14, esc ? 'rgba(255,90,120,.5)' : 'rgba(255,90,130,.55)'); });
    oval(x, 256, cy + 24, 9, 6, new THREE.Color(pele).multiplyScalar(0.72).getStyle());
    const l = humor === 'alegre' ? 40 : 30, y = cy + 48, b = new Path2D(); b.moveTo(256 - l, y); b.quadraticCurveTo(256, y + 8, 256 + l, y); b.quadraticCurveTo(256 + l * 0.75, y + l * 1.1, 256, y + l * 1.1); b.quadraticCurveTo(256 - l * 0.75, y + l * 1.1, 256 - l, y); b.closePath(); x.fillStyle = '#f8135b'; x.fill(b); x.lineWidth = 7; x.strokeStyle = tinta; x.stroke(b); }));
}

// ---------- montar ----------
const dispor = (o) => o.traverse((m) => { if (m.isMesh && m.geometry !== esferaP) { m.geometry.dispose(); m.material.map?.dispose(); } });
const COBRE_ORELHA = ['franja', 'longo', 'cachos', 'dreads'], ATRAS = { longo: 0.055, dreads: 0.06, cachos: 0.05, franja: 0.02, rabo: 0.02 };
const FONE = { black: [0.318, 0.5], cachos: [0.3, 0.395], dreads: [0.3, 0.375], careca: [0.245, 0.345], raspado: [0.25, 0.35] };
// cabeça diferente pede chapéu em outro lugar: [altura, para trás, inclinação, tamanho]
const ENCAIXE = { quiabo: [0.15, -0.1, -0.12, 0.72], urso: [0.01, 0, 0, 1], pacoca: [0.05, -0.025, -0.1, 1], madame: [0.0, 0, 0, 1], pitu: [0.0, 0, 0, 1] };
export function criarAvatar(look, { soCabeca = false, escala = 2.15 } = {}) {
  const gente = look.tipo === 'pessoa', E = gente ? null : ELENCO[look.bicho], V = { ...INICIAL, ...look.veste }, CH = CHAPEUS[V.chapeu], cobre = !!CH && !CH.fone;
  const pele = gente ? hex(PELES[look.pele]) : E.pele ?? E.cor, mao = gente ? pele : E.mao ?? pele, pe = gente ? pele : (E.pele ? E.pele : E.pe ?? E.cor), corCab = hex(CORES[look.cor][1]), B = BLUSAS[V.blusa], C = CALCAS[V.calca], S = SAPATOS[V.sapato], M = MAOS[V.mao], k = gordura(V);
  const parte = (faz, piv) => { const g = new THREE.Group(); faz(g); const m = assar(g), p = new THREE.Group(); m.position.set(-piv[0], -piv[1], -piv[2]); p.position.set(...piv); p.add(m); return p; };
  const cabeca = (humor) => (g) => { const h = bola(g, pele, P, R, 0.028);
    if (gente) { if (!COBRE_ORELHA.includes(look.cabelo)) par((s) => bola(g, pele, [s * 0.238, 0.095, 0.0], [0.034, 0.044, 0.03], 0.018)); rostoPessoa(g, h, pele, look.cabelo === 'careca' ? 0x4f3021 : corCab, humor); CABELOS[look.cabelo].faz(g, corCab, cobre, pele); }
    else { E.cabeca(g, h); if (!CH) E.topo?.(g); }
    if (CH) { const q = new THREE.Group(), a = !gente && !CH.fone && (look.bicho === 'quiabo' && CH.pousa ? [0.035, -0.055, -0.08, 0.8] : ENCAIXE[look.bicho]); if (a) { q.position.set(0, a[0] + 0.225 * (1 - a[3]), a[1]); q.rotation.x = a[2]; q.scale.setScalar(a[3]); } const f = (gente && FONE[look.cabelo]) || [0.265, gente ? 0.372 : 0.345]; CH.faz(q, { x: f[0], y: f[1] }); g.add(q); } };
  const cab = parte(cabeca(''), [0, -0.01, 0]), caras = { '': cab.children[0] }; let cara = '';
  const rosto = (h) => { if (!gente) h = ''; if (h === cara) return; caras[h] ??= parte(cabeca(h), [0, -0.01, 0]).children[0]; cab.remove(caras[cara]); cab.add(caras[h]); cara = h; };
  const corpo = new THREE.Group(); corpo.add(cab); const b = { cab, corpo, rosto, gente, look, base: (ALTURA_CHAO + PERNA) * escala, pernas: [], bracos: [], pose: null }, pose = M && ['longo', 'cachos', 'dreads', 'trancas'].includes(gente && look.cabelo) ? [M.pose[0] - 0.3, M.pose[1] + 0.3] : M?.pose; b.pose = pose;
  if (!soCabeca) {
    const bolsa = BOLSAS[V.bolsa];
    b.tronco = parte((g) => { vesteTronco(g, B); vesteQuadril(g, C, k); if (bolsa && !bolsa.lado) bolsa.faz(g, { k, rec: gente ? ATRAS[look.cabelo] || 0 : 0 }); }, [0, 0, 0]);
    b.atras = parte((g) => { E?.rabo?.(g); }, [0, -0.15, -0.1]);
    b.pernas = [-1, 1].map((s) => parte((g) => { bola(g, pele, [s * 0.083, -0.283, 0.002], [0.056, 0.08, 0.058], 0.016); if (S.pe) { bola(g, pe, [s * 0.082, -0.294 - PERNA, 0.03], [0.06, 0.032, 0.08], 0.016); } vestePerna(g, C, s); C.lado?.(g, s); const q = new THREE.Group(); q.position.y = -PERNA; g.add(q); S.faz(q, s); }, [s * 0.075, -0.19, 0]));
    b.bracos = [-1, 1].map((s) => { const p = parte((g) => { bola(g, pele, [s * 0.18, -0.12, 0.01], [0.048, 0.08, 0.048], 0.02, [0, 0, s * 0.35]); vesteBraco(g, B, s); bola(g, mao, [s * 0.208, -0.188, 0.015], [0.042, 0.042, 0.042], 0.016); if (s < 0 && bolsa?.lado) bolsa.faz(g); }, [s * 0.15, -0.06, 0]);
      if (s > 0 && M) { const t = new THREE.Group(); M.faz(t); const a = assar(t), q = new THREE.Group(); q.add(a); q.position.set(0.058, -0.128, 0.015); q.quaternion.setFromEuler(new THREE.Euler(pose[0], 0, pose[1])).invert(); p.add(q); b.item = q; } if (s > 0 && M) p.rotation.set(pose[0], 0, pose[1]); return p; });
    corpo.add(b.tronco, b.atras, ...b.pernas, ...b.bracos);
  }
  corpo.scale.setScalar(escala); b.giro = new THREE.Group(); b.giro.add(corpo); b.giro.position.y = b.base; b.raiz = new THREE.Group(); b.raiz.add(b.giro);
  b.solta = () => { b.raiz.removeFromParent(); dispor(b.raiz); for (const c of Object.values(caras)) dispor(c); }; return b;
}
export function pecaMini(lugar, id) { if (lugar === 'blusa' || lugar === 'calca') { const b = criarAvatar({ ...PADRAO, cabelo: 'careca', pele: 3, veste: { ...INICIAL, blusa: lugar === 'calca' ? 'arcoiris' : id, ...(lugar === 'calca' ? { calca: id, sapato: 'social' } : { calca: 'jeans' }) } }); b.raiz.solta = b.solta; return b.raiz; } const m = assar(pecaSolta(lugar, id)), g = new THREE.Group(); g.add(m); g.solta = () => { g.removeFromParent(); dispor(g); }; return g; }

// ---------- movimento ----------
// Enquanto a pessoa escolhe, o avatar só respira e pisca, para não cansar quem testa muita roupa.
// A festinha (roda, pula e comemora) acontece só quando ela salva.
export function vida(calmo) {
  let t0 = -1, t = 0, pisca = 2.4; const DUR = 2.6;
  return { festa() { if (!calmo) t0 = t; },
    passo(b, dt) { t += dt; const s = Math.sin, g = b.giro; if (calmo) return; if (t0 >= 0 && t - t0 > DUR) t0 = -1;
      const k = Math.min(1, 13 * dt), u = t0 < 0 ? -1 : t - t0, r = s(t * 2.3) * 0.04; let alto = 0, am = s(t * 2.3) * 0.012, gira = 0, rc = s(t * 1.15) * 0.05, e = [0, 0.05 + r], d = e, humor = '';
      if (u >= 0) { humor = 'alegre'; if (u < 0.8) { const q = u / 0.8; gira = (1 - (1 - q) ** 3) * Math.PI * 2; alto = s(q * Math.PI) * 0.2; e = d = [0, 1]; }
        else { const q = ((u - 0.8) / 0.6) % 1, h = s(q * Math.PI), fim = Math.min(1, (DUR - u) * 4); alto = h * 0.17 * fim; am = (q < 0.12 || q > 0.88 ? 0.09 : -0.04) * fim; e = d = [0, (1.9 + h * 0.6) * fim]; rc = s(u * 10) * 0.08 * fim; } }
      else if (t > pisca) { humor = 'pisca'; if (t > pisca + 0.13) pisca = t + 2.2 + (t * 7 % 1) * 2.4; } b.rosto(humor);
      g.position.y = b.base * (1 - Math.max(0, am) * 0.4) + alto; g.scale.set(1 + am * 0.6, 1 - am, 1 + am * 0.6); g.rotation.y = gira; g.rotation.z = s(t * 1.15) * 0.018;
      const poe = (p, v, l) => { p.rotation.x += (v[0] - p.rotation.x) * k; p.rotation.z += (l * v[1] - p.rotation.z) * k; }; if (b.bracos.length) { if (b.pose) d = [b.pose[0] + s(t * 2.3) * 0.03, b.pose[1] + (d[1] - 0.05) * 0.12]; poe(b.bracos[0], e, -1); poe(b.bracos[1], d, 1); }
      b.cab.rotation.z += (rc - b.cab.rotation.z) * k; if (b.atras) b.atras.rotation.y = s(t * 3) * 0.16; } };
}
export function cenario(tela, fov = 24) {
  const rend = new THREE.WebGLRenderer({ canvas: tela, antialias: true, alpha: true, preserveDrawingBuffer: true }); const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(fov, 1, 0.1, 60), luz = new THREE.DirectionalLight(0xffffff, Math.PI); luz.position.set(-4.2, 6.2, 6.6); cena.add(luz); return { rend, cena, cam, THREE };
}

// miniatura: blusa e calça aparecem vestidas no corpo; sapato, chapéu, bolsa e item de mão aparecem sozinhos
export function enquadra(cam, g, lugar, prop, id) { const por = (x, y, z, H) => { const d = H / 2 / Math.tan(cam.fov * Math.PI / 360); cam.aspect = prop; cam.near = 0.02; cam.position.set(x, y + d * 0.1, z + d); cam.lookAt(x, y, z); cam.updateProjectionMatrix(); };
  if (lugar === 'blusa') return por(0, 0.66, 0, 0.98); if (lugar === 'calca') return por(0, 0.34, 0, 1.0);
  g.rotation.y = lugar === 'bolsa' ? (id === 'mochila' || id === 'gatinha' ? 2.7 : 0.2) : lugar === 'sapato' ? -0.45 : 0; g.updateMatrixWorld(true); const c = new THREE.Box3().setFromObject(g), m = c.getCenter(new THREE.Vector3()), t = c.getSize(new THREE.Vector3()); const H = Math.max(t.y, t.x / prop) * (lugar === 'sapato' ? 1.06 : 1.2), d = H / 2 / Math.tan(cam.fov * Math.PI / 360) + t.z / 2; cam.aspect = prop; cam.near = 0.02; cam.position.set(m.x, m.y + d * 0.13, m.z + d); cam.lookAt(m); cam.updateProjectionMatrix(); }
