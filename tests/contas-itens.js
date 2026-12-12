/* Correções de contas (1.158.8+): um bloco por item, com valores feitos à mão. Uso: node tests/contas-itens.js */
const { chromium } = require('playwright'); const path = require('path');
const URL = 'file://' + path.join(__dirname, '..', 'index.html');
(async () => { const b = await chromium.launch(); let f = 0; const ok = (m, c, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  const er = [];
  const abre = async (st, quando) => { const p = await (await b.newContext({ viewport: { width: 390, height: 840 } })).newPage(); p.on('pageerror', e => er.push(e.message));
    await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
    if (quando) await p.clock.setFixedTime(new Date(quando));
    await p.addInitScript(s => { window.__APORTE_TESTE__ = 1; localStorage.clear(); localStorage.setItem('minha-carteira-v1', JSON.stringify(s)) }, Object.assign({ keys: {}, pend: [], trades: [], fx: { rate: 5, src: 'manual' }, quotes: {} }, st));
    await p.goto(URL); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(200); return p };

  /* ITEM 1: BOVA11 sem preço de data posterior */
  let p = await abre({ trades: [{ id: 'a', side: 'buy', market: 'BR', ticker: 'ALFA3', qty: 10, price: 10, taxa: 0, date: '2026-01-10' }] }, '2026-06-01T12:00:00-03:00');
  const i1 = await p.evaluate(() => { BX.px = { BOVA11: { '2026-03-02': 100, '2026-03-03': 101 } };
    return { sexta: pxOn('BOVA11', '2026-02-27'), longe: pxOn('BOVA11', '2026-01-10'), dia: pxOn('BOVA11', '2026-03-03'), depois: pxOn('BOVA11', '2026-03-10'), seg: benchSeg('BR', 'BOVA11') } });
  ok('I1a antes do 1º dia do histórico: até 5 dias corridos usa o 1º preço (27/02 → 02/03 = 100)', i1.sexta === 100, i1);
  ok('I1b mais de 5 dias antes: sem preço (não usa o de março para janeiro)', i1.longe === null, i1);
  ok('I1c no dia e depois: o último pregão até a data (101)', i1.dia === 101 && i1.depois === 101, i1);
  ok('I1d compra sem preço do índice: a comparação some (null), como no CDI', i1.seg === null, i1);
  await p.context().close();

  /* ITEM 2: compra e venda no mesmo dia, lançadas com a venda antes (id menor). Conta à mão: 10 a R$ 10; no dia 10/02 compra 10 a R$ 30 (PM 20 em 20 ações) e vende 10 a R$ 20 → lucro 0, sobram 10 a PM R$ 20 */
  p = await abre({ trades: [{ id: 'a', side: 'buy', market: 'BR', ticker: 'ALFA3', qty: 10, price: 10, taxa: 0, date: '2026-01-05' }, { id: 'b', side: 'sell', market: 'BR', ticker: 'ALFA3', qty: 10, price: 20, taxa: 0, date: '2026-02-10' }, { id: 'c', side: 'buy', market: 'BR', ticker: 'ALFA3', qty: 10, price: 30, taxa: 0, date: '2026-02-10' }], quotes: { ALFA3: { price: 25, prev: 25, at: Date.now(), src: 'auto' } } }, '2026-06-01T12:00:00-03:00');
  const i2 = await p.evaluate(() => { CMEMO = null; const R = compute(), h = R.held.filter(x => x.p.ticker === 'ALFA3')[0], I = irData(), m = I.rows.filter(r => r.m === '2026-02')[0];
    return { q: h && h.p.qty, pm: h && h.p.cN / h.p.qty, real: R.tot.rA + R.tot.rF, avisos: (R.warns || R.warn || []).join ? (R.warns || R.warn || []).join('|') : '', irG: m && m.acao.g } });
  ok('I2a Carteira: compra do dia conta antes da venda (10 ações a PM R$ 20,00)', i2.q === 10 && Math.abs(i2.pm - 20) < 1e-9, i2);
  ok('I2b lucro realizado da venda = 0, igual ao Imposto (irData)', Math.abs(i2.real) < 1e-9 && Math.abs(i2.irG) < 1e-9, i2);
  ok('I2c sem aviso de "venda maior que a quantidade"', !/maior/i.test(i2.avisos), i2);
  await p.context().close();

  ok('sem erro de JavaScript', er.length === 0, er);
  console.log(f ? '✗ Contas (itens): ' + f + ' falha(s)' : '✓ Contas (itens): tudo certo'); await b.close(); process.exit(f ? 1 : 0) })();
