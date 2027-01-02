// O que cada pessoa pode jogar: jogos de graça para quem tem conta, o resto para assinantes.
// LIGADO = false: por enquanto todo mundo joga tudo, e a tela do não assinante só aparece na prévia, em /app/?plano=gratis (volta com ?plano=tudo).
// Quando o pagamento existir: assinante() passa a ler a resposta do servidor (nunca do aparelho) e LIGADO vira true.
const LIGADO = false;
export const PRECO = 'R$ 9,90';
export const DE_GRACA = ['/jogos/stop/', '/jogos/purr-ball/', '/jogos/cobogo/', '/jogos/bololo/']; // na ordem em que aparecem
export const LIVRES = ['/jogos/maquina/']; // de graça também, mas fora da grade de jogos. O karaokê é só para assinantes
const pede = new URLSearchParams(location.search).get('plano');
try { if (pede === 'gratis') sessionStorage.setItem('prismo-previa', '1'); else if (pede) sessionStorage.removeItem('prismo-previa'); } catch { /* ignora */ }
const previa = (() => { try { return !!sessionStorage.getItem('prismo-previa'); } catch { return pede === 'gratis'; } })();
let paga = false; // quem diz é o banco (assinaturas/<uid>), escrito só pelo sistema de pagamento
export const marcarAssinante = (v) => { paga = !!v; };
const assinante = () => paga;
export const soGraca = () => (LIGADO || previa) && !assinante();
const caminho = (url) => new URL(url, location.origin).pathname;
export const livre = (url) => !soGraca() || DE_GRACA.includes(caminho(url)) || LIVRES.includes(caminho(url)) || (new URL(url, location.origin).origin === location.origin && caminho(url).startsWith('/app/'));

export const CADEADO = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.500" width="14" height="9.500" rx="2.500"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/></svg>';
export const convite = () => `<button class="asn" data-ir="assinar"><span><h2>Jogue tudo por ${PRECO}</h2><small>Por mês, com todos os jogos e o karaokê</small></span><img src="/entrada/p-madame.webp" alt=""><img src="/entrada/p-gata.webp" alt=""></button>`;
// janela de quem tocou em um jogo fechado
export const fechado = (nome, capa) => `<div class="fec">${capa}<h2>${nome} é para assinantes</h2><p>Com ${PRECO} por mês, você libera tudo.</p></div><button class="bt am" data-f="assinar">Ver a assinatura</button><button class="bt cl" data-fechar style="margin-top:10px">Agora não</button>`;
export const telaAssinar = (I, n) => `<div class="cena-a am"><img src="/entrada/p-pitu.webp" alt=""><img src="/entrada/p-gata.webp" alt=""><img src="/entrada/p-madame.webp" alt=""></div>
  <h2>Jogue tudo</h2><p class="prc"><b>${PRECO}</b> por mês</p><p class="lan">Preço de lançamento</p>
  <ul class="inc">${[`Mais ${n} jogos, além dos que já são de graça`, 'Karaokê com mais de 68 mil músicas', 'Roupinhas exclusivas para o seu avatar'].map((t) => `<li>${I('ok')}${t}</li>`).join('')}</ul>
  <button class="bt am" data-f="pagar">Assinar</button><p class="sem">Sem assinar, você continua com os jogos de graça e a máquina de bichinhos.</p>`;
