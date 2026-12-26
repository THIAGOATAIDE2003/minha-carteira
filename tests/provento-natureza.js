/* Natureza do provento (1.182.5): sem classificação fica pendente, editar um automático não perde dados, rendimento de FII não vira dividendo.
   Conta à mão: 10 VT × US$ 1,00 = 10 bruto, 30% retido = 7 líquido, dólar 5 → R$ 35. Uso: node tests/provento-natureza.js */
const { chromium } = require('playwright'); const path = require('path');
const APP = 'file://' + path.join(__dirname, '..', 'index.html'), NOW = '2026-12-08T15:00:00Z';
(async () => { const b = await chromium.launch(); let f = 0; const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  const pg = await b.newPage({ viewport: { width: 360, height: 740 } }); const er = []; pg.on('pageerror', e => er.push(e.message));
  await pg.clock.setFixedTime(new Date(NOW)); let API = [];
  await pg.route('**/*', r => { const u = r.request().url(); if (u.startsWith('file:')) return r.continue(); if (u.includes('alphavantage.co')) return r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ data: API }) }); return r.abort() });
  await pg.addInitScript(x => { window.__APORTE_TESTE__ = true; localStorage.clear(); localStorage.setItem('minha-carteira-v1', x) }, JSON.stringify({ keys: {}, pend: [], fx: { rate: 5, at: Date.parse(NOW), src: 'manual' }, quotes: {}, divFrom: '2026-01-01', trades: [] }));
  await pg.goto(APP); await pg.waitForFunction(() => window.__aporte, null, { timeout: 15000 }); await pg.waitForTimeout(400);
  const BUY = (tk, m) => ({ id: 'b' + tk, side: 'buy', market: m || 'BR', ticker: tk, qty: m === 'US' ? 10 : 100, price: m === 'US' ? 100 : 20, date: '2026-01-05', fx: m === 'US' ? 5 : 1 });
  const setup = tr => pg.evaluate(tr => { S.trades = tr; S.dvx = []; S.irx = {}; S.pend = []; S.keys.av = 'x'; const d = {}; ['2026-01-05', '2026-09-22', '2026-09-24'].forEach(k => d[k] = 5); PT.v = d; PT.c = d; PT.kv = Object.keys(d).sort(); PT.kc = PT.kv; PT.at = Date.now() }, tr);
  const form = v => pg.evaluate(v => { showTab('extrato'); const g = i => document.getElementById(i), set = (i, x) => { g(i).value = x; g(i).dispatchEvent(new Event(g(i).tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })) };
    if (v.edit) startEdit(v.edit); else { set('f-market', v.mk || 'BR'); set('f-side', 'div') } ['ticker', 'date', 'price', 'tp', 'bru', 'irx'].forEach(k => { if (v[k] !== undefined) set('f-' + k, v[k]) });
    g('f-submit').click(); const r = { msg: g('formmsg').textContent, err: g('formmsg').className.includes('err') }; if (r.err) g('f-cancel').click(); return r }, v);
  const divs = () => pg.evaluate(() => S.trades.filter(t => t.side === 'div'));
  /* o que cada tela diz */
  const telas = () => pg.evaluate(() => { const sec = {}; IRY = '2026'; IRS = 'br'; renderIR(); document.querySelectorAll('#irtab h3').forEach(h => { const n = h.nextElementSibling; const t = n && n.querySelector('.tot .num'); if (t) sec[h.textContent] = t.textContent.replace(/\s/g, ' ') });
    const ir = document.getElementById('irtab').textContent; renderTrades(); const ex = document.getElementById('trades').textContent;
    const R = compute(), it = pvItems().filter(x => x.st === 'rec'), y = irExtData().Y['2026'] || { divs: [] };
    return { cart: +R.tot.div.toFixed(2), prov: +it.reduce((a, x) => a + x.liq, 0).toFixed(2), tipos: it.map(x => x.tipo).sort().join(), imp: y.divs.map(x => [+x.bu.toFixed(2), +x.iu.toFixed(2), +x.liq.toFixed(2)]), sec, ir, ex } });
  const robo = (rows) => pg.evaluate(rows => { const tks = {}; rows.forEach(r => tks[r[0]] = 1); const o = divApply(rows.map(r => ({ tk: r[0], dc: '2026-09-15', pay: '2026-09-22', rate: r[2], label: r[1] })), tks); divImporta(o.add, brl) }, rows);
  const DV = 'Rendimentos isentos (dividendos)', JC = 'Tributação exclusiva (JCP)', RD = 'Rendimentos de FII', PD = 'Sem classificação', DEV = 'Devolução de capital';
  let s, r, d;

  /* ---- 1. sem classificação ---- */
  await setup([BUY('BBAS3')]); r = await form({ ticker: 'BBAS3', date: '2026-09-22', price: '50', tp: 'ns' }); d = await divs(); s = await telas();
  ok(!r.err && d.length === 1 && d[0].nc === 1 && !d[0].tipo, '1a. "Não sei" grava o lançamento como sem classificação', d);
  ok(s.cart === 50 && s.prov === 50 && s.tipos === 'A classificar', '1b. entra no total recebido, mas como "A classificar"', s);
  ok(!s.sec[DV] && !s.sec[JC] && /50,00/.test(s.sec[PD]), '1c. no imposto: fora dos isentos e do JCP, em "Sem classificação"', s.sec);
  ok(/sem classificação/.test(s.ex) && /sem classificação/.test(s.ir), '1d. aviso no Extrato e no Imposto', [s.ex.slice(0, 200)]);
  ok(await pg.evaluate(() => { showTab('proventos'); PVV = ''; pvRedraw(); return /sem classificação/.test(document.body.textContent) }), '1e. aviso também em Proventos', 0);

  /* ---- 2. classificar depois, pelo botão ---- */
  r = await pg.evaluate(() => { showTab('extrato'); renderTrades(); const bt = [...document.querySelectorAll('#trades [data-edit]')].find(x => x.textContent === 'Classificar'); bt.click(); const g = i => document.getElementById(i), pre = g('f-tp').value; g('f-tp').value = 'JCP'; g('f-submit').click(); return pre });
  d = await divs(); s = await telas();
  ok(r === 'ns' && d.length === 1 && d[0].tipo === 'JCP' && !d[0].nc && s.cart === 50 && /50,00/.test(s.sec[JC]) && !s.sec[PD] && !/sem classificação/.test(s.ex), '2. "Classificar" como JCP: sai das pendências, entra no JCP, mesmo valor', [r, d, s.sec]);

  /* ---- 7. registros antigos ---- */
  const old = (id, x) => Object.assign({ id, side: 'div', market: 'BR', ticker: 'BBAS3', qty: 1, price: 10, date: '2026-09-22', fx: 1 }, x);
  const olds = [old('o1', {}), old('o2', { tipo: 'JCP', price: 20 }), old('o3', { note: 'Dividendo BB', price: 30 }), old('o4', { auto: 1, price: 40 })];
  await setup([BUY('BBAS3')].concat(olds)); const antes = JSON.stringify(olds); s = await telas(); await pg.evaluate(() => divRec());
  ok(JSON.stringify(await divs()) === antes, '7a. registros antigos não são alterados', await divs());
  ok(/70,00/.test(s.sec[DV]) && /20,00/.test(s.sec[JC]) && /10,00/.test(s.sec[PD]) && s.cart === 100 && s.prov === 100, '7b. antigo sem tipo fica pendente; com tipo, observação ou automático mantém a natureza', s.sec);

  /* ---- 3/4. editar dividendo automático americano ---- */
  API = [{ ex_dividend_date: '2026-09-18', payment_date: '2026-09-22', amount: '1' }];
  const busca = () => pg.evaluate(() => { DU.busy = false; return loadDivsUS(true) });
  await setup([BUY('VT', 'US')]); await busca(); const a0 = (await divs())[0];
  await form({ edit: a0.id }); let a = (await divs())[0];
  ok(JSON.stringify(a) === JSON.stringify(a0), '3a. salvar sem mudar nada não altera o registro', [a0, a]);
  r = await form({ edit: a0.id, price: '7,50' }); a = (await divs())[0];
  ok(r.err && /Bruto menos o retido/.test(r.msg) && a.price === 7 && a.bruto === 10, '3b. mudar só o líquido é recusado (bruto e retido ficariam incoerentes)', [r, a]);
  r = await form({ edit: a0.id, price: '7,70', bru: '11', irx: '3,30' }); a = (await divs())[0];
  ok(!r.err && a.id === a0.id && a.auto === 1 && a.ed === 1 && a.market === 'US' && a.price === 7.7 && a.bruto === 11 && a.irExt === 3.3 && a.date === '2026-09-22' && a.dc === '2026-09-17' && a.tipo === 'Dividendo' && a.note === a0.note && a.fx === 5 && a.orig.price === 7 && a.orig.bruto === 10 && a.orig.irExt === 3 && a.orig.pr === 1, '3c. edição preserva bruto, líquido, retido, moeda, datas, identificador e o que a fonte disse (orig)', a);
  s = await telas();
  ok(s.cart === 38.5 && s.prov === 38.5 && JSON.stringify(s.imp) === '[[11,3.3,7.7]]', '8a. Carteira, Proventos e Imposto Exterior com os mesmos valores editados (R$ 38,50; 11 / 3,30 / 7,70)', s);
  ok(/bruto/.test(s.ex) && /editado/.test(s.ex), '8b. Extrato mostra bruto, retido e que foi editado', s.ex.slice(0, 300));
  await busca(); await busca(); d = await divs();
  ok(d.length === 1 && d[0].price === 7.7 && d[0].irExt === 3.3, '5a. reimportar depois de editar não duplica nem desfaz', d);
  API = [{ ex_dividend_date: '2026-09-18', payment_date: '2026-09-22', amount: '1.03' }]; await busca(); d = await divs();
  ok(d.length === 1 && d[0].price === 7.7, '5b. a fonte revisa o valor: o que você editou fica, sem segundo lançamento', d);
  r = await form({ edit: a0.id, date: '2026-09-24' }); API = [{ ex_dividend_date: '2026-09-18', payment_date: '2026-09-22', amount: '1' }]; await busca(); d = await divs();
  ok(d.length === 1 && d[0].date === '2026-09-24' && d[0].orig.date === '2026-09-22' && d[0].bruto === 11, '5c. data editada: não volta a da fonte nem duplica', d);
  ok(await pg.evaluate(() => (S.dvx || []).length) === 0, '5d. nada fica guardado como repetido', 0);

  /* ---- 6. FII ---- */
  await setup([BUY('HGLG11'), BUY('SAPR11'), BUY('BBAS3')]);
  const rows = [['HGLG11', 'RENDIMENTO', 1.1], ['SAPR11', 'DIVIDENDO', 0.5], ['BBAS3', 'REST CAP DIN', 0.2]]; await robo(rows); d = await divs(); s = await telas();
  const tp = tk => (d.find(x => x.ticker === tk) || {}).tipo;
  ok(tp('HGLG11') === 'Rendimento' && tp('SAPR11') === 'Dividendo' && tp('BBAS3') === 'Devolução de capital', '6a. o robô grava rendimento de FII, dividendo de unit e devolução de capital separados', d.map(x => [x.ticker, x.tipo]));
  ok(/110,00/.test(s.sec[RD]) && /50,00/.test(s.sec[DV]) && /20,00/.test(s.sec[DEV]) && /não decide o tratamento/.test(s.ir), '6b. no imposto cada natureza tem seu grupo; o FII não entra nos dividendos isentos', s.sec);
  ok(s.cart === 180 && s.prov === 180 && s.tipos === 'Devolução de capital,Dividendo,Rendimento de FII', '6c. totais iguais e Proventos com as três naturezas', s);
  await setup([BUY('HGLG11'), old('h1', { ticker: 'HGLG11', tipo: 'Dividendo', auto: 1, id: 'a-HGLG11-2026-09-22-D-1100000', price: 110, pr: 1.1, dc: '2026-09-15', pq: 100 })]);
  const h0 = JSON.stringify(await divs()); await robo([['HGLG11', 'RENDIMENTO', 1.1]]); s = await telas();
  ok(JSON.stringify(await divs()) === h0 && /110,00/.test(s.sec[RD]) && !s.sec[DV] && s.cart === 110, '6d. FII antigo gravado como "Dividendo": aparece como rendimento, sem regravar e sem duplicar', [await divs(), s.sec]);
  await setup([BUY('HGLG11')]); await form({ ticker: 'HGLG11', date: '2026-09-22', price: '5', tp: 'Rendimento' }); await form({ ticker: 'HGLG11', date: '2026-06-22', price: '6', tp: 'ns' }); s = await telas();
  ok(/5,00/.test(s.sec[RD]) && /6,00/.test(s.sec[PD]) && !s.sec[DV], '6e. FII manual: rendimento quando escolhido; "Não sei" fica pendente', s.sec);

  ok(!er.length, 'sem erro de JavaScript', er);
  await b.close(); console.log(f ? '✗ ' + f + ' falha(s)' : '✓ Tudo certo'); process.exit(f ? 1 : 0) })();
