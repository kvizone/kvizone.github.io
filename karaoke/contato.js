// Nome e WhatsApp para entrar no karaokê (sem senha). Ficam no banco do karaokê, em leads/, e só a PRISMO vê.
// Dentro do aplicativo a pessoa já tem conta, então não pede o WhatsApp.
export const NO_APP = (() => { try { return !!window.frameElement?.closest("#jogo"); } catch (e) { return false; } })();
const DDDS = "11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99".split(" ");
export const soNumeros = (t) => { let n = String(t).replace(/\D/g, "").replace(/^0+/, ""); if (n.length > 11 && n.startsWith("55")) n = n.slice(2); return n.slice(0, 11); };
export const bonito = (n) => n.length < 3 ? n : `(${n.slice(0, 2)}) ${n.length > 7 ? n.slice(2, 7) + "-" + n.slice(7) : n.slice(2)}`;
export function conferir(t) {
  const n = soNumeros(t); if (!n) return "Digite seu WhatsApp com DDD."; if (!DDDS.includes(n.slice(0, 2))) return "Confira o DDD.";
  if (n.length < 11 || n[2] !== "9" || /^(\d)\1+$/.test(n.slice(2))) return "Confira o número: DDD e mais 9 dígitos."; return "";
}
// de onde a pessoa veio: ?utm_source=instagram&utm_campaign=verao vira "instagram / verao"
const p = new URLSearchParams(location.search), nova = [p.get("utm_source"), p.get("utm_campaign"), p.get("utm_content")].filter(Boolean).join(" / ") || (p.has("fbclid") ? "Facebook ou Instagram" : p.has("gclid") ? "Google" : "");
const ler = (k) => { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }, guardar = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) { /* opcional */ } };
if (nova) guardar("karaoke-origem", nova.slice(0, 80));
export const zapGuardado = () => ler("karaoke-zap");
export function anotar(nome, zap) { guardar("karaoke-zap", zap); guardar("karaoke-lead", JSON.stringify({ nome, zap })); }
// não segura a entrada: se o banco recusar ou a internet cair, tenta de novo na próxima vez
export function enviar(banco) {
  let l; try { l = JSON.parse(ler("karaoke-lead")); } catch (e) { /* nada */ } if (!l || !banco.lead) return;
  const jeito = JSON.stringify(l); if (ler("karaoke-lead-ok") === jeito) return guardar("karaoke-lead", "");
  banco.lead({ nome: l.nome, zap: l.zap, origem: ler("karaoke-origem") || "direto" }).then(() => { guardar("karaoke-lead-ok", jeito); if (ler("karaoke-lead") === jeito) guardar("karaoke-lead", ""); }).catch((e) => console.warn("contato", e?.code || e));
}
