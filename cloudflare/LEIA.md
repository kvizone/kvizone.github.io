# PRISMO no Cloudflare

- `servidor.js`: o /api (convites, kits e apagar conta) e a ponte com o GitHub. Precisa do banco D1 `prismo`, ligado como `DB`.
- **O que mora onde:** site, app, login, karaokê, lista de jogos e máquina (`jogos/maquina`, `easy.js`, `nomes.js`) ficam no Cloudflare e só mudam com um novo envio. Os outros jogos, o Wordmila e o portfólio vêm do GitHub na hora: mudou lá, muda no site em uns 5 minutos.
- **Passar um jogo para o Cloudflare:** acrescente a pasta em `PASSARAM`, no `montar.py`, e faça um novo envio. O link não muda.
- **Endereço principal: www.prismo.space.** O login e o app instalado ficam guardados nele; prismo.space, sem www, só redireciona para lá.
- `banco.sql`: tabelas do banco.
- `troca/`: `banco.js` da máquina, que também aceita o endereço de teste.
- `montar.py`: junta em uma pasta só o que mora no Cloudflare.
- `envio.json`: lista do que foi enviado. `carga.js`: programa temporário que leva os arquivos do GitHub para o Cloudflare; é apagado depois de cada envio.
- A antiga página principal virou `/lista/`. O aplicativo lê dela a lista de jogos e o horóscopo: jogo novo entra lá.

Endereço de teste: https://prismo.prismo-studio.workers.dev. O prismo.space continua no GitHub Pages até a troca do domínio.
