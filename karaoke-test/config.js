// KARAOKÊ PARA BAR (teste): o que muda de um bar para outro fica aqui.
export const CONFIG = {
  maxPessoas: 100,
  segundosChamada: 10,          // tempo para a pessoa chegar ao microfone antes do vídeo
  endereco: "prismo.space/karaoke-test",
  nota: {
    segundosVotar: 30,          // a votação fecha antes se todos votarem
    segundosMostrar: 13,        // resultado na tela
    segundosParaValer: 90,      // se o administrador pular antes disso, a música não conta
    minimoVotos: 3,             // com menos votos a nota aparece, mas não entra no ranking
    pesoVoz: .2,                // só quando o celular de quem canta estiver ouvindo; o resto é da plateia
  },
  segundosTomate: 3,            // intervalo entre um tomate e outro (também está nas regras do banco)
  maxReacoes: 20,               // no ranking, cada pessoa conta até 20 reações por música
  // Banco deste bar (Firebase > Realtime Database), separado do karaokê da PRISMO.
  // Sem apiKey, tudo funciona só entre abas do mesmo navegador (serve para testar).
  firebase: { apiKey: "", authDomain: "", databaseURL: "", projectId: "", appId: "" },
};
