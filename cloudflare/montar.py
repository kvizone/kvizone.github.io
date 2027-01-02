#!/usr/bin/env python3
"""Junta em uma pasta só o que mora no Cloudflare: o site, o app, o karaokê e as partes do repositório jogos que já passaram.
O resto dos jogos vem do GitHub pela ponte (servidor.js).
Uso: montar.py <pasta do site> <pasta do jogos> <saída>"""
import os, shutil, sys
site, jogos, saida = sys.argv[1:4]
# Para passar um jogo para o Cloudflare, acrescente a pasta dele aqui. A máquina vem junto porque é dela que saem o login e a coleção do app.
PASSARAM = ['maquina', 'easy.js', 'nomes.js']
FORA = {'.git', 'ferramentas', 'ferramentas-desafios', 'cloudflare', 'node_modules', '.github', '.cursor', '.vscode'}
ARQ = {'README.md', 'ROADMAP.md', 'firestore.rules', 'CNAME', '.gitignore', '.DS_Store', '.nojekyll'}
def levar(de, para):
    for d, ps, fs in os.walk(de):
        ps[:] = [p for p in ps if p not in FORA]
        for f in fs:
            if f in ARQ or f.endswith('.md'): continue
            o = os.path.join(d, f); a = os.path.join(para, os.path.relpath(o, de)); os.makedirs(os.path.dirname(a), exist_ok=True); shutil.copyfile(o, a)
shutil.rmtree(saida, ignore_errors=True)
levar(site, saida); os.makedirs(saida + '/jogos', exist_ok=True)
for n in PASSARAM:
    o = f'{jogos}/{n}'
    levar(o, f'{saida}/jogos/{n}') if os.path.isdir(o) else shutil.copyfile(o, f'{saida}/jogos/{n}')
levar(site + '/cloudflare/troca', saida)
print(sum(len(f) for _, _, f in os.walk(saida)), 'arquivos')
