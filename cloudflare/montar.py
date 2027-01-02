#!/usr/bin/env python3
"""Junta o site, os jogos e os repositórios soltos em uma pasta só, pronta para o Cloudflare.
Uso: montar.py <pasta do site> <pasta do jogos> <pasta com os repositórios soltos> <saída>"""
import os, shutil, sys
site, jogos, soltos, saida = sys.argv[1:5]
FORA = {'.git', 'ferramentas', 'ferramentas-desafios', 'cloudflare', 'node_modules', '.github', '.cursor', '.vscode'}
ARQ = {'README.md', 'ROADMAP.md', 'firestore.rules', 'CNAME', '.gitignore', '.DS_Store', '.nojekyll'}
def levar(de, para):
    for d, ps, fs in os.walk(de):
        ps[:] = [p for p in ps if p not in FORA]
        for f in fs:
            if f in ARQ or f.endswith('.md'): continue
            o = os.path.join(d, f); a = os.path.join(para, os.path.relpath(o, de)); os.makedirs(os.path.dirname(a), exist_ok=True); shutil.copyfile(o, a)
shutil.rmtree(saida, ignore_errors=True)
levar(site, saida); levar(jogos, saida + '/jogos')
for r in sorted(os.listdir(soltos)): levar(f'{soltos}/{r}', f'{saida}/{r}')
levar(site + '/cloudflare/troca', saida)
print(sum(len(f) for _, _, f in os.walk(saida)), 'arquivos')
