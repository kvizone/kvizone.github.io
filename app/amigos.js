// Indicação de amigos e kits: conversa com o servidor da PRISMO (/api, em cloudflare/servidor.js).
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
  async usarCodigo(B, codigo) { if (B.demo) { F ||= structuredClone(DEMO); if (!F.itens.includes('kit-apoiador')) F.itens.push('kit-apoiador'); return; } F = { ...F, ...await pedir(await B.cracha(), 'kit', { codigo }) }; },
  async apagar(cracha) { if (cracha) await pedir(cracha, 'apagar').catch((e) => console.warn(e)); F = null; },
  esquecer() { F = null; dono = null; },
};
const NOMES = { 'kit-apoiador': 'Kit Apoiador', 'amigos-1': 'Prêmio de 1 amigo', 'amigos-3': 'Prêmio de 3 amigos', 'amigos-5': 'Prêmio de 5 amigos' };
export const TOTAL_PECAS = Object.keys(NOMES).length;
export const pecas = () => (F?.itens || []).filter((i) => NOMES[i]);
const CAIXA = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.500 9.500h15v4h-15zM6 13.500h12V20H6zM12 9.500V20M12 9.500C8 9.500 7 7.800 7.500 6.300 8.200 4.300 11.500 4.800 12 9.500c.5-4.700 3.800-5.200 4.500-3.200.5 1.500-.5 3.200-4.500 3.200z"/></svg>';
export const pecaDe = (i) => `<div class="ro"><i class="pc">${CAIXA}</i><b>${NOMES[i]}</b><small>Chega em breve</small></div>`;
export function telaAmigos(I) {
  const cena = '<div class="cena-a"><img src="/entrada/p-pitu.webp" alt=""><img src="/entrada/p-capuz.webp" alt=""><img src="/entrada/p-capivara.webp" alt=""></div>';
  if (!F) return `${cena}<h2>Chame a turma</h2><p>${falhou ? 'Não deu para buscar o seu link agora.' : 'Buscando o seu link...'}</p>${falhou ? '<button class="bt az" data-f="tentarAmigos" style="margin-top:18px">Tentar de novo</button>' : ''}`;
  const n = F.amigos, falta = F.premios.find((q) => q > n);
  return `${cena}<h2>Chame a turma</h2><p>Envie o seu link. Quando o amigo criar a conta e entrar, ele conta para você ganhar roupinhas.</p>
  <div class="lnk"><input id="meu-link" value="${amigos.link()}" readonly aria-label="Seu link de convite"><button data-f="copiar">Copiar</button></div><button class="bt az" data-f="convidar">${I('link')}Enviar para amigos</button>
  <h2>${n === 1 ? '1 amigo entrou' : n + ' amigos entraram'}</h2><p>${falta ? `${falta - n === 1 ? 'Falta 1' : 'Faltam ' + (falta - n)} para o próximo prêmio.` : 'Você ganhou todos os prêmios!'}</p>
  <ol class="pr">${F.premios.map((q) => `<li class="${n >= q ? 'ok' : ''}"><b>${q}</b>${q === 1 ? 'amigo' : 'amigos'}<br>${n >= q ? 'Ganhou!' : 'Surpresa'}</li>`).join('')}</ol>`;
}
