// Transforma títulos de vídeos de karaokê em { nome, artista }.
export const limpo = (t) => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const RUIDO = "karaok[eêé]s?|karaoke|karaiok|videok[eê]|samba-?ok[eê]|playbacks?|instrumental|backing (vocals?|track)|vers[aã]o|version|versi[oó]n|original|oficial|official|cover|com letras?|with lyrics|lyrics?|con letra|letras?|legendad[oa]|sing ?along|songs?|full hd|hd|hq|4k|\\d+p|melhor(ado)?|profissional|studio|est[uú]dio|qualidade|alta|high quality|in the style of|made famous by|no guide( melody)?|with guide( melody)?|cc|cdg|video|v[ií]deo|clipe|m[uú]sica|playlist|gospel|tom( original)?|key|higher|lower|original key|pista|dueto|duet|2ª voz|segunda voz|vocal|ac[uú]stic[oa]|acoustic|piano|viol[aã]o|guitar|remaster(ed|izado)?|nova|novo|new|em|de|com|sem|with|and|without|the|para|cantar|cante|part\\.?|parte|c/|in|do|da|a|o|no|na|seu|e|ao vivo|live|ultra|estilo|like";
const soRuido = (t) => { let x = t.trim(), a; const um = new RegExp(`^(?:${RUIDO})(?=$|[\\s\\-–.,:/|+&!()])`, "i"); do { a = x; x = x.replace(/^[\s\-–.,:/|+&!()\d]+/, "").replace(um, ""); } while (x !== a); return x === ""; };
const EH_KARAOKE = /karaok|karaiok|videok|samba-?ok|playback|instrumental|backing track|pista|sing ?along|\bcc\b/i;
const NAO_E_MUSICA = /\b(ao vivo completo|dvd|medley|mix|pot-?pourri|sequ[eê]ncia|top \d+|as melhores|os melhores|the best|best of|collection|cole[cç][aã]o|compila|playlist|seleç|selec[aã]o|aula|tutorial|como (tocar|cantar|fazer)|how to|review|react|rea[cç][aã]o|unboxing|live stream|podcast|vlog|trailer|parabéns pelo|inscritos|\d+ (m[uú]sicas|sucessos|songs|hits|canciones)|vol(ume)?\.? ?\d+|cd \d|1 hora|horas?|hours?|shorts?)\b/i;

