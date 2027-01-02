// Ferramentas de desenho 3D da PRISMO (as mesmas da máquina de bichinhos).
import * as TRES from 'three';

// Cópia do Plushover com curvas mais lisas: aqui é um boneco só, grande na tela.
const no = Math.min, THREE = { ...TRES,
  SphereGeometry: class extends TRES.SphereGeometry { constructor(r, w = 16, h = 10, a, b, c, d) { super(r, Math.max(w, 40), Math.max(h, 26), a, b, c, d); } },
  CylinderGeometry: class extends TRES.CylinderGeometry { constructor(a, b, h, s = 16, ...q) { super(a, b, h, Math.max(s, 40), ...q); } },
  ConeGeometry: class extends TRES.ConeGeometry { constructor(r, h, s = 12, ...q) { super(r, h, Math.max(s, 32), ...q); } },
  LatheGeometry: class extends TRES.LatheGeometry { constructor(p, s = 12, ...q) { super(p, no(s, 30), ...q); } },
  TorusGeometry: class extends TRES.TorusGeometry { constructor(R, r, a = 6, b = 20, ...q) { super(R, r, Math.max(a, 12), Math.max(b, 40), ...q); } },
  CapsuleGeometry: class extends TRES.CapsuleGeometry { constructor(r, l, c = 3, s = 10) { super(r, l, no(c, 4), no(s, 12)); } } };

const K = 0x171614, ROSA = 0xf8135b, AZUL = 0x0134a7, AMARELO = 0xffb11f, CREME = 0xfff6e6;

