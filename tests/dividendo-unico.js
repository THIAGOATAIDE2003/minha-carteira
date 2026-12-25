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
  const pay = (date, amt) => ({ ex_dividend_date: date.slice(0, 8) + String(+date.slice(8) - 4).padStart(2, '0'), payment_date: date, amount: String(amt || 1) });
  const setup = (tr, api) => { API = api || [pay('2026-09-22')]; return pg.evaluate(tr => { S.trades = tr; S.dvx = []; S.irx = {}; S.pend = []; S.keys.av = 'x'; const d = {}; ['2026-01-05', '2026-09-22', '2026-09-24', '2026-09-28', '2026-06-22'].forEach(k => d[k] = 5); PT.v = d; PT.c = d; PT.kv = Object.keys(d).sort(); PT.kc = PT.kv; PT.at = Date.now() }, [BUY].concat(tr)) };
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
