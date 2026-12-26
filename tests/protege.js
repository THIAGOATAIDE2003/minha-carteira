/* 1.182.6: (A) FII pelo setor do robô; (B) versão antiga e edição atrasada não apagam dados na nuvem; (C) data revisada pela fonte não duplica; devolução de capital fica pendente.
   GitHub simulado, dois aparelhos no mesmo navegador. Contas à mão: 1.000 × (11 − 10) = 1.000 de lucro; FII paga 20% = 200. Uso: node tests/protege.js */
const { chromium } = require('playwright'); const path = require('path');
const APP = 'file://' + path.join(__dirname, '..', 'index.html'), NOW = '2026-12-08T15:00:00Z';
(async () => { const b = await chromium.launch(); let f = 0; const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ }; const er = [];
  const mk = async () => { const c = await b.newContext(), p = await c.newPage(); p.on('pageerror', e => er.push(e.message)); await p.clock.setFixedTime(new Date(NOW));
    await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort()); await p.addInitScript(() => { window.__APORTE_TESTE__ = true }); await p.goto(APP); await p.waitForFunction(() => window.__aporte); await p.evaluate(() => { window.ghSync = function () {} }); return p };
  const A = await mk(), Z = await mk(); let nuvem, puts = 0;
  const sync = async p => { const r = await p.evaluate(async f => { let cur = f, n = 0, err = null; window.ghReq = function (m, body) { if (m === 'GET') return Promise.resolve({ ok: true, status: 200, j: { sha: 'x', content: b64enc(JSON.stringify(cur)) } }); n++; cur = JSON.parse(b64dec(body.content)); return Promise.resolve({ ok: true, status: 200, j: {} }) }; window.ghBackup = function () {}; S.keys.gh = 'k'; S.ghInit = true;
      try { for (let i = 0; i < 3; i++) await ghRound(0) } catch (e) { err = e } return { cur, n, err } }, nuvem); nuvem = r.cur; puts += r.n; return r };

  /* ---- A. FII ---- */
  const a = await A.evaluate(() => { MD.d = { sect: { MXRF11: ['Fundos imobiliários', 'FII', null], HGLG11: ['Fundos imobiliários', 'FII', null], XPUT11: ['Energia', 'X', null] }, fund: { d: {} } };
    const tipos = ['MXRF11', 'TAEE11', 'HGLG11', 'BOVA11', 'PETR4', 'XPUT11'].map(t => brTipo(t)).join();
    S.trades = [{ id: '1', side: 'buy', market: 'BR', ticker: 'MXRF11', qty: 1000, price: 10, date: '2026-01-05', fx: 1 }, { id: '2', side: 'sell', market: 'BR', ticker: 'MXRF11', qty: 1000, price: 11, date: '2026-03-05', fx: 1 }, { id: '3', side: 'div', market: 'BR', ticker: 'MXRF11', qty: 1, price: 100, date: '2026-03-10', fx: 1, tipo: 'Dividendo' }];
    const r = irData().rows.find(x => x.m === '2026-03'); return { tipos, fii: r.fii.g, acao: r.acao.g, base: r.fiiBase !== undefined ? r.fiiBase : null, nat: provNat(S.trades[2]), r } });
  ok(a.tipos === 'fii,acao,fii,etf,acao,acao', 'A1. FII fora da lista fixa, TAEE11 unit, ETF e ação', a.tipos);
  ok(a.fii === 1000 && a.acao === 0, 'A2. venda de FII (R$ 11 mil) entra como FII, sem a isenção de R$ 20 mil das ações', a.r);
  ok(a.nat === 'rend', 'A3. provento de FII não vira dividendo', a.nat);
  await A.evaluate(() => { MD.d = null });

  /* ---- devolução de capital ---- */
  const dv = await A.evaluate(() => { S.trades = [{ id: 'b', side: 'buy', market: 'BR', ticker: 'BBAS3', qty: 100, price: 20, date: '2026-01-05', fx: 1 }, { id: 'd', side: 'div', market: 'BR', ticker: 'BBAS3', qty: 1, price: 500, date: '2026-03-10', fx: 1, note: 'Amortização' }, { id: 'e', side: 'div', market: 'BR', ticker: 'BBAS3', qty: 1, price: 50, date: '2026-04-10', fx: 1, tipo: 'Devolução de capital', auto: 1 }];
    IRY = '2026'; IRS = 'br'; renderIR(); const sec = {}; document.querySelectorAll('#irtab h3').forEach(h => { const t = h.nextElementSibling && h.nextElementSibling.querySelector('.tot .num'); if (t) sec[h.textContent] = t.textContent });
    return { nat: S.trades.slice(1).map(provNat).join(), sec, txt: document.getElementById('irtab').textContent, av: avisosHtml(), pm: compute().held[0].p.cB } });
  ok(dv.nat === 'dev,dev' && !dv.sec['Rendimentos isentos (dividendos)'] && /550,00/.test(dv.sec['Devolução de capital']), 'D1. devolução de capital não entra nos dividendos isentos', dv);
  ok(/pendente de validação/.test(dv.txt) && /pendente de validação/.test(dv.av), 'D2. aviso de tratamento pendente no Imposto e nos Proventos/Extrato', dv.av);
  ok(dv.pm === 2000, 'D3. custo do ativo não é alterado', dv.pm);

  /* ---- B. nuvem ---- */
  const auto = { id: 'au', side: 'div', market: 'US', ticker: 'VT', qty: 1, price: 7, bruto: 10, irExt: 3, pr: 1, pq: 10, dc: '2026-09-17', fx: 5, auto: 1, date: '2026-09-22', tipo: 'Dividendo' };
  const jcp = { id: 'j', side: 'div', market: 'BR', ticker: 'BBAS3', qty: 1, price: 100, date: '2026-09-22', fx: 1, tipo: 'JCP', tpu: 1 };
  const BUY = { id: 'a', side: 'buy', market: 'US', ticker: 'VT', qty: 10, price: 100, date: '2026-01-05', fx: 5 };
  const limpa = p => p.evaluate(() => { S.trades = []; S.dvx = []; S.irx = {}; S.pend = []; S.eventos = {}; S.avisos = []; delete S.prov });
  const inicia = async () => { nuvem = { versao: 1, trades: [BUY, jcp, auto] }; for (const p of [A, Z]) { await limpa(p); await sync(p) } };
  const reg = id => nuvem.trades.find(t => t.id === id);
  /* versão antiga (até 1.182.5 não marca; a 1.181.2 ainda remonta o registro na edição): tira os campos novos */
  const antiga = (id, muda) => { const t = reg(id), n = { id: t.id, side: t.side, market: t.market, ticker: t.ticker, qty: 1, price: t.price, date: t.date, fx: t.fx, note: t.note }; Object.assign(n, muda || {}); nuvem.trades = nuvem.trades.filter(x => x.id !== id).concat([n]) };
  puts = 0; await inicia();
  ok(nuvem.esquema === 2 && nuvem.prov.au && nuvem.prov.j && reg('au').sv === 2 && puts === 1, 'B1. arquivo antigo ganha a proteção com uma única gravação', [nuvem.esquema, puts]);
  const semSv = t => { const o = Object.assign({}, t); delete o.sv; return JSON.stringify(o) };
  ok([BUY, jcp, auto].every(o => semSv(reg(o.id)) === semSv(o)), 'B2. nada além da marca muda nos registros', nuvem.trades);
  antiga('au'); antiga('j'); await sync(A);
  let t = reg('au'), jj = reg('j');
  ok(t.bruto === 10 && t.irExt === 3 && t.auto === 1 && t.tipo === 'Dividendo' && t.dc === '2026-09-17' && jj.tipo === 'JCP' && jj.tpu === 1, 'B3. regravação por versão antiga: tipo, bruto, retido, origem e datas voltam', [t, jj]);
  ok(await A.evaluate(() => S.avisos.length) === 2, 'B4. você é avisado', await A.evaluate(() => S.avisos));
  await inicia(); antiga('au', { price: 8 }); await sync(A); t = reg('au');
  ok(t.price === 8 && t.bruto === undefined && t.ed === 1 && t.orig && t.orig.price === 7 && t.orig.bruto === 10 && /confira o bruto/.test(await A.evaluate(() => S.avisos[0].txt)), 'B5. versão antiga mudou o valor: fica o valor, o bruto antigo não é colado nele, histórico guardado e aviso', t);
  /* edição feita pelo app novo num campo não é "recuperada" por engano */
  await inicia(); await A.evaluate(() => { const old = S.trades.find(x => x.id === 'j'), n = Object.assign({}, old, { nc: 1, mt: 5 }); delete n.tipo; delete n.tpu; delete n.sv; S.trades = S.trades.filter(x => x !== old).concat([n]); S.pend.push(opDel(old), { t: 'add', tr: n }) }); await sync(A); await sync(Z);
  ok(reg('j').nc === 1 && !reg('j').tipo && await Z.evaluate(() => S.avisos.length) === 0, 'B6. tirar a classificação no app novo continua valendo', reg('j'));
  /* concorrência: dois aparelhos editam o mesmo lançamento */
  const edita = (p, id, price, mt) => p.evaluate(([id, price, mt]) => { const old = S.trades.find(x => x.id === id), n = Object.assign({}, old, { price, mt }); S.trades = S.trades.filter(x => x !== old).concat([n]); S.pend.push(opDel(old), { t: 'add', tr: n }) }, [id, price, mt]);
  await inicia(); await edita(A, 'j', 120, 1000); await edita(Z, 'j', 90, 2000); await sync(A); await sync(Z);
  ok(reg('j').price === 120 && await Z.evaluate(() => S.trades.find(x => x.id === 'j').price === 120 && S.pend.length === 0 && /não foi salva/.test(S.avisos[0].txt) && /90,00/.test(S.avisos[0].txt)), 'B7. edição atrasada é recusada e informada (com o valor que você tinha posto)', [reg('j'), await Z.evaluate(() => S.avisos)]);
  await inicia(); await edita(A, 'j', 120, 1000); await sync(A); await Z.evaluate(() => { const x = S.trades.find(t => t.id === 'j'); S.trades = S.trades.filter(t => t !== x); S.pend.push(opDel(x)) }); await sync(Z);
  ok(reg('j') && reg('j').price === 120, 'B8. excluir uma cópia velha não apaga a alteração mais nova', nuvem.trades);
  await inicia(); await edita(A, 'j', 120, 1000); await edita(A, 'j', 130, 1100); await sync(A);
  ok(reg('j').price === 130 && await A.evaluate(() => !S.avisos.length), 'B9. duas edições seguidas no mesmo aparelho, sem falso conflito', reg('j'));
  await inicia(); await edita(A, 'j', 120, 1000); const fila = await A.evaluate(() => JSON.stringify(S.pend)); await sync(A); await A.evaluate(x => { S.pend = JSON.parse(x) }, fila); await sync(A);
  ok(reg('j').price === 120 && nuvem.trades.filter(x => x.id === 'j').length === 1 && await A.evaluate(() => !S.avisos.length), 'B10. reenvio depois de resposta perdida não vira conflito nem duplica', nuvem.trades);
  await inicia(); nuvem.esquema = 3; await A.evaluate(() => { S.pend.push({ t: 'add', tr: { id: 'novo', side: 'buy', market: 'BR', ticker: 'PETR4', qty: 1, price: 1, date: '2026-12-01', fx: 1 } }) }); const r3 = await sync(A);
  ok(r3.err && r3.err.esquema === 1 && r3.n === 0 && await A.evaluate(() => S.pend.length === 1), 'B11. arquivo de versão mais nova: não grava e guarda a alteração', r3.err);

  /* ---- C. data revisada ---- */
  const imp = (p, l) => p.evaluate(l => { divImporta(l.map(x => Object.assign({ id: 'a-VT-' + x[0] + '-D-' + x[1] * 1e6, side: 'div', market: 'US', ticker: 'VT', qty: 1, price: x[1] * 7, bruto: x[1] * 10, irExt: x[1] * 3, pr: x[1], pq: 10, dc: x[2], fx: 5, auto: 1, date: x[0], tipo: 'Dividendo' })), usd) }, l);
  const est = p => p.evaluate(() => ({ c: +compute().tot.div.toFixed(2), n: S.trades.filter(t => t.side === 'div').length, d: (S.dvx || []).map(x => x.st).join(), h: divDupHtml() }));
  const zera = () => A.evaluate(b => { S.trades = [b]; S.dvx = []; S.irx = {}; S.pend = []; S.avisos = [] }, BUY);
  const clica = x => A.evaluate(x => { const d = document.createElement('div'); setHtml(d, divDupHtml()); divResp(x + ':' + d.querySelector('[data-ird^="' + x + ':"]').getAttribute('data-ird').split(':')[1]) }, x);
  const v1 = ['2026-06-22', 1, '2026-06-18'], v2 = ['2026-07-20', 1, '2026-06-18'];
  await zera(); await imp(A, [v1]); await imp(A, [v2]); let s = await est(A);
  ok(s.c === 35 && s.n === 1 && s.d === 'duvida' && /fonte mudou a data/.test(s.h), 'C1. data muda 28 dias: não soma, pergunta', s);
  await imp(A, [v2]); await imp(A, [v2]); s = await est(A); ok(s.c === 35 && s.n === 1 && s.d === 'duvida', 'C2. buscar de novo não duplica nem repete', s);
  await clica('mesmo'); await imp(A, [v2]); s = await est(A); ok(s.c === 35 && s.n === 1 && s.d === 'mesmo', 'C3. "É o mesmo": conta um, o original fica', s);
  await zera(); await imp(A, [v1]); await imp(A, [v2]); await clica('dif'); await imp(A, [v2]); s = await est(A); ok(s.c === 70 && s.n === 2, 'C4. "São dois diferentes": os dois contam', s);
  await zera(); await imp(A, [v1, v2]); await imp(A, [v1, v2]); s = await est(A); ok(s.c === 70 && s.n === 2 && !s.d, 'C5. duas parcelas listadas juntas: as duas contam, sem pergunta', s);
  await zera(); await imp(A, [v1]); await imp(A, [v1, v2]); s = await est(A); ok(s.c === 70 && s.n === 2 && !s.d, 'C6. 2ª parcela que aparece depois, com a 1ª ainda na fonte: conta direto', s);
  await zera(); await imp(A, [v1]); await imp(A, [['2026-09-22', 1, '2026-09-18']]); s = await est(A); ok(s.c === 70 && s.n === 2 && !s.d, 'C7. outro anúncio (data-com diferente) com mesmo valor: conta direto', s);
  await zera(); await imp(A, [v1]); await A.evaluate(() => { const t = S.trades.find(x => x.side === 'div'); t.orig = { date: t.date, price: t.price, pr: t.pr, dc: t.dc }; t.ed = 1; t.price = 7.5 }); await imp(A, [v2]); s = await est(A);
  ok(s.c === 37.5 && s.n === 1 && s.d === 'duvida', 'C8. lançamento editado por você e data revisada: também pergunta', s);
  ok(er.length === 0, 'sem erro de JavaScript', er);
  await b.close(); console.log(f ? f + ' falha(s)' : 'Proteções OK'); process.exit(f ? 1 : 0) })();