// ---------- materiais chapados (cor lisa, contorno escuro, 1 tom de sombra) ----------
// Massinha de brinquedo: cor da marca, luz macia e um brilho de leve na borda.
const cacheMat = new Map();
// Luz de desenho: cor cheia, um meio-tom suave, sombra que puxa para uma cor mais viva (e não para o cinza),
// e, nas pelúcias, um fio de luz na beirada que separa a personagem do fundo.
// modo 'v': o brilho e o fio de luz vêm guardados em cada ponto, então peças de acabamentos diferentes viram um desenho só
const borda = (m, brilho = 0, fio = 0, v = false) => { const BR = v ? 'vAcaba.x' : brilho.toFixed(2); m.onBeforeCompile = (sh) => { if (v) { sh.vertexShader = 'attribute vec2 acaba; varying vec2 vAcaba;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vAcaba = acaba;'); sh.fragmentShader = 'varying vec2 vAcaba;\n' + sh.fragmentShader; } sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `
  vec3 base2 = max(diffuseColor.rgb, vec3(0.004)); vec3 rz = reflectedLight.directDiffuse / base2; float kk = max(rz.r, max(rz.g, rz.b)); vec3 nn = normalize(normal), vv = normalize(vViewPosition);
  float lz = smoothstep(0.19, 0.37, kk), mz = smoothstep(0.40, 0.56, kk); vec3 som = max(base2 * sqrt(sqrt(base2)) * vec3(0.80, 0.68, 0.94), base2 * 0.5);
  outgoingLight = mix(som, base2 * mix(vec3(0.93, 0.90, 0.96), vec3(1.0), mz), lz) + totalEmissiveRadiance;
  ${fio || v ? `float fr = 1.0 - abs(dot(nn, vv)), fz = smoothstep(0.52, 0.60, fr) * smoothstep(0.30, 0.42, dot(nn, normalize(vec3(0.72, 0.62, -0.30)))); outgoingLight = mix(outgoingLight, outgoingLight * 1.22 + vec3(0.055, 0.060, 0.088), fz * ${v ? '0.85 * vAcaba.y' : '0.85'});` : ''}
  #if NUM_DIR_LIGHTS > 0
  vec3 hh = normalize(directionalLights[0].direction + vv); float ss = dot(nn, hh); outgoingLight = mix(outgoingLight, vec3(1.0), smoothstep(0.984, 0.987, ss) * lz * ${BR});
  #endif
  #include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'cel3' + brilho + fio + v; return m; };
const BRILHO = { liso: 0.85, metal: 0.85 }, ACABA = { pelo: { roughness: 0.8, metalness: 0 }, fosco: { roughness: 0.62, metalness: 0 }, liso: { roughness: 0.28, metalness: 0 }, metal: { roughness: 0.3, metalness: 0.55 }, luz: { roughness: 0.5, metalness: 0, luz: 1 } };
function toon(cor, extra = {}) {
  const jeito = extra.jeito || 'fosco', chave = cor + jeito + (extra.side ?? ''); if (cacheMat.has(chave)) return cacheMat.get(chave);
  const q = ACABA[jeito], m = borda(new THREE.MeshLambertMaterial({ color: cor, side: extra.side ?? THREE.FrontSide }), BRILHO[jeito] || 0, jeito === 'pelo' ? 1 : 0); if (q.luz) { m.emissive.set(cor); m.emissiveIntensity = 0.3; }
  m.userData.jeito = jeito; if (extra.side === undefined) cacheMat.set(chave, m); return m;
}
const comMapa = (t, extra = {}) => borda(new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false }), 0, extra.fio || 0);

const matContorno = new THREE.MeshBasicMaterial({ color: 0x241a2e, side: THREE.BackSide });
// contorno preto grosso (casco invertido), pro 3D conversar com o traço da marca
function contorno(mesh, grossura = 0.035) {
  const c = new THREE.Mesh(mesh.geometry, matContorno);
  mesh.geometry.computeBoundingSphere();
  const r = mesh.geometry.boundingSphere.radius || 1;
  const s = 1 + grossura / r;
  c.scale.set(s, s, s); c.position.copy(mesh.geometry.boundingSphere.center).multiplyScalar(1 - s);
  c.renderOrder = -1; mesh.add(c); return mesh;
}
// contorno: fininho nas personagens e nenhum na pista (lá quem separa as formas é a luz)
const traco = { v: 1, auto: 0 };
function malha(geo, mat, pos = [0, 0, 0], esc = [1, 1, 1], linha = 0.03) {
  linha *= traco.v;
  const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.scale.set(...esc);
  if (linha) contorno(m, linha / Math.max(...esc));
  return m;
}
function caixaArred(l, a, p, r = 0.08, seg = 3) {
  r = Math.min(r, l / 2 - 0.001, a / 2 - 0.001, p / 2 - 0.001); seg = r <= 0.31 ? 1 : Math.min(seg, 2); const n = seg * 2 + 1, g = new THREE.BoxGeometry(1, 1, 1, n, n, n), P = g.attributes.position, N = g.attributes.normal, v = new THREE.Vector3(), q = 0.5 / n, c = [l / 2 - r, a / 2 - r, p / 2 - r], ao = new Float32Array(P.count);
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const s = [Math.sign(v.x), Math.sign(v.y), Math.sign(v.z)]; v.x -= s[0] * q; v.y -= s[1] * q; v.z -= s[2] * q; v.normalize(); N.setXYZ(i, v.x, v.y, v.z); const y = c[1] * s[1] + v.y * r; P.setXYZ(i, c[0] * s[0] + v.x * r, y, c[2] * s[2] + v.z * r); const k = Math.min(1, Math.max(0, y / a + 0.5)); ao[i] = 1; }
  g.setAttribute('ao', new THREE.BufferAttribute(ao, 1)); return g;   // ao: mais escuro embaixo, para dar peso
}
const esfera = new THREE.SphereGeometry(1, 16, 10);
const esferaB = new THREE.SphereGeometry(1, 12, 8), esferaF = new THREE.SphereGeometry(1, 28, 18), esferaP = new THREE.SphereGeometry(1, 10, 7);

// ---------- pelúcias ----------
// Cada uma tem uns 0,55 de altura, com o centro no meio do corpo.
// As carinhas são desenhadas em 2D (no traço dos jogos) e coladas numa "casca" na frente da cabeça.
function casca(desenho, larg = 2.0, alt = 1.7, tam = 512) {
  const c = document.createElement('canvas'); const h = Math.round(tam * alt / larg), k = 1.6; c.width = Math.round(tam * k); c.height = Math.round(h * k);
  const x = c.getContext('2d'); x.scale(k, k); x.lineCap = x.lineJoin = 'round';
  desenho(x, tam, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const g = new THREE.SphereGeometry(1.012, 10, 8, Math.PI / 2 - larg / 2, larg, Math.PI / 2 - alt / 2, alt);
  const m = new THREE.Mesh(g, comMapa(t, { fio: 1 }));
  m.renderOrder = 2; return m;
}
const tinta = '#171614';
function oval(x, cx, cy, rx, ry, cor, linha = 0) {
  x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  if (cor) { x.fillStyle = cor; x.fill(); }
  if (linha) { x.lineWidth = linha; x.strokeStyle = tinta; x.stroke(); }
}
function linhaCurva(x, pts, w = 9, cor = tinta) {
  x.beginPath(); x.moveTo(...pts[0]);
  if (pts.length === 3) x.quadraticCurveTo(...pts[1], ...pts[2]); else for (const p of pts.slice(1)) x.lineTo(...p);
  x.lineWidth = w; x.strokeStyle = cor; x.stroke();
}
function bigodes(x, cx, cy, cor = tinta, w = 5) {
  for (const s of [-1, 1]) for (const dy of [-10, 10]) linhaCurva(x, [[cx + s * 60, cy + dy * 0.4], [cx + s * 130, cy + dy * 1.6]], w, cor);
}
// afina até "fim" e fecha a ponta redonda (o tubo sozinho termina aberto e parece cortado)
function rabo(g, cor, pts, raio = 0.022, fim = raio * 0.8) { return tubo(g, cor, pts, raio, fim, 0.012); }
function contornoTubo(mesh, curva, raio) {
  const c = new THREE.Mesh(new THREE.TubeGeometry(curva, 36, raio + 0.012 * traco.v, 8), matContorno); c.renderOrder = -1; mesh.add(c);
}
const pelo = (cor) => toon(cor, { jeito: 'pelo' }), bola = (g, cor, pos, esc, linha = 0.022, rot) => { const r = Math.max(...esc), m = malha(r > 0.15 ? esferaF : r < 0.05 ? esferaP : esfera, pelo(cor), pos, esc, linha); if (rot) m.rotation.set(...rot); g.add(m); return m; };
const par = (f) => { for (const s of [-1, 1]) f(s); };
const pinta = (g, pos, esc, f, larg = 1.4, alt = 1.5) => { const c = casca(f, larg, alt); c.scale.set(...esc); c.position.set(...pos); g.add(c); return c; };
const cone = (g, cor, pos, r, a, esc = [1, 1, 1], rot = [0, 0, 0], linha = 0.02) => { const m = malha(new THREE.ConeGeometry(r, a, 18), pelo(cor), pos, esc, linha); m.rotation.set(...rot); g.add(m); return m; };
const olho = (x, cx, cy, r = 20) => { oval(x, cx, cy, r, r * 1.25, tinta); oval(x, cx + r * .32, cy - r * .42, r * .38, r * .38, '#fff'); oval(x, cx - r * .34, cy + r * .5, r * .2, r * .2, 'rgba(255,255,255,.75)'); };
const olhos = (x, cy, dx = 84, r = 20) => par((s) => olho(x, 256 + s * dx, cy, r));
const costura = (x, pts, cor, w = 6) => { x.save(); x.setLineDash([20, 15]); x.lineCap = 'round'; linhaCurva(x, pts, w, cor); x.restore(); };
const rosado = (x, cy, dx = 130, cor = 'rgba(255,90,140,.7)') => par((s) => oval(x, 256 + s * dx, cy, 25, 13, cor));
const sorriso = (x, cy, l = 24, f = 18, cor = tinta) => linhaCurva(x, [[256 - l, cy], [256, cy + f], [256 + l, cy]], 8, cor);
const novo = () => new THREE.Group();
// orelha em triângulo de pontas arredondadas (o cone deixava a ponta fina e esquisita)
const triang = (() => { const q = new THREE.SphereGeometry(1, 14, 12), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 - .62 * Math.pow((y + 1) / 2, 1.15); p.setX(i, p.getX(i) * k * 1.12); p.setZ(i, p.getZ(i) * k); } q.computeVertexNormals(); return q; })();
// tubo que afina, com as pontas fechadas
function tubo(g, cor, pts, r0, r1, linha = 0.013, tampa = cor) {
  const cv = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), N = 36, G8 = 16, faz = (ex) => { const q = new THREE.TubeGeometry(cv, N, 1, G8), p = q.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3(); for (let i = 0; i <= N; i++) { cv.getPointAt(i / N, c); const r = r0 + (r1 - r0) * i / N + ex; for (let j = 0; j <= G8; j++) { const k = i * (G8 + 1) + j; v.fromBufferAttribute(p, k).sub(c).multiplyScalar(r).add(c); p.setXYZ(k, v.x, v.y, v.z); } } q.computeVertexNormals(); return q; };
  const m = new THREE.Mesh(faz(0), toon(cor)), k = new THREE.Mesh(faz(linha * traco.v), matContorno); k.renderOrder = -1; m.add(k); g.add(m);
  bola(g, tampa, pts[pts.length - 1], [r1, r1, r1], linha); return m;
}
const cilios = (x, cy, dx = 84, r = 20) => par((s) => { for (const [a, b] of [[r + 2, -r], [r + 9, -r * .45]]) linhaCurva(x, [[256 + s * (dx + a * .8), cy + b * .8], [256 + s * (dx + a * 1.35), cy + b * 1.35 - 3]], 7); });
const bocaW = (x, cy, l = 34, w = 11) => { linhaCurva(x, [[256 - l * 2, cy + 6], [256 - l, cy + 26], [256, cy]], w); linhaCurva(x, [[256, cy], [256 + l, cy + 26], [256 + l * 2, cy + 6]], w); };

// ---------- juntar peças ----------
// Uma pelúcia tem dezenas de pecinhas (e cada uma com contorno). Desenhar tudo separado pesa no celular.
// Aqui as pecinhas de cor lisa viram uma peça só (cor guardada em cada vértice) e os contornos viram outra.
const matVC = borda(new THREE.MeshLambertMaterial({ vertexColors: true }), 0, 0, true), nM = new THREE.Matrix3(), vP = new THREE.Vector3();
// junta tudo numa malha só, reaproveitando os pontos (cada um é calculado uma vez em vez de várias)
function juntar(lista, inv, cores) {
  let n = 0, t = 0; for (const o of lista) { const g = o.geometry; n += g.attributes.position.count; t += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), cor = cores ? new Float32Array(n * 3) : null, ac = cores ? new Uint8Array(n * 2) : null, ind = n > 65535 ? new Uint32Array(t) : new Uint16Array(t), M4 = new THREE.Matrix4(); let k = 0, q = 0;
  for (const o of lista) { const g = o.geometry, P = g.attributes.position, N = g.attributes.normal, c = P.count, I = g.index?.array, m = I ? I.length : c; M4.multiplyMatrices(inv, o.matrixWorld); nM.getNormalMatrix(M4); const vira = M4.determinant() < 0;
    for (let i = 0; i < c; i++) { vP.fromBufferAttribute(P, i).applyMatrix4(M4); const a = (k + i) * 3; pos[a] = vP.x; pos[a + 1] = vP.y; pos[a + 2] = vP.z; vP.fromBufferAttribute(N, i).applyNormalMatrix(nM); nor[a] = vP.x; nor[a + 1] = vP.y; nor[a + 2] = vP.z; }
    if (cor) { const C = o.material.color, j = o.material.userData.jeito, r = C.r, v = C.g, z = C.b, br = Math.round((BRILHO[j] || 0) * 255), fi = j === 'pelo' ? 255 : 0; for (let i = k; i < k + c; i++) { cor[i * 3] = r; cor[i * 3 + 1] = v; cor[i * 3 + 2] = z; ac[i * 2] = br; ac[i * 2 + 1] = fi; } }
    for (let i = 0; i < m; i += 3) { const a = k + (I ? I[i] : i), d = k + (I ? I[i + 1] : i + 1), e = k + (I ? I[i + 2] : i + 2); ind[q++] = a; ind[q++] = vira ? e : d; ind[q++] = vira ? d : e; } k += c; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setIndex(new THREE.BufferAttribute(ind, 1)); if (cor) { geo.setAttribute('color', new THREE.BufferAttribute(cor, 3)); geo.setAttribute('acaba', new THREE.BufferAttribute(ac, 2, true)); } else geo.deleteAttribute('normal'); geo.computeBoundingSphere();
  const m = new THREE.Mesh(geo, cor ? matVC : matContorno); m.castShadow = m.receiveShadow = !!cor; return m;
}
function assar(grupo) {
  grupo.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(grupo.matrixWorld).invert(), pecas = [], linhas = [], outros = [];
  grupo.traverse((o) => { if (!o.isMesh) return; if (o.material === matContorno) linhas.push(o); else if (o.material.userData.jeito && o.material.side === THREE.FrontSide) pecas.push(o); else outros.push(o); });
  const novo = new THREE.Group(); if (pecas.length) { const m = juntar(pecas, inv, true); novo.add(m);
    if (traco.auto) { const g = new THREE.BufferGeometry(), p = m.geometry.attributes.position.array.slice(), n = m.geometry.attributes.normal.array; for (let i = 0; i < p.length; i++) p[i] += n[i] * traco.auto; g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(m.geometry.index); g.computeBoundingSphere(); novo.add(new THREE.Mesh(g, matContorno)); } }
  if (linhas.length && traco.v) novo.add(juntar(linhas, inv, false));
  for (const m of novo.children) m.matrixAutoUpdate = false;
  const mats = outros.map((o) => new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)); for (const o of [...linhas, ...pecas]) o.removeFromParent();
  outros.forEach((o, i) => { o.removeFromParent(); o.children.length = 0; mats[i].decompose(o.position, o.quaternion, o.scale); o.receiveShadow = !o.material.isMeshBasicMaterial; novo.add(o); }); return novo;
}
// ---------- luz ----------
// sombra leve: mistura de 4 leituras. Como a luz é de desenho (com corte), a borda sai lisa do mesmo jeito
THREE.ShaderChunk.shadowmap_pars_fragment = THREE.ShaderChunk.shadowmap_pars_fragment.replace('shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );', `{ vec2 tx = 1.0 / shadowMapSize, pS = shadowCoord.xy * shadowMapSize - 0.5, fS = fract( pS ), uS = ( floor( pS ) + 0.5 ) * tx; float zS = shadowCoord.z;
  shadow = mix( mix( texture2DCompare( shadowMap, uS, zS ), texture2DCompare( shadowMap, uS + vec2( tx.x, 0.0 ), zS ), fS.x ), mix( texture2DCompare( shadowMap, uS + vec2( 0.0, tx.y ), zS ), texture2DCompare( shadowMap, uS + tx, zS ), fS.x ), fS.y ); }`);
let ambiente = null;
export function luzAmbiente(rend) {   // um estúdio pequeno, só para as peças terem o que refletir
  if (ambiente) return ambiente; const s = new THREE.Scene(), g = new THREE.SphereGeometry(10, 24, 16), P = g.attributes.position, c = new Float32Array(P.count * 3), a = new THREE.Color(0xd9f1ff), b = new THREE.Color(0xffe9cf), q = new THREE.Color(); for (let i = 0; i < P.count; i++) { q.copy(b).lerp(a, Math.max(0, Math.min(1, P.getY(i) / 14 + 0.5))); c.set([q.r * 0.8, q.g * 0.8, q.b * 0.8], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  for (const [x, y, z, l] of [[-4, 7, 3, 4], [5, 6, -4, 3]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(l, l), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 5, 5), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }
  const p = new THREE.PMREMGenerator(rend); ambiente = p.fromScene(s, 0.03).texture; p.dispose(); return ambiente;
}
const DIR = new THREE.Vector3(-0.46, 0.86, 0.2).normalize();
export function iluminar(cena, rend, raio = 15, mapa = 2048) { const DIR = raio < 12 ? new THREE.Vector3(-0.42, 0.62, 0.66).normalize() : new THREE.Vector3(-0.5, 0.8, 0.33).normalize();
  const l = new THREE.DirectionalLight(0xffffff, Math.PI); l.castShadow = true; l.shadow.mapSize.set(mapa, mapa); Object.assign(l.shadow.camera, { left: -raio, right: raio, top: raio, bottom: -raio, near: 1, far: 70 }); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.035; l.shadow.radius = 1.5; cena.add(l, l.target);
  const passo = raio * 2 / mapa; l.segue = (x, y, z) => { x = Math.round(x / passo) * passo; y = Math.round(y / passo) * passo; z = Math.round(z / passo) * passo; l.target.position.set(x, y, z); l.position.copy(l.target.position).addScaledVector(DIR, 34); l.target.updateMatrixWorld(); }; l.segue(0, 0, 0); return l;
}
// peças repetidas (nuvens, estrelas) precisam de material próprio: dividir com as outras fazia a placa de vídeo trocar de programa várias vezes por quadro
const paraRepetir = (m) => (m === matVC ? borda(new THREE.MeshLambertMaterial({ vertexColors: true }), 0, 0, true) : m.clone());
export { paraRepetir, costura, pelo, esferaF, esferaP, traco, comMapa, THREE, K, ROSA, AZUL, AMARELO, CREME, toon, matContorno, malha, caixaArred, esfera, esferaB, casca, tinta, oval, linhaCurva, bigodes, rabo, bola, par, pinta, cone, olho, olhos, rosado, sorriso, tubo, triang, bocaW, assar };
