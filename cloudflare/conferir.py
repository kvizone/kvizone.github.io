#!/usr/bin/env python3
"""Confere a pasta pronta antes de cada envio. Se algo falhar, não envie. Uso: conferir.py <pasta pronta>
Olha: código quebrado, arquivo citado que não existe, tamanho e quantidade dentro do plano grátis do Cloudflare."""
import json, os, re, subprocess, sys
raiz = os.path.abspath(sys.argv[1]); erros = []; avisos = []
TEM = {'/' + os.path.relpath(os.path.join(d, f), raiz) for d, _, fs in os.walk(raiz) for f in fs}
aqui = os.path.dirname(os.path.abspath(__file__))
FORA = tuple('/' + x + '/' for x in json.loads(re.search(r"NO_GITHUB = (\[.*?\])", open(aqui + '/servidor.js').read())[1].replace("'", '"')))  # ainda vem do GitHub
def existe(u): return u in TEM or u.rstrip('/') + '/index.html' in TEM
for p in sorted(TEM):
    a = raiz + p; n = os.path.getsize(a)
    if n > 24 * 2**20: erros.append(f'{p}: {n >> 20} MB, o limite é 25 MB por arquivo')
    elif n > 2 * 2**20: avisos.append(f'{p}: {n / 2**20:.1f} MB, pesado para celular')
    if p.endswith(('.js', '.mjs')):
        t = open(a, encoding='utf-8').read(); m = bool(re.search(r'^\s*(import|export)\b|[;}]export\s*\{|\bimport\.meta\b', t, re.M))
        r = subprocess.run(['node', '--check', '--input-type=' + ('module' if m else 'commonjs')], input=t, capture_output=True, text=True)
        if r.returncode: erros.append(f'{p}: código quebrado: ' + ' '.join(r.stderr.split('\n')[1:5])[:200])
    if p.endswith('.json') or p.endswith('.webmanifest'):
        try: json.load(open(a, encoding='utf-8'))
        except ValueError as e: erros.append(f'{p}: {e}')
    if p.endswith(('.html', '.js', '.css')):
        t = open(a, encoding='utf-8', errors='ignore').read(); base = os.path.dirname(p); b = re.search(r'<base href="([^"]+)"', t); base = b[1].rstrip('/') if b else base
        R = re.findall(r'''(?:src|href)=["']([^"'$`{}<>\s]+)["']''', t) if p.endswith('.html') else []
        R += re.findall(r'''(?:from|import)\s*\(?\s*["'](\.?\.?/[^"'$`]+)["']''', t) + ([] if p.endswith('.js') else re.findall(r'''url\(["']?([^"')$`{}]+)["']?\)''', t))
        for u in set(R):
            u = re.split(r'[?#]', u)[0]
            if not u or re.match(r'[a-z]+:|//', u, re.I): continue
            c = os.path.normpath(u if u.startswith('/') else base + '/' + u) + ('/' if u.endswith('/') else ''); c = c.replace('//', '/')
            if c == '/' or existe(c): continue
            if (c + '/').startswith(FORA): continue
            erros.append(f'{p}: aponta para {c}, que não existe')
if len(TEM) > 18000: erros.append(f'{len(TEM)} arquivos; o plano grátis aceita 20.000')
for x in avisos: print('aviso ', x)
for x in erros: print('ERRO  ', x)
print(f'{len(TEM)} arquivos,', 'pode enviar' if not erros else f'{len(erros)} erro(s)'); sys.exit(bool(erros))
