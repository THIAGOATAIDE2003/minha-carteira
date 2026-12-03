/* Renda fixa: o rendimento de ontem entra logo depois da meia-noite (estimado pela última taxa oficial) e é trocado pelo oficial quando o Banco Central publica. Uso: node tests/cdi-madrugada.js */
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(), p = await b.newPage(); let f = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) f++; };
  await p.addInitScript(() => { window.__APORTE_TESTE__ = 1; });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(300);
  const r = await p.evaluate(() => { const t = { id: 'x', side: 'rf', price: 10000, pct: 120, date: '2026-12-02' }, R = 0.055131;
    ingestCdi({ s: { '2026-12-01': R }, at: 1 });
    const hoje = today; window.today = () => '2026-12-02'; const a = rfCalc(t);
    window.today = () => '2026-12-03'; const b = rfCalc(t);           // quinta de madrugada: ainda sem o oficial de 02/12
    ingestCdi({ s: { '2026-12-01': R, '2026-12-02': R }, at: 2 }); const c = rfCalc(t);  // Banco Central publicou
    window.today = () => '2026-12-07'; ingestCdi({ s: { '2026-12-01': R, '2026-12-02': R }, at: 2 }); const d = rfCalc(t);  // segunda: 03 e 04 estimados, sábado/domingo não
    window.today = () => '2026-12-26'; ingestCdi({ s: { '2026-12-23': R }, at: 3 }); const e = rfCalc({ id: 'y', side: 'rf', price: 10000, pct: 100, date: '2026-12-23' });  // 24/12 conta, 25/12 é feriado
    window.today = hoje; return { a: [a.n, a.est], b: [b.n, b.est, b.gain], c: [c.n, c.est, c.gain], d: [d.n, d.est, d.last], e: [e.n, e.est, e.last] }; });
  ok(r.a[0] === 0, 'no dia da aplicação ainda não rende');
  ok(r.b[0] === 1 && r.b[1] === 1 && Math.abs(r.b[2] - 10000 * 0.055131 / 100 * 1.2) < 0.001, 'depois da meia-noite já entra o rendimento de ontem, estimado (' + r.b[2].toFixed(4) + ')');
  ok(r.c[0] === 1 && r.c[1] === 0 && Math.abs(r.c[2] - r.b[2]) < 1e-9, 'quando o oficial chega, troca e não conta em dobro');
  ok(r.d[0] === 3 && r.d[1] === 2 && r.d[2] === '2026-12-04', 'fim de semana não rende (segunda: 02 oficial, 03 e 04 estimados)');
  ok(r.e[2] !== '2026-12-25' && r.e[0] <= 1, 'Natal não rende');
  const h = await p.evaluate(() => { const hoje = today; window.today = () => '2026-12-03'; ingestCdi({ s: { '2026-12-01': 0.055131 }, at: 1 });
    S.trades.push({ id: 'rfz', side: 'rf', market: 'RF', ticker: 'Banco X', qty: 1, price: 10000, fees: 0, date: '2026-12-02', pct: 120, venc: '', isento: false, semIof: true }); render();
    const el = document.getElementById('summary'), tx = el ? el.textContent : ''; S.trades = S.trades.filter(t => t.id !== 'rfz'); window.today = hoje; render(); return tx; });
  ok(/Renda fixa\s*\+R\$\s*5,13/.test(h), 'Início: o rendimento que entrou hoje (+R$ 5,13 líquido) aparece na variação de hoje');
  await b.close(); console.log(f ? '✗ CDI madrugada: ' + f + ' falha(s)' : '✓ CDI madrugada ok'); process.exit(f ? 1 : 0); })().catch(e => { console.log('ERRO', e.message); process.exit(1); });