const pontas = (t) => t.replace(/\s+/g, " ").replace(/^[\s\-–—|:•·~"'“”‘’.,/\\+*]+|[\s\-–—|:•·~"“”‘,/\\+*]+$/g, "").trim();
function semRuido(t) {
  // tira o que está entre parênteses quando é só aviso (karaokê version, com letra, tom...)
  t = t.replace(/[([{【［「][^)\]}】］」]*[)\]}】］」]/g, (x) => { const d = x.slice(1, -1); return EH_KARAOKE.test(d) || soRuido(d) || /\b(tom|key|bpm|lyrics?|letra|remaster|ao vivo|live|official|oficial|cover|clipe)\b/i.test(d) || /^[+-]?\d/.test(d) ? " " : x; });
  t = t.replace(/\b(vers[aã]o|version|versi[oó]n)?\s*(karaok[eêé]s?|karaiok|videok[eê]|samba-?ok[eê])\b\s*(vers[aã]o|version|versi[oó]n|oficial|official|profissional|instrumental|playback|hd|em hd|com letra|with lyrics|songs? with lyrics|c\/ ?letra)*/gi, " \u0001 ").replace(/(?<![\p{L}])karaok[eêé](?![\p{L}])/giu, " \u0001 ");
  t = t.replace(/\b(playback|instrumental|backing track|with lyrics|com letra|con letra|in the style of|made famous by|originally performed by|popularizad[oa] por|no estilo de|full hd|\bhd\b|\bhq\b|\b4k\b)\b/gi, (x) => (/style of|famous by|performed by|zad[oa] por|estilo de/i.test(x) ? " - " : " \u0001 "));
  return t;
}
export function partes(titulo) {
  if (!EH_KARAOKE.test(titulo) || NAO_E_MUSICA.test(titulo)) return null;
  let t = titulo.replace(/&amp;/g, "&").replace(/&#39;|&quot;/g, "'").replace(/#[\p{L}\p{N}_]+/gu, " ").replace(/\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}\u200d\ufe0f★☆♪♫►▶]/gu, " ");
  t = semRuido(t);
  const p = t.split(/\s[-–—|•·:]+\s|\s?[|｜•∷]\s?|\s[-–—]|[-–—]\s|\u0001|\s\/\/?\s|(?<=\p{L}):\s/u).map(pontas).filter((x) => x && /[\p{L}\p{N}]/u.test(x) && !soRuido(x) && !/^(tom|key|bpm)\b/i.test(x));
  return p.length ? p : null;
}
const PEQ = new Set("e de do da dos das o a os as no na nos nas um uma em com sem por pra pro para que ao à te me se y la el los las del en con un una mi tu of the and to in on for at".split(" "));
export function bonito(t) {
  t = pontas(t); const l = t.replace(/[^\p{L}]/gu, ""); const grita = l.length > 3 && l === l.toUpperCase(), sussurra = l === l.toLowerCase();
  if (!grita && !sussurra) return t;
  return t.toLowerCase().split(" ").map((w, i) => (i && PEQ.has(w) ? w : w.replace(/^[^\p{L}]*\p{L}/u, (x) => x.toUpperCase()))).join(" ");
}
const chaveArt = (a) => limpo(a).replace(/\b(e|and|y|feat|ft|part|os|as|the|banda|grupo|mc)\b/g, " ").replace(/\s+/g, " ").trim();

// Em cada canal, o lado que se repete mais é o do artista. Artistas já conhecidos valem mais que isso.
export const FAMOSOS = "Avril Lavigne,Alanis Morissette,The Cranberries,No Doubt,Paramore,Simple Plan,Blink-182,Pink,Christina Aguilera,Kelly Clarkson,Amy Winehouse,Alicia Keys,Shania Twain,Bonnie Tyler,Cyndi Lauper,Gloria Gaynor,Roxette,The Police,Maroon 5,The Killers,Radiohead,Pearl Jam,Foo Fighters,Imagine Dragons,Lana Del Rey,Billie Eilish,Harry Styles,One Direction,Justin Bieber,Enrique Iglesias,Ricky Martin,Rouge,Kelly Key,Sandy & Junior,Charlie Brown Jr.,CPM 22,NX Zero,Fresno,Raça Negra,Exaltasamba,Sorriso Maroto,Calcinha Preta,Banda Calypso,Aviões do Forró,Marília Mendonça,Maiara & Maraisa,Bruno & Marrone,Tim Maia,Djavan,Cazuza,Rita Lee,Lulu Santos,Kid Abelha,Paralamas do Sucesso,RBD,Elvis Presley,Michael Jackson,Queen,The Beatles,Madonna,Shakira,Luis Miguel,Maná,Thalía,Paulina Rubio,Selena,Juanes,Karol G,Bad Bunny,Anahí,Dulce María,Belinda,Julieta Venegas,Alejandro Sanz,Laura Pausini,Whitney Houston,Celine Dion,Adele,Beyoncé,Rihanna,Taylor Swift,Bruno Mars,Coldplay,Oasis,U2,Bon Jovi,Guns N' Roses,AC/DC,Nirvana,Metallica,Aerosmith,Scorpions,Journey,Eagles,Elton John,Frank Sinatra,Stevie Wonder,Bee Gees,ABBA,Cher,Tina Turner,Lady Gaga,Katy Perry,Britney Spears,Ed Sheeran,Sam Smith,Dua Lipa,Olivia Rodrigo,Sabrina Carpenter,Ariana Grande,Miley Cyrus,Evanescence,Linkin Park,Green Day,Red Hot Chili Peppers,Spice Girls,Backstreet Boys,Roberto Carlos,Jorge & Mateus,Henrique & Juliano,Gusttavo Lima,Zé Neto & Cristiano,Ana Castela,Simone & Simaria,Wesley Safadão,Fernando & Sorocaba,Leonardo,Daniel,Zezé Di Camargo & Luciano,Ferrugem,Péricles,Thiaguinho,Turma do Pagode,Fundo de Quintal,Zeca Pagodinho,Anitta,Ludmilla,Luísa Sonza,Pitty,Skank,Titãs,Legião Urbana".split(",");
export function organizar(videos, conhecidos = []) {
  const C = new Set([...conhecidos, ...FAMOSOS].map(chaveArt)), canais = {}, saida = [], freq = {};
  for (const v of videos) { v.p = partes(v.titulo);
    // "Fábio Jr Alma Gêmea": sem traço, mas começa ou termina com um artista conhecido
    if (v.p && v.p.length === 1) { const w = v.p[0].split(" "); for (let n = Math.min(5, w.length - 1); n > 0; n--) { const ini = w.slice(0, n).join(" "), fim = w.slice(-n).join(" "); if ((n > 1 || ini.length > 4) && C.has(chaveArt(ini))) { v.p = [ini, w.slice(n).join(" ")]; break; } if ((n > 1 || fim.length > 4) && C.has(chaveArt(fim))) { v.p = [fim, w.slice(0, -n).join(" ")]; break; } } } if (v.p && v.p.length >= 2) { (canais[v.canal] ??= []).push(v); for (const x of [v.p[0], v.p[1]]) { const k = chaveArt(x); freq[k] = (freq[k] || 0) + 1; } } }
  for (const l of Object.values(canais)) {
    const dist = (i) => new Set(l.map((v) => chaveArt(v.p[i]))).size, conh = (i) => l.filter((v) => C.has(chaveArt(v.p[i]))).length;
    const c0 = conh(0), c1 = conh(1), ladoArt = c0 !== c1 ? (c0 > c1 ? 0 : 1) : dist(0) < dist(1) ? 0 : 1;
    for (const v of l) {
      let a = ladoArt; const k0 = C.has(chaveArt(v.p[0])), k1 = C.has(chaveArt(v.p[1])); if (k0 !== k1) a = k0 ? 0 : 1; else if (!k0) { const f0 = freq[chaveArt(v.p[0])], f1 = freq[chaveArt(v.p[1])]; if (f0 >= 3 && f1 === 1) a = 0; else if (f1 >= 3 && f0 === 1) a = 1; }
      const nome = bonito(v.p[1 - a]).replace(/\s*\((?:part|feat|ft|com)\b[^)]*\)/i, ""), artista = bonito(v.p[a]).replace(/^(by|por)\s+/i, "");
      if (!limpo(nome) || !limpo(artista) || nome.length > 70 || artista.length > 60) continue;
      saida.push({ nome, artista, id: v.id, vistas: v.vistas || 0, quando: v.quando || "", lingua: v.lingua || "" });
    }
  }
  return saida;
}
const mesmoArt = (a, b) => { const A = new Set(chaveArt(a).split(" ")); return chaveArt(b).split(" ").some((x) => x.length > 1 && A.has(x)); };
// Junta com a lista atual (que fica na frente, já conferida) e devolve no formato do app.
export function juntar(atual, novas, limite = 25000, porMusica = 3) {
  const ix = new Map(), L = [], usados = new Set();
  const chave = (n) => limpo(n.replace(/\([^)]*\)/g, "") || n).replace(/ /g, "");
  const poe = (m, fixo) => {
    const k = chave(m.nome), l = ix.get(k) || []; let x = l.find((y) => mesmoArt(y.artista, m.artista));
    if (!x) { x = { id: fixo ? m.id : null, nome: m.nome, artista: m.artista, videos: [], v: 0, q: "", l: m.l || "en" }; l.push(x); ix.set(k, l); L.push(x); }
    for (const v of m.videos) if (!usados.has(v) && (fixo || x.videos.length < porMusica)) { usados.add(v); x.videos.push(v); }
    x.v += m.v || 0; if (m.q > x.q) x.q = m.q; return x;
  };
  const umAno = new Date(Date.now() - 400 * 864e5).toISOString();   // as novas ainda têm poucas visualizações: sobem na ordem
  for (const m of atual) poe({ ...m, v: 1e12 }, true);
  for (const n of [...novas].sort((a, b) => b.vistas - a.vistas)) poe({ nome: n.nome, artista: n.artista, videos: [n.id], v: n.vistas * (n.quando > umAno ? 4 : 1), q: n.quando, l: n.lingua });
  const base = L.filter((x) => x.id && x.videos.length), livres = Math.max(0, limite - base.length), ids = new Set(base.map((x) => x.id));
  // metade em português, 30% em inglês e 20% em espanhol; o que sobrar de uma língua vai para as outras
  const cand = L.filter((x) => !x.id && x.videos.length).sort((a, b) => b.v - a.v), cota = { pt: livres * .5, en: livres * .3, es: livres * .2 }, sim = new Set();
  for (const x of cand) if (cota[x.l] > 0) { cota[x.l]--; sim.add(x); }
  for (const x of cand) { if (sim.size >= livres) break; sim.add(x); }
  const resto = cand.filter((x) => sim.has(x)).slice(0, livres);
  for (const x of resto) { const i = limpo(x.nome + " " + x.artista).replace(/ /g, "-").slice(0, 52) || "m"; let j = i, n = 2; while (ids.has(j)) j = i + "-" + n++; ids.add(j); x.id = j; }
  return [...base, ...resto].map((x) => ({ id: x.id, nome: x.nome, artista: x.artista, videos: x.videos, lingua: x.l }));
}

export const lerLista = (d) => (Array.isArray(d) ? d : d.m.map(([id, nome, artista, v]) => ({ id, nome, artista, videos: v.split(" ") })));
export const compactar = (l) => JSON.stringify({ v: 2, m: l.map((x) => [x.id, x.nome, x.artista, x.videos.join(" ")]) }).replace(/\],\[/g, "],\n[");
