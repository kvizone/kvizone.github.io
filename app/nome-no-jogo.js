// Dentro do aplicativo os jogos não pedem nome: usam o apelido da conta.
// Os jogos são os mesmos do site e não sabem disso. Quem esconde o campo e escreve o apelido é o aplicativo, por fora.
// Jogo novo que use input#nome-jogador ou input#nome já funciona. Outro nome de campo: acrescente nas duas listas.
import { somNoJogo } from './som-no-jogo.js?v=1';
const CAMPOS = '#nome-jogador, input#nome, #nome-fim, #player-name, #scrap-name, #playerNameInput, #scrapName, #start-nome, #rel-nome, #nome-artista, #recado-nome';
const ESTILO = `
label[for="nome-jogador"], label[for="nome"], label[for="player-name"], label[for="scrap-name"], ${CAMPOS},
.linha:has(> #nome-jogador), .linha:has(> input#nome), .input-group:has(> #player-name), .scrap-field:has(> #scrap-name), label.nome-jogador:has(#start-nome), section.nome-jogador:has(#nome-aviso:empty) { display: none !important; }
`;
const chave = (n) => String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9 ]/g, '').replace(/\s+/g, ' ').trim();

export function nomeNoJogo(iframe, apelido, pronto) {
  const comeco = Date.now(); let ultimo = null;
  function escrever(D) {
    const ap = apelido(); if (!ap) return;
    // jogo com login (login: true no ranking.js): se a conta só carregou depois de o jogo abrir, entrega o apelido e avisa
    const w = D.defaultView; if (w?.PRISMO_NOMES && w.PRISMO_NOMES.meuNome() !== chave(ap).slice(0, 12)) { localStorage.setItem('prismo-meu-nome', chave(ap).slice(0, 12)); w.dispatchEvent(new w.Event('storage')); }
    for (const c of D.querySelectorAll(CAMPOS)) {
      const v = (/^\/karaoke\//.test(D.location?.pathname) ? ap : chave(ap)).slice(0, c.maxLength > 0 ? c.maxLength : 12);
      if (c.value === v || c.readOnly) continue; c.value = v; c.dispatchEvent(new Event('input', { bubbles: true }));
    }
    // jogo em grupo: a primeira pessoa da lista já vem preenchida, as outras continuam livres
    const p = D.querySelector('.player-name-input, #jogadores input'); if (p && !p.value && !p.dataset.app) { p.dataset.app = 1; p.value = chave(ap); }
  }
  function preparar(D) {
    ultimo = D; try { somNoJogo(D); } catch (e) { console.warn('som no jogo', e); }
    const s = D.createElement('style'); s.textContent = ESTILO; D.head.append(s);
    const f = () => { try { escrever(D); } catch (e) { console.warn('nome no jogo', e); } };
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', f); else f();
    D.defaultView.addEventListener('load', () => { f(); setTimeout(f, 600); });
    D.addEventListener('pointerdown', f, true); D.addEventListener('keydown', (e) => { if (e.key === 'Enter') f(); }, true);
    D.addEventListener('click', () => setTimeout(f, 60), true);   // telas que criam o campo só depois do toque
    D.defaultView.addEventListener('pagehide', () => vigiar());   // o jogo recarregou ou mudou de página
  }
  function vigiar() {
    const t = setInterval(() => {
      if (!iframe.isConnected) return clearInterval(t);
      let D = null; try { D = iframe.contentDocument; } catch { /* página de fora do site */ }
      if (D && D !== ultimo && D.head && D.URL !== 'about:blank') { clearInterval(t); preparar(D); pronto(); } else if (Date.now() - comeco > 6000) pronto();
      if (!D && Date.now() - comeco > 6000) clearInterval(t);
    }, 20);
  }
  vigiar();
}
