// KARAOKÊ: o que muda de uma versão para outra fica aqui.
export const CONFIG = {
  marca: "KARAOKÊ",
  maxPessoas: 30,
  segundosChamada: 10,      // tempo para a pessoa chegar ao microfone antes do vídeo
  endereco: "prismo.space/karaoke",
  // Banco só do karaokê (Firebase > Realtime Database), separado do banco dos jogos.
  // Enquanto estiver vazio, a sala funciona só entre abas do mesmo navegador (serve para testar).
  firebase: { apiKey: "", authDomain: "", databaseURL: "", projectId: "", appId: "" },
};
