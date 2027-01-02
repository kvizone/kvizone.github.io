// Máquina PRISMO: tudo que fala com o banco (Firebase) fica aqui.
// Tem duas versões com a mesma cara: a de verdade (Firebase) e a de demonstração (guarda no próprio navegador),
// usada pra aprovar as telas sem mexer no banco real.

export const REGRAS = {
  fichasIniciais: 5,      // primeiro acesso
  fichasDia: 5,           // à meia-noite a pessoa volta a ter 5 fichas (quem tem mais não perde)
  primeirasFaceis: 3,     // as 3 primeiras pelúcias de cada pessoa saem com garra forte
  forteACada: 3,          // depois disso, a cada 3 jogadas da própria pessoa a garra vem forte
  natalAte: 20812,        // até 25/12/2026 (dia no horário de Brasília) dá para pegar 2 por dia
  porDiaNatal: 2,
  porDia: 1,
  segundoMinuto: 60,      // de quanto em quanto tempo soma o tempo de máquina
};
// The Animals Game: coleção especial numerada (a ordem é o número da figurinha). Quem completa ganha a coroa no avatar.
export const BICHARADA = ['avestruz', 'aguia', 'burro', 'borboleta', 'cachorro', 'cabra', 'carneiro', 'camelo', 'cobra', 'coelho', 'cavalo', 'elefante', 'galo', 'gato', 'jacare', 'leao', 'macaco', 'porco', 'pavao', 'peru', 'touro', 'tigre', 'urso_pardo', 'veado', 'vaca'];
export const numeroDe = t => String(BICHARADA.indexOf(t) + 1).padStart(2, '0');
export const bicharadaCompleta = p => BICHARADA.every(t => p?.colecao?.[t] > 0);
export const TIPOS_VALIDOS = ['madame', 'gata', 'capuz', 'pitu', 'urso', 'gata_natal', 'pitu_natal', 'madame_natal', 'capuz_natal', 'urso_natal',
  'capivara', 'sapo', 'raposa', 'pinguim', 'polvo', 'axolote', 'abelha', 'dino', 'tubarao', 'caranguejo', 'coruja', 'tartaruga', 'preguica', ...BICHARADA];
// bichinhos que entram sozinhos na máquina, uma vez só, zerados. Para soltar, é só mudar o número no console do Firebase
export const CHEGANDO = ['capivara', 'sapo', 'raposa', 'pinguim', 'polvo', 'axolote', 'abelha', 'dino', 'tubarao', 'caranguejo', 'coruja', 'tartaruga', 'preguica', ...BICHARADA];
const POR_CHEGADA = 0;
export const NOMES = { madame: 'Madame Ratô', gata: 'Gata', capuz: 'Pamonha', pitu: 'Pitú', urso: 'Ursinho', gata_natal: 'Gata Noel', pitu_natal: 'Pitú Noel', madame_natal: 'Madame Natalina', capuz_natal: 'Pamonha Noel', urso_natal: 'Ursinho Noel',
  capivara: 'Paçoca', sapo: 'Quiabo', raposa: 'Páprica', pinguim: 'Picolé', polvo: 'Jujuba', axolote: 'Chiclete', abelha: 'Melado', dino: 'Pistache', tubarao: 'Sardinha', caranguejo: 'Pimentinha', coruja: 'Rapadura', tartaruga: 'Brócolis', preguica: 'Mingau',
  avestruz: 'Avestruz', aguia: 'Águia', burro: 'Burro', borboleta: 'Borboleta', cachorro: 'Cachorro', cabra: 'Cabra', carneiro: 'Carneiro', camelo: 'Camelo', cobra: 'Cobra', coelho: 'Coelho', cavalo: 'Cavalo', elefante: 'Elefante', galo: 'Galo', gato: 'Gato', jacare: 'Jacaré', leao: 'Leão', macaco: 'Macaco', porco: 'Porco', pavao: 'Pavão', peru: 'Peru', touro: 'Touro', tigre: 'Tigre', urso_pardo: 'Urso', veado: 'Veado', vaca: 'Vaca' };
