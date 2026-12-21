/* Imposto › Exterior (1.180.1): apuração pela Lei 14.754/2023 com o dólar PTAX do Banco Central, sem o câmbio lançado pelo usuário.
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
  const calc = (tr, pt) => pg.evaluate(([tr, pt]) => { S.trades = tr; PT.v = {}; PT.c = {}; Object.keys(pt).forEach(d => { PT.v[d] = pt[d][0]; PT.c[d] = pt[d][1] || pt[d][0] }); PT.kv = Object.keys(PT.v).sort(); PT.kc = Object.keys(PT.c).sort(); const D = irExtData(); return JSON.parse(JSON.stringify({ Y: D.Y, ys: D.ys, ok: D.ok, miss: D.miss, pos: D.pos, carry: D.carry, sem: D.sem })) }, [tr, pt]);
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
  /* telas */
  await pg.evaluate(() => { S.trades = [{ id: 'a', side: 'buy', market: 'US', ticker: 'VT', qty: 10, price: 100, fees: 0, date: '2026-03-02', fx: 5.2 }, { id: 'd', side: 'div', market: 'US', ticker: 'VT', qty: 1, price: 14, bruto: 20, irExt: 6, date: '2026-06-22', fx: 5.5 }]; PT.v = {}; PT.c = {}; PT.kv = []; PT.kc = []; PT.at = 0; PT.tried = Date.now(); IRY = '2026'; IRS = 'ex'; showTab('ativos'); try { showSub && showSub('ir') } catch (e) { } renderIR() });
  let t1 = await pg.evaluate(() => document.getElementById('irtab').textContent);
  ok(/Falta o dólar oficial/.test(t1) && /Buscar de novo/.test(t1) && !/Imposto estimado/.test(t1) && !/NaN|undefined/.test(t1), 'tela Exterior sem cotação oficial: avisa e não mostra imposto', t1.slice(0, 160));
  await pg.evaluate(() => { PT.v = { '2026-03-02': 5, '2026-06-22': 5.5 }; PT.c = { '2026-06-22': 5.4 }; PT.kv = Object.keys(PT.v).sort(); PT.kc = Object.keys(PT.c).sort(); PT.at = Date.now(); renderIR() });
  let t2 = await pg.evaluate(() => document.getElementById('irtab').textContent.replace(/\s+/g, ' '));
  ok(/Imposto do exterior em 2026/.test(t2) && /Imposto estimado/.test(t2) && /Dividendos brutos/.test(t2) && /Custo fiscal \(dólar oficial\)/.test(t2) && /Você pagou \(câmbio do seu banco\)/.test(t2) && !/NaN|undefined/.test(t2), 'tela Exterior com cotação: conta do ano, dividendos e carteira (custo fiscal × o que você pagou)', t2.slice(0, 200));
  const seg = await pg.evaluate(() => { IRS = 'br'; renderIR(); const el = document.getElementById('irtab'); return { chips: [...el.querySelectorAll('[data-irs]')].map(x => x.textContent).join(), br: /Vendas de ações em|DARF/.test(el.textContent) } });
  ok(seg.chips === 'Brasil,Exterior' && seg.br, 'aba Imposto: duas seções Brasil | Exterior, e o Brasil continua igual', seg);
  /* se vendesse tudo: com o dólar oficial usa o acréscimo da conta do exterior; sem ele, a conta de antes */
  const vs = await pg.evaluate(() => { PT.v = { '2026-03-02': 5, '2026-06-22': 5.5, '2026-12-08': 6 }; PT.c = { '2026-06-22': 5.4 }; PT.kv = Object.keys(PT.v).sort(); PT.kc = Object.keys(PT.c).sort(); PT.at = Date.now(); const a = vendaCalc(compute()).segs.filter(s => s.k === 'us')[0];
    PT.kv = []; PT.v = {}; const b = vendaCalc(compute()).segs.filter(s => s.k === 'us')[0]; return { a: { irF: a.irF, ir: a.ir, v: a.v }, b: { irF: b.irF, ir: b.ir } } });
  ok(vs.a.irF === 1 && vs.b.irF === 0 && vs.a.ir >= 0 && isFinite(vs.a.ir), 'se vendesse tudo: com o dólar oficial usa a conta do exterior (irF=1); sem ele, volta à conta simples (irF=0)', vs);
  ok(er.length === 0, 'sem erro de JavaScript', er);
  await b.close(); console.log(f ? 'FALHOU ' + f : 'tudo certo'); process.exit(f ? 1 : 0) })();
