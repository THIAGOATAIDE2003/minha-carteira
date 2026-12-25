/* Imposto › Exterior (1.181.0): câmbio oficial com dados reais, segunda fonte do Banco Central, desdobramento/grupamento, Abex, troca de ativo, devolução de capital,
   dividendo estimado × confirmado, prejuízos por ano de origem e o cenário completo do VT com conta independente. Uso: node tests/imposto-exterior-2.js
   DADOS REAIS: as cotações marcadas REAL vieram de tabela pública que cita as séries 1 e 10813 do Banco Central (portaldefinancas.com/cambio/ptax); a de 29/12/2023 (venda 4,8413)
   bate com o câmbio da Abex divulgado pela Receita. Não foi possível consultar a API do Banco Central daqui (bloqueada), então isso NÃO prova a API; os demais valores são sintéticos e dizem "sintético". */
const { chromium } = require('playwright'); const path = require('path');
const APP = 'file://' + path.join(__dirname, '..', 'index.html'), NOW = '2026-12-08T15:00:00Z';
(async () => { const b = await chromium.launch(); let f = 0; const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  const pg = await b.newPage({ viewport: { width: 360, height: 692 } }); const er = []; pg.on('pageerror', e => er.push(e.message));
  await pg.clock.setFixedTime(new Date(NOW));
  let mode = 'off', lastUrl = ''; const sgsBody = n => JSON.stringify(Array.from({ length: 8 }, (_, i) => ({ data: '0' + (i + 2) + '/01/2024', valor: String((n === 1 ? 5.01 : 5.0) + i / 100) })));
  const olBody = JSON.stringify({ value: Array.from({ length: 8 }, (_, i) => ({ cotacaoCompra: 5.0 + i / 100, cotacaoVenda: 5.01 + i / 100, dataHoraCotacao: '2024-01-0' + (i + 2) + ' 13:11:00.000' })) });
  const hdr = { 'access-control-allow-origin': '*' };
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.route(/api\.bcb\.gov\.br/, r => { const u = r.request().url(); if (mode === 'sgs' || mode === 'sgs1') { const n = /sgs\.1\//.test(u) ? 1 : 10813; return n === 10813 && mode === 'sgs1' ? r.fulfill({ status: 200, contentType: 'application/json', headers: hdr, body: '[]' }) : r.fulfill({ status: 200, contentType: 'application/json', headers: hdr, body: sgsBody(n) }) } r.abort() });
  await pg.route(/olinda\.bcb\.gov\.br/, r => { lastUrl = r.request().url(); if (mode === 'olinda' || mode === 'sgs1') return r.fulfill({ status: 200, contentType: 'application/json', headers: hdr, body: olBody }); r.abort() });
  const base = { keys: { finnhub: '', brapi: '', gh: '', repo: '' }, pend: [], fx: { rate: 5.7, src: 'manual' }, quotes: { VT: { price: 150, src: 'manual' } }, trades: [] };
  await pg.addInitScript(x => { window.__APORTE_TESTE__ = true; if (!sessionStorage.getItem('ok')) { localStorage.clear(); localStorage.setItem('minha-carteira-v1', x); sessionStorage.setItem('ok', '1') } }, JSON.stringify(base));
  await pg.goto(APP); await pg.waitForFunction(() => window.__aporte, null, { timeout: 15000 }); await pg.waitForTimeout(400);
  const calc = (tr, pt, irx) => pg.evaluate(([tr, pt, irx]) => { S.trades = tr; S.dvx = []; S.irx = irx || {}; divRec(); PT.v = {}; PT.c = {}; Object.keys(pt).forEach(d => { PT.v[d] = pt[d][0]; PT.c[d] = pt[d][1] === undefined ? pt[d][0] : pt[d][1] }); PT.kv = Object.keys(PT.v).sort(); PT.kc = Object.keys(PT.c).sort(); const D = irExtData(); return JSON.parse(JSON.stringify({ Y: D.Y, ys: D.ys, ok: D.ok, miss: D.miss, pos: D.pos, carry: D.carry, lots: D.lots, inc: D.inc, nota: D.nota, warn: D.warn, dups: D.dups })) }, [tr, pt, irx]);
  const B = (id, tk, q, px, d) => ({ id, side: 'buy', market: 'US', ticker: tk, qty: q, price: px, fees: 0, date: d, fx: 9.99 });
  const S_ = (id, tk, q, px, d) => ({ id, side: 'sell', market: 'US', ticker: tk, qty: q, price: px, fees: 0, date: d, fx: 9.99 });
  const dv = (id, tk, d, bruto, ir, x) => Object.assign({ id, side: 'div', market: 'US', ticker: tk, qty: 1, price: bruto - ir, bruto, irExt: ir, date: d, fx: 9.99 }, x || {});
  const near = (a, e, t) => Math.abs(a - e) < (t || 0.005);
  const SPL = (id, tk, d, de, para) => ({ id, tk, date: d, tipo: 'dg', de, para });
  let r, y;
  /* ===== 1. câmbio oficial ===== */
  /* [venda, compra] REAL (tabela pública sobre as séries 1 e 10813 do BCB) */
  const REAL = { '2023-12-28': [4.8413, 4.8407], '2023-12-29': [4.8413, 4.8407], '2024-01-02': [4.8916, 4.8910], '2024-02-14': [4.9723, 4.9717], '2024-06-28': [5.5589, 5.5583], '2024-12-18': [6.1624, 6.1618], '2024-12-30': [6.1923, 6.1917], '2024-12-31': [6.1923, 6.1917] };
  /* P1 — compra de 02/01/2024 (compra 4,8910) e venda de 18/12/2024 (venda 6,1624): conta independente */
  r = await calc([B('a', 'VT', 10, 100, '2024-01-02'), S_('b', 'VT', 10, 110, '2024-12-18')], REAL); y = r.Y['2024'];
  const g1 = 1100 * 6.1624 - 1000 * 4.8916;
  ok(r.ok && near(y.ops[0].cB, 4891.6) && near(y.ops[0].v, 6778.64) && near(y.ga, g1) && near(y.final, g1 * 0.15), 'P1. dados reais: custo pela VENDA de 02/01/2024 (4,8916) = 4.891,60; venda pela VENDA de 18/12/2024 (6,1624) = 6.778,64; ganho e imposto batem com a conta independente', y);
  /* P2 — fim de semana, feriado e a regra do último dia útil de 2023 */
  const pt = await pg.evaluate(R => { PT.v = {}; PT.c = {}; Object.keys(R).forEach(d => { PT.v[d] = R[d][0]; PT.c[d] = R[d][1] }); PT.kv = Object.keys(PT.v).sort(); PT.kc = Object.keys(PT.c).sort(); const g = d => { const o = ptOn(PT.v, PT.kv, d); return o ? o.d + ' ' + o.r : null }; return { dom: g('2023-12-31'), sab: g('2023-12-30'), feriado: g('2025-01-01'), mesmo: g('2024-06-28'), longe: g('2024-03-01'), ante: g('2023-12-20') } }, REAL);
  ok(pt.dom === '2023-12-29 4.8413' && pt.sab === '2023-12-29 4.8413' && pt.feriado === '2024-12-31 6.1923' && pt.mesmo === '2024-06-28 5.5589', 'P2. domingo e sábado usam a última cotação anterior (29/12/2023 = 4,8413, o câmbio da Abex pela Receita); 01/01/2025 (feriado) usa 31/12/2024', pt);
  ok(pt.longe === null && pt.ante === null, 'P3. data sem cotação em até 10 dias antes (ou antes da série): sem cotação (não inventa)', pt);
  r = await calc([B('a', 'VT', 10, 100, '2024-03-01'), S_('b', 'VT', 10, 110, '2024-12-18')], REAL);
  ok(!r.ok && r.miss.some(m => /venda 2024-03-01/.test(m)), 'P4. compra em data sem cotação: não calcula e diz qual cotação falta', r.miss);
  /* P5 — o dólar lançado pelo usuário (fx 9,99 e S.fx 5,7) não entra na conta fiscal */
  r = await calc([Object.assign(B('a', 'VT', 10, 100, '2024-01-02'), { fx: 1 }), Object.assign(S_('b', 'VT', 10, 110, '2024-12-18'), { fx: 100 })], REAL);
  ok(near(r.Y['2024'].ga, g1), 'P5. o câmbio do banco lançado (1 e 100) não muda o cálculo fiscal: mesmo ganho de P1', r.Y['2024'].ga);
  /* P6 — séries e segunda fonte (rede simulada: dados sintéticos, só para o caminho de busca) */
  const tr0 = [B('a', 'VT', 1, 100, '2024-01-10')];
  const busca = async m => { mode = m; lastUrl = ''; return pg.evaluate(t => { S.trades = t; PT.v = {}; PT.c = {}; PT.kv = []; PT.kc = []; PT.at = 0; PT.src = ''; PT.err = ''; PT.busy = false; return ptLoad().then(() => ({ src: PT.src, err: PT.err, n: PT.kv.length, v: PT.v['2024-01-02'], c: PT.c['2024-01-02'] })) }, tr0) };
  let n = await busca('sgs');
  ok(n.src === 'sgs' && n.n === 8 && near(n.v, 5.01, 1e-9) && near(n.c, 5.0, 1e-9), 'P6a. série 1 (venda) e série 10813 (compra) carregadas: cada uma no seu lado', n);
  n = await busca('olinda');
  ok(n.src === 'olinda' && n.n === 8 && near(n.v, 5.01, 1e-9) && near(n.c, 5.0, 1e-9) && /CotacaoDolarPeriodo/.test(lastUrl) && !/filter|tipoBoletim/.test(lastUrl), 'P6b. API fora do ar: usa a 2ª fonte do Banco Central (Olinda, período, sem filtro que ela recusa), com compra e venda', [n, lastUrl.slice(0, 160)]);
  n = await busca('sgs1');
  ok(n.src === 'olinda' && n.err === '', 'P6c. série de compra vazia: cai para a 2ª fonte em vez de misturar', n);
  n = await busca('off');
  ok(n.err === 'falhou' && n.n === 0 && !n.src, 'P6d. as duas fontes fora do ar: erro "falhou", nenhuma cotação inventada', n);
  r = await calc([B('a', 'VT', 10, 100, '2024-01-02'), S_('b', 'VT', 10, 110, '2024-12-18')], {});
  ok(!r.ok && r.miss.length === 2, 'P6e. sem cotação oficial: não usa o dólar do usuário, só marca as cotações que faltam', r.miss);
  /* ===== 2. desdobramento e grupamento ===== */
  /* sintético: compra de 2023 (compra 4,85), desdobramento 2 para 1 em 2023, venda parcial de 5 cotas em 2024 */
  const P2 = { '2023-06-15': [4.85, 4.85], '2023-09-01': [4.9, 4.9], '2024-09-02': [6.0, 5.95], '2024-03-01': [5.0, 5.0], '2024-06-03': [5.2, 5.2] };
  r = await calc([B('a', 'VT', 10, 100, '2023-06-15'), S_('b', 'VT', 5, 60, '2024-09-02')], P2, { corp: [SPL('s1', 'VT', '2023-09-01', 1, 2)] }); y = r.Y['2024'];
  ok(r.ok && near(r.pos.VT.q, 15) && near(y.ops[0].cB, 4850 * 5 / 20) && near(y.ops[0].g, 5 * 60 * 6.0 - 1212.5) && near(r.pos.VT.cB, 4850 - 1212.5), 'S1. desdobramento 2:1 em 2023 (10 → 20 cotas, custo 4.850 igual) e venda parcial de 5 em 2024: baixa 1.212,50 de custo, ganho 587,50, sobram 15 cotas com 3.637,50', [y.ops[0], r.pos.VT]);
  r = await calc([B('a', 'VT', 10, 100, '2023-06-15')], P2, { corp: [SPL('s1', 'VT', '2023-09-01', 1, 2)] });
  ok(!r.Y['2024'] && !r.Y['2023'] && near(r.pos.VT.q, 20) && near(r.pos.VT.cB, 4850), 'S2. o desdobramento sozinho não cria lucro nem prejuízo e não muda o custo total', r.pos.VT);
  r = await calc([B('a', 'VT', 10, 100, '2024-03-01'), S_('b', 'VT', 0.5, 1200, '2024-09-02')], P2, { corp: [SPL('g1', 'VT', '2024-06-03', 10, 1)] }); y = r.Y['2024'];
  ok(r.ok && near(y.ops[0].cB, 2500) && near(y.ops[0].g, 0.5 * 1200 * 6.0 - 2500) && near(r.pos.VT.q, 0.5) && near(r.pos.VT.cB, 2500), 'S3. grupamento 10:1 em 2024 (10 → 1 cota, custo 5.000) e venda de meia cota: baixa 2.500, ganho 1.100, sobra meia cota com 2.500', [y.ops[0], r.pos.VT]);
  r = await calc([B('a', 'VT', 10, 100, '2024-03-01'), S_('b', 'VT', 10, 50, '2024-06-03')], P2, { corp: [SPL('s1', 'VT', '2024-06-03', 1, 2)] }); y = r.Y['2024'];
  ok(r.ok && near(y.ops[0].q, 10) && near(y.ops[0].cB, 2500) && near(r.pos.VT.q, 10), 'S4. desdobramento e venda no mesmo dia: o evento vale primeiro (venda de 10 das 20 cotas novas, custo baixado 2.500)', y.ops[0]);
  r = await calc([B('a', 'VT', 10, 100, '2024-03-01')], P2, { corp: [{ id: 'x', tk: 'VT', date: '2024-06-03', tipo: 'dg', de: 0, para: 2 }] });
  ok(!r.ok && r.inc.length === 1 && /incompleto/.test(r.inc[0]), 'S5. registro sem a proporção: trava o imposto e pede o dado (não adivinha)', r.inc);
  /* S6 — o mesmo desdobramento já tratado no aviso do topo não conta duas vezes (lançamentos já reescritos: 20 cotas a US$ 50) */
  await pg.evaluate(() => { S.eventos = { 'VT|2024-06-03': 'ok' } });
  r = await calc([B('a', 'VT', 20, 50, '2024-03-01')], P2, { corp: [SPL('s1', 'VT', '2024-06-03', 1, 2)] });
  ok(r.ok && near(r.pos.VT.q, 20) && near(r.pos.VT.cB, 5000) && /não apliquei/.test(r.nota.join(' ')), 'S6. desdobramento já ajustado no aviso do topo: o registro do imposto não é aplicado de novo (20 cotas, não 40)', [r.pos.VT, r.nota]);
  const s7 = await pg.evaluate(() => { S.irx = {}; IRXF.tipo = 'dg'; IRXF.tk = 'VT'; IRXF.date = '2024-06-03'; IRXF.de = '1'; IRXF.para = '2'; irxSave('corp'); const o = { m: IRXF.msg, n: S.irx.corp.length }; S.eventos = {}; IRXF.msg = ''; return o });
  ok(/duas vezes/.test(s7.m) && s7.n === 0, 'S7. e o formulário recusa registrar de novo', s7);
  const s8 = await pg.evaluate(() => { S.trades = [{ id: 'a', side: 'buy', market: 'US', ticker: 'VT', qty: 10, price: 100, fees: 0, date: '2024-03-01', fx: 5 }]; S.irx = { corp: [{ id: 's', tk: 'VT', date: '2024-06-03', tipo: 'dg', de: 1, para: 2 }], abex: [] }; PT.v = { '2024-03-01': 5 }; PT.c = { '2024-03-01': 5 }; PT.kv = ['2024-03-01']; PT.kc = ['2024-03-01']; PT.at = Date.now(); PT.tried = Date.now(); IRY = '2024'; IRS = 'ex'; IRXF.open = ''; renderIR(); const t = document.getElementById('irtab').textContent; S.irx = {}; return t });
  ok(/Imposto do exterior, ano-base 2024/.test(s8) && /nada a pagar/.test(s8), 'S9. ano só com compras (sem venda nem dividendo): a tela abre e mostra nada a pagar', s8.slice(0, 120));
  ok(/Quantidade diferente entre a carteira e a conta do imposto/.test(s8), 'S8. evento registrado só no imposto: a tela avisa que a quantidade difere da carteira', s8.slice(0, 80));
  /* ===== 3. Abex ===== */
  const P3 = { '2022-03-10': [4.9, 4.9], '2024-09-02': [5.5, 5.5] }, ab = (x) => Object.assign({ id: 'x1', tk: 'VT', qtd: 10, custo: 4900, valor: 6000, imp: 88, entrega: '2024-05-20', pgto: '2024-05-28', daa22: true }, x || {});
  const t3 = [B('a', 'VT', 10, 100, '2022-03-10'), S_('b', 'VT', 10, 110, '2024-09-02')];
  r = await calc(t3, P3, {}); y = r.Y['2024'];
  ok(r.ok && near(y.ga, 1100 * 5.5 - 4900) && near(y.final, (1100 * 5.5 - 4900) * 0.15), 'A1. sem registro de Abex: custo original (4.900); o app NÃO aplica a atualização de 8% por conta própria', y);
  r = await calc(t3, P3, { abex: [ab()] }); y = r.Y['2024'];
  ok(r.ok && near(y.ga, 1100 * 5.5 - 6000) && near(y.final, 50 * 0.15) && /Abex de VT/.test(r.nota[0]), 'A2. Abex registrada e válida (valor 6.000, imposto 88 = 8% de 1.100, entrega e pagamento em maio de 2024): o custo fiscal vira 6.000 e o ganho cai para 50', [y, r.nota]);
  const inv = { 'pagamento depois de 31/05/2024': ab({ pgto: '2024-06-10' }), 'entrega depois de 31/05/2024': ab({ entrega: '2024-06-01' }), 'imposto que não bate com 8%': ab({ imp: 50 }), 'ativo fora da DAA 2022': ab({ daa22: false }), 'quantidade diferente da DAA 2022': ab({ qtd: 9 }), 'valor menor que o custo': ab({ valor: 4800, imp: 10 }), 'sem imposto pago': ab({ imp: 0 }), 'entrega antes de 15/03/2024': ab({ entrega: '2024-02-01' }) };
  for (const k of Object.keys(inv)) { r = await calc(t3, P3, { abex: [inv[k]] }); ok(!r.ok && r.inc.length === 1 && /Abex de VT não aplicada/.test(r.inc[0]), 'A3. Abex inválida (' + k + '): não aplica, trava o imposto e diz o motivo', r.inc); }
  const t4 = [B('a', 'VT', 10, 100, '2022-03-10'), B('c', 'VT', 5, 100, '2023-12-20'), S_('b', 'VT', 15, 110, '2024-09-02')], P23 = Object.assign({ '2023-12-20': [4.85, 4.85], '2023-05-02': [5, 5] }, P3);
  r = await calc(t4, P23, { abex: [ab()] }); y = r.Y['2024'];
  ok(r.ok && near(y.ops[0].cB, 6000 + 5 * 100 * 4.85), 'A4. compra de 2023 não entra na Abex: só as 10 cotas de 2022 vão a 6.000, as 5 de 2023 ficam com o custo delas (2.425)', y.ops[0]);
  r = await calc(t4, P23, { abex: [ab({ qtd: 15, custo: 7300, valor: 9000, imp: 136 })] });
  ok(!r.ok && /31\/12\/2022/.test(r.inc[0]), 'A6. tentar incluir na Abex as cotas compradas em 2023: não aplica', r.inc);
  r = await calc([B('a', 'VT', 10, 100, '2022-03-10'), S_('s', 'VT', 2, 100, '2023-05-02'), B('c', 'VT', 5, 100, '2023-12-20')], P23, { abex: [ab()] });
  ok(!r.ok && /compra e venda/.test(r.inc[0]), 'A7. compra e venda em 2023: não dá para separar o lote, trava e pede confirmação', r.inc);
  r = await calc([B('c', 'VT', 10, 100, '2023-12-20')], P23, { abex: [ab()] });
  ok(!r.ok && /31\/12\/2022/.test(r.inc[0]), 'A8. ativo comprado só em 2023 não pode ter Abex', r.inc);
  /* Abex só vale para o que existia em 31/12/2023: compra de 2024 soma depois */
  r = await calc([B('a', 'VT', 10, 100, '2022-03-10'), B('c', 'VT', 10, 100, '2024-03-01'), S_('b', 'VT', 20, 110, '2024-09-02')], Object.assign({ '2024-03-01': [5.0, 5.0] }, P3), { abex: [ab()] }); y = r.Y['2024'];
  ok(r.ok && near(y.ops[0].cB, 6000 + 5000), 'A5. compra de 2024 depois da Abex soma ao custo atualizado (6.000 + 5.000), sem atualizar a parte nova', y.ops[0]);
  /* ===== 4. troca de ativo e devolução de capital: sem regra oficial, ficam pendentes de revisão ===== */
  const P4 = { '2024-03-01': [5.0, 5.0], '2024-06-03': [5.2, 5.2], '2024-09-02': [5.5, 5.5] };
  for (const e of [{ tipo: 'troca', novo: 'VXX', de: 1, para: 2 }, { tipo: 'devcap', usd: 200 }]) {
    r = await calc([B('a', 'VT', 10, 100, '2024-03-01')], P4, { corp: [Object.assign({ id: 't1', tk: 'VT', date: '2024-06-03' }, e)] });
    ok(!r.ok && /PENDENTE DE REVISÃO/.test(r.inc[0]) && near(r.pos.VT.q, 10) && near(r.pos.VT.cB, 5000) && !r.pos.VXX, 'T1. ' + e.tipo + ': não aplica nada (10 cotas, custo 5.000), não calcula imposto e marca como pendente de revisão', [r.inc, r.pos]);
  }
  r = await calc([B('a', 'VT', 10, 100, '2022-03-10'), S_('s', 'VT', 2, 100, '2024-03-01')], Object.assign({ '2024-03-01': [5, 5] }, P3), { abex: [ab()] });
  ok(!r.ok && /antes da entrega/.test(r.inc[0]), 'A9. venda entre 01/01/2024 e a entrega da Abex: o vendido não podia ser atualizado, pede revisão (art. 14, § 10)', r.inc);
  r = await calc([B('a', 'VT', 10, 100, '2024-03-01')], P2, { corp: [SPL('g1', 'VT', '2024-06-03', 10, 1)] });
  ok(/analogia/.test(r.nota[0]) && near(r.pos.VT.cB, 5000), 'S10. grupamento é marcado na tela como analogia ao desdobramento; custo total igual', r.nota);
  /* dia sem cotação: a conta diz qual data de cotação usou */
  r = await pg.evaluate(() => { S.irx = {}; S.trades = [{ id: 'a', side: 'buy', market: 'US', ticker: 'VT', qty: 1, price: 100, fees: 0, date: '2024-03-03' }]; PT.v = { '2024-03-01': 5 }; PT.c = { '2024-03-01': 5 }; PT.kv = ['2024-03-01']; PT.kc = ['2024-03-01']; PT.at = Date.now(); IRY = '2024'; IRS = 'ex'; renderIR(); return { sub: irExtData().sub, t: document.getElementById('irtab').textContent } });
  ok(r.sub['2024-03-03'] === '2024-03-01' && /03\/03\/2024 → 01\/03\/2024/.test(r.t), 'P7. operação em dia sem cotação: a tela mostra a data da cotação usada', r.sub);
  /* transição: antes de 2024, dividendo e reinvestimento não viram rendimento; a compra reinvestida entra no custo */
  r = await calc([B('a', 'VT', 10, 100, '2023-03-01'), dv('d', 'VT', '2023-06-20', 20, 6), B('e', 'VT', 0.2, 100, '2023-06-21'), S_('s', 'VT', 10.2, 100, '2024-09-02')], { '2023-03-01': [5, 5], '2023-06-20': [4.8, 4.8], '2023-06-21': [4.8, 4.8], '2024-09-02': [5.5, 5.5] });
  ok(!r.Y['2023'] && near(r.Y['2024'].dv, 0) && near(r.Y['2024'].ops[0].cB, 5000 + 0.2 * 100 * 4.8) && near(r.Y['2024'].ga, 1020 * 5.5 - 5096), 'R1. dividendo de 2023 não entra em 2024; o reinvestimento de 2023 soma ao custo (5.096) e é baixado na venda', r.Y['2024']);
  /* botões de resposta do possível repetido, pelo clique */
  const cl = await pg.evaluate(() => { S.irx = {}; S.dvx = []; S.pend = []; const d = (id, dt) => ({ id, side: 'div', market: 'US', ticker: 'VT', qty: 1, price: 14, bruto: 20, irExt: 6, date: dt }); S.trades = [{ id: 'a', side: 'buy', market: 'US', ticker: 'VT', qty: 10, price: 100, fees: 0, date: '2024-03-01' }, d('x', '2024-06-03'), d('y', '2024-06-05')]; PT.v = { '2024-03-01': 5, '2024-06-03': 5, '2024-06-05': 5 }; PT.c = PT.v; PT.kv = Object.keys(PT.v).sort(); PT.kc = PT.kv; PT.at = Date.now(); IRY = '2024'; IRS = 'ex'; showTab('ativos'); renderIR();
    const tx = () => document.getElementById('irtab').textContent; const a = /Possível dividendo repetido/.test(tx()), n0 = S.trades.length; document.querySelector('[data-ird^="mesmo:"]').click(); renderIR(); const b = [S.dvx.length, irExtData().Y['2024'].divs.length, S.trades.length + S.dvx.length === n0, S.pend.some(p => p.t === 'cfg' && p.k === 'irx')]; document.querySelector('#irtab [data-ird^="dif:"]').click(); const c = [S.dvx.length, irExtData().Y['2024'].divs.length]; return { a, b, c } });
  ok(cl.a && cl.b.join() === '1,1,true,true' && cl.c.join() === '0,2', 'D3. toque em "É o mesmo" conta um sem apagar lançamento, vai para a nuvem; "desfazer" volta', cl);
  /* ===== 5. dividendo estimado × confirmado ===== */
  const P5 = { '2024-03-01': [5, 5], '2024-06-24': [5.5, 5.4] }, au = x => dv('d', 'VT', '2024-06-24', 20, 6, Object.assign({ auto: 1 }, x || {}));
  r = await calc([B('a', 'VT', 10, 100, '2024-03-01'), au()], P5); y = r.Y['2024'];
  ok(y.nest === 1 && near(y.dv, 110) && near(y.cred, 0) && near(y.final, 16.5), 'E1. dividendo automático (estimado): conta como rendimento (R$ 110) mas a retenção de 30% NÃO abate o imposto (crédito 0, imposto 16,50)', y);
  r = await calc([B('a', 'VT', 10, 100, '2024-03-01'), au({ conf: 1 })], P5); y = r.Y['2024'];
  ok(y.nest === 0 && near(y.cred, 16.5) && near(y.final, 0), 'E2. depois de confirmado (conf:1) o retido (US$ 6 × compra 5,40 = 32,40) vira crédito até o limite (16,50): imposto 0', y);
  r = await calc([B('a', 'VT', 10, 100, '2024-03-01'), dv('d', 'VT', '2024-06-24', 20, 0, { irExt: 0 })], P5); y = r.Y['2024'];
  ok(near(y.cred, 0) && near(y.final, 16.5), 'E3. dividendo manual com retenção 0 informada: sem crédito, e o app não presume 30%', y);
  /* ===== 6. prejuízos por ano de origem ===== */
  const Q = {}; ['2024-03-01', '2024-09-02', '2025-03-03', '2025-09-01', '2026-03-02', '2026-09-01', '2027-03-01', '2027-09-01'].forEach(d => Q[d] = [5, 5]);
  r = await calc([B('a', 'VT', 2, 100, '2024-03-01'), S_('b', 'VT', 2, 90, '2024-09-02'), B('c', 'VT', 2, 100, '2025-03-03'), S_('d', 'VT', 2, 95, '2025-09-01'), B('e', 'VT', 2, 100, '2026-03-02'), S_('f', 'VT', 2, 112, '2026-09-01'), B('g', 'VT', 2, 100, '2027-03-01'), S_('h', 'VT', 2, 106, '2027-09-01')], Q);
  const L = r.Y; ok(near(L['2024'].cout, 100) && near(L['2025'].cin, 100) && near(L['2025'].cout, 150), 'L1. prejuízos de 2024 (100) e 2025 (50) acumulam: 150', [L['2024'], L['2025']]);
  ok(near(L['2026'].used, 120) && L['2026'].uso.length === 2 && L['2026'].uso[0].y === '2024' && near(L['2026'].uso[0].v, 100) && L['2026'].uso[1].y === '2025' && near(L['2026'].uso[1].v, 20) && near(L['2026'].base, 0) && near(L['2026'].final, 0), 'L2. o ganho de 2026 (120) usa primeiro a perda mais antiga (2024: 100) e depois 2025 (20); base zero, imposto zero', L['2026'].uso);
  ok(near(L['2026'].cout, 30) && L['2026'].lots.length === 1 && L['2026'].lots[0].y === '2025' && near(L['2026'].lots[0].v, 30), 'L3. sobram R$ 30 da perda de 2025 para frente (rastreados por ano de origem)', L['2026'].lots);
  ok(near(L['2027'].used, 30) && near(L['2027'].base, 30) && near(L['2027'].final, 4.5) && near(r.carry, 0) && r.lots.length === 0, 'L4. ganho de 2027 (60) usa os 30 que restavam (uma vez só): base 30, imposto 4,50, nada sobra (sem dupla compensação)', L['2027']);
  r = await calc([B('a', 'VT', 10, 100, '2022-05-10'), S_('b', 'VT', 10, 80, '2023-05-10'), B('c', 'VT', 2, 100, '2024-03-01'), S_('d', 'VT', 2, 112, '2024-09-02')], Object.assign({ '2022-05-10': [5, 5], '2023-05-10': [5, 5] }, Q));
  ok(!r.Y['2023'] && near(r.Y['2024'].cin, 0) && near(r.Y['2024'].final, 24 * 5 * 0.15), 'L5. perda de 2023 (regime anterior) não entra no regime novo: o ganho de 2024 paga o imposto cheio', r.Y['2024']);
  /* ===== 7. cenário completo do VT com conta independente (valores SINTÉTICOS de exemplo) ===== */
  const PV = { '2022-06-15': [4.86, 4.85], '2024-03-20': [4.99, 4.98], '2024-06-25': [5.40, 5.39], '2024-06-26': [5.42, 5.41], '2024-09-03': [5.5, 5.5], '2024-12-18': [6.15, 6.14], '2025-03-10': [5.71, 5.70], '2025-06-24': [5.55, 5.54], '2025-06-25': [5.56, 5.55], '2025-12-10': [5.30, 5.29] };
  const TV = [B('a', 'VT', 10, 100, '2022-06-15'), B('b', 'VT', 5, 105, '2024-03-20'), dv('d', 'VT', '2024-06-25', 8.25, 2.475), B('e', 'VT', 0.05, 115.5, '2024-06-26'), S_('f', 'VT', 12, 62, '2024-12-18'), B('g', 'VT', 4, 64, '2025-03-10'), dv('h', 'VT', '2025-06-24', 7.83, 2.349), B('i', 'VT', 0.1, 58.5, '2025-06-25')];
  const EV = { corp: [SPL('s', 'VT', '2024-09-03', 1, 2)], abex: [ab({ qtd: 10, custo: 4850, valor: 5600, imp: 60 })] };
  /* conta independente, feita à parte com laço simples */
  const ind = () => { let q = 0, c = 0; const out = {}; const yr = y => out[y] || (out[y] = { g: 0, dv: 0, ir: 0 });
    q = 10; c = 4850; /* 2022 */ c = 5600; /* Abex */
    q += 5; c += 5 * 105 * 4.99; yr(2024).dv += 8.25 * 5.40; yr(2024).ir += 2.475 * 5.39; q += 0.05; c += 0.05 * 115.5 * 5.42; q *= 2;
    let k = 12 / q; yr(2024).g += 12 * 62 * 6.15 - c * k; c -= c * k; q -= 12;
    q += 4; c += 4 * 64 * 5.71; yr(2025).dv += 7.83 * 5.55; yr(2025).ir += 2.349 * 5.54; q += 0.1; c += 0.1 * 58.5 * 5.56;
    yr(2025).g += q * 59 * 5.30 - c; q = 0; c = 0; const res = {}; Object.keys(out).forEach(a => { const o = out[a], net = o.g + o.dv, ib = 0.15 * net, lim = 0.15 * o.dv, cred = Math.min(o.ir, lim); res[a] = { g: o.g, dv: o.dv, ib, cred, final: ib - cred } }); return res };
  const I = ind();
  /* quantidade restante para a venda total: calculada pelo app */
  r = await calc(TV, PV, EV); const left = r.pos.VT.q; r = await calc(TV.concat([S_('j', 'VT', left, 59, '2025-12-10')]), PV, EV);
  ok(r.ok && near(left, (10 + 5 + 0.05) * 2 - 12 + 4 + 0.1), 'V0. quantidade antes da venda total: (10 + 5 + 0,05) × 2 − 12 + 4 + 0,1 = ' + (((10 + 5 + 0.05) * 2 - 12 + 4 + 0.1).toFixed(2)), left);
  ok(near(r.Y['2024'].ga, I[2024].g) && near(r.Y['2024'].dv, I[2024].dv) && near(r.Y['2024'].final, I[2024].final) && near(r.Y['2024'].cred, I[2024].cred), 'V1. VT 2024 (compra 2022 com Abex, compra 2024, dividendo, reinvestimento, desdobramento 2:1, venda parcial): ganho, dividendo, crédito e imposto iguais à conta independente (' + I[2024].final.toFixed(2) + ')', [r.Y['2024'].ga, I[2024]]);
  ok(near(r.Y['2025'].ga, I[2025].g) && near(r.Y['2025'].dv, I[2025].dv) && near(r.Y['2025'].final, I[2025].final), 'V2. VT 2025 (nova compra, dividendo, reinvestimento, venda total): iguais à conta independente (' + I[2025].final.toFixed(2) + ')', [r.Y['2025'].ga, I[2025]]);
  ok(r.pos.VT.q === 0 && r.pos.VT.cB === 0 && r.dups.length === 0, 'V3. depois da venda total: posição e custo zerados, sem dividendo em duplicidade', r.pos.VT);
  const tvj = TV.concat([S_('j', 'VT', left, 59, '2025-12-10')]), ren = tvj.slice().reverse().map(x => Object.assign({}, x, { ticker: 'AAA' })), evr = { corp: [SPL('s', 'AAA', '2024-09-03', 1, 2)], abex: [ab({ tk: 'AAA', qtd: 10, custo: 4850, valor: 5600, imp: 60 })] };
  const r2 = await calc(ren, PV, evr);
  ok(near(r2.Y['2024'].final, r.Y['2024'].final) && near(r2.Y['2025'].final, r.Y['2025'].final), 'V4. ordem dos lançamentos invertida e ativo com outro nome: mesmo imposto', [r2.Y['2024'].final, r.Y['2024'].final]);
  /* ===== 8. o financeiro não muda, telas e registros ===== */
  const fin = await pg.evaluate(() => { S.trades = [{ id: 'a', side: 'buy', market: 'US', ticker: 'VT', qty: 10, price: 100, fees: 0, date: '2024-03-01', fx: 5.2 }]; S.irx = {}; const a = JSON.stringify(compute()); S.irx = { corp: [{ id: 's', tk: 'VT', date: '2024-06-03', tipo: 'dg', de: 1, para: 2 }], abex: [] }; const b = JSON.stringify(compute()); return a === b });
  ok(fin, 'F1. registrar desdobramento não muda nada nos cálculos financeiros da carteira (compute igual)', fin);
  const ui = await pg.evaluate(() => { S.trades = [{ id: 'a', side: 'buy', market: 'US', ticker: 'VT', qty: 10, price: 100, fees: 0, date: '2024-03-01', fx: 5.2 }, { id: 'b', side: 'sell', market: 'US', ticker: 'VT', qty: 5, price: 110, fees: 0, date: '2024-09-02', fx: 5.2 }]; S.irx = {}; S.pend = []; PT.v = { '2024-03-01': 5, '2024-09-02': 5.5 }; PT.c = { '2024-03-01': 5, '2024-09-02': 5.5 }; PT.kv = Object.keys(PT.v).sort(); PT.kc = PT.kv; PT.at = Date.now(); PT.tried = Date.now(); IRY = '2024'; IRS = 'ex'; IRXF.open = ''; renderIR(); const t0 = document.getElementById('irtab').textContent.replace(/\s+/g, ' ');
    IRXF.open = 'corp'; IRXF.tipo = 'dg'; IRXF.tk = 'vt'; IRXF.date = ''; renderIR(); irxSave('corp'); const m1 = IRXF.msg, n1 = S.irx.corp.length; IRXF.date = '2024-06-03'; IRXF.de = '1'; IRXF.para = '2'; irxSave('corp'); const n2 = S.irx.corp.length, pend = S.pend.filter(x => x.t === 'cfg' && x.k === 'irx').length, tx = (renderIR(), document.getElementById('irtab').textContent.replace(/\s+/g, ' '));
    IRXF.open = 'abex'; IRXF.tk = 'VT'; IRXF.qtd = '10'; IRXF.custo = '4900'; IRXF.valor = '6000'; IRXF.imp = '50'; IRXF.entrega = '2024-05-20'; IRXF.pgto = '2024-05-28'; IRXF.daa22 = true; irxSave('abex'); const m2 = IRXF.msg, na = S.irx.abex.length;
    irxDel('corp:' + S.irx.corp[0].id); const n3 = S.irx.corp.length; return { t0, m1, n1, n2, pend, tx, m2, na, n3 } });
  ok(/Eventos e atualização de custo \(Abex\)/.test(ui.t0) && /Nenhum evento registrado/.test(ui.t0) && /Registrar uma Abex feita em 2024/.test(ui.t0), 'U1. tela: seção de eventos e Abex, sem nenhum evento presumido', ui.t0.slice(0, 120));
  ok(/Informe o ativo e a data/.test(ui.m1) && ui.n1 === 0 && ui.n2 === 1 && ui.pend >= 1 && /desdobramento\/grupamento 1 → 2/.test(ui.tx) && /10 → 20 cotas, custo total igual/.test(ui.tx), 'U2. registro incompleto é recusado com a mensagem; completo é gravado, vai para a nuvem (cfg irx) e aparece na tela', ui);
  ok(/não confere com 8%/.test(ui.m2) && ui.na === 0 && ui.n3 === 0, 'U3. Abex com imposto que não bate com 8% é recusada na hora, e apagar o evento funciona', ui);
  ok(er.length === 0, 'sem erro de JavaScript', er);
  await b.close(); console.log(f ? 'FALHOU ' + f : 'tudo certo'); process.exit(f ? 1 : 0) })();
