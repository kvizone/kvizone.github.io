// Indicação de amigos: conversa com o servidor da PRISMO (/api, em cloudflare/servidor.js).
// O amigo só conta quando cria a conta e entra. Quem confere é o servidor, não o aplicativo.
const ESPERA = 9000;
let F = null, dono = null, falhou = false;
const lerConvite = () => { try { return localStorage.getItem('prismo-convite') || ''; } catch { return ''; } };
const semConvite = () => { try { localStorage.removeItem('prismo-convite'); } catch { /* ignora */ } };
async function pedir(cracha, caminho, corpo = {}) {
  if (!cracha) throw new Error('sem login');
  const r = await fetch('/api/' + caminho, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + cracha }, body: JSON.stringify(corpo), signal: AbortSignal.timeout(ESPERA) });
  const d = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(caminho + ' ' + r.status), { motivo: d.erro }); return d;
}
const DEMO = { codigo: 'PRISMO', amigos: +(new URLSearchParams(location.search).get('amigos') ?? 4), itens: [], premios: [3, 10, 20] };
export const amigos = {
  total: () => F?.amigos || 0,
  link: () => F ? `${location.origin}/?c=${F.codigo}` : '',
  async buscar(B, uid) {
    falhou = false; if (dono !== uid) F = null;
    try {
      if (B.demo) { F ||= structuredClone(DEMO); dono = uid; return; }
      const convite = lerConvite(), d = await pedir(await B.cracha(), 'entrar', convite ? { convite } : {});
      if (convite && d.convite !== 'depois') semConvite(); F = d; dono = uid;
    } catch (e) { falhou = true; throw e; }
  },
  async apagar(cracha) { if (cracha) await pedir(cracha, 'apagar').catch((e) => console.warn(e)); F = null; },
  esquecer() { F = null; dono = null; },
};
// a pessoa vê quantos amigos entraram e o que cada etapa libera
export function telaAmigos(I, etapas) {
  const cena = '<img class="cena-g" src="/entrada/amigos.webp?v=1" width="1120" height="520" alt="A gata comemora com os amigos dela">', alto = `${cena}<h2>Chame a turma</h2>`;
  if (!F) return `${alto}<p>${falhou ? 'Não deu para buscar o seu link agora.' : 'Buscando o seu link...'}</p>${falhou ? '<button class="bt az" data-f="tentarAmigos" style="margin-top:18px">Tentar de novo</button>' : ''}`;
  const n = F.amigos, fim = etapas.at(-1).q, ate = [0, ...etapas.map((e) => e.q)], k = ate.findLastIndex((q) => n >= q), cheio = k >= etapas.length ? 100 : (k + (n - ate[k]) / (ate[k + 1] - ate[k])) / etapas.length * 100;
  return `${alto}<p>Envie seu link. Quando seus amigos entrarem, seus prêmios serão liberados.</p>
  <div class="lnk"><input id="meu-link" value="${amigos.link()}" readonly aria-label="Seu link de convite"><button data-f="copiar">Copiar</button></div><button class="bt az" data-f="convidar">${I('link')}Enviar para amigos</button>
  <div class="con"><h2>Amigos no jogo</h2><b>${n}</b></div><div class="bar" role="progressbar" aria-label="Amigos que entraram" aria-valuemin="0" aria-valuemax="${fim}" aria-valuenow="${Math.min(n, fim)}"><i style="width:${cheio}%"></i></div>
  <ol class="eta">${etapas.map((e) => `<li class="${n >= e.q ? 'ok' : ''}"><div>${e.arte(n >= e.q)}<b>${e.q} amigos</b><em>${n >= e.q ? `${I('ok')}Liberado` : 'Bloqueado'}</em></div><ul>${e.pecas.map(([arq, nome]) => `<li><img src="/app/avatar/pecas/${arq}.webp" width="220" height="200" alt="" loading="lazy"><span>${nome}</span></li>`).join('')}</ul></li>`).join('')}</ol>${n >= etapas[0].q ? '<button class="bt cl" data-f="avatar">Vestir no avatar</button>' : ''}`;
}
