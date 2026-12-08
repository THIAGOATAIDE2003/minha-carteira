/* Dólar histórico: AwesomeAPI com cota estourada (429) cai para a PTAX do Banco Central (série 1). Uso: node tests/fx-historico.js */
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(), p = await b.newPage(); let f = 0; const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++; };
  let bc = 0;
  await p.route('**/*', r => { const u = r.request().url();
    if (u.startsWith('file:')) return r.continue();
    if (/awesomeapi\.com\.br\/json\/daily/.test(u)) return r.fulfill({ status: 429, contentType: 'application/json', body: '{"status":429,"code":"QuotaExceeded"}' });
    if (/bcdata\.sgs\.1\/dados/.test(u)) { bc++; return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([['01/12/2026', '5.6012'], ['02/12/2026', '5.6290'], ['03/12/2026', '5.5871'], ['04/12/2026', '5.6100'], ['07/12/2026', '5.6934'], ['08/12/2026', '5.7010']].map(x => ({ data: x[0], valor: x[1] }))) }) }
    return r.abort() });
  await p.addInitScript(() => { window.__APORTE_TESTE__ = 1; });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(300);
  const r = await p.evaluate(() => loadFxHistory().then(() => ({ src: MK.fxMeta && MK.fxMeta.source, n: MK.fxDates.length, v: MK.fxSeries['2026-12-07'], ult: MK.fxLatestDate })));
  ok(bc >= 1, 'AwesomeAPI 429: busca a PTAX no Banco Central', bc);
  ok(r.src === 'Banco Central (PTAX)' && r.n === 6 && r.v === 5.6934 && r.ult === '2026-12-08', 'série do BC entra com as datas certas', r);
  await b.close(); console.log(f ? '✗ Dólar histórico: ' + f + ' falha(s)' : '✓ Dólar histórico ok'); process.exit(f ? 1 : 0); })().catch(e => { console.log('ERRO', e.message); process.exit(1); });
