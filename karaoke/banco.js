// Conversa com o banco. Mesma interface nos dois casos:
//   Firebase Realtime Database (de verdade) ou o próprio navegador (teste, sem configuração).
// sala.ler(caminho) · sala.ouvir(caminho, fn) · sala.gravar({caminho: valor ou null}) · sala.pegarNome(chave) · sala.presenca(caminho)
import { CONFIG } from "./config.js?v=2";

const DIA = 86400000, ESPERA_NOME = 600000;   // sala vale 1 dia; o nome de quem sumiu fica guardado por 10 min
export const salaVale = (info, agora) => !!info && agora - info.criada < DIA;
const pega = (o, p) => p.split("/").filter(Boolean).reduce((x, k) => (x == null ? null : x[k] ?? null), o);

export async function conectar() { return CONFIG.firebase.apiKey ? conectarFirebase() : conectarLocal(); }

/* ---------- Firebase ---------- */
const VERSOES = ["10.12.2", "10.12.3", "10.12.4", "10.12.5"]; let tentativa = 0;
async function conectarFirebase() {
  const v = VERSOES[tentativa % VERSOES.length], url = (n) => `https://www.gstatic.com/firebasejs/${v}/firebase-${n}.js`;
  let A, U, D;
  try { [A, U, D] = await Promise.all(["app", "auth", "database"].map((n) => import(url(n)))); } catch (e) { tentativa++; throw e; }
  const app = A.getApps().length ? A.getApp() : A.initializeApp(CONFIG.firebase), auth = U.getAuth(app);
  await auth.authStateReady(); if (!auth.currentUser) await U.signInAnonymously(auth);
  const db = D.getDatabase(app), uid = auth.currentUser.uid; let dif = 0;
  D.onValue(D.ref(db, ".info/serverTimeOffset"), (s) => { dif = s.val() || 0; });
  const agora = () => Date.now() + dif;
  return {
    uid, agora,
    lead: (x) => D.set(D.ref(db, "leads/" + uid), { ...x, quando: D.serverTimestamp() }),
    // um voto por pessoa em cada vídeo: "bom" ou "ruim-" com as letras dos motivos
    votos: (v) => ({ ouvir: (fn) => D.onValue(D.ref(db, "votos/" + v), (s) => fn(s.val() || {}), () => fn({})), gravar: (t) => D.set(D.ref(db, `votos/${v}/${uid}`), t) }),
    sala(c) {
      const r = (p) => D.ref(db, "salas/" + c + (p ? "/" + p : ""));
      return {
        ler: async (p) => (await D.get(r(p))).val(),
        ouvir: (p, fn) => D.onValue(r(p), (s) => fn(s.val()), () => fn(null)),
        gravar: (m) => ("" in m ? D.set(r(""), m[""]) : D.update(r(""), m)),
        async pegarNome(k) {
          const dono = (await D.get(r("nomes/" + k))).val();
          const p = dono && dono !== uid ? (await D.get(r("pessoas/" + dono))).val() : null;
          if (dono && dono !== uid && p && !(p.saiu < agora() - ESPERA_NOME)) return false;
          // a gravação falha nas regras do banco se outra pessoa pegou o nome neste meio-tempo
          try { const t = await D.runTransaction(r("nomes/" + k), (x) => (x === null || x === uid || x === dono ? uid : undefined), { applyLocally: false }); return t.committed; } catch (e) { return false; }
        },
        presenca(p, aoMudar) {
          return D.onValue(D.ref(db, ".info/connected"), (s) => {
            const on = s.val() === true; aoMudar(on); if (!on) return;
            const x = r(p + "/saiu"); D.onDisconnect(x).set(D.serverTimestamp()).then(() => D.remove(x)).catch(() => {});
          });
        },
        largarPresenca: (p) => D.onDisconnect(r(p + "/saiu")).cancel().catch(() => {}),
      };
    },
  };
}

/* ---------- navegador (teste) ---------- */
function conectarLocal() {
  let uid = sessionStorage.getItem("karaoke-uid"); if (!uid) sessionStorage.setItem("karaoke-uid", uid = "a" + Math.random().toString(36).slice(2, 12));
  const canal = new BroadcastChannel("karaoke"), agora = () => Date.now(), mem = {}, ouvintes = {};
  // cada aba guarda a sua cópia e aplica as mudanças que as outras avisam (o localStorage pode chegar atrasado entre abas)
  const le = (c) => (c in mem ? mem[c] : (() => { const o = JSON.parse(localStorage.getItem("karaoke-sala-" + c) || "null"); if (o) mem[c] = o; return o; })());
  const avisar = (c) => { for (const x of ouvintes[c] || []) { const v = pega(le(c), x.p), j = JSON.stringify(v); if (j !== x.j) { x.j = j; x.fn(v === null ? null : JSON.parse(j)); } } };
  const aplicar = (c, m) => {
    let o = le(c);
    for (const [p, v] of Object.entries(m)) {
      if (p === "") { o = v; continue; }
      if (!o) o = {};
      const ks = p.split("/"), u = ks.pop(); let x = o; for (const k of ks) x = x[k] ??= {};
      if (v === null) delete x[u]; else x[u] = v;
    }
    if (o) mem[c] = o; else delete mem[c];
    return o;
  };
  canal.addEventListener("message", (e) => { const { c, m } = e.data; if (c in mem) { aplicar(c, m); avisar(c); } });
  return {
    uid, agora,
    votos(v) { const s = this.sala("votos-" + v); return { ouvir: (fn) => s.ouvir("", (x) => fn(x || {})), gravar: (t) => s.gravar({ [uid]: t }) }; },
    sala(c) {
      const poe = (m) => { m = JSON.parse(JSON.stringify(m)); const o = aplicar(c, m), ch = "karaoke-sala-" + c; if (o) localStorage.setItem(ch, JSON.stringify(o)); else localStorage.removeItem(ch); canal.postMessage({ c, m }); avisar(c); };
      return {
        ler: async (p) => pega(le(c), p),
        ouvir(p, fn) { const x = { p, fn, j: 0 }; (ouvintes[c] ||= new Set()).add(x); queueMicrotask(() => ouvintes[c].has(x) && avisar(c)); return () => ouvintes[c].delete(x); },
        gravar: async (m) => poe(m),
        async pegarNome(k) {
          const o = le(c), d = pega(o, "nomes/" + k), p = d && pega(o, "pessoas/" + d);
          if (d && d !== uid && p && !(p.saiu < agora() - ESPERA_NOME)) return false;
          poe({ ["nomes/" + k]: uid }); return true;
        },
        presenca(p, aoMudar) {
          const some = () => { if (pega(le(c), p)) poe({ [p + "/saiu"]: agora() }); };
          aoMudar(true); if (pega(le(c), p)?.saiu) poe({ [p + "/saiu"]: null });
          addEventListener("pagehide", some); return () => removeEventListener("pagehide", some);
        },
        largarPresenca() {},
      };
    },
  };
}