export const ARTIGO = { madame: 'a', gata: 'a', capuz: 'a', pitu: 'a', urso: 'o', gata_natal: 'a', pitu_natal: 'a', madame_natal: 'a', capuz_natal: 'a', urso_natal: 'o',
  capivara: 'a', sapo: 'o', raposa: 'a', pinguim: 'o', polvo: 'a', axolote: 'o', abelha: 'o', dino: 'o', tubarao: 'a', caranguejo: 'a', coruja: 'a', tartaruga: 'o', preguica: 'o',
  avestruz: 'a', aguia: 'a', burro: 'o', borboleta: 'a', cachorro: 'o', cabra: 'a', carneiro: 'o', camelo: 'o', cobra: 'a', coelho: 'o', cavalo: 'o', elefante: 'o', galo: 'o', gato: 'o', jacare: 'o', leao: 'o', macaco: 'o', porco: 'o', pavao: 'o', peru: 'o', touro: 'o', tigre: 'o', urso_pardo: 'o', veado: 'o', vaca: 'a' };

// dia no horário de Brasília (UTC-3), como número inteiro. A meia-noite vira o dia.
export const hoje = (ms = Date.now()) => Math.floor((ms - 3 * 3600e3) / 86400e3);
export function proximaMeiaNoite(ms = Date.now()) { return (hoje(ms) + 1) * 86400e3 + 3 * 3600e3; }
// quantos bichinhos cada pessoa pode pegar no dia (2 até o Natal, depois 1) e quantos já pegou hoje
export const limiteDoDia = (dia = hoje()) => (dia <= REGRAS.natalAte ? REGRAS.porDiaNatal : REGRAS.porDia);
export const pegasHoje = p => (p && p.pegouDia === hoje() ? (p.pegasHoje || 1) : 0);
export const fechadaHoje = p => !!p && pegasHoje(p) >= limiteDoDia();

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCWDUfZ_1tgsIdJMxrP-di5BKiy0IPPHO0",
  authDomain: "prismo-jogos.firebaseapp.com",
  projectId: "prismo-jogos",
  storageBucket: "prismo-jogos.firebasestorage.app",
  messagingSenderId: "490223082751",
  appId: "1:490223082751:web:ece7be688abff928a840ca",
};

// Erros com nome pra tela saber o que dizer
export class Recusa extends Error { constructor(motivo) { super(motivo); this.motivo = motivo; } }

// Nome de usuário: quem tem conta é dono dele. Mesmo formato dos nomes do ranking dos jogos.
export function chaveNome(n) {
  return String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase()
    .replace(/[^A-Z0-9 ]/g, '').replace(/\s+/g, ' ').trim().slice(0, 12);
}
const NOME_OCUPADO = 'Esse nome já tem dono. Escolha outro.';
// O apelido é o nome do ranking: depois de escolhido, só dá para trocar uma vez a cada 30 dias.
const DIAS_APELIDO = 30;
export function trocaApelidoEm(p) {   // data em que a próxima troca libera, ou null se já pode trocar
  const q = p?.apelidoEm, ms = typeof q === 'number' ? q : q?.toMillis?.() || 0, d = ms + DIAS_APELIDO * 864e5;
  return p?.apelido && ms && d > Date.now() ? new Date(d) : null;
}
function conferirTroca(p) { const d = trocaApelidoEm(p); if (d) throw new Recusa(`Você já trocou o nome. Dá para trocar de novo em ${d.toLocaleDateString('pt-BR')}.`); }
// os jogos usam isso para deixar o dono jogar com o próprio nome no ranking
function lembrarMeuNome(apelido) {
  try {
    const k = chaveNome(apelido);
    if (k) { localStorage.setItem('prismo-meu-nome', k); localStorage.setItem('prismo-nome', k); }
    else localStorage.removeItem('prismo-meu-nome');
  } catch {}
}

