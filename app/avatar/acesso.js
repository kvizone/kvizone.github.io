// Situação de cada peça do avatar. É só mudar a palavra aqui: a tela se ajusta sozinha.
// 'livre'      liberada para todo mundo desde o começo
// 'conquista'  vai ser prêmio (a Karla ainda vai definir qual medalha libera cada uma)
// 'futuro'     pronta, mas ainda sem destino definido
// Tudo que não é 'livre' aparece só com um cadeado, sem nome e sem desenho, para não dar spoiler.
// Quem ganhar uma peça passa a ver e usar: ela entra em "pecas" no cadastro da pessoa, como 'chapeu.coroa'.
export const ACESSO = {
  'blusa.gato': 'livre',                // 1 Gato
  'blusa.prismo': 'livre',              // 2 PRISMO
  'blusa.listrada': 'livre',            // 3 Marinheira
  'blusa.regata': 'livre',              // 4 Regata
  'blusa.coracao': 'livre',             // 5 Coração
  'blusa.raio': 'livre',                // 6 Raio
  'blusa.arcoiris': 'livre',            // 7 Arco-íris
  'blusa.tiedye': 'conquista',             // 8 Tie-dye
  'blusa.time': 'conquista',            // 9 Camisa da Rainha
  'blusa.havaiana': 'futuro',           // 10 Havaiana
  'blusa.xadrez': 'conquista',             // 11 Flanela
  'blusa.social': 'futuro',             // 12 Com gravata
  'blusa.pamonha': 'futuro',            // 13 Moletom Pamonha
  'blusa.moletom': 'conquista',         // 14 Moletom miau
  'blusa.sueter': 'conquista',          // 15 Suéter
  'blusa.colegial': 'conquista',        // 16 Colegial
  'blusa.jeans': 'conquista',              // 17 Jaqueta jeans
  'blusa.couro': 'conquista',           // 18 Jaqueta de couro
  'blusa.puffer': 'futuro',             // 19 Puffer
  'blusa.dourado': 'futuro',            // 20 Blazer de show
  'calca.marrom': 'livre',              // 21 Marrom
  'calca.jeans': 'livre',               // 22 Jeans
  'calca.preta': 'futuro',              // 23 Jeans preto
  'calca.rasgada': 'conquista',            // 24 Rasgada
  'calca.larga': 'livre',               // 25 Pantalona
  'calca.sino': 'futuro',               // 26 Boca de sino
  'calca.moletom': 'futuro',            // 27 Moletom
  'calca.cargo': 'conquista',              // 28 Cargo
  'calca.esporte': 'futuro',            // 29 Esportiva
  'calca.xadrez': 'futuro',             // 30 Xadrez
  'calca.pijama': 'futuro',             // 31 Pijama
  'calca.raios': 'futuro',              // 32 Raios
  'calca.bermuda': 'livre',             // 33 Bermuda
  'calca.shortjeans': 'livre',          // 34 Short jeans
  'calca.praia': 'futuro',              // 35 Short de praia
  'calca.corrida': 'futuro',            // 36 Short de corrida
  'calca.saia': 'livre',                // 37 Saia plissada
  'calca.saiajeans': 'futuro',          // 38 Saia jeans
  'calca.tule': 'livre',                // 39 Saia de tule
  'calca.jardineira': 'livre',          // 40 Jardineira
  'sapato.tenis': 'livre',              // 41 Tênis rosa
  'sapato.cano': 'livre',               // 42 Cano alto
  'sapato.bota': 'livre',               // 43 Bota
  'sapato.galocha': 'livre',            // 44 Galocha
  'sapato.coturno': 'conquista',           // 45 Coturno
  'sapato.social': 'futuro',            // 46 Sapato social
  'sapato.chinelo': 'conquista',        // 47 Chinelo
  'sapato.meia': 'conquista',           // 48 Chinelo com meia
  'sapato.pantufa': 'conquista',        // 49 Pantufa de coelho
  'sapato.patins': 'conquista',         // 50 Patins
  'chapeu.bone': 'livre',               // 51 Boné
  'chapeu.gorro': 'livre',              // 52 Gorro
  'chapeu.bucket': 'livre',             // 53 Bucket
  'chapeu.cartola': 'conquista',        // 54 Cartola
  'chapeu.coroa': 'conquista',          // 55 Coroa
  'chapeu.palha': 'conquista',          // 56 Chapéu de palha
  'chapeu.boina': 'conquista',          // 57 Boina
  'chapeu.fone': 'conquista',           // 58 Fone
  'bolsa.mochila': 'conquista',         // 59 Mochila
  'bolsa.gatinha': 'conquista',         // 60 Mochila da gata
  'bolsa.tiracolo': 'conquista',        // 61 Tiracolo
  'bolsa.pochete': 'conquista',         // 62 Pochete
  'bolsa.ecobag': 'conquista',          // 63 Ecobag
  'bolsa.pelucia': 'conquista',         // 64 Bolsa com pelúcia
  'mao.microfone': 'conquista',         // 65 Microfone
  'mao.balao': 'conquista',             // 66 Balão
  'mao.cafe': 'conquista',              // 67 Café gelado
  'mao.controle': 'conquista',          // 68 Controle
  'mao.pirulito': 'conquista',          // 69 Pirulito
  'mao.skate': 'conquista',             // 70 Skate
  // bichinhos: os de baixo são, por enquanto, só robôs do Plushover
  'bicho.gata': 'livre',
  'bicho.pitu': 'livre',
  'bicho.madame': 'livre',
  'bicho.pacoca': 'futuro',
  'bicho.quiabo': 'futuro',
  'bicho.urso': 'futuro',
};
export const livre = (lugar, id) => !id || ACESSO[lugar + '.' + id] === 'livre';
