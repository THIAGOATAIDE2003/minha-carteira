/* Alocação: aplicações com o mesmo nome viram uma linha e não impedem salvar a folga. */
const path = require('path'), assert = require('assert'), { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), pg = await b.newPage(), erros = [];
  pg.on('pageerror', e => erros.push(e.message));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.addInitScript(() => {
    window.__APORTE_TESTE__ = true;
    const rf = (id, n) => ({ id, date: '2026-01-05', ticker: n, market: 'RF', side: 'rf', qty: 1, price: 100, pct: 100 });
    localStorage.setItem('minha-carteira-v1', JSON.stringify({ trades: [rf('a', 'Mercado Pago'), rf('b', 'Mercado pago'), rf('c', 'Mercado Pago'), { id: 'd', date: '2026-01-05', ticker: 'ITUB4', market: 'BR', side: 'buy', qty: 10, price: 70, fx: 1 }],
      plano: { t: { BR: 70, US: 0, RF: 30 }, a: { 'Mercado Pago': 15, 'Mercado pago': 15 }, f: { t: 2, a: 1 } } }));
  });
  await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html'));
  await pg.waitForFunction(() => window.__aporte);
  await pg.evaluate(() => { PLED = true; alocOpen(); });
  assert.strictEqual(await pg.locator('#pled [data-plq="RF"]').count(), 0);
  await pg.fill('#pled [data-plf="t"]', '3');
  await pg.click('[data-plsave]');
  const p = await pg.evaluate(() => JSON.parse(localStorage.getItem('minha-carteira-v1')).plano);
  assert.deepStrictEqual([p.f.t, p.a], [3, {}]);
  assert.deepStrictEqual(erros, []);
  console.log('aloc-rf ok');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
