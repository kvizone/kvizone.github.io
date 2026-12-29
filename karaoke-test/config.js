// KARAOKÊ PARA BAR (teste): o que muda de um bar para outro fica aqui.
export const CONFIG = {
  maxPessoas: 100,
  segundosChamada: 10,          // tempo para a pessoa chegar ao microfone antes do vídeo
  endereco: "prismo.space/karaoke-test",
  nota: {
    ligada: true,               // false: acaba a música e já chama a próxima
    segundosVotar: 15,          // tempo para a plateia escolher as estrelas
    segundosMostrar: 9,         // tempo da nota na tela
    segundosParaValer: 90,      // se o administrador pular antes disso, não tem nota
  },
  // Banco deste bar (Firebase > Realtime Database), separado do karaokê da PRISMO.
  // Sem apiKey, tudo funciona só entre abas do mesmo navegador (serve para testar).
  firebase: { apiKey: "", authDomain: "", databaseURL: "", projectId: "", appId: "" },
};