function pessoaNova(apelido = '') {
  return { apelido, avatar: '', fichas: REGRAS.fichasIniciais, recarga: hoje(), jogadas: 0, forte: false, ganhas: 0, pegouDia: 0, ultimo: '', colecao: {}, tempo: 0 };
}
function recargaDevida(p) {
  if (p.recarga >= hoje()) return null;
  return { fichas: Math.max(p.fichas, REGRAS.fichasDia), recarga: hoje() };
}
const ehForte = (p, jogadasDaPessoa) => p.ganhas < REGRAS.primeirasFaceis || jogadasDaPessoa % REGRAS.forteACada === 0;
function traduzErroAuth(e) {
  const c = e?.code || '';
  if (c.includes('email-already-in-use') || c.includes('credential-already-in-use')) return 'Esse e-mail já tem conta. Tente entrar.';
  if (c.includes('invalid-email')) return 'Esse e-mail parece estranho. Confira?';
  if (c.includes('weak-password')) return 'A senha precisa ter pelo menos 6 caracteres.';
  if (c.includes('wrong-password') || c.includes('invalid-credential') || c.includes('user-not-found')) return 'E-mail ou senha não batem.';
  if (c.includes('too-many-requests')) return 'Muitas tentativas. Espera um pouquinho.';
  if (c.includes('requires-recent-login')) return 'Por segurança, entra de novo antes de apagar a conta.';
  if (c.includes('network')) return 'Sem internet agora. Tente de novo.';
  return 'Não deu certo agora. Tente de novo.';
}

