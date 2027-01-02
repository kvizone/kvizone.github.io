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
- `firestore.rules`: regras publicadas no Firebase (projeto prismo-jogos). Mudou lá, mude aqui.
- `conferir.py`: conferência automática antes de cada envio. Com erro, não envie.

## Oficial e teste (planejado, ainda não está ligado)
Hoje só existe o `prismo`, que atende os dois endereços com o banco `prismo`. A separação abaixo espera o ok da Karla. Ordem: criar o `prismo-oficial`, conferir, trocar a rota, e só por último ligar o `prismo` ao banco de teste.

| | Servidor | Endereço | Banco D1 |
|---|---|---|---|
| Teste | `prismo` | https://prismo.prismo-studio.workers.dev | `prismo-teste` |
| Oficial | `prismo-oficial` | https://www.prismo.space | `prismo` |

Tudo vai primeiro para o teste. Karla testa e aprova, e só então a mesma versão vai para o oficial. Contas, rankings e avatares (Firebase) são os mesmos nos dois; convites e kits são separados.
O `prismo-oficial` está ligado como rota (`www.prismo.space/*`), não como domínio próprio: é isso que deixa o portfólio passar direto para o GitHub.

## Cada envio
1. `montar.py . ../jogos ../pronto` e `conferir.py ../pronto`.
2. `envio.py`, commit e push no ramo `cloudflare`.
3. Enviar para o teste. Depois da aprovação, para o oficial.
4. Abrir entrada, app, um jogo, karaokê, máquina e portfólio no endereço.

## Jogo novo
1. Pasta `jogos/<nome>/` neste repositório, com `index.html` e tudo que ele usa. Nada no repositório antigo `jogos`.
2. Entra na lista em `/lista/`. De graça ou para assinante: `app/plano.js`.
3. Ranking sempre com limite de leitura (10 a 20 por vez), sem escuta ligada à toa. Cada leitura gasta a cota do Firebase.
4. Imagem em webp, e o jogo inteiro com menos de 2 MB, se der.

## Orçamento e teste para cliente
Ficam só no GitHub, em um repositório próprio, com o link `kvizone.github.io/<nome>/`. Não entram no Cloudflare, no app nem na lista. Depois de usar, é só apagar o repositório.
O repositório é público: não coloque preço nem dado do cliente que não possa ser visto por outras pessoas.

## Limites do plano grátis (conferidos em 02/01/2027)
- Arquivo que mora no Cloudflare: sem limite de acessos e sem custo. Até 20.000 arquivos, 25 MB cada.
- Servidor (`/api` e a ponte): 100 mil pedidos por dia. Cada arquivo de jogo que ainda vem do GitHub gasta 1. Passou disso, o plano pago custa US$ 5 por mês.
- D1: 5 milhões de linhas lidas e 100 mil gravadas por dia, 5 GB.
- Firestore: 50 mil leituras e 20 mil gravações por dia. É o primeiro que deve apertar.
