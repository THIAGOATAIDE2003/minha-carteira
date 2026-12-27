/* Imposto › Exterior (1.180.2): apuração pela Lei 14.754/2023 com o dólar PTAX do Banco Central, sem o câmbio lançado pelo usuário.
   Os 12 casos pedidos (ETF sobe/cai com dólar sobe/cai, venda parcial, compras com câmbios diferentes, dividendo com retenção, reinvestimento,
   perdas do mesmo ano e de anos anteriores, venda total, sem duplicidade) + sem cotação oficial + telas. Uso: node tests/imposto-exterior.js */
const { chromium } = require('playwright'); const path = require('path');
const APP = 'file://' + path.join(__dirname, '..', 'index.html'), NOW = '2026-12-08T15:00:00Z';
(async () => { const b = await chromium.launch(); let f = 0; const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  const pg = await b.newPage({ viewport: { width: 360, height: 692 } }); const er = []; pg.on('pageerror', e => er.push(e.message));
  await pg.clock.setFixedTime(new Date(NOW)); await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  const base = { keys: { finnhub: '', brapi: '', gh: '', repo: '' }, pend: [], fx: { rate: 5.7, src: 'manual' }, quotes: { VT: { price: 150, src: 'manual' } }, trades: [] };
  await pg.addInitScript(x => { window.__APORTE_TESTE__ = true; if (!sessionStorage.getItem('ok')) { localStorage.clear(); localStorage.setItem('minha-carteira-v1', x); sessionStorage.setItem('ok', '1') } }, JSON.stringify(base));
  await pg.goto(APP); await pg.waitForFunction(() => window.__aporte, null, { timeout: 15000 }); await pg.waitForTimeout(400);
  /* monta operações e o dólar oficial (v = venda, c = compra) e devolve a apuração */
  const calc = (tr, pt) => pg.evaluate(([tr, pt]) => { S.trades = tr; S.irx = {}; S.dvx = []; divRec(); PT.v = {}; PT.c = {}; Object.keys(pt).forEach(d => { PT.v[d] = pt[d][0]; PT.c[d] = pt[d][1] || pt[d][0] }); PT.kv = Object.keys(PT.v).sort(); PT.kc = Object.keys(PT.c).sort(); const D = irExtData(); return JSON.parse(JSON.stringify({ Y: D.Y, ys: D.ys, ok: D.ok, miss: D.miss, pos: D.pos, carry: D.carry, sem: D.sem, poss: D.poss.map(x => x.k), dups: D.dups.length, fora: (S.dvx || []).map(x => [x.tr.id, x.st]) })) }, [tr, pt]);
  const B = (id, tk, q, px, d) => ({ id, side: 'buy', market: 'US', ticker: tk, qty: q, price: px, fees: 0, date: d, fx: 9.99 });
  const S_ = (id, tk, q, px, d) => ({ id, side: 'sell', market: 'US', ticker: tk, qty: q, price: px, fees: 0, date: d, fx: 9.99 });
  const near = (a, e) => Math.abs(a - e) < 0.005;
  let r;
  /* 1 — exemplo 1 do texto: US$ 1.000 a 5,00 → US$ 1.100 a 5,50 */
  r = await calc([B('a', 'VT', 10, 100, '2026-03-02'), S_('b', 'VT', 10, 110, '2026-09-01')], { '2026-03-02': [5], '2026-09-01': [5.5] }); let y = r.Y['2026'];
  ok(r.ok && near(y.ops[0].cB, 5000) && near(y.ops[0].v, 6050) && near(y.ga, 1050) && near(y.ib, 157.5) && near(y.final, 157.5), '1. ETF e dólar sobem: custo 5.000, venda 6.050, ganho 1.050, imposto 157,50 (o dólar do câmbio lançado, 9,99, não entra)', y);
  ok(near(y.ops[0].gp, 550) && near(y.ops[0].gc, 500) && near(y.ops[0].gp + y.ops[0].gc, y.ops[0].g), '12a. ganho = parte do ativo (550) + parte do dólar (500), contado uma vez', y.ops[0]);
  /* 2 — exemplo 2: ETF cai, dólar sobe → prejuízo de 50 */
  r = await calc([B('a', 'VT', 10, 100, '2026-03-02'), S_('b', 'VT', 10, 90, '2026-09-01')], { '2026-03-02': [5], '2026-09-01': [5.5] }); y = r.Y['2026'];
  ok(near(y.ops[0].v, 4950) && near(y.ops[0].g, -50) && y.final === 0 && near(y.cout, 50), '2. ETF cai e dólar sobe: prejuízo de R$ 50 em reais, imposto zero, R$ 50 de prejuízo para o próximo ano', y);
  /* 3 — ETF sobe, dólar cai */
  r = await calc([B('a', 'VT', 10, 100, '2026-03-02'), S_('b', 'VT', 10, 110, '2026-09-01')], { '2026-03-02': [5], '2026-09-01': [4.8] }); y = r.Y['2026'];
  ok(near(y.ops[0].g, 280) && near(y.final, 42), '3. ETF sobe e dólar cai: ganho de R$ 280 e imposto de R$ 42', y);
  /* 4 — lucro em dólar, prejuízo em reais */
  r = await calc([B('a', 'VT', 10, 100, '2026-03-02'), S_('b', 'VT', 10, 105, '2026-09-01')], { '2026-03-02': [5], '2026-09-01': [4.5] }); y = r.Y['2026'];
  ok(near(y.ops[0].gp, 225) && near(y.ops[0].g, -275) && y.final === 0, '4. lucro em dólar (US$ 50) mas prejuízo em reais (−275): imposto zero', y);
  /* 5 — venda parcial */
  r = await calc([B('a', 'VT', 10, 100, '2026-03-02'), S_('b', 'VT', 4, 120, '2026-09-01')], { '2026-03-02': [5], '2026-09-01': [5.5] }); y = r.Y['2026'];
  ok(near(y.ops[0].cB, 2000) && near(y.ops[0].g, 640) && near(r.pos.VT.q, 6) && near(r.pos.VT.cB, 3000), '5. venda parcial de 4 cotas: baixa R$ 2.000 de custo, as 6 restantes ficam com R$ 3.000', [y.ops[0], r.pos.VT]);
  /* 6 — compras sucessivas com dólares diferentes (custo médio em reais) */
  r = await calc([B('a', 'VT', 5, 100, '2026-02-02'), B('b', 'VT', 5, 120, '2026-04-01'), S_('c', 'VT', 5, 130, '2026-09-01')], { '2026-02-02': [5], '2026-04-01': [5.4], '2026-09-01': [5.6] }); y = r.Y['2026'];
  ok(near(y.ops[0].cB, 2870) && near(y.ops[0].v, 3640) && near(y.ops[0].g, 770), '6. duas compras (5@100 a 5,00 e 5@120 a 5,40): custo médio de 5 cotas R$ 2.870, venda 3.640, ganho 770', y.ops[0]);
  /* 7 — dividendo com 30% retido nos EUA: crédito limitado a 15% */
  const dv = (id, tk, d, bruto, ir) => ({ id, side: 'div', market: 'US', ticker: tk, qty: 1, price: bruto - ir, bruto, irExt: ir, date: d, fx: 9.99 });
  r = await calc([B('a', 'VT', 10, 100, '2026-03-02'), dv('d', 'VT', '2026-06-22', 20, 6)], { '2026-03-02': [5], '2026-06-22': [5.5, 5.4] }); y = r.Y['2026'];
  ok(near(y.dv, 110) && near(y.ir, 32.4) && near(y.ib, 16.5) && near(y.cred, 16.5) && near(y.final, 0) && near(y.sobra, 15.9), '7. dividendo US$ 20 bruto, US$ 6 retido: R$ 110 pelo dólar de venda; retido R$ 32,40 pelo de compra; crédito travado em 15% (R$ 16,50), imposto zero, R$ 15,90 não voltam', y);
  /* 8 — reinvestimento: o dividendo conta uma vez como rendimento; a compra nova só soma ao custo */
  r = await calc([B('a', 'VT', 10, 100, '2026-03-02'), dv('d', 'VT', '2026-06-22', 20, 6), B('e', 'VT', 0.14, 100, '2026-06-23')], { '2026-03-02': [5], '2026-06-22': [5.5, 5.4], '2026-06-23': [5.5] }); y = r.Y['2026'];
  ok(near(y.net, 110) && y.ops.length === 0 && near(r.pos.VT.cB, 5000 + 0.14 * 100 * 5.5), '8. reinvestir o dividendo: ele conta uma vez (R$ 110) e a compra nova só entra no custo fiscal (R$ 5.077)', [y.net, r.pos.VT]);
  /* 9 — prejuízo e lucro no mesmo ano se compensam */
  r = await calc([B('a', 'VT', 10, 100, '2026-03-02'), S_('b', 'VT', 10, 110, '2026-09-01'), B('c', 'VXUS', 10, 100, '2026-03-02'), S_('d', 'VXUS', 10, 90, '2026-09-01')], { '2026-03-02': [5], '2026-09-01': [5.5] }); y = r.Y['2026'];
  ok(near(y.ga, 1050) && near(y.pe, 50) && near(y.base, 1000) && near(y.final, 150), '9. ganho 1.050 e perda 50 no mesmo ano: base 1.000, imposto 150', y);
  /* 10 — prejuízo de ano anterior abate o ano seguinte */
  r = await calc([B('a', 'VT', 10, 100, '2025-03-03'), S_('b', 'VT', 10, 90, '2025-09-01'), B('c', 'VT', 10, 100, '2026-03-02'), S_('d', 'VT', 10, 110, '2026-09-01')], { '2025-03-03': [5], '2025-09-01': [5.5], '2026-03-02': [5], '2026-09-01': [5.5] });
  ok(near(r.Y['2025'].cout, 50) && near(r.Y['2026'].used, 50) && near(r.Y['2026'].base, 1000) && near(r.Y['2026'].final, 150) && near(r.carry, 0), '10. prejuízo de 2025 (R$ 50) abate o lucro de 2026: base 1.000, imposto 150, nada sobra', [r.Y['2025'], r.Y['2026']]);
  /* 11 — venda de todas as cotas */
  r = await calc([B('a', 'VT', 10, 100, '2026-03-02'), S_('b', 'VT', 10, 110, '2026-09-01')], { '2026-03-02': [5], '2026-09-01': [5.5] });
  ok(r.pos.VT.q === 0 && r.pos.VT.cB === 0, '11. venda de todas as cotas: posição zera e o custo também', r.pos.VT);
  /* 12 — sem duplicidade: dividendo + venda no mesmo ano */
  r = await calc([B('a', 'VT', 10, 100, '2026-03-02'), dv('d', 'VT', '2026-06-22', 20, 6), S_('b', 'VT', 10, 110, '2026-09-01')], { '2026-03-02': [5], '2026-06-22': [5.5, 5.4], '2026-09-01': [5.5] }); y = r.Y['2026'];
  ok(near(y.ops[0].g, 1050) && near(y.dv, 110) && near(y.net, 1160) && near(y.ib, 174) && near(y.cred, 16.5) && near(y.final, 157.5), '12b. dividendo e venda no mesmo ano sem duplicar: ganho 1.050 + dividendo 110 = 1.160; imposto 174 − crédito 16,50 = 157,50', y);
  /* sem a série oficial: não calcula (não usa o dólar lançado) */
  r = await calc([B('a', 'VT', 10, 100, '2026-03-02'), S_('b', 'VT', 10, 110, '2026-09-01')], {});
  ok(!r.ok && r.miss.length === 2, 'sem o dólar oficial: marca as datas sem cotação e não dá como certo', r.miss);
  /* ===== 1.180.2: correções da auditoria ===== */
  /* A1 — custo de aquisição pela cotação de VENDA do dia da compra (P&R IRPF 2026, 474) */
  r = await calc([B('a', 'VT', 10, 100, '2026-03-02'), S_('b', 'VT', 10, 110, '2026-09-01')], { '2026-03-02': [5.10, 5.00], '2026-09-01': [5.60, 5.50] }); y = r.Y['2026'];
  ok(near(y.ops[0].cB, 5100) && near(y.ops[0].v, 6160) && near(y.ops[0].g, 1060) && near(y.final, 159), 'A1. custo = 1.000 × venda 5,10 = 5.100 (não pela compra 5,00); venda = 1.100 × venda 5,60 = 6.160; ganho 1.060; imposto 159', y.ops[0]);
  /* A2 — compra de 2023, venda de 2024: custo fiscal preservado e imposto novo só na venda */
  r = await calc([B('a', 'VT', 10, 100, '2023-05-10'), S_('b', 'VT', 10, 110, '2024-09-02')], { '2023-05-10': [5.10, 5.00], '2024-09-02': [5.60, 5.50] });
  ok(r.ok && near(r.Y['2024'].ops[0].cB, 5100) && near(r.Y['2024'].ops[0].g, 1060) && near(r.Y['2024'].final, 159) && !r.Y['2023'], 'A2. compra de 2023 e venda de 2024: custo fiscal 5.100 (dólar de 2023) preservado; ganho 1.060; imposto 159; 2023 não gera imposto', r.Y);
  /* A3 — venda e dividendo de 2023 ficam fora do imposto novo e não geram prejuízo acumulado */
  r = await calc([B('a', 'VT', 10, 100, '2022-05-10'), S_('b', 'VT', 5, 80, '2023-09-02'), dv('d', 'VT', '2023-06-20', 20, 6), B('e', 'VT', 1, 100, '2024-02-01'), S_('f', 'VT', 6, 110, '2024-09-02')], { '2022-05-10': [5.1, 5], '2023-09-02': [5.0, 4.9], '2023-06-20': [5, 4.9], '2024-02-01': [5, 4.95], '2024-09-02': [5.6, 5.5] });
  ok(!r.Y['2023'] && r.carry === 0, 'A3. venda e dividendo de 2023 não entram no imposto novo nem no prejuízo acumulado', [Object.keys(r.Y), r.carry]);
  /* sobraram 5 cotas de 2022 (5 × 100 × 5,10 = 2.550) + 1 de 2024 (1 × 100 × 5,00 = 500) = 3.050 para 6 cotas */
  ok(near(r.Y['2024'].ops[0].cB, 3050), 'A3b. o custo das 6 cotas vendidas em 2024 vem das compras de 2022 e 2024, depois da venda de 2023 baixar 5 cotas', r.Y['2024'].ops[0]);
  /* A4 — crédito por ativo: um ETF não abate o imposto do outro */
  r = await calc([B('a', 'VT', 10, 100, '2026-03-02'), B('b', 'VXUS', 10, 50, '2026-03-02'), dv('d1', 'VT', '2026-06-22', 4, 1.2), dv('d2', 'VXUS', '2026-06-22', 2, 0.6)], { '2026-03-02': [5, 5], '2026-06-22': [5, 5] }); y = r.Y['2026'];
  const vt = y.cr.find(c => c.tk === 'VT'), vx = y.cr.find(c => c.tk === 'VXUS');
  ok(near(vt.ir, 6) && near(vt.lim, 3) && near(vt.cred, 3) && near(vx.ir, 3) && near(vx.lim, 1.5) && near(vx.cred, 1.5) && near(y.cred, 4.5), 'A4. crédito por ativo: VT retido 6 limitado a 3; VXUS retido 3 limitado a 1,50; total 4,50 (sem somar um no outro)', y.cr);
  /* A5 — crédito pela diferença do imposto com e sem o dividendo, com perdas */
  r = await calc([B('a', 'VT', 10, 100, '2026-03-02'), S_('b', 'VT', 10, 80, '2026-09-01'), dv('d', 'VT', '2026-06-22', 20, 6)], { '2026-03-02': [5, 5], '2026-06-22': [5, 5], '2026-09-01': [5, 5] }); y = r.Y['2026'];
  ok(near(y.pe, 1000) && near(y.dv, 100) && y.base === 0 && near(y.cred, 0) && near(y.final, 0) && near(y.cout, 900), 'A5. perda de 1.000 cobre o dividendo de 100: sem imposto brasileiro, o crédito é zero e o prejuízo que sobra (900) passa para o próximo ano', y);
  r = await calc([B('a', 'VT', 10, 100, '2026-03-02'), S_('b', 'VT', 10, 108, '2026-09-01'), dv('d', 'VT', '2026-06-22', 20, 6)], { '2026-03-02': [5, 5], '2026-06-22': [5, 5], '2026-09-01': [5, 5] }); y = r.Y['2026'];
  ok(near(y.ga, 400) && near(y.net, 500) && near(y.ib, 75) && near(y.cr[0].lim, 15) && near(y.cred, 15) && near(y.final, 60), 'A5b. ganho 400 + dividendo 100: imposto 75; o dividendo responde por 15 (75 − 60); crédito 15; imposto final 60', y);
  r = await calc([B('a', 'VT', 10, 100, '2025-03-02'), S_('b', 'VT', 10, 80, '2025-09-01'), B('c', 'VT', 10, 100, '2026-03-02'), dv('d', 'VT', '2026-06-22', 20, 6)], { '2025-03-02': [5, 5], '2025-09-01': [5, 5], '2026-03-02': [5, 5], '2026-06-22': [5, 5] }); y = r.Y['2026'];
  ok(near(y.cin, 1000) && near(y.used, 100) && near(y.cred, 0) && near(y.final, 0) && near(y.cout, 900), 'A5c. prejuízo de 2025 (1.000) cobre o dividendo de 2026: crédito zero, imposto zero, 900 seguem para frente', y);
  /* A6 — dividendos parecidos: nada é descartado sem certeza; a tela pergunta */
  const au = (id, tk, d, bruto, ir) => Object.assign(dv(id, tk, d, bruto, ir), { auto: 1, price: bruto - ir });
  const dois = [B('a', 'VT', 10, 100, '2026-03-02'), au('d1', 'VT', '2026-06-22', 20, 6), Object.assign(dv('d2', 'VT', '2026-06-24', 20, 6.3), { price: 13.7 })], P7 = { '2026-03-02': [5, 5], '2026-06-22': [5, 5], '2026-06-23': [5, 5], '2026-06-24': [5, 5] };
  /* 1.182.2: o automático parecido fica guardado (não conta em lugar nenhum) até você responder; o seu lançamento conta */
  r = await calc(dois, P7); y = r.Y['2026'];
  ok(y.divs.map(x => x.id).join() === 'd2' && JSON.stringify(r.fora) === '[["d1","duvida"]]', 'A6. automático (22/06) e manual (24/06) parecidos: conta só o seu; o automático espera a resposta, sem ser apagado', [y.divs, r.fora]);
  const resp = await pg.evaluate(() => { const o = {}, q = () => { const D = irExtData(); return [D.Y['2026'].divs.map(x => x.id), D.poss.length, D.dups.length] }; divResp('mesmo:d1+d2'); o.m = q(); divResp('dif:d1+d2'); o.d = q(); o.n = S.dvx.length; return o });
  ok(resp.m[0].join() === 'd2' && resp.m[2] === 1 && resp.d[0].length === 2 && resp.d[1] === 0 && resp.n === 0, 'A6e. respondendo "é o mesmo" conta um (o manual); "são diferentes" conta os dois', resp);
  r = await calc([B('a', 'VT', 10, 100, '2026-03-02'), dv('d1', 'VT', '2026-06-22', 20, 6), Object.assign(dv('d2', 'VT', '2026-06-23', 14, 0), { bruto: 0, irExt: undefined, price: 14 })], P7); y = r.Y['2026'];
  ok(y.divs.length === 2 && r.poss.length === 1, 'A6b. dois manuais (bruto 20 e líquido 14): ficam os dois, com aviso de possível repetido', y.divs);
  r = await calc([B('a', 'VT', 10, 100, '2026-03-02'), Object.assign(au('d1', 'VT', '2026-06-22', 20, 6), { pr: 1.0 }), Object.assign(au('d2', 'VT', '2026-06-24', 20, 6), { pr: 1.2 })], P7);
  ok(r.Y['2026'].divs.length === 2 && r.poss.length === 0, 'A6f. valor por cota diferente: são pagamentos diferentes, sem aviso', r.poss);
  r = await calc([B('a', 'VT', 10, 100, '2026-03-02'), dv('d1', 'VT', '2026-03-20', 5, 1.5), dv('d2', 'VT', '2026-06-22', 20, 6), dv('d3', 'VT', '2026-06-22', 20, 6)].slice(0, 3), { '2026-03-02': [5, 5], '2026-03-20': [5, 5], '2026-06-22': [5, 5] }); y = r.Y['2026'];
  ok(y.divs.length === 2, 'A6c. dividendos de trimestres diferentes (março e junho) continuam dois', y.divs);
  r = await calc([B('a', 'VT', 10, 100, '2026-03-02'), dv('d1', 'VT', '2026-06-22', 20, 6), dv('d2', 'VXUS', '2026-06-22', 20, 6)], { '2026-03-02': [5, 5], '2026-06-22': [5, 5] });
  ok(r.Y['2026'].divs.length === 2, 'A6d. mesmo valor e dia em ativos diferentes são dois dividendos', r.Y['2026'].divs);
  /* A7 — compra e venda do dólar diferentes no imposto retido: usa a de compra */
  r = await calc([B('a', 'VT', 10, 100, '2026-03-02'), dv('d', 'VT', '2026-06-22', 20, 6)], { '2026-03-02': [5, 5], '2026-06-22': [5.6, 5.4] }); y = r.Y['2026'];
  ok(near(y.dv, 112) && near(y.ir, 32.4), 'A7. dividendo US$ 20 × venda 5,60 = 112; retido US$ 6 × compra 5,40 = 32,40', y);
  /* A8 — falta só a cotação de compra (usada no imposto retido): não calcula */
  r = await pg.evaluate(() => { S.irx = {}; S.trades = [{ id: 'a', side: 'buy', market: 'US', ticker: 'VT', qty: 10, price: 100, fees: 0, date: '2026-03-02' }, { id: 'd', side: 'div', market: 'US', ticker: 'VT', qty: 1, price: 14, bruto: 20, irExt: 6, date: '2026-09-01' }]; PT.v = { '2026-03-02': 5, '2026-09-01': 5.5 }; PT.c = {}; PT.kv = Object.keys(PT.v).sort(); PT.kc = []; const D = irExtData(); return { ok: D.ok, miss: D.miss } });
  ok(!r.ok && r.miss.length === 1 && /compra/.test(r.miss[0]), 'A8. sem a cotação de compra do dia da retenção: não calcula e diz qual falta', r);
  /* ===== 1.180.3: dividendo estimado e crédito sem ordem ===== */
  const P6 = { '2026-03-02': [5, 5], '2026-06-22': [5, 5] };
  /* B1 — automático não confirmado: marcado como estimado */
  r = await calc([B('a', 'VT', 10, 100, '2026-03-02'), au('d1', 'VT', '2026-06-22', 20, 6)], P6); y = r.Y['2026'];
  ok(y.nest === 1 && y.divs[0].est === true, 'B1. dividendo automático não confirmado: marcado como estimado', y.divs);
  await pg.evaluate(() => { S.trades = [{ id: 'a', side: 'buy', market: 'US', ticker: 'VT', qty: 10, price: 100, fees: 0, date: '2026-03-02', fx: 5.2 }, { id: 'd1', side: 'div', market: 'US', ticker: 'VT', qty: 1, price: 14, bruto: 20, irExt: 6, auto: 1, date: '2026-06-22', fx: 5.5 }]; PT.v = { '2026-03-02': 5, '2026-06-22': 5 }; PT.c = { '2026-03-02': 5, '2026-06-22': 5 }; PT.kv = Object.keys(PT.v).sort(); PT.kc = PT.kv; PT.at = Date.now(); IRY = '2026'; IRS = 'ex'; DVC.id = ''; renderIR() });
  let tb = await pg.evaluate(() => document.getElementById('irtab').textContent.replace(/\s+/g, ' '));
  ok(/ESTIMADO/.test(tb) && /informe ou extrato do Banco Inter/.test(tb) && /com dividendo estimado/.test(tb) && /Conferir e confirmar/.test(tb), 'B1b. tela: ESTIMADO, pede confirmação pelo informe/extrato do Inter, pílula e botão de confirmar', tb.slice(0, 200));
  /* B2/B3 — confirmar: mesmo lançamento, vira comprovado, sem segundo lançamento */
  const cf = await pg.evaluate(() => { document.querySelector('[data-dvo]').click(); const f = document.querySelector('[data-dvf="r"]'); const pre = [DVC.b, DVC.r]; DVC.b = '20,00'; DVC.r = '5,00'; const n0 = S.trades.length; const okc = dvConfirm('d1'); renderIR(); const t = S.trades.find(x => x.id === 'd1'); const D = irExtData(); return { pre, okc, n0, n1: S.trades.length, conf: t.conf, br: t.bruto, ir: t.irExt, px: t.price, nest: D.Y['2026'].nest, nd: D.Y['2026'].divs.length, est: D.Y['2026'].divs[0].est, txt: document.getElementById('irtab').textContent, form: !!f } });
  ok(cf.form && cf.pre[0] === '20' && cf.pre[1] === '6' && cf.okc && cf.n0 === cf.n1 && cf.conf === 1 && cf.br === 20 && cf.ir === 5 && cf.px === 15, 'B2. confirmar manualmente: mesmo lançamento (sem criar outro), bruto 20 e retido 5, líquido acompanha (15)', cf);
  ok(cf.nest === 0 && cf.nd === 1 && cf.est === false && !/ESTIMADO/.test(cf.txt), 'B3. depois de confirmado entra na apuração como comprovado, uma vez só, sem a marca ESTIMADO', cf);
  /* B3b — o automático do MESMO dia e valor não duplica o confirmado */
  r = await calc([B('a', 'VT', 10, 100, '2026-03-02'), Object.assign(au('d1', 'VT', '2026-06-22', 20, 5), { conf: 1 }), au('a-VT-2026-06-22', 'VT', '2026-06-22', 20, 6)], P6); y = r.Y['2026'];
  ok(y.divs.length === 1 && y.divs[0].est === false && near(y.divs[0].iu, 5) && JSON.stringify(r.fora) === '[["a-VT-2026-06-22","duvida"]]', 'B3b. confirmado + automático do mesmo dia com retido diferente: conta só o confirmado e pergunta', y.divs);
  /* B4 — retenções diferentes: ativos com retenção pequena e grande */
  const dd = (tk, ir) => dv('d' + tk, tk, '2026-06-22', 20, ir);
  const cr2 = async (n1, n2) => { const x = (await calc([B('a', n1, 10, 100, '2025-03-03'), S_('b', n1, 10, 80, '2025-09-01'), B('c', n1, 10, 100, '2026-03-02'), B('e', n2, 10, 100, '2026-03-02'), dd(n1, 0.4), dd(n2, 6)], { '2025-03-03': [5, 5], '2025-09-01': [5, 5], '2026-03-02': [5, 5], '2026-06-22': [5, 5] })).Y['2026']; const g = {}; x.cr.forEach(c => g[c.tk] = c.cred); return { x, g } };
  /* prejuízo antigo R$ 1.000 − dividendos de 200 não bastam para zerar: limite individual e global comparados */
  const AB = await cr2('AAA', 'BBB'), BA = await cr2('BBB', 'AAA');
  ok(near(AB.x.cred, BA.x.cred) && near(AB.x.final, BA.x.final) && near(AB.g.AAA, BA.g.BBB) && near(AB.g.BBB, BA.g.AAA), 'B4/B5/B6. troca de nomes e de ordem: mesmo crédito total, mesmo imposto e o mesmo crédito para o mesmo ativo', [AB.g, BA.g]);
  /* B7 — prejuízo acumulado pequeno + dois ativos com retenção diferente; limites individuais passam do global */
  const cr3 = async (n1, n2) => { const x = (await calc([B('a', n1, 10, 100, '2025-03-03'), S_('b', n1, 10, 90, '2025-09-01'), B('c', n1, 10, 100, '2026-03-02'), B('e', n2, 10, 100, '2026-03-02'), dd(n1, 0.4), dd(n2, 6)], { '2025-03-03': [5, 5], '2025-09-01': [5, 5], '2026-03-02': [5, 5], '2026-06-22': [5, 5] })).Y['2026']; return x };
  y = await cr3('AAA', 'BBB');
  /* dividendos 100 + 100 = 200; prejuízo antigo 500 → base 0; limites: net 200 − 500 → tudo zerado, crédito 0 */
  ok(near(y.cin, 500) && near(y.base, 0) && near(y.cred, 0) && near(y.final, 0), 'B7. prejuízo antigo maior que os dividendos: crédito zero e imposto zero', y);
  /* B8 — limites individuais passam do limite global: AAA retido R$ 2, BBB retido R$ 30; prejuízo antigo 100; dividendos 100 + 100; imposto do ano 15 */
  const cr4 = async (n1, n2) => { const x = (await calc([B('a', n1, 1, 100, '2025-03-03'), S_('b', n1, 1, 80, '2025-09-01'), B('c', n1, 10, 100, '2026-03-02'), B('e', n2, 10, 100, '2026-03-02'), dv('d1', n1, '2026-06-22', 20, 0.4), dv('d2', n2, '2026-06-22', 20, 6)], { '2025-03-03': [5, 5], '2025-09-01': [5, 5], '2026-03-02': [5, 5], '2026-06-22': [5, 5] })).Y['2026']; const g = {}; x.cr.forEach(c => g[c.tk] = c); return { x, g } };
  const g1 = await cr4('AAA', 'BBB'), g2 = await cr4('BBB', 'AAA');
  ok(near(g1.x.cin, 100) && near(g1.x.net, 200) && near(g1.x.ib, 15) && near(g1.x.glim, 15), 'B8a. cenário: prejuízo antigo 100, dividendos 200, imposto do Brasil 15, limite global 15', g1.x);
  ok(g1.g.AAA.lim > 14.99 && g1.g.BBB.lim > 14.99 && near(g1.g.AAA.ir, 2) && near(g1.g.BBB.ir, 30), 'B8b. cada ativo tem limite individual de 15 (soma 30 passa do global 15), retidos 2 e 30', g1.g);
  const soma = g1.x.cred;
  ok(near(soma, 15) && near(g1.x.final, 0) && soma <= g1.x.ib + 1e-9, 'B8c. a soma dos créditos é travada em 15 e nunca passa do imposto do Brasil; imposto final zero', [soma, g1.x.ib]);
  ok(near(g1.g.AAA.cred, g2.g.BBB.cred) && near(g1.g.BBB.cred, g2.g.AAA.cred) && near(g1.x.final, g2.x.final) && near(g1.x.cred, g2.x.cred), 'B8d. trocando os nomes (o ativo de retenção 2 vira BBB e o de 30 vira AAA): o crédito acompanha a retenção, não o nome; mesmo total e mesmo imposto', [g1.g, g2.g]);
  ok(g1.g.AAA.cred <= g1.g.AAA.ir + 1e-9 && g1.g.BBB.cred <= g1.g.BBB.ir + 1e-9 && near(g1.g.AAA.cred, 15 * 2 / 17) && near(g1.g.BBB.cred, 15 * 15 / 17), 'B8e. proporcional: créditos admissíveis 2 e 15 encolhem para 15×2/17 e 15×15/17; nenhum passa do que foi retido', g1.g);
  /* B9 — sem prejuízo: soma dos limites individuais = global, não encolhe */
  y = (await calc([B('a', 'AAA', 10, 100, '2026-03-02'), B('b', 'BBB', 10, 100, '2026-03-02'), dv('d1', 'AAA', '2026-06-22', 20, 6), dv('d2', 'BBB', '2026-06-22', 20, 1)], P6)).Y['2026'];
  ok(near(y.net, 200) && near(y.cred, 15 + 5) && y.cr.every(c => c.cred <= c.ir + 1e-9), 'B9. sem prejuízo antigo: AAA retido 30 limitado a 15 e BBB retido 5 (todo crédito), soma 20, dentro do imposto do ano (30)', y.cr);
  /* A9 — telas: ano-base, prazo, painéis antigos e venda total */
  await pg.evaluate(() => { S.trades = [{ id: 'a', side: 'buy', market: 'US', ticker: 'VT', qty: 10, price: 100, fees: 0, date: '2026-03-02', fx: 5.2 }, { id: 'd', side: 'div', market: 'US', ticker: 'VT', qty: 1, price: 14, bruto: 20, irExt: 6, date: '2026-06-22', fx: 9 }, { id: 's', side: 'sell', market: 'US', ticker: 'VT', qty: 2, price: 130, fees: 0, date: '2026-09-01', fx: 5.5 }]; PT.v = { '2026-03-02': 5, '2026-06-22': 5.5, '2026-09-01': 5.5, '2026-12-07': 5.4 }; PT.c = { '2026-03-02': 4.98, '2026-06-22': 5.4, '2026-09-01': 5.45, '2026-12-07': 5.38 }; PT.kv = Object.keys(PT.v).sort(); PT.kc = Object.keys(PT.c).sort(); PT.at = Date.now(); IRY = '2026'; IRS = 'ex'; renderIR() });
  const t3 = await pg.evaluate(() => document.getElementById('irtab').textContent.replace(/\s+/g, ' '));
  ok(/ano-base 2026/.test(t3) && /declaração de ajuste anual/.test(t3) && /até 8 cotas/.test(t3) && /não em DARF mensal|e não em DARF mensal/.test(t3) && /Compras, vendas e dividendos pela cotação de venda/.test(t3), 'A9. texto: ano-base, declaração de ajuste anual (não DARF mensal), cotas, e a regra de cotação de venda', t3.slice(0, 300));
  const old = await pg.evaluate(() => { IRS = 'br'; IRDOP = 1; renderIR(); const a = document.getElementById('irtab').textContent.replace(/\s+/g, ' '); PT.kv = []; PT.v = {}; renderIR(); const b = document.getElementById('irtab').textContent.replace(/\s+/g, ' '); return { a, b } });
  ok(/valor fiscal/.test(old.a) === false || /pelo dólar de compra do Banco Central/.test(old.a) || /pelo dólar oficial do Banco Central/.test(old.a), 'A10a. painéis antigos com dólar oficial: dizem que o valor é fiscal (venda para dividendo, compra para o retido)', old.a.slice(0, 120));
  ok(/pelo seu câmbio/.test(old.b) && /Imposto › Exterior/.test(old.b), 'A10b. painéis antigos sem dólar oficial: dizem "pelo seu câmbio" e mandam para o Exterior', old.b.slice(0, 120));
  const vt3 = await pg.evaluate(() => { PT.v = { '2026-03-02': 5, '2026-06-22': 5.5, '2026-09-01': 5.5, '2026-12-07': 5.4 }; PT.c = { '2026-03-02': 4.98, '2026-06-22': 5.4, '2026-09-01': 5.45, '2026-12-07': 5.38 }; PT.kv = Object.keys(PT.v).sort(); PT.kc = Object.keys(PT.c).sort(); const a = vendaCalc(compute()).segs.filter(s => s.k === 'us')[0]; const html = vendaHtml(compute());
    PT.kv = []; PT.v = {}; const b = vendaCalc(compute()).segs.filter(s => s.k === 'us')[0]; const html2 = vendaHtml(compute()); return { a: [a.irF, a.irD, a.irV], b: [b.irF], html, html2 } });
  ok(vt3.a[0] === 1 && vt3.a[1] === '2026-12-07' && vt3.a[2] === false && /cotação oficial de venda do dia 07\/12\/2026/.test(vt3.html), 'A11. venda total com dólar oficial: mostra o dia da cotação usada (07/12/2026) e não marca desatualizada', vt3.a);
  const vt4 = await pg.evaluate(() => { PT.v = { '2026-03-02': 5, '2026-06-22': 5.5, '2026-09-01': 5.5, '2026-12-01': 5.4 }; PT.c = { '2026-03-02': 4.98, '2026-06-22': 5.4, '2026-09-01': 5.45, '2026-12-01': 5.38 }; PT.kv = Object.keys(PT.v).sort(); PT.kc = Object.keys(PT.c).sort(); const a = vendaCalc(compute()).segs.filter(s => s.k === 'us')[0]; return { irF: a.irF, irV: a.irV, html: vendaHtml(compute()) } });
  ok(vt4.irV === true && /desatualizada/.test(vt4.html), 'A12. cotação de 01/12 (7 dias antes de hoje, dentro dos 10 dias): marcada como desatualizada na tela', [vt4.irV]);
  ok(vt3.b[0] === 0 && /NÃO é cálculo fiscal/.test(vt3.html2), 'A13. sem dólar oficial: a venda total usa a conta simples e diz que NÃO é cálculo fiscal', vt3.b);
  /* 1.182.7 — Bens e Direitos do exterior: custo fiscal pela PTAX de venda (P&R IRPF 2026, 474), igual à aba Exterior, nunca o câmbio do banco */
  const bp = await pg.evaluate(() => {
    const B = (id, date, qty, price, fx) => ({ id, side: 'buy', market: 'US', ticker: 'VT', qty, price, date, fx });
    S.trades = [B('a', '2025-03-03', 10, 100, 5.2), B('b', '2026-03-02', 10, 120, 5.9), { id: 's', side: 'sell', market: 'US', ticker: 'VT', qty: 5, price: 130, date: '2026-09-01', fx: 6 },
      { id: 'br', side: 'buy', market: 'BR', ticker: 'ITUB4', qty: 10, price: 30, date: '2026-03-02', fx: 1 }, { id: 'rf', side: 'rf', market: 'RF', ticker: 'CDB X', qty: 1, price: 1000, pct: 100, date: '2026-03-02', fx: 1 }];
    PT.v = { '2025-03-03': 5, '2026-03-02': 5.5, '2026-09-01': 5.6 }; PT.c = { '2025-03-03': 4.9, '2026-03-02': 5.4, '2026-09-01': 5.5 }; PT.kv = Object.keys(PT.v).sort(); PT.kc = Object.keys(PT.c).sort(); PT.at = Date.now(); PT.tried = Date.now();
    const pick = d => bensEm(d).map(p => [p.tk, p.q, p.c === null ? null : +p.c.toFixed(2)]);
    const tela = () => { IRS = 'br'; IRY = '2026'; IRDOP = 1; renderIR(); return document.querySelector('#irdec').textContent.replace(/\s+/g, ' ') };
    const r = { y25: pick('2025-12-31'), y26: pick('2026-12-31'), ext: irExtData().pos.VT.cB, t: tela() };
    PT.v = { '2026-03-02': 5.5, '2026-09-01': 5.6 }; PT.kv = Object.keys(PT.v).sort();
    r.sem = pick('2026-12-31'); r.t2 = tela(); return r });
  const vtc = x => (x.find(i => i[0] === 'VT') || [])[2];
  ok(vtc(bp.y25) === 5000 && vtc(bp.y26) === 8700, 'BP1. custo por PTAX de venda, médio e por ano: 31/12/25 = 10×100×5 = 5.000; 31/12/26 = (5.000 + 6.600) × 15/20 = 8.700 (pelo câmbio do banco seria 9.210)', [bp.y25, bp.y26]);
  ok(near(bp.ext, 8700) && /R\$\s?8\.700,00/.test(bp.t) && !/9\.210/.test(bp.t), 'BP2. o mesmo custo da aba Exterior, também na tela', bp.ext);
  ok(vtc(bp.sem) === null && /Falta o dólar PTAX/.test(bp.t2) && /—/.test(bp.t2) && !/9\.210|8\.700/.test(bp.t2), 'BP3. sem PTAX de uma compra: aviso e traço, sem trocar pelo câmbio do banco', bp.sem);
  ok(['ITUB4', 'CDB X'].every(k => bp.sem.find(i => i[0] === k)) && bp.sem.find(i => i[0] === 'ITUB4')[2] === 300 && bp.sem.find(i => i[0] === 'CDB X')[2] === 1000, 'BP4. Brasil e renda fixa não mudam', bp.sem);
  ok(/PTAX de venda/.test(bp.t) && !/cotação de compra/.test(bp.t), 'BP5. texto: PTAX de venda, sem "compra"', bp.t.slice(0, 250));
  const bq = await pg.evaluate(() => {
    const irx = S.irx;
    S.trades = [{ id: 'a', side: 'buy', market: 'US', ticker: 'VT', qty: 10, price: 100, date: '2025-03-03', fx: 5.2 }];
    PT.v = { '2025-03-03': 5 }; PT.c = { '2025-03-03': 4.9 }; PT.kv = ['2025-03-03']; PT.kc = ['2025-03-03']; PT.at = Date.now(); PT.tried = Date.now();
    const pick = d => bensEm(d).map(p => [p.tk, p.q, p.c]);
    S.irx = { corp: [{ id: 'c1', tk: 'VT', date: '2026-01-15', tipo: 'dg', de: 1, para: 2 }], abex: [], resp: {} };
    const r = { d25: pick('2025-12-31'), d26: pick('2026-12-31') };
    S.irx = { corp: [{ id: 'c2', tk: 'VT', date: '2026-02-02', tipo: 'troca', novo: 'XX', de: 1, para: 1 }], abex: [], resp: {} };
    r.p25 = pick('2025-12-31'); r.p26 = pick('2026-12-31'); S.trades.push({ id: 'z', side: 'buy', market: 'BR', ticker: 'ITUB4', qty: 1, price: 30, date: '2026-03-02', fx: 1 }); IRS = 'br'; IRY = '2026'; IRDOP = 1; renderIR(); r.t = document.querySelector('#irdec').textContent; S.irx = irx; return r });
  ok(bq.d25[0][1] === 10 && bq.d26[0][1] === 20 && near(bq.d25[0][2], 5000) && near(bq.d26[0][2], 5000), 'BP6. desdobramento registrado: dobra a quantidade a partir da data, custo total igual', bq);
  ok(near(bq.p25[0][2], 5000) && bq.p26[0][2] === null && /registro pendente/.test(bq.t), 'BP7. registro pendente: aviso e traço a partir da data dele; o ano anterior continua calculado', bq);
  /* telas */
  await pg.evaluate(() => { S.trades = [{ id: 'a', side: 'buy', market: 'US', ticker: 'VT', qty: 10, price: 100, fees: 0, date: '2026-03-02', fx: 5.2 }, { id: 'd', side: 'div', market: 'US', ticker: 'VT', qty: 1, price: 14, bruto: 20, irExt: 6, date: '2026-06-22', fx: 5.5 }]; PT.v = {}; PT.c = {}; PT.kv = []; PT.kc = []; PT.at = 0; PT.tried = Date.now(); IRY = '2026'; IRS = 'ex'; showTab('ativos'); try { showSub && showSub('ir') } catch (e) { } renderIR() });
  let t1 = await pg.evaluate(() => document.getElementById('irtab').textContent);
  ok(/Falta o dólar oficial/.test(t1) && /Buscar de novo/.test(t1) && !/Imposto estimado/.test(t1) && !/NaN|undefined/.test(t1), 'tela Exterior sem cotação oficial: avisa e não mostra imposto', t1.slice(0, 160));
  await pg.evaluate(() => { PT.v = { '2026-03-02': 5, '2026-06-22': 5.5 }; PT.c = { '2026-03-02': 4.98, '2026-06-22': 5.4 }; PT.kv = Object.keys(PT.v).sort(); PT.kc = Object.keys(PT.c).sort(); PT.at = Date.now(); renderIR() });
  let t2 = await pg.evaluate(() => document.getElementById('irtab').textContent.replace(/\s+/g, ' '));
  ok(/Imposto do exterior, ano-base 2026/.test(t2) && /Imposto estimado/.test(t2) && /Dividendos brutos/.test(t2) && /Custo fiscal \(dólar oficial\)/.test(t2) && /Você pagou \(câmbio do seu banco\)/.test(t2) && !/NaN|undefined/.test(t2), 'tela Exterior com cotação: conta do ano, dividendos e carteira (custo fiscal × o que você pagou)', t2.slice(0, 200));
  const seg = await pg.evaluate(() => { IRS = 'br'; renderIR(); const el = document.getElementById('irtab'); return { chips: [...el.querySelectorAll('[data-irs]')].map(x => x.textContent).join(), br: /Vendas de ações em|DARF/.test(el.textContent) } });
  ok(seg.chips === 'Brasil,Exterior' && seg.br, 'aba Imposto: duas seções Brasil | Exterior, e o Brasil continua igual', seg);
  /* se vendesse tudo: com o dólar oficial usa o acréscimo da conta do exterior; sem ele, a conta de antes */
  const vs = await pg.evaluate(() => { PT.v = { '2026-03-02': 5, '2026-06-22': 5.5, '2026-12-08': 6 }; PT.c = { '2026-03-02': 4.98, '2026-06-22': 5.4, '2026-12-08': 5.99 }; PT.kv = Object.keys(PT.v).sort(); PT.kc = Object.keys(PT.c).sort(); PT.at = Date.now(); const a = vendaCalc(compute()).segs.filter(s => s.k === 'us')[0];
    PT.kv = []; PT.v = {}; const b = vendaCalc(compute()).segs.filter(s => s.k === 'us')[0]; return { a: { irF: a.irF, ir: a.ir, v: a.v }, b: { irF: b.irF, ir: b.ir } } });
  ok(vs.a.irF === 1 && vs.b.irF === 0 && vs.a.ir >= 0 && isFinite(vs.a.ir), 'se vendesse tudo: com o dólar oficial usa a conta do exterior (irF=1); sem ele, volta à conta simples (irF=0)', vs);
  ok(er.length === 0, 'sem erro de JavaScript', er);
  await b.close(); console.log(f ? 'FALHOU ' + f : 'tudo certo'); process.exit(f ? 1 : 0) })();
