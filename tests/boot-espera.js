/* Ao abrir com o dólar guardado velho, o Patrimônio mostra "Atualizando…" até a primeira atualização (ou 5 s), em vez de um número que pula. Uso: node tests/boot-espera.js */
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(), ctx = await b.newContext(), p = await ctx.newPage(); let f = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) f++; };
  let solta; const espera = new Promise(r => solta = r);
  await ctx.route(u => /awesomeapi\.com\.br\/json\/last/.test(u.toString()), async r => { await espera; r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ USDBRL: { bid: '5.5', pctChange: '0.1' } }) }) });
  await ctx.route(u => !/^(file|data):/.test(u.toString()) && !/awesomeapi\.com\.br\/json\/last/.test(u.toString()), r => r.abort());
  await p.addInitScript(() => { window.__APORTE_TESTE__ = 1; if (!localStorage.getItem('minha-carteira-v1')) localStorage.setItem('minha-carteira-v1', JSON.stringify({ trades: [{ id: 'a', side: 'buy', market: 'US', ticker: 'VT', qty: 10, price: 100, fees: 0, date: '2026-01-05', fx: 5 }], quotes: { VT: { price: 110, at: Date.now() - 864e5, src: 'auto' } }, fx: { rate: 6, at: Date.now() - 864e5, src: 'auto' }, keys: {} })); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForTimeout(900);
  const t1 = await p.textContent('#summary'); ok(/Atualizando…/.test(t1) && !/6\.600,00/.test(t1), 'abre com "Atualizando…" no patrimônio, sem o número velho');
  solta(); await p.waitForTimeout(800);
  const t2 = await p.textContent('#summary'); ok(!/Atualizando…/.test(t2) && /6\.050,00/.test(t2), 'depois da atualização mostra o valor com o dólar novo (R$ 6.050,00)');
  const sv = await p.evaluate(() => JSON.parse(localStorage.getItem('minha-carteira-v1')).fx.rate); ok(sv === 5.5, 'o dólar novo fica gravado na hora (antes de a atualização inteira terminar)');
  await b.close(); console.log(f ? '✗ Espera ao abrir: ' + f + ' falha(s)' : '✓ Espera ao abrir ok'); process.exit(f ? 1 : 0); })().catch(e => { console.log('ERRO', e.message); process.exit(1); });