// ======================================================================
// Firebase de verdade
// ======================================================================
export async function bancoFirebase(opcoes = {}) {
  const anonimo = opcoes.anonimo !== false;   // a máquina cria uma pessoa sem conta; o site só observa
  const v = '10.12.2';
  const [appM, authM, fs] = await Promise.all([
    import(`https://www.gstatic.com/firebasejs/${v}/firebase-app.js`),
    import(`https://www.gstatic.com/firebasejs/${v}/firebase-auth.js`),
    import(`https://www.gstatic.com/firebasejs/${v}/firebase-firestore.js`),
  ]);
  const app = appM.initializeApp(FIREBASE_CONFIG);
  const auth = authM.getAuth(app); auth.languageCode = 'pt';
  const db = fs.getFirestore(app);
  const refMaq = fs.doc(db, 'maquina', 'estado');
  const refEu = () => fs.doc(db, 'pessoas', auth.currentUser.uid);

  let paraDeOuvirEu = null;
  const ouvintesEu = new Set(), ouvintesConta = new Set();
  let eu = null;

  const refNome = k => fs.doc(db, 'nomes', k || '-');
  async function reservarNome(apelido, antigo) {
    const k = chaveNome(apelido), ka = chaveNome(antigo), uid = auth.currentUser.uid;
    if (k && k !== ka) {
      const s = await fs.getDoc(refNome(k));
      if (s.exists() && s.data().uid !== uid) throw new Recusa(NOME_OCUPADO);
      if (!s.exists()) await fs.setDoc(refNome(k), { uid, nome: String(apelido).slice(0, 12) }).catch(e => { if (e?.code === 'permission-denied') throw new Recusa(NOME_OCUPADO); throw e; });
    }
    if (ka && ka !== k) await fs.deleteDoc(refNome(ka)).catch(() => {});
  }
  // Contas criadas antes da reserva de nomes: reserva o nome, se estiver livre. Confere uma vez por mês em cada aparelho, e não a cada visita
  function conferirNome() {
    const CH = 'prismo-nome-conferido', marca = auth.currentUser.uid + ':' + chaveNome(eu.apelido) + ':' + Math.floor(hoje() / 30);
    try { if (localStorage.getItem(CH) === marca) return; } catch { /* sem armazenamento: confere no banco */ }
    reservarNome(eu.apelido, '').then(() => { try { localStorage.setItem(CH, marca); } catch { /* ignora */ } }).catch(() => {});
  }
  // A ficha da pessoa é lida uma vez, por quem fica ouvindo. A mesma leitura serve para criar a ficha de quem é novo e para a recarga do dia.
  let nomeConferido = '', ligada = null, falha = '';   // ligada: { uid, primeira (promessa da primeira leitura) }
  function desligarEu() { paraDeOuvirEu?.(); paraDeOuvirEu = null; ligada = null; }
  function ouvirEu() {
    const uid = auth.currentUser.uid; if (ligada?.uid === uid) return ligada.primeira;
    desligarEu(); let chegou, quebrou, criando = false, recargas = 0, esperando = false; const essa = ligada = { uid };
    essa.primeira = new Promise((ok, nao) => { chegou = ok; quebrou = nao; }); essa.primeira.catch(() => {});
    const mostrar = d => {
      eu = d; falha = '';
      if (eu && auth.currentUser && !auth.currentUser.isAnonymous) {
        lembrarMeuNome(eu.apelido);
        if (eu.apelido && nomeConferido !== uid) { nomeConferido = uid; conferirNome(); }
      }
      chegou(); ouvintesEu.forEach(f => f(eu));
    };
    const caiu = e => { falha = e?.code || 'erro'; if (ligada === essa) desligarEu(); quebrou(e); };
    // o relógio do aparelho pode estar uns segundos na frente do servidor bem na virada do dia:
    // se a recarga for recusada, tenta de novo daqui a pouco em vez de deixar a pessoa sem ficha
    const recarregar = (d, r) => {
      esperando = true; recargas++;
      fs.updateDoc(refEu(), r).then(() => { esperando = false; }).catch(() => {
        if (ligada !== essa) return; mostrar(d);
        if (recargas < 7) setTimeout(() => { if (ligada !== essa) return; const n = eu && recargaDevida(eu); if (n) recarregar(eu, n); else esperando = false; }, 10000);
      });
    };
    paraDeOuvirEu = fs.onSnapshot(refEu(), s => {
      if (ligada !== essa) return;
      if (!s.exists()) {
        if (s.metadata?.fromCache || criando) return;   // sem internet não quer dizer que a pessoa não tem ficha
        criando = true; fs.setDoc(refEu(), { ...pessoaNova(), criado: fs.serverTimestamp() }).catch(caiu); return;
      }
      const d = s.data(), r = recargaDevida(d);
      if (r && !esperando) return recarregar(d, r);   // a ficha recarregada chega em seguida por aqui mesmo
      if (r && eu === null) return; mostrar(d);
    }, caiu);
    return essa.primeira;
  }
  const conta = () => {
    const u = auth.currentUser;
    return u ? { uid: u.uid, anonima: u.isAnonymous, email: u.email || '' } : null;
  };

  await new Promise(ok => { const pare = authM.onAuthStateChanged(auth, () => { pare(); ok(); }); });
  if (!auth.currentUser && anonimo) await authM.signInAnonymously(auth);
  // sessão antiga ou ficha que não abre não pode travar o login: segue em frente e deixa a pessoa entrar de novo
  const fichaPronta = async () => { try { await Promise.race([ouvirEu(), new Promise((_, n) => setTimeout(() => n(Object.assign(new Error('demorou'), { code: 'demorou' })), 6000))]); falha = ''; } catch (e) { falha = e?.code || e?.message || 'erro'; console.warn('ficha da conta:', falha); } };
  if (auth.currentUser) await fichaPronta();
  authM.onAuthStateChanged(auth, async u => {
    if (!u) {
      desligarEu(); eu = null; ouvintesEu.forEach(f => f(null)); ouvintesConta.forEach(f => f(null));
      if (anonimo) await authM.signInAnonymously(auth);
      return;
    }
    await fichaPronta(); if (!auth.currentUser) return; ouvintesConta.forEach(f => f(conta()));
  });

  // bichinhos novos: quem abrir a máquina primeiro coloca os que ainda não chegaram
  const porChegada = () => fs.runTransaction(db, async t => {
    const s = await t.get(refMaq); if (!s.exists()) return;
    const faltam = CHEGANDO.filter(k => !(k in (s.data().estoque || {})));
    if (faltam.length) t.update(refMaq, Object.fromEntries(faltam.map(k => [`estoque.${k}`, POR_CHEGADA])));
  });

  // O estado da máquina é lido ao abrir, ao jogar e ao voltar para a tela, e não ao vivo:
  // ao vivo, cada jogada de uma pessoa gastava uma leitura do banco para cada pessoa com a máquina aberta.
  const ouvintesMaq = new Set(); let maq = null, leuEm = 0, lendo = null;
  const mudouMaq = m => { maq = m; ouvintesMaq.forEach(f => f(structuredClone(m))); };
  function lerMaquina() {
    return lendo ||= (async () => {
      let ruim = null;
      for (let n = 0; n < 4; n++) {
        try {
          let s = await fs.getDoc(refMaq);
          if (s.exists() && CHEGANDO.some(k => !(k in (s.data().estoque || {})))) { await porChegada().catch(() => {}); s = await fs.getDoc(refMaq); }
          leuEm = Date.now(); mudouMaq(s.exists() ? s.data() : { estoque: {}, jogadas: 0 }); ruim = null; break;
        } catch (e) { ruim = e; await new Promise(r => setTimeout(r, 1500)); }
      }
      if (ruim) { if (!maq) ouvintesMaq.forEach(f => f(null)); return; }
    })().finally(() => { lendo = null; });
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ouvintesMaq.size && Date.now() - leuEm > 60000) lerMaquina(); });

  return {
    demo: false,
    conta,
    falha: () => falha,
    aoMudarEu(f) { ouvintesEu.add(f); f(eu); return () => ouvintesEu.delete(f); },
    eu: () => eu,
    aoMudarConta(f) { ouvintesConta.add(f); f(conta()); return () => ouvintesConta.delete(f); },
    aoMudarMaquina(f) { ouvintesMaq.add(f); if (maq) f(structuredClone(maq)); else lerMaquina(); return () => ouvintesMaq.delete(f); },
    aoNovaPegada() {},   // não existe mais: fica vazio para quem ainda está com a página antiga aberta
    // gasta 1 ficha. Devolve se a garra vem forte.
    async jogar() {
      let agora = null;
      try { return await fs.runTransaction(db, async t => {
        const [sm, se] = await Promise.all([t.get(refMaq), t.get(refEu())]);
        if (!sm.exists()) throw new Recusa('vazia');
        const m = sm.data(), p = se.data(); agora = m;
        if (fechadaHoje(p)) throw new Recusa('fechada');
        if (p.fichas < 1) throw new Recusa('semFicha');
        const total = Object.values(m.estoque || {}).reduce((a, b) => a + b, 0);
        if (total < 1) throw new Recusa('vazia');
        const jogadas = (m.jogadas || 0) + 1, forte = ehForte(p, p.jogadas + 1);
        t.update(refMaq, { jogadas }); agora = { ...m, jogadas };
        t.update(refEu(), { fichas: p.fichas - 1, jogadas: p.jogadas + 1, forte });
        return { forte };
      }); } finally { if (agora) { leuEm = Date.now(); mudouMaq(agora); } }   // a jogada já leu a máquina: aproveita para mostrar o que mudou
    },
    // a pelúcia caiu na saída: tenta levar
    async pegar(tipo) {
      let agora = null;
      const r = await fs.runTransaction(db, async t => {
        const [sm, se] = await Promise.all([t.get(refMaq), t.get(refEu())]);
        const m = sm.data(), p = se.data();
        if (!p.forte || fechadaHoje(p)) throw new Recusa('naoVale');
        let leva = tipo;
        if (!(m.estoque?.[leva] > 0)) {   // alguém levou a última desse tipo: fica com outra que ainda tem
          leva = TIPOS_VALIDOS.find(k => m.estoque?.[k] > 0);
          if (!leva) throw new Recusa('alguemPegou');
        }
        t.update(refMaq, { [`estoque.${leva}`]: m.estoque[leva] - 1 }); agora = { ...m, estoque: { ...m.estoque, [leva]: m.estoque[leva] - 1 } };
        t.update(refEu(), { forte: false, ganhas: p.ganhas + 1, pegouDia: hoje(), pegasHoje: pegasHoje(p) + 1, ultimo: leva, [`colecao.${leva}`]: (p.colecao?.[leva] || 0) + 1 });
        return { tipo: leva, trocou: leva !== tipo };
      });
      leuEm = Date.now(); mudouMaq(agora); return r;
    },
    async somarTempo(seg) { if (eu) await fs.updateDoc(refEu(), { tempo: (eu.tempo || 0) + seg }).catch(() => {}); },
    async mudarApelido(apelido) {
      if (apelido === eu?.apelido) return;
      conferirTroca(eu); await reservarNome(apelido, eu?.apelido);
      // quem ainda não tem nome só escolhe; quem já tem gasta a troca do mês. Regras antigas do banco não conhecem "apelidoEm"
      if (!eu?.apelido) await fs.updateDoc(refEu(), { apelido });
      else await fs.updateDoc(refEu(), { apelido, apelidoEm: fs.serverTimestamp() }).catch(e => { if (e?.code !== 'permission-denied') throw e; return fs.updateDoc(refEu(), { apelido }); });
      lembrarMeuNome(apelido);
    },
    async mudarAvatar(avatar) { await fs.updateDoc(refEu(), { avatar }); },
    async criarConta(email, senha, apelido) {
      if (apelido) {   // confere antes de criar a conta, para não deixar a pessoa com conta e sem nome
        const s = await fs.getDoc(refNome(chaveNome(apelido))).catch(() => null);
        if (s?.exists()) throw new Recusa(NOME_OCUPADO);
      }
      try {
        const cred = authM.EmailAuthProvider.credential(email, senha);
        if (auth.currentUser?.isAnonymous) await authM.linkWithCredential(auth.currentUser, cred);   // mantém a coleção
        else await authM.createUserWithEmailAndPassword(auth, email, senha);
        await fichaPronta();
      } catch (e) { throw new Recusa(traduzErroAuth(e)); }
      if (apelido) {
        await auth.currentUser.getIdToken(true).catch(() => {});   // o crachá novo já diz que a conta tem e-mail
        await reservarNome(apelido, '');
        await fs.updateDoc(refEu(), { apelido });
        lembrarMeuNome(apelido);
      }
      ouvintesConta.forEach(f => f(conta()));
    },
    async entrar(email, senha) {
      try { await authM.signInWithEmailAndPassword(auth, email, senha); } catch (e) { throw new Recusa(traduzErroAuth(e)); }
    },
    async esqueci(email) {
      try { await authM.sendPasswordResetEmail(auth, email); } catch (e) { throw new Recusa(traduzErroAuth(e)); }
    },
    async sair() { lembrarMeuNome(''); await authM.signOut(auth); },
    // cadastro do aplicativo (nome, WhatsApp, cidade, estrelas e medalhas): cadastros/<uid>, só a própria pessoa lê e muda
    async cracha() { return auth.currentUser && !auth.currentUser.isAnonymous ? auth.currentUser.getIdToken() : null; },   // prova de login para o servidor da PRISMO (/api)
    async lerCadastro() { const s = await fs.getDoc(fs.doc(db, 'cadastros', auth.currentUser.uid)); return s.exists() ? s.data() : null; },
    // assinatura: só o sistema de pagamento escreve; aqui só lê
    async lerAssinatura() { const s = await fs.getDoc(fs.doc(db, 'assinaturas', auth.currentUser.uid)); return s.exists() ? s.data() : null; },
    async gravarCadastro(dados) { await auth.currentUser.getIdToken(true).catch(() => {}); await fs.setDoc(fs.doc(db, 'cadastros', auth.currentUser.uid), { ...dados, quando: fs.serverTimestamp() }, { merge: true }); },
    async apagarConta() {
      try {
        await fs.deleteDoc(fs.doc(db, 'cadastros', auth.currentUser.uid)).catch(() => {});
        const k = chaveNome(eu?.apelido);
        if (k) await fs.deleteDoc(refNome(k)).catch(() => {});
        desligarEu();   // senão a ficha apagada seria criada de novo
        await fs.deleteDoc(refEu()); await authM.deleteUser(auth.currentUser); lembrarMeuNome('');
      } catch (e) { if (auth.currentUser) ouvirEu(); throw new Recusa(traduzErroAuth(e)); }
    },
  };
}

