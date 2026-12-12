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
  const w = await p.evaluate(() => { const hoje = today, o = {}; ingestCdi({ s: { '2026-12-09': 0.055131, '2026-12-10': 0.055131, '2026-12-11': 0.055131 }, at: 4 });
    const t = { id: 'w', side: 'rf', market: 'RF', ticker: 'Banco W', qty: 1, price: 10000, date: '2026-12-01', pct: 100, isento: true, semIof: true };
    [['sab', '2026-12-12'], ['dom', '2026-12-13'], ['seg', '2026-12-14'], ['natal', '2026-12-25'], ['pos', '2026-12-28']].forEach(([k, d]) => { window.today = () => d; if (k === 'natal') ingestCdi({ s: { '2026-12-22': 0.055131, '2026-12-23': 0.055131 }, at: 5 }); const c = rfCalc(t); o[k] = [Math.round(iniRF({ rfs: [c] }).d * 100) / 100, Math.round((rfHoje(c) || 0) * 100) / 100] });
    window.today = hoje; return o; });
  ok(w.sab[0] === 0 && w.sab[1] === 0 && w.dom[0] === 0 && w.dom[1] === 0, 'sábado e domingo: a renda fixa não rende nada no dia (Início e Carteira) ' + JSON.stringify([w.sab, w.dom]));
  ok(w.seg[0] > 0 && w.seg[1] > 0, 'segunda: entra o rendimento de sexta ' + JSON.stringify(w.seg));
  ok(w.natal[0] === 0 && w.natal[1] === 0 && w.pos[0] > 0, 'feriado (Natal) não rende no dia; o dia útil seguinte sim ' + JSON.stringify([w.natal, w.pos]));
  await b.close(); console.log(f ? '✗ CDI madrugada: ' + f + ' falha(s)' : '✓ CDI madrugada ok'); process.exit(f ? 1 : 0); })().catch(e => { console.log('ERRO', e.message); process.exit(1); });
