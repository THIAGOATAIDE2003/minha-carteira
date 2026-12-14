/* 1.178.0: renda fixa só rende em dia útil. O CDI de sexta entra no saldo na segunda de madrugada (não no sábado nem no domingo); feriado idem. Uso: node tests/rf-fimdesemana.js */
const { chromium } = require('playwright'); const path = require('path'), APP = 'file://' + path.resolve(__dirname, '..', 'index.html');
(async () => { const b = await chromium.launch(); let f = 0; const ok = (m, c, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  /* semana de 7 a 11/12/2026 (seg a sex); 14/12 é segunda; 25/12 (sexta) é feriado */
  const liq = async (agora, ate) => { const p = await b.newPage({ viewport: { width: 400, height: 900 } });
    await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
    await p.clock.setFixedTime(new Date(agora));
    await p.addInitScript(() => { window.__APORTE_TESTE__ = 1; localStorage.clear(); localStorage.setItem('minha-carteira-v1', JSON.stringify({ keys: {}, pend: [], trades: [{ id: 'r1', side: 'rf', market: 'BR', ticker: 'CDB', date: '2026-12-01', qty: 1, price: 10000, fx: 1, pct: 100, semIof: true, isento: true }], fx: { rate: 5, src: 'manual' }, quotes: {} })) });
    await p.goto(APP); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(300);
    const r = await p.evaluate(ate => { CDI.dates = []; CDI.s = {}; for (let d = new Date('2026-12-01T12:00:00Z'); d.toISOString().slice(0, 10) <= ate; d = new Date(+d + 864e5)) { const w = d.getUTCDay(), k = d.toISOString().slice(0, 10); if (w > 0 && w < 6 && !b3Hol(k)) { CDI.dates.push(k); CDI.s[k] = 0.05 } } CMEMO = null; const c = compute().tot; return { rf: c.rfV != null ? c.rfV : null, liq: rfCalc(S.trades[0], null).liq, n: rfCalc(S.trades[0], null).n } }, ate); await p.close(); return r };
  const sex = await liq('2026-12-11T12:00:00-03:00', '2026-12-10'), sab = await liq('2026-12-12T12:00:00-03:00', '2026-12-11'), dom = await liq('2026-12-13T12:00:00-03:00', '2026-12-11'), seg = await liq('2026-12-14T08:00:00-03:00', '2026-12-11');
  ok('sexta: rende até quinta (CDI de sexta só entra na segunda)', sex.n === 8 && Math.abs(sex.liq - 10000 * Math.pow(1.0005, 8)) < 1e-6, sex);
  ok('sábado: mesmo saldo de sexta (nada rende no fim de semana)', Math.abs(sab.liq - sex.liq) < 1e-9 && sab.n === sex.n, [sex, sab]);
  ok('domingo: mesmo saldo de sexta', Math.abs(dom.liq - sex.liq) < 1e-9, [sex, dom]);
  ok('segunda de manhã: entra o rendimento de sexta (1 dia a mais)', seg.n === sex.n + 1 && Math.abs(seg.liq - sex.liq * 1.0005) < 1e-6, [sex, seg]);
  /* feriado: quinta 24/12 útil, sexta 25/12 feriado, sábado 26 */
  const qui = await liq('2026-12-24T12:00:00-03:00', '2026-12-23'), fer = await liq('2026-12-25T12:00:00-03:00', '2026-12-24'), sab2 = await liq('2026-12-26T12:00:00-03:00', '2026-12-24'), seg2 = await liq('2026-12-28T08:00:00-03:00', '2026-12-24');
  ok('feriado (sexta) e sábado seguinte: saldo igual ao de quinta (o CDI de quinta só entra na segunda)', Math.abs(fer.liq - qui.liq) < 1e-9 && Math.abs(sab2.liq - qui.liq) < 1e-9, [qui, fer, sab2]);
  ok('segunda depois do feriado: entra o rendimento de quinta', Math.abs(seg2.liq - sab2.liq * 1.0005) < 1e-6, [sab2, seg2]);
  await b.close(); if (f) { console.log('✗ RF fim de semana: ' + f + ' falha(s)'); process.exit(1) } console.log('✓ RF fim de semana OK') })();
