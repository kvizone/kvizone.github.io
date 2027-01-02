#!/usr/bin/env python3
"""Cria envio.json: cada arquivo do site com tamanho, marca e de onde vem. Uso: envio.py <pasta pronta> <pasta dos clones>"""
import hashlib, json, os, subprocess, sys
from urllib.parse import quote
pronto, src = sys.argv[1:3]; aqui = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sha = lambda d: subprocess.check_output(['git', '-C', d, 'rev-parse', 'HEAD'], text=True).strip()
V = {'jogos': sha(src + '/jogos'), **{r: sha(f'{src}/ext/{r}') for r in os.listdir(src + '/ext')}}
L = []
for d, _, fs in os.walk(pronto):
    for f in fs:
        p = os.path.relpath(os.path.join(d, f), pronto); b = open(os.path.join(d, f), 'rb').read(); r = p.split('/')[0]
        if os.path.exists(f'{aqui}/cloudflare/troca/{p}'): de = ['site', 'cloudflare/troca/' + p]
        elif r in V: de = [r, p[len(r) + 1:]]
        else: de = ['site', p]
        L.append(['/' + p, hashlib.sha256(b).hexdigest()[:32], len(b), de[0], quote(de[1])])
json.dump({'versoes': V, 'arquivos': sorted(L)}, open(aqui + '/cloudflare/envio.json', 'w'), separators=(',', ':'))
print(len(L), sum(x[2] for x in L) // 1024, 'KB')
