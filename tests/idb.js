/* 1.157.0: a cópia do mercado.json vai para o IndexedDB (sem o limite do localStorage). Uso: node tests/idb.js */
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 390, height: 840 } })).newPage(); let f = 0; const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  const er = []; p.on('pageerror', e => er.push(e.message));
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.addInitScript(() => { window.__APORTE_TESTE__ = 1; if (!sessionStorage.getItem('ja')) { sessionStorage.setItem('ja', '1'); localStorage.clear();
    localStorage.setItem('minha-carteira-v1', JSON.stringify({ keys: {}, pend: [], trades: [], fx: { rate: 5, src: 'manual' }, quotes: {} }));
    localStorage.setItem('minha-carteira-v1-md', JSON.stringify({ d: { v: 7, marca: 'robo', prov: {} }, etag: 'W/"abc"', at: 123 })) } });
  const url = 'file://' + path.join(__dirname, '..', 'index.html');
  await p.goto(url); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(800);
  const a = await p.evaluate(async () => ({ md: MD.d && MD.d.marca, etag: MD.etag, ls: localStorage.getItem('minha-carteira-v1-md'), idb: await idbGet('md') }));
  ok(a.md === 'robo' && a.etag === 'W/"abc"', 'D1 cópia antiga do localStorage é usada na hora', a);
  ok(a.ls === null && a.idb && a.idb.d && a.idb.d.marca === 'robo', 'D2 a cópia passa para o IndexedDB e sai do localStorage', { ls: a.ls, idb: !!a.idb });
  await p.reload(); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(800);
  const c = await p.evaluate(async () => { const r = { md: MD.d && MD.d.marca, etag: MD.etag, at: MD.at, ls: localStorage.getItem('minha-carteira-v1-md') }; mdGuarda({ d: { marca: 'nova' }, etag: 'e2', at: 9 }); await new Promise(x => setTimeout(x, 300)); r.nova = (await idbGet('md')).d.marca; r.ls2 = localStorage.getItem('minha-carteira-v1-md'); r.rt = await idbSet('x', { a: 1 }) && (await idbGet('x')).a; r.nada = await idbGet('nao-existe'); return r });
  ok(c.md === 'robo' && c.etag === 'W/"abc"' && c.at === 123 && c.ls === null, 'D3 ao abrir de novo, os dados do robô voltam do IndexedDB (com o ETag para o 304)', c);
  ok(c.nova === 'nova' && c.ls2 === null && c.rt === 1 && c.nada === null, 'D4 mdGuarda grava no IndexedDB, não no localStorage; idbGet/idbSet', c);
  ok(er.length === 0, 'sem erro de JavaScript', er);
  console.log(f ? '✗ IndexedDB: ' + f + ' falha(s)' : '✓ IndexedDB: tudo certo'); await b.close(); process.exit(f ? 1 : 0) })();
