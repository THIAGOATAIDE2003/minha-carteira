/* Renda fixa: o botão Editar do cartão abre o formulário (no Extrato) com a caixa "Sem IOF", e marcar zera o IOF. Uso: node tests/rf-editar.js */
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(), p = await b.newPage(); const er = []; p.on('pageerror', e => er.push(e.message)); let f = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) f++; };
  await p.addInitScript(() => { window.__APORTE_TESTE__ = 1; });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(500);
  await p.evaluate(() => { S.trades.push({ id: 'rfx', side: 'rf', market: 'RF', ticker: 'Mercado Pago', qty: 1, price: 10000, fees: 0, date: today(), pct: 120, venc: '', isento: false, semIof: false }); save(); showTab('ativos'); render(); rfOpen(); });
  await p.evaluate(() => [].filter.call(document.querySelectorAll('[data-edit="rfx"]'), b => /Editar aplicação/.test(b.textContent))[0].click()); await p.waitForTimeout(300);
  ok(await p.isVisible('#f-semiof'), 'caixa "Sem IOF" aparece ao tocar em Editar no cartão');
  ok(await p.inputValue('#f-pct') === '120', 'formulário vem com 120% do CDI');
  await p.check('#f-semiof'); await p.click('#f-submit'); await p.waitForTimeout(300);
  const t = await p.evaluate(() => S.trades.filter(x => x.id === 'rfx')[0]);
  ok(t && t.semIof === true && t.pct === 120, 'salvou sem IOF e manteve o resto');
  ok(!er.length, 'sem erro de JavaScript ' + (er[0] || ''));
  await b.close(); console.log(f ? '✗ RF editar: ' + f + ' falha(s)' : '✓ RF editar ok'); process.exit(f ? 1 : 0); })().catch(e => { console.log('ERRO', e.message); process.exit(1); });