// ======================================================================
// Demonstração: mesmas regras, guardado no navegador
// ======================================================================
export async function bancoDemo() {
  const CH = 'maquina-demo-v4';
  const base = () => ({ maquina: { estoque: { gata: 5, madame: 4, pitu: 5, urso: 2, capivara: 2, sapo: 2, raposa: 2, pinguim: 2, polvo: 2, axolote: 2, abelha: 2, dino: 2, tubarao: 2, caranguejo: 2, coruja: 2, tartaruga: 2, preguica: 2, ...Object.fromEntries(BICHARADA.map(k => [k, 2])) }, jogadas: 0 }, pessoas: {}, contas: {}, atual: 'anon-1' });
  let D; try { D = JSON.parse(localStorage.getItem(CH)) || base(); } catch { D = base(); }
  const salvar = () => { try { localStorage.setItem(CH, JSON.stringify(D)); } catch {} };
  const ouvEu = new Set(), ouvConta = new Set(), ouvMaq = new Set();
  const eu = () => D.pessoas[D.atual];
  function garantir() {
    if (!D.pessoas[D.atual]) D.pessoas[D.atual] = pessoaNova();
    const r = recargaDevida(eu()); if (r) Object.assign(eu(), r);
    salvar();
  }
  const conta = () => { const c = Object.entries(D.contas).find(([, v]) => v.uid === D.atual); return { uid: D.atual, anonima: !c, email: c ? c[0] : '' }; };
  const avisar = () => { const e = structuredClone(eu()); ouvEu.forEach(f => f(e)); ouvMaq.forEach(f => f(structuredClone(D.maquina))); };
  const espera = (ms = 250) => new Promise(r => setTimeout(r, ms));
  garantir();
  // site e máquina (iframe) são páginas diferentes: quando uma muda, a outra fica sabendo
  addEventListener('storage', e => { if (e.key !== CH || !e.newValue) return; try { D = JSON.parse(e.newValue); } catch { return; } ouvConta.forEach(f => f(conta())); avisar(); });
  return {
    demo: true, conta, eu: () => structuredClone(eu()),
    aoMudarEu(f) { ouvEu.add(f); f(structuredClone(eu())); return () => ouvEu.delete(f); },
    aoMudarConta(f) { ouvConta.add(f); f(conta()); return () => ouvConta.delete(f); },
    aoMudarMaquina(f) { ouvMaq.add(f); f(structuredClone(D.maquina)); return () => ouvMaq.delete(f); },
    async jogar() {
      await espera(); const p = eu(), m = D.maquina;
      if (fechadaHoje(p)) throw new Recusa('fechada');
      if (p.fichas < 1) throw new Recusa('semFicha');
      if (Object.values(m.estoque).reduce((a, b) => a + b, 0) < 1) throw new Recusa('vazia');
      m.jogadas++; p.fichas--; p.jogadas++; p.forte = ehForte(p, p.jogadas);
      salvar(); avisar(); return { forte: p.forte };
    },
    async pegar(tipo) {
      await espera(); const p = eu(), m = D.maquina;
      if (!p.forte || fechadaHoje(p)) throw new Recusa('naoVale');
      let leva = tipo; if (!(m.estoque[leva] > 0)) leva = TIPOS_VALIDOS.find(k => m.estoque[k] > 0);
      if (!leva) throw new Recusa('alguemPegou');
      m.estoque[leva]--; p.forte = false; p.ganhas++; p.pegasHoje = pegasHoje(p) + 1; p.pegouDia = hoje(); p.ultimo = leva; p.colecao[leva] = (p.colecao[leva] || 0) + 1;
      salvar(); avisar(); return { tipo: leva, trocou: leva !== tipo };
    },
    async somarTempo(seg) { eu().tempo += seg; salvar(); avisar(); },
    async mudarApelido(a) {
      if (a === eu().apelido) return;
      conferirTroca(eu()); const k = chaveNome(a), dono = (D.nomes ||= {})[k];
      if (k && dono && dono !== D.atual) throw new Recusa(NOME_OCUPADO);
      const ka = chaveNome(eu().apelido); if (ka && ka !== k && D.nomes[ka] === D.atual) delete D.nomes[ka];
      if (k) D.nomes[k] = D.atual;
      if (eu().apelido) eu().apelidoEm = Date.now();
      eu().apelido = a; lembrarMeuNome(a); salvar(); avisar();
    },
    async mudarAvatar(a) { eu().avatar = a; salvar(); avisar(); },
    async criarConta(email, senha, apelido) {
      await espera(400);
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Recusa('Esse e-mail parece estranho. Confira?');
      if (senha.length < 6) throw new Recusa('A senha precisa ter pelo menos 6 caracteres.');
      if (D.contas[email]) throw new Recusa('Esse e-mail já tem conta. Tente entrar.');
      const k = chaveNome(apelido);
      if (k && (D.nomes ||= {})[k] && D.nomes[k] !== D.atual) throw new Recusa(NOME_OCUPADO);
      D.contas[email] = { senha, uid: D.atual };
      if (apelido) { eu().apelido = apelido; if (k) D.nomes[k] = D.atual; lembrarMeuNome(apelido); }
      salvar(); ouvConta.forEach(f => f(conta())); avisar();
    },
    async entrar(email, senha) {
      await espera(400);
      const c = D.contas[email]; if (!c || c.senha !== senha) throw new Recusa('E-mail ou senha não batem.');
      D.atual = c.uid; garantir(); ouvConta.forEach(f => f(conta())); avisar();
    },
    async esqueci(email) { await espera(400); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Recusa('Esse e-mail parece estranho. Confira?'); },
    async lerCadastro() { return structuredClone((D.cadastros ||= {})[D.atual] || null); },
    async lerAssinatura() { return new URLSearchParams(location.search).has('premium') ? { status: 'ativa', valor: 'R$ 9,90', desde: '2027-01-02', proximo: '2027-02-02' } : null; },
    async gravarCadastro(dados) { (D.cadastros ||= {})[D.atual] = { ...D.cadastros[D.atual], ...dados }; salvar(); },
    async sair() { lembrarMeuNome(''); D.atual = 'anon-' + Date.now(); garantir(); ouvConta.forEach(f => f(conta())); avisar(); },
    async apagarConta() {
      for (const [e, c] of Object.entries(D.contas)) if (c.uid === D.atual) delete D.contas[e];
      const k = chaveNome(eu()?.apelido); if (k && D.nomes?.[k] === D.atual) delete D.nomes[k]; lembrarMeuNome('');
      delete D.pessoas[D.atual]; D.atual = 'anon-' + Date.now(); garantir(); ouvConta.forEach(f => f(conta())); avisar();
    },
    // só na demonstração: botões pra testar
    _zerar() { localStorage.removeItem(CH); location.reload(); },
    _virarDia() { const p = eu(); p.recarga--; if (p.pegouDia) p.pegouDia--; garantir(); avisar(); },
  };
}

// Um banco só por página. Fora do site oficial (prévia, arquivo local) roda em demonstração.
let aberto = null;
export function abrirBanco(opcoes = {}) {
  if (aberto) return aberto;
  const oficial = /(^|\.)prismo\.space$|^kvizone\.github\.io$|^prismo\.prismo-studio\.workers\.dev$/.test(location.hostname);
  const demo = new URLSearchParams(location.search).has('demo') || !oficial;
  aberto = (demo ? bancoDemo() : bancoFirebase(opcoes)).catch(e => { aberto = null; throw e; });   // falhou? a próxima tentativa começa do zero
  return aberto;
}
