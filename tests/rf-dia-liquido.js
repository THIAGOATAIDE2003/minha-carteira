/* Renda fixa: o rendimento do dia na Carteira é líquido (sem IOF e IR). */
const path = require('path'), assert = require('assert'), { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), pg = await b.newPage(), erros = [];
  pg.on('pageerror', e => erros.push(e.message));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.addInitScript(() => { window.__APORTE_TESTE__ = true; });
  await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html'));
  await pg.waitForFunction(() => window.__aporte);
  const v = await pg.evaluate(() => { const d = rfUltUtil(); window.rfDiaUtil = () => true; return rfHoje({ n: 1, last: d, lastGain: 10, gain: 100, liq: 1077.5, t: { price: 1000 } }); });
  assert.ok(Math.abs(v - 7.75) < 1e-9, String(v));
  /* 24/12 rende: na segunda 28 o "Hoje" mostra o dele */
  const n = await pg.evaluate(() => { delete window.rfDiaUtil; return null; }).then(() => pg.reload()).then(() => pg.waitForFunction(() => window.__aporte)).then(() => pg.evaluate(() => {
    window.today = () => '2026-12-28'; ingestCdi({ s: { '2026-12-22': 0.05, '2026-12-23': 0.05, '2026-12-24': 0.05 }, at: 1 });
    const c = rfCalc({ id: 'x', side: 'rf', market: 'RF', ticker: 'X', qty: 1, price: 10000, date: '2026-12-22', pct: 100, isento: true, semIof: true });
    return [rfUltUtil(), c.n, rfHoje(c) > 4.9];
  }));
  assert.deepStrictEqual(n, ['2026-12-24', 3, true]);
  assert.deepStrictEqual(erros, []);
  console.log('rf-dia-liquido ok');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
