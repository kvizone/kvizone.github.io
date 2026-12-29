// KARAOKÊ PARA BAR (teste): o que muda de um bar para outro fica aqui.
export const CONFIG = {
  maxPessoas: 100,
  segundosChamada: 10,          // tempo para a pessoa chegar ao microfone antes do vídeo
  endereco: "prismo.space/karaoke-test",
  nota: {
    segundosAntes: 30,          // a votação abre no celular quando falta isto para a música acabar
    segundosDepois: 10,         // e continua aberta por mais isto depois do fim (fecha antes se todos votarem)
    segundosVotar: 15,          // quando a música é pulada antes da votação abrir
    segundosMostrar: 10,        // resultado na tela, já chamando quem canta a seguir
    segundosParaValer: 90,      // se o administrador pular antes disso, a música não conta
    minimoVotos: 3,             // com menos votos a nota aparece, mas não entra no ranking
    pesoVoz: .2,                // só quando o celular de quem canta estiver ouvindo; o resto é da plateia
  },
  segundosTomate: 3,            // intervalo entre um tomate e outro (também está nas regras do banco)
  maxReacoes: 20,               // no ranking, cada pessoa conta até 20 reações por música
  // Banco deste bar (Firebase > Realtime Database).
  // Sem apiKey, tudo funciona só entre abas do mesmo navegador (serve para testar).
  // Por enquanto usa o mesmo projeto do karaokê da PRISMO, em uma gaveta só dele (bar/). Para mudar de projeto, troque só estas linhas.
  firebase: {
    apiKey: "AIzaSyC8DdxbFktz7Vb_3R06ZVil8xNP_VIpslk",
    authDomain: "prismo-karaoke.firebaseapp.com",
    databaseURL: "https://prismo-karaoke-default-rtdb.firebaseio.com",
    projectId: "prismo-karaoke",
    appId: "1:136544228360:web:c6403b417ae2d92cad2dbd",
  },
};
