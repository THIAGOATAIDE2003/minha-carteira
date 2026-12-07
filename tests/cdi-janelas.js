/* CDI do Banco Central em janelas de até 9 anos (o SGS recusa consultas diárias de mais de 10 anos). Uso: node tests/cdi-janelas.js */
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(), p = await b.newPage(); let f = 0; const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++; }; const urls = [];
  await p.clock.setFixedTime(new Date('2040-03-01T15:00:00-03:00'));
  await p.route('**/*', r => { const u = r.request().url(); if (u.startsWith('file:')) return r.continue();
    if (/bcdata\.sgs\.12\//.test(u)) { urls.push(u); const m = /dataInicial=(\d+)\/(\d+)\/(\d+)&dataFinal=(\d+)\/(\d+)\/(\d+)/.exec(u); return r.fulfill({ contentType: 'application/json', body: JSON.stringify(m ? [{ data: m[1] + '/' + m[2] + '/' + m[3], valor: '0,05' }, { data: m[4] + '/' + m[5] + '/' + m[6], valor: '0,04' }] : []) }) }
    return r.abort() });
  await p.addInitScript(() => { window.__APORTE_TESTE__ = 1; });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__aporte);
  const r = await p.evaluate(async () => { S.trades = [{ id: 'r1', date: '2026-06-01', ticker: 'CDB X', market: 'RF', side: 'buy', qty: 1, price: 1000 }]; CDI.at = 0; await loadCDI(true); return { n: CDI.dates.length, err: CDI.err, d0: CDI.dates[0], d1: CDI.dates[CDI.dates.length - 1] } });
  const jan = urls.map(u => { const m = /dataInicial=(\d+)\/(\d+)\/(\d+)&dataFinal=(\d+)\/(\d+)\/(\d+)/.exec(u); return m && [m[3] + '-' + m[2] + '-' + m[1], m[6] + '-' + m[5] + '-' + m[4]] });
  ok(jan.length === 2 && jan.every(Boolean), '14 anos de CDI viram 2 consultas', urls);
  ok(jan.every(j => (new Date(j[1]) - new Date(j[0])) / 864e5 < 3650), 'cada janela com menos de 10 anos', jan);
  ok(jan[0][0] === '2026-06-01' && jan[1][1] === '2040-03-01' && new Date(jan[1][0]) - new Date(jan[0][1]) === 864e5, 'janelas emendadas, do 1º lançamento até hoje', jan);
  ok(r.n === 4 && !r.err && r.d0 === '2026-06-01' && r.d1 === '2040-03-01', 'CDI juntado das duas janelas', r);
  await b.close(); console.log(f ? '✗ CDI janelas: ' + f + ' falha(s)' : '✓ CDI janelas ok'); process.exit(f ? 1 : 0); })().catch(e => { console.log('ERRO', e.message); process.exit(1); });
