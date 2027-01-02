# PRISMO no Cloudflare

- `servidor.js`: o /api (convites, kits e apagar conta). Precisa do banco D1 `prismo`, ligado como `DB`.
- `banco.sql`: tabelas do banco.
- `troca/`: arquivos do repositório `jogos` com ajuste para o endereço de teste (login de verdade fora do prismo.space).
- `montar.py`: junta site, `jogos` e os repositórios soltos (cat.robot, life-snake, mimica-v1, picking-panic, se_vira) em uma pasta só.
- `envio.json`: lista do que foi enviado. `carga.js`: programa temporário que leva os arquivos do GitHub para o Cloudflare; é apagado depois de cada envio.
- A antiga página principal virou `/lista/`. O aplicativo lê dela a lista de jogos e o horóscopo: jogo novo entra lá.

Endereço de teste: https://prismo.prismo-studio.workers.dev. O prismo.space continua no GitHub Pages até a troca do domínio.
