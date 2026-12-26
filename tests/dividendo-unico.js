/* Dividendo repetido (1.182.2, js/div-unico.js): um pagamento conta UMA vez em Carteira, Proventos, Extrato e Imposto Exterior.
   A busca automática é a de verdade (loadDivsUS), com a resposta da Alpha Vantage simulada; o lançamento manual é feito pelo formulário.
   Conta à mão: 10 VT × US$ 1,00 = US$ 10 bruto, 30% retido = US$ 7 líquido; dólar 5 em todas as datas. Uso: node tests/dividendo-unico.js */
const { chromium } = require('playwright'); const path = require('path');
const APP = 'file://' + path.join(__dirname, '..', 'index.html'), NOW = '2026-12-08T15:00:00Z';
(async () => { const b = await chromium.launch(); let f = 0; const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  const pg = await b.newPage({ viewport: { width: 360, height: 692 } }); const er = []; pg.on('pageerror', e => er.push(e.message));
  await pg.clock.setFixedTime(new Date(NOW)); let API = [];
  await pg.route('**/*', r => { const u = r.request().url(); if (u.startsWith('file:')) return r.continue(); if (u.includes('alphavantage.co')) return r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ data: API }) }); return r.abort() });
  const base = { keys: { finnhub: '', brapi: '', gh: '', repo: '' }, pend: [], fx: { rate: 5, at: Date.parse(NOW), src: 'manual' }, quotes: { VT: { price: 100, src: 'manual' } }, divFrom: '2026-01-01', trades: [] };
  await pg.addInitScript(x => { window.__APORTE_TESTE__ = true; if (!sessionStorage.getItem('ok')) { localStorage.clear(); localStorage.setItem('minha-carteira-v1', x); sessionStorage.setItem('ok', '1') } }, JSON.stringify(base));
  await pg.goto(APP); await pg.waitForFunction(() => window.__aporte, null, { timeout: 15000 }); await pg.waitForTimeout(400);
  const BUY = { id: 'a', side: 'buy', market: 'US', ticker: 'VT', qty: 10, price: 100, date: '2026-01-05', fx: 5 };
  const man = (id, price, date, x) => Object.assign({ id, side: 'div', market: 'US', ticker: 'VT', qty: 1, price, fx: 5, date: date || '2026-09-22' }, x || {});
  const pay = (date, amt, ex) => ({ ex_dividend_date: ex || date.slice(0, 8) + String(+date.slice(8) - 4).padStart(2, '0'), payment_date: date, amount: String(amt || 1) });
  const setup = (tr, api) => { API = api || [pay('2026-09-22')]; return pg.evaluate(tr => { S.trades = tr; S.dvx = []; S.irx = {}; S.pend = []; S.keys.av = 'x'; const d = {}; ['2026-01-05', '2026-09-22', '2026-09-24', '2026-09-28', '2026-06-22', '2026-08-20'].forEach(k => d[k] = 5); PT.v = d; PT.c = d; PT.kv = Object.keys(d).sort(); PT.kc = PT.kv; PT.at = Date.now() }, [BUY].concat(tr)) };
  const busca = () => pg.evaluate(() => { DU.busy = false; return loadDivsUS(true) });
  /* o que cada tela soma, em reais */
  const telas = () => pg.evaluate(() => { const R = compute(); IRY = '2026'; IRS = 'ex'; const D = irExtData(), y = D.Y['2026'] || { divs: [] }; renderTrades(); renderIR();
    return { cart: +R.tot.div.toFixed(2), prov: +pvItems().filter(x => x.st === 'rec').reduce((a, x) => a + x.liq, 0).toFixed(2), imp: +y.divs.reduce((a, x) => a + x.liq * 5, 0).toFixed(2), n: y.divs.length,
      ext: S.trades.filter(t => t.side === 'div').length, fora: (S.dvx || []).map(x => x.st), poss: divPoss().length, aviso: /Possível dividendo repetido/.test(document.getElementById('trades') ? document.getElementById('trades').textContent : ''), avisoIR: /Possível dividendo repetido/.test(document.getElementById('irtab').textContent) } });
  const iguais = (s, v) => s.cart === v && s.prov === v && s.imp === v;
  const clica = a => pg.evaluate(a => { renderTrades(); const bt = document.querySelector('[data-ird^="' + a + ':"]'); if (!bt) return false; bt.click(); return true }, a);
  let s;
  await setup([man('m', 7)]); await busca(); s = await telas();
  ok(iguais(s, 35) && s.n === 1 && s.ext === 1 && s.fora.join() === 'mesmo' && !s.aviso, '1. manual e automático idênticos: R$ 35 (e não 70) em Carteira, Proventos e Imposto; o automático fica guardado', s);
  await setup([man('m', 10)]); await busca(); s = await telas();
  ok(iguais(s, 50) && s.fora.join() === 'duvida' && s.aviso && s.avisoIR, '2. manual bruto (10) e automático líquido (7): só o seu conta, com a pergunta no Extrato e no Imposto', s);
  await setup([man('m', 7.35)]); await busca(); s = await telas();
  ok(iguais(s, 36.75) && s.fora.join() === 'duvida' && s.aviso, '3. diferença de 5%: conta uma vez (36,75) e pergunta', s);
  await setup([man('m', 7, '2026-06-22')]); await busca(); s = await telas();
  ok(iguais(s, 70) && s.n === 2 && !s.fora.length && !s.poss, '4. datas diferentes (junho e setembro): os dois contam, sem pergunta', s);
  await setup([], [pay('2026-09-22', 1), pay('2026-09-28', 1.5)]); await busca(); s = await telas();
  ok(iguais(s, 87.5) && s.n === 2 && !s.fora.length, '5. dois pagamentos legítimos no mesmo mês (valor por cota diferente): os dois contam', s);
  await setup([man('br', 7, '2026-09-22', { market: 'BR', ticker: 'VT', fx: 1 })]); await busca(); s = await telas();
  ok(s.cart === 42 && s.prov === 42 && s.imp === 35 && !s.fora.length, '6. moeda diferente não é o mesmo pagamento: R$ 7 (Brasil) + US$ 7 × 5; o Imposto Exterior só vê o dólar', s);
  await setup([man('m', 7, '2026-09-22', { bruto: 10, irExt: 1.5 })]); await busca(); s = await telas();
  ok(iguais(s, 35) && s.fora.join() === 'duvida', '7. retenção dos EUA diferente (1,50 × 3,00): não assume que é o mesmo, pergunta; conta uma vez', s);
  await setup([man('m', 10)]); await busca(); let c = await clica('mesmo'); s = await telas();
  ok(c && iguais(s, 50) && s.fora.join() === 'mesmo' && !s.aviso && !s.avisoIR, '8. "É o mesmo": um só em todas as telas e o aviso some', s);
  await busca(); s = await telas(); ok(iguais(s, 50) && s.ext === 1, '8b. buscar de novo depois de responder não traz o repetido de volta', s);
  await setup([man('m', 10)]); await busca(); c = await clica('dif'); s = await telas();
  ok(c && iguais(s, 85) && s.n === 2 && !s.fora.length && !s.aviso, '9. "São dois diferentes": os dois contam (50 + 35) em todas as telas', s);
  await busca(); s = await telas(); ok(iguais(s, 85) && s.ext === 2 && !s.fora.length, '9b. buscar de novo mantém os dois, sem triplicar', s);
  await setup([]); await busca(); await busca(); await busca(); s = await telas();
  const ids = await pg.evaluate(() => S.pend.filter(p => p.t === 'add').length);
  ok(iguais(s, 35) && s.ext === 1 && ids === 1, '10. reimportar o mesmo automático 3 vezes: um lançamento, uma gravação', [s, ids]);
  await setup([man('m', 10)]); await busca(); const n1 = await pg.evaluate(() => S.pend.length); await busca(); await pg.evaluate(() => divRec()); const n2 = await pg.evaluate(() => S.pend.length);
  ok(n1 === n2, '10b. guardado não é reimportado nem gera gravação nova', [n1, n2]);
  /* ordem contrária: automático já na carteira e o manual lançado depois, pelo formulário */
  await setup([]); await busca();
  await pg.evaluate(() => { showTab('extrato'); const set = (i, v) => { const e = document.getElementById(i); e.value = v; e.dispatchEvent(new Event(e.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })) }; set('f-market', 'US'); set('f-side', 'div'); set('f-ticker', 'VT'); set('f-date', '2026-09-22'); set('f-price', '10'); set('f-fx', '5'); document.getElementById('f-submit').click() });
  s = await telas(); ok(iguais(s, 50) && s.ext === 1 && s.fora.join() === 'duvida', '11. automático primeiro e manual depois: fica o manual, o automático passa a esperar', s);
  /* excluir o que contava: o guardado volta */
  await pg.evaluate(() => { const id = S.trades.find(t => t.side === 'div').id; const x = document.createElement('button'); x.dataset.del = id; x.dataset.arm = '1'; document.getElementById('trades').appendChild(x); x.click() });
  s = await telas(); ok(iguais(s, 35) && s.ext === 1 && !s.fora.length, '12. excluiu o seu lançamento: o automático guardado volta a contar', s);
  await setup([man('m1', 7, '2026-09-22'), man('m2', 7, '2026-09-24')], []); await pg.evaluate(() => divRec()); s = await telas();
  ok(iguais(s, 70) && s.poss === 1 && s.aviso, '13. dois lançamentos seus parecidos: os dois contam até você responder (nada seu é tirado sozinho)', s);
  c = await clica('mesmo'); s = await telas(); ok(c && iguais(s, 35) && s.fora.join() === 'mesmo', '13b. "É o mesmo" entre dois seus: um só em todas as telas', s);
  c = await clica('dif'); s = await telas(); ok(c && iguais(s, 70) && !s.fora.length && !s.poss, '13c. "desfazer": os dois voltam', s);
  /* ===== 1.182.3: os quatro problemas da auditoria ===== */
  /* P1 — a fonte revisa o anúncio */
  const rev = (api1, api2, tr) => setup(tr || [], api1).then(busca).then(() => { API = api2; return busca() }).then(telas);
  s = await rev([pay('2026-09-22', 1)], [pay('2026-09-22', 1.03)]);
  ok(iguais(s, 36.05) && s.ext === 1 && !s.fora.length, 'P1a. valor por cota 1,00 → 1,03: R$ 36,05 (e não 71,05), um lançamento só', s);
  await busca(); await busca(); s = await telas(); ok(iguais(s, 36.05) && s.ext === 1, 'P1b. buscar de novo depois da revisão não soma nada', s);
  s = await rev([pay('2026-09-22', 1, '2026-09-18')], [pay('2026-09-28', 1, '2026-09-18')]);
  ok(iguais(s, 35) && s.ext === 1 && await pg.evaluate(() => S.trades.find(t => t.side === 'div').date) === '2026-09-28', 'P1c. data do pagamento revisada (22 → 28/09): um lançamento, com a data nova', s);
  s = await rev([pay('2026-09-22', 1)], [pay('2026-09-22', 2)]);
  ok(iguais(s, 70) && s.ext === 1, 'P1d. revisão grande (1,00 → 2,00) também substitui: 70, um lançamento', s);
  await setup([], [pay('2026-09-22', 1)]); await busca(); await pg.evaluate(() => { const t = S.trades.find(t => t.side === 'div'); t.conf = 1; t.price = 7.1 }); API = [pay('2026-09-22', 1.03)]; await busca(); s = await telas();
  ok(iguais(s, 35.5) && s.ext === 1, 'P1e. confirmado por você (7,10): a revisão da fonte não muda nem duplica', s);
  s = await rev([pay('2026-09-22', 1)], [pay('2026-09-22', 1.03)], [man('m', 7)]);
  ok(iguais(s, 35) && s.ext === 1 && s.fora.length === 1, 'P1f. revisão de um automático guardado como repetido: continua contando só o seu', s);
  s = await rev([pay('2026-08-20', 1, '2026-08-14')], [pay('2026-09-22', 1, '2026-08-14')]);
  /* mudou de propósito na 1.182.6: esse caso é igual ao de uma data revisada, então o app pergunta em vez de somar sozinho */
  ok(iguais(s, 35) && s.ext === 1 && s.fora[0] === 'duvida' && s.aviso, 'P1h. mesma data-com, um mês depois, e a 1ª some da fonte: não sobrescreve nem soma sozinho, pergunta', s);
  await clica('dif'); s = await telas();
  ok(iguais(s, 70) && s.ext === 2 && !s.fora.length, 'P1h2. "São dois diferentes": as duas parcelas contam (70)', s);
  /* P2 — linha repetida na resposta */
  await setup([], [pay('2026-09-22', 1), pay('2026-09-22', 1)]); await busca(); s = await telas();
  ok(iguais(s, 35) && s.ext === 1 && !s.fora.length, 'P2a. linha repetida na API: R$ 35 logo na primeira busca (nem zero, nem 70)', s);
  await setup([], [pay('2026-09-22', 1)]); await pg.evaluate(() => { const t = { id: 'dup', side: 'div', market: 'US', ticker: 'VT', qty: 1, price: 7, fx: 5, date: '2026-09-22', auto: 1 }; S.trades.push(t, Object.assign({}, t)); divRec() }); s = await telas();
  ok(iguais(s, 35) && s.ext === 1 && !s.fora.length, 'P2b. cópia já gravada com o mesmo id (defeito antigo): fica uma, nada some', s);
  /* P3 — reavaliação */
  const muda = (campo, v) => pg.evaluate(([c, v]) => { S.trades.find(t => t.id === 'm')[c] = v; divRec() }, [campo, v]);
  await setup([man('m', 7)]); await busca(); await muda('date', '2026-06-22'); s = await telas();
  ok(iguais(s, 70) && s.ext === 2 && !s.fora.length, 'P3a. marcado sozinho como repetido; você muda a data do seu para junho: os dois contam (70)', s);
  await muda('date', '2026-09-22'); s = await telas(); ok(iguais(s, 35) && s.fora.join() === 'mesmo', 'P3b. voltando a data, volta a contar uma vez', s);
  await muda('price', 300); s = await telas(); ok(iguais(s, 1535) && !s.fora.length, 'P3c. valor do seu muda para 300: deixam de ser parecidos, os dois contam (1.500 + 35)', s);
  await setup([man('m', 10)]); await busca(); await clica('mesmo'); await muda('date', '2026-06-22'); s = await telas();
  ok(iguais(s, 85) && !s.fora.length, 'P3d. o seu "é o mesmo" também é reavaliado quando a data muda para outro pagamento (50 + 35)', s);
  await setup([man('m', 10)]); await busca(); await clica('mesmo'); await muda('date', '2026-09-24'); s = await telas();
  ok(iguais(s, 50) && s.fora.join() === 'mesmo', 'P3e. mudança pequena (2 dias): a sua resposta continua valendo', s);
  c = await clica('dif'); s = await telas(); ok(c && iguais(s, 85), 'P3f. "desfazer" continua funcionando', s);
  /* P4 — JCP × dividendo (Brasil): a busca do robô, de verdade (divApply + divImporta) */
  const br = (tr, rows) => pg.evaluate(([tr, rows]) => { S.trades = [{ id: 'b', side: 'buy', market: 'BR', ticker: 'BBAS3', qty: 1000, price: 20, date: '2026-01-05', fx: 1 }].concat(tr); S.dvx = []; S.irx = {}; S.pend = []; S.divFrom = '2026-01-01';
    rows.forEach(l => { const o = divApply(l.map(r => ({ tk: 'BBAS3', dc: r[2] || '2026-06-01', pay: r[3] || '2026-06-11', rate: r[1], label: r[0] })), { BBAS3: 1 }); divImporta(o.add, brl) });
    return { c: +compute().tot.div.toFixed(2), p: +pvItems().filter(x => x.st === 'rec').reduce((a, x) => a + x.liq, 0).toFixed(2), n: S.trades.filter(t => t.side === 'div').length, f: (S.dvx || []).map(x => x.st), q: divPoss().length } }, [tr, rows]);
  const tot = (r, v, n) => r.c === v && r.p === v && r.n === n;
  s = await br([], [[['JCP', 0.1], ['DIVIDENDO', 0.1]]]); ok(tot(s, 182.5, 2) && !s.f.length && !s.q, 'P4a. JCP e dividendo de mesma taxa e data: os dois contam (82,50 + 100), sem pergunta', s);
  const mb = (id, price, tipo) => ({ id, side: 'div', market: 'BR', ticker: 'BBAS3', qty: 1, price, fx: 1, date: '2026-06-11', tipo });
  s = await br([mb('mj', 82.5, 'JCP')], [[['DIVIDENDO', 0.0825]]]); ok(tot(s, 165, 2) && !s.f.length, 'P4b. seu JCP e um dividendo automático do mesmo valor: os dois contam', s);
  s = await br([mb('mj', 82.5, 'JCP')], [[['JCP', 0.1], ['DIVIDENDO', 0.0825]]]); ok(tot(s, 165, 2) && s.f.join() === 'mesmo', 'P4c. seu JCP + JCP e dividendo automáticos: o JCP conta uma vez, o dividendo conta', s);
  s = await br([mb('mj', 100, 'JCP')], [[['JCP', 0.1]]]); ok(tot(s, 100, 1) && s.f.join() === 'duvida', 'P4d. JCP seu lançado bruto (100) × automático líquido (82,50): conta o seu e pergunta', s);
  s = await br([], [[['JCP', 0.1]], [['JCP', 0.103]]]); ok(tot(s, 84.98, 1), 'P1g. JCP com taxa revisada pela fonte: 84,98 (e não 82,50 + 84,98)', s);
  s = await br([], [[['JCP', 0.1], ['JCP', 0.2]], [['JCP', 0.1], ['JCP', 0.2]]]); ok(tot(s, 247.5, 2) && !s.f.length, 'P5a. dois JCP legítimos no mesmo dia, taxas diferentes: os dois, também ao buscar de novo', s);
  s = await br([], [[['DIVIDENDO', 0.1]], [['DIVIDENDO', 0.1], ['DIVIDENDO', 0.1, '2026-06-20', '2026-06-25']]]); ok(tot(s, 200, 2) && !s.f.length, 'P5b. dois anúncios próximos de mesma taxa (datas-com diferentes): os dois contam', s);
  /* 1.182.4 — tipo do provento no lançamento manual */
  const form = (tipo, price) => pg.evaluate(([tipo, price]) => { showTab('extrato'); const g = i => document.getElementById(i), set = (i, v) => { g(i).value = v; g(i).dispatchEvent(new Event(g(i).tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })) };
    set('f-market', 'BR'); set('f-side', 'div'); set('f-ticker', 'BBAS3'); set('f-date', '2026-06-11'); set('f-price', price); const vis = !g('w-tp').hidden; if (tipo !== null) set('f-tp', tipo); g('f-submit').click();
    return { vis, msg: g('formmsg').textContent, m: S.trades.filter(t => t.side === 'div' && !t.auto).map(t => t.tipo || '-'), resto: g('f-tp').value } }, [tipo, price]);
  const q = () => pg.evaluate(() => { renderTrades(); return { c: +compute().tot.div.toFixed(2), n: S.trades.filter(t => t.side === 'div').length, f: (S.dvx || []).map(x => x.st), q: divPoss().length, txt: document.getElementById('trades').textContent } });
  const AUTO = [[['JCP', 0.1], ['DIVIDENDO', 0.0825]]];/* JCP: 82,50 líquido; dividendo: 82,50 — mesma data e valor */
  let r; await br([], []); r = await form(null, '82,50'); ok(r.vis && !r.m.length && /Escolha o tipo/.test(r.msg), 'T1. o formulário mostra o tipo em provento do Brasil e não lança sem a escolha', r);
  r = await form('JCP', '82,50'); ok(r.m.join() === 'JCP' && r.resto === '', 'T2. lança como JCP e o campo volta a vazio', r);
  await br([], []); await form('Dividendo', '82,50'); s = await br([], []);
  for (const tp of ['JCP', 'Dividendo']) { await br([], []); await form(tp, '82,50'); r = await pg.evaluate(() => { const o = divApply([['JCP', 0.1], ['DIVIDENDO', 0.0825]].map(x => ({ tk: 'BBAS3', dc: '2026-06-01', pay: '2026-06-11', rate: x[1], label: x[0] })), { BBAS3: 1 }); divImporta(o.add, brl); return { fora: S.dvx.map(x => x.tr.tipo), of: S.dvx.map(x => S.trades.find(t => t.id === x.of).tipo), c: +compute().tot.div.toFixed(2), st: S.dvx.map(x => x.st) } });
    ok(r.fora.join() === tp && r.of.join() === tp && r.st.join() === 'mesmo' && r.c === 165, 'T3 (' + tp + '). manual e automáticos com mesma data e valor: só o automático do mesmo tipo é pareado; o outro conta', r) }
  await br([], []); r = await form('ns', '82,50'); ok(r.m.join() === '-', 'T4. "Não sei" não grava tipo', r);
  for (const [lab, tx, outro] of [['JCP', 0.1, 'Dividendo'], ['DIVIDENDO', 0.0825, 'JCP']]) {
    s = await br([mb('mj', 82.5)], [[[lab, tx]]]); r = await q(); ok(r.f.join() === 'duvida' && r.c === 82.5 && /tipo não informado/.test(r.txt) && /escolha o tipo/.test(r.txt), 'T5 (' + lab + '). registro antigo sem tipo, mesma data e valor: não pareia calado, pergunta', r);
    const antes = await pg.evaluate(() => JSON.stringify(S.trades.find(t => t.id === 'mj')));
    ok(antes === JSON.stringify(mb('mj', 82.5)), 'T6. o registro antigo não é alterado', antes);
    await clica('dif'); r = await q(); ok(r.c === 165 && r.n === 2, 'T7 (' + lab + '). "São dois diferentes": os dois contam', r);
    s = await br([mb('mj', 82.5)], [[[lab, tx]]]); r = await pg.evaluate(o => { startEdit('mj'); const g = i => document.getElementById(i), pre = g('f-tp').value; g('f-tp').value = o; g('f-submit').click(); const t = S.trades.find(t => t.id === 'mj'); return { pre, tipo: t.tipo, c: +compute().tot.div.toFixed(2), f: S.dvx.length } }, outro);
    ok(r.pre === 'ns' && r.tipo === outro && r.c === 165 && !r.f, 'T8 (' + lab + '). editar o antigo e informar o outro tipo solta o automático: os dois contam', r);
  }
  r = await pg.evaluate(() => { startEdit('mj'); const v = document.getElementById('f-tp').value; document.getElementById('f-cancel').click(); return [v, document.getElementById('f-tp').value] }); ok(r[0] === 'JCP' && r[1] === '', 'T9. editar mostra o tipo gravado; cancelar limpa', r);
  s = await br([Object.assign(mb('mj', 82.5), { note: 'JCP BB' }), mb('md', 500)], []); r = await pg.evaluate(() => { startEdit('mj'); const v = document.getElementById('f-tp').value; document.getElementById('f-cancel').click(); return v }); ok(r === 'JCP', 'T10. antigo identificado só pela observação: a edição já vem como JCP', r);
  await setup([]); r = await pg.evaluate(() => { showTab('extrato'); const g = i => document.getElementById(i), set = (i, v) => { g(i).value = v; g(i).dispatchEvent(new Event('change', { bubbles: true })) }; set('f-market', 'US'); set('f-side', 'div'); return g('w-tp').hidden }); ok(r, 'T11. exterior não pede tipo', r);
  /* dois lançamentos parecidos não podem ser engolidos pelo mesmo manual */
  await setup([man('m', 7)], [pay('2026-09-22', 1), pay('2026-09-24', 1)]); await busca(); s = await telas();
  ok(iguais(s, 70) && s.ext === 2 && s.fora.length === 1, 'P5c. um lançamento seu absorve no máximo um automático: o outro pagamento continua contando', s);
  /* ===== nuvem: GitHub simulado, dois aparelhos ===== */
  const mk = async () => { const p = await b.newPage(); p.on('pageerror', e => er.push(e.message)); await p.clock.setFixedTime(new Date(NOW)); await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort()); await p.addInitScript(() => { window.__APORTE_TESTE__ = true; localStorage.clear() }); await p.goto(APP); await p.waitForFunction(() => window.__aporte); await p.evaluate(() => { window.ghSync = function () {} }); return p };
  const A = await mk(), Z = await mk(); let nuvem;
  const base2 = () => ({ trades: [BUY, man('m', 10)], irx: undefined });
  /* sobe as pendências do aparelho para a "nuvem" com o mesmo código do app (ghRound) e adota o resultado */
  const sync = async p => { nuvem = await p.evaluate(async f => { let cur = f; window.ghReq = function (m, body) { if (m === 'GET') return Promise.resolve({ ok: true, status: 200, j: { sha: 'x', content: b64enc(JSON.stringify(cur)) } }); cur = JSON.parse(b64dec(body.content)); return Promise.resolve({ ok: true, status: 200, j: {} }) }; window.ghBackup = function () {}; S.keys.gh = 'k'; S.ghInit = true; for (let i = 0; i < 3; i++) await ghRound(0); return cur }, nuvem) };
  const auto = { id: 'a-VT-2026-09-22-D-1000000', side: 'div', market: 'US', ticker: 'VT', qty: 1, price: 7, bruto: 10, irExt: 3, pr: 1, dc: '2026-09-17', fx: 5, auto: 1, date: '2026-09-22' };
  const inicia = async () => { nuvem = { trades: [BUY, man('m', 10), auto] }; for (const p of [A, Z]) { await p.evaluate(() => { S.trades = []; S.dvx = []; S.irx = {}; S.pend = []; S.eventos = {} }); await sync(p) } };
  const est = p => p.evaluate(() => ({ c: +compute().tot.div.toFixed(2), t: S.trades.filter(t => t.side === 'div').map(t => t.id).sort().join(), d: (S.dvx || []).map(x => x.st).join(), pend: S.pend.length }));
  const resp = (p, a, at) => p.evaluate(([a, at]) => { const d = document.createElement('div'); setHtml(d, divDupHtml()); const k = d.querySelector('[data-ird^="' + a + ':"]').getAttribute('data-ird').split(':')[1]; const n = Date.now; Date.now = () => at; divResp(a + ':' + k); Date.now = n }, [a, at]);
  await inicia(); let ea = await est(A), ez = await est(Z); ok(ea.c === 50 && ez.c === 50 && ea.d === 'duvida', 'S1. os dois aparelhos partem iguais (conta 50, um guardado)', [ea, ez]);
  await resp(A, 'mesmo', 1000); await resp(Z, 'dif', 2000); await sync(A); await sync(Z); await sync(A); ea = await est(A); ez = await est(Z);
  ok(ea.c === 85 && ez.c === 85 && ea.pend === 0 && ez.pend === 0, 'S2. respostas diferentes offline: vale a mais nova ("diferentes", 85) nos dois', [ea, ez]);
  await inicia(); await resp(A, 'mesmo', 1000); await resp(Z, 'dif', 2000); await sync(Z); await sync(A); await sync(Z); ea = await est(A); ez = await est(Z);
  ok(ea.c === 85 && ez.c === 85, 'S3. resposta antiga sincronizada DEPOIS não desfaz a mais nova', [ea, ez]);
  await inicia(); await A.evaluate(() => { S.trades = S.trades.filter(t => t.id !== 'm'); S.pend.push({ t: 'del', id: 'm' }); divRec() }); await resp(Z, 'mesmo', 3000); await sync(A); await sync(Z); await sync(A); ea = await est(A); ez = await est(Z);
  ok(ea.c === 35 && ez.c === 35 && ea.d === '' && ez.d === '', 'S4. um exclui o principal e o outro responde offline: o guardado volta a contar (35) nos dois', [ea, ez]);
  await inicia(); await resp(A, 'mesmo', 1000); await sync(A); delete nuvem.dvx; delete nuvem.irx; await sync(A); await sync(Z); ea = await est(A); ez = await est(Z);
  ok(ea.c === 50 && ez.c === 50 && ea.d === 'mesmo' && ez.d === 'mesmo' && nuvem.dvx.length === 1 && Object.keys(nuvem.irx.resp).length === 1, 'S5. nuvem sem os campos dvx/irx (cópia antiga): o aparelho reenvia, nada se perde', [ea, ez, nuvem.dvx, nuvem.irx]);
  await inicia(); delete nuvem.dvx; await resp(A, 'mesmo', 1000); await sync(A); ok(nuvem.dvx.length === 1, 'S5b. o mesmo com alteração pendente', nuvem.dvx);
  await inicia(); const reg = (p, id, k) => p.evaluate(([id, k]) => { const X = irxS(), v = k === 'abex' ? { id, tk: 'VT', qtd: 10, custo: 4900, valor: 6000, imp: 88, entrega: '2024-05-20', pgto: '2024-05-28', daa22: true } : { id, tk: 'VT', date: '2024-06-03', tipo: 'dg', de: 1, para: 2 }; X[k].push(v); S.pend.push({ t: 'irx', l: k, k: id, v }) }, [id, k]);
  await reg(A, 'x1', 'abex'); await reg(Z, 'c1', 'corp'); await sync(A); await sync(Z); await sync(A);
  const irx = p => p.evaluate(() => [(S.irx.abex || []).map(e => e.id).join(), (S.irx.corp || []).map(e => e.id).join()].join('|'));
  ok(await irx(A) === 'x1|c1' && await irx(Z) === 'x1|c1', 'S6. Abex num aparelho e desdobramento no outro, offline: os dois registros ficam', [await irx(A), await irx(Z), nuvem.irx]);
  await A.evaluate(() => { S.irx.abex = []; S.pend.push({ t: 'irx', l: 'abex', k: 'x1', v: null }) }); await reg(Z, 'c2', 'corp'); await sync(A); await sync(Z); await sync(A);
  ok(await irx(A) === '|c1,c2' && await irx(Z) === '|c1,c2', 'S7. apagar num aparelho não é desfeito pelo outro', [await irx(A), await irx(Z)]);
  const dup = await A.evaluate(() => { S.trades = [{ id: 'a', side: 'buy', market: 'US', ticker: 'VT', qty: 10, price: 100, date: '2024-03-01' }]; PT.v = { '2024-03-01': 5 }; PT.c = PT.v; PT.kv = ['2024-03-01']; PT.kc = PT.kv; const D = irExtData(); return { q: D.pos.VT.q, ok: D.ok, inc: D.inc.join() } });
  ok(dup.q === 20 && !dup.ok && /duas vezes/.test(dup.inc), 'S8. o mesmo desdobramento registrado nos dois: aplicado uma vez (20 cotas), imposto travado com aviso', dup);
  await inicia(); const marca = (p, k) => p.evaluate(k => evMarca(k, 'ok'), k); await marca(A, 'AAA|2026-01-01'); await marca(Z, 'BBB|2026-02-01'); await sync(A); await sync(Z); await sync(A);
  const evs = p => p.evaluate(() => Object.keys(S.eventos).sort().join()); ok(await evs(A) === 'AAA|2026-01-01,BBB|2026-02-01' && await evs(Z) === await evs(A), 'S9. marcas de desdobramento feitas em aparelhos diferentes se somam', [await evs(A), await evs(Z)]);
  nuvem = { trades: [BUY] }; for (const p of [A, Z]) { await p.evaluate(() => { S.trades = []; S.dvx = []; S.irx = {}; S.pend = [] }); await sync(p) }
  await A.evaluate(x => { S.trades.push(x); S.pend.push({ t: 'add', tr: x }); divRec() }, auto);
  await Z.evaluate(x => { const n = Object.assign({}, x, { id: 'a-VT-2026-09-22-D-1030000', price: 7.21, pr: 1.03, bruto: 10.3, irExt: 3.09 }); S.trades.push(n); S.pend.push({ t: 'add', tr: n }); divRec() }, auto);
  await sync(A); await sync(Z); await Z.evaluate(x => { divImporta([Object.assign({}, x, { id: 'a-VT-2026-09-22-D-1030000', price: 7.21, pr: 1.03, bruto: 10.3, irExt: 3.09 })], usd) }, auto); await sync(Z); await sync(A); ea = await est(A); ez = await est(Z);
  ok(ea.c === 36.05 && ez.c === 36.05, 'S10. um aparelho buscou o valor antigo e o outro o revisado: depois da próxima busca conta só o revisado', [ea, ez]);
  /* nuvem: o guardado vai junto, item por item, e outro aparelho não perde nada */
  await setup([man('m', 10)]); await busca();
  const nv = await pg.evaluate(() => { const ops = S.pend.slice(), remoto = [S.trades.find(t => t.id === 'm')], dx = applyDvx([{ tr: { id: 'z', side: 'div' }, of: 'q', st: 'mesmo' }], ops); return { t: applyOps(remoto, ops).map(t => t.id), d: dx.map(x => x.tr.id).sort() } });
  ok(nv.t.join() === 'm' && nv.d.length === 2 && nv.d[1] === 'z', '14. nuvem: a lista de lançamentos sobe sem o repetido e o guardado de outro aparelho é mantido', nv);
  /* abre uma página nova com o que ficou gravado (recarregar em file:// às vezes perde o sessionStorage e o teste voltava ao estado inicial) */
  const gravado = await pg.evaluate(() => { save(); return localStorage.getItem('minha-carteira-v1') });
  const p2 = await b.newPage(); p2.on('pageerror', e => er.push(e.message)); await p2.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort()); await p2.clock.setFixedTime(new Date(NOW));
  await p2.addInitScript(x => { window.__APORTE_TESTE__ = true; localStorage.setItem('minha-carteira-v1', x) }, gravado); await p2.goto(APP); await p2.waitForFunction(() => window.__aporte);
  const rl = await p2.evaluate(() => ({ t: S.trades.filter(t => t.side === 'div').map(t => t.id), d: (S.dvx || []).length, c: +compute().tot.div.toFixed(2) }));
  ok(rl.t.join() === 'm' && rl.d === 1 && rl.c === 50, '15. fechar e abrir o app mantém o estado', rl);
  ok(!er.length, 'sem erro de JavaScript', er);
  await b.close(); console.log(f ? '✗ ' + f + ' falha(s)' : '✓ Tudo certo'); process.exit(f ? 1 : 0) })();
