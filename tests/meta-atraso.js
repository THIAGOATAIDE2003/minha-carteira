/* 1.179.4: o chip "N meses de atraso" da meta tem ⓘ com o porquê. Uso: node tests/meta-atraso.js */
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 390, height: 840 } })).newPage(); let f = 0; const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  const er = []; p.on('pageerror', e => er.push(e.message));
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.addInitScript(() => { window.__APORTE_TESTE__ = 1; localStorage.clear(); localStorage.setItem('minha-carteira-v1', JSON.stringify({ keys: {}, pend: [], fx: { rate: 5 }, quotes: { ALFA3: { price: 10, prev: 10, at: Date.now(), src: 'auto' } }, trades: [{ id: 'a', side: 'buy', market: 'BR', ticker: 'ALFA3', qty: 1000, price: 10, taxa: 0, date: '2026-01-05' }], metas: [{ a: new Date().getFullYear(), v: 100000 }] })) });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(400);
  const r = await p.evaluate(() => { var tx = mtAtrasoTx(40745.23, 50000, 9254.77, 0, 4, 2000, 2026); showTab('resumo'); render(); var c = document.querySelector('#summary .imst'); return { tx: tx, chip: c ? c.textContent : '', temBal: !!(c && c.closest('.bal')) } });
  ok(/último mês do prazo/.test(r.tx) && /daqui a 4 meses/.test(r.tx) && /4 meses depois do prazo/.test(r.tx), 'A1 texto do porquê (prazo, ritmo, mês estimado, diferença)', r.tx);
  ok(!r.chip || /atraso|prazo|batida|encerrado/.test(r.chip) && (!/atraso/.test(r.chip) || r.temBal), 'A2 chip de atraso, quando aparece, tem ⓘ', r);
  ok(er.length === 0, 'A3 sem erro de JS', er); await b.close(); process.exit(f ? 1 : 0) })();
