/* Sino: a ação só é marcada na manchete por palavra inteira. */
const path = require('path'), assert = require('assert'), { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), pg = await b.newPage(), erros = [];
  pg.on('pageerror', e => erros.push(e.message));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.addInitScript(() => { window.__APORTE_TESTE__ = true; localStorage.setItem('minha-carteira-v1', JSON.stringify({ trades: [{ id: 'a', date: '2026-01-05', ticker: 'ITUB4', market: 'BR', side: 'buy', qty: 1, price: 30, fx: 1 }, { id: 'b', date: '2026-01-05', ticker: 'B3SA3', market: 'BR', side: 'buy', qty: 1, price: 10, fx: 1 }] })); });
  await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html'));
  await pg.waitForFunction(() => window.__aporte);
  const r = await pg.evaluate(() => {
    MD.d = { hist: { ITUB4: { name: 'Itaú Unibanco Holding S.A.' }, B3SA3: { name: 'B3 S.A. - Brasil, Bolsa, Balcão' } } };
    const M = ntTermMap();
    return ['Itaú: lucro sobe', 'ITUB4 sobe 2%', 'Itaúsa paga dividendos', 'No Brasil, bolsa cai', 'Ações da B3SA3 sobem'].map(t => ntWho({ t }, M));
  });
  assert.deepStrictEqual(r, ['ITUB4', 'ITUB4', '', '', 'B3SA3']);
  assert.deepStrictEqual(erros, []);
  console.log('sino-nomes ok');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
