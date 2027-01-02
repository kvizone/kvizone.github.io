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
const DEMO = { codigo: 'PRISMO', amigos: 2, itens: ['amigos-1'], premios: [1, 3, 5] };
export const amigos = {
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
const NOMES = { 'amigos-1': 'Prêmio de 1 amigo', 'amigos-3': 'Prêmio de 3 amigos', 'amigos-5': 'Prêmio de 5 amigos' };
export const pecas = () => (F?.itens || []).filter((i) => NOMES[i]);
export function telaAmigos(I) {
  const cena = '<div class="cena-a"><img src="/entrada/p-pitu.webp" alt=""><img src="/entrada/p-capuz.webp" alt=""><img src="/entrada/p-capivara.webp" alt=""></div>';
  if (!F) return `${cena}<h2>Chame a turma</h2><p>${falhou ? 'Não deu para buscar o seu link agora.' : 'Buscando o seu link...'}</p>${falhou ? '<button class="bt az" data-f="tentarAmigos" style="margin-top:18px">Tentar de novo</button>' : ''}`;
  const n = F.amigos, falta = F.premios.find((q) => q > n);
  return `${cena}<h2>Chame a turma</h2><p>Envie o seu link. Quando o amigo criar a conta e entrar, ele conta para você ganhar roupinhas.</p>
  <div class="lnk"><input id="meu-link" value="${amigos.link()}" readonly aria-label="Seu link de convite"><button data-f="copiar">Copiar</button></div><button class="bt az" data-f="convidar">${I('link')}Enviar para amigos</button>
  <h2>${n === 1 ? '1 amigo entrou' : n + ' amigos entraram'}</h2><p>${falta ? `${falta - n === 1 ? 'Falta 1' : 'Faltam ' + (falta - n)} para o próximo prêmio.` : 'Você ganhou todos os prêmios!'}</p>
  <ol class="pr">${F.premios.map((q) => `<li class="${n >= q ? 'ok' : ''}"><b>${q}</b>${q === 1 ? 'amigo' : 'amigos'}<br>${n >= q ? 'Ganhou!' : 'Surpresa'}</li>`).join('')}</ol>`;
}
