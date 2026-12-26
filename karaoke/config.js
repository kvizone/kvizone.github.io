// KARAOKÊ: o que muda de uma versão para outra fica aqui.
export const CONFIG = {
  marca: "KARAOKÊ",
  maxPessoas: 30,
  segundosChamada: 10,      // tempo para a pessoa chegar ao microfone antes do vídeo
  endereco: "prismo.space/karaoke",
  // Banco só do karaokê (Firebase > Realtime Database), separado do banco dos jogos.
  // A chave é pública mesmo: quem protege o banco são as regras (regras-do-banco.json).
  // Sem apiKey, a sala funciona só entre abas do mesmo navegador (serve para testar).
  firebase: {
    apiKey: "AIzaSyC8DdxbFktz7Vb_3R06ZVil8xNP_VIpslk",
    authDomain: "prismo-karaoke.firebaseapp.com",
    databaseURL: "https://prismo-karaoke-default-rtdb.firebaseio.com",
    projectId: "prismo-karaoke",
    appId: "1:136544228360:web:c6403b417ae2d92cad2dbd",
  },
};
