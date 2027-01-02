// Temporário: leva os arquivos do GitHub (via jsDelivr, em versões fixas) para o envio do Cloudflare, em lotes pequenos.
const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
export default { async fetch(r, env) {
  const u = new URL(r.url); if (u.searchParams.get('k') !== env.CHAVE) return new Response('', { status: 404 });
  if (u.pathname === '/lista') { const x = await fetch(u.searchParams.get('de')); if (!x.ok) return json({ erro: x.status }, 502); const t = await x.text(); await env.KV.put('lista', t); return json({ ok: t.length }); }
  if (u.pathname === '/lote') {
    const i = +u.searchParams.get('i'), l = await env.KV.get('lotes', 'json'), L = l.lotes[i], f = new FormData(), ruins = [];
    await Promise.all(L.map(async ([h, url, tipo]) => { const x = await fetch(url); if (!x.ok) return ruins.push([url, x.status]); const b = new Uint8Array(await x.arrayBuffer()), d = new Uint8Array(await crypto.subtle.digest('SHA-256', b)); if (d.slice(0, 16).toHex() !== h) return ruins.push([url, 'diferente']); f.append(h, new File([b.toBase64()], h, { type: tipo }), h); }));
    if (ruins.length) return json({ i, ruins }, 502);
    const x = await fetch(`https://api.cloudflare.com/client/v4/accounts/${env.CONTA}/workers/assets/upload?base64=true`, { method: 'POST', headers: { authorization: 'Bearer ' + l.jwt }, body: f }), d = await x.json();
    if (d.result?.jwt) await env.KV.put('pronto', d.result.jwt); return json({ i, s: x.status, fim: !!d.result?.jwt, erros: d.errors }, x.ok ? 200 : 502);
  }
  return new Response(`<!doctype html><meta charset=utf-8><title>Envio</title><p id=a>Enviando</p><script>(async()=>{const k=${JSON.stringify(env.CHAVE)},n=+new URLSearchParams(location.search).get('n'),a=document.getElementById('a');let feitos=0,i=0;const mal=[];const um=async()=>{while(i<n){const q=i++;let ok=0,t='';for(let v=0;v<4&&!ok;v++){const r=await fetch('/lote?k='+k+'&i='+q).catch(e=>null);ok=r&&r.ok;t=r?await r.text():'rede';if(!ok)await new Promise(o=>setTimeout(o,1500*(v+1)))}if(ok)feitos++;else mal.push(q+': '+t.slice(0,300));a.textContent=feitos+' de '+n}};await Promise.all([um(),um(),um()]);a.textContent='FIM '+feitos+' de '+n+' '+mal.join(' | ')})()</script>`, { headers: { 'content-type': 'text/html' } });
} };
