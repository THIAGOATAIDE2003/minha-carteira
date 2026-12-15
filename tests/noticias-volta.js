/* 1.178.1: voltar para o app busca as notícias (com a trava de 8 min). Uso: node tests/noticias-volta.js */
const { chromium } = require('playwright'); const path = require('path'), APP = 'file://' + path.resolve(__dirname, '..', 'index.html');
(async () => { const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 400, height: 900 } })).newPage(); let f = 0, n = 0; const ok = (m, c, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  await p.route('**/*', r => { const u = r.request().url(); if (u.startsWith('file:')) return r.continue(); if (/api\.github\.com\/repos\/.*\/contents\/noticias\.json/.test(u)) { n++; return r.fulfill({ status: 200, contentType: 'application/json', headers: { etag: '"e' + n + '"', 'access-control-allow-origin': '*', 'access-control-expose-headers': 'etag' }, body: JSON.stringify({ v: 1, at: Math.floor(Date.now() / 1000), itens: [], fontes: {} }) }) } return r.abort() });
  await p.addInitScript(() => { window.__APORTE_TESTE__ = 1; localStorage.clear(); localStorage.setItem('minha-carteira-v1', JSON.stringify({ keys: { gh: 'x', repo: 'a/b' }, pend: [], trades: [], fx: { rate: 5, src: 'manual' }, quotes: {} })) });
  await p.goto(APP); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(2500);
  const n0 = n; ok('ao abrir, busca as notícias 1 vez', n0 >= 1, n0);
  const vis = async () => { await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')) }); await p.waitForTimeout(600) };
  await vis(); ok('voltar logo depois (menos de 8 min): não busca de novo', n === n0, [n0, n]);
  await p.evaluate(() => { NT.at = Date.now() - 9 * 60000 }); await vis(); ok('voltar depois de 9 min: busca as notícias na hora', n === n0 + 1, [n0, n]);
  const av = await p.evaluate(() => { const at0 = NT.d.at, h = x => { NT.d.at = Date.now() / 1000 - x * 3600; NT.busy = false; NT.err = ''; return ntAviso() }, o = { f: h(1), v: h(5), e: (NT.err = 'x', ntAviso()), b: (NT.busy = true, ntAviso()) }; NT.d.at = at0; NT.busy = false; NT.err = ''; return o });
  ok('aviso: notícias de 1 h não mostram nada', av.f === '', av.f);
  ok('aviso: notícias de 5 h mostram "Estas notícias são de há 5 horas"', /Estas notícias são de há 5 horas/.test(av.v) && !/não consegui/.test(av.v), av.v);
  ok('aviso: com falha na busca, diz que não conseguiu atualizar', /não consegui atualizar agora/.test(av.e), av.e);
  ok('aviso: durante a busca, "Buscando notícias novas…"', /Buscando notícias novas/.test(av.b), av.b);
  await b.close(); if (f) { console.log('✗ Notícias ao voltar: ' + f + ' falha(s)'); process.exit(1) } console.log('✓ Notícias ao voltar OK') })();
