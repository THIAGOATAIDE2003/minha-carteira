/* Desdobramento/grupamento/bonificação (aviso + Ajustar/Já está certo) e troca de código. Dados inventados. Uso: node tests/eventos.js */
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(), p = await b.newPage(); let f = 0; const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++; }; const er = [];
  p.on('pageerror', e => er.push(e.message));
  await p.clock.setFixedTime(new Date('2026-12-02T17:00:00Z'));
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.addInitScript(() => { window.__APORTE_TESTE__ = 1; });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(300);
  const r = await p.evaluate(() => { const o = {}; ghSync = function () {};
    S.trades = [{ id: 'a1', date: '2026-01-10', ticker: 'ZZZZ3', market: 'BR', side: 'buy', qty: 100, price: 40, taxa: 2 },
      { id: 'a2', date: '2026-03-10', ticker: 'ZZZZ3', market: 'BR', side: 'sell', qty: 20, price: 50 },
      { id: 'a3', date: '2026-08-01', ticker: 'ZZZZ3', market: 'BR', side: 'buy', qty: 10, price: 25 },
      { id: 'a4', date: '2026-05-01', ticker: 'ZZZZ3', market: 'BR', side: 'div', qty: 1, price: 30 },
      { id: 'b1', date: '2026-02-01', ticker: 'YYYY3', market: 'BR', side: 'buy', qty: 50, price: 10 }];
    S.quotes = {}; S.pend = []; S.eventos = {}; CMEMO = null;
    const c0 = compute(), z0 = c0.held.find(x => x.p.ticker === 'ZZZZ3'); o.cost0 = z0.p.cB; o.rA0 = c0.tot.rA;
    MD.d = Object.assign({}, MD.d || {}, { splits: { ZZZZ3: [['2026-06-15', 2, 1]], YYYY3: [['2025-01-01', 2, 1]], XXXX3: [['2026-06-01', 2, 1]] } });
    render(); const bn = document.getElementById('banner'); o.ban = bn.textContent; o.nev = evPend().length;
    bn.querySelector('[data-evok]').click(); CMEMO = null;
    const c1 = compute(), z1 = c1.held.find(x => x.p.ticker === 'ZZZZ3'); o.qty1 = z1.p.qty; o.cost1 = z1.p.cB; o.rA1 = c1.tot.rA; o.pm1 = z1.P0;
    o.a1 = S.trades.find(t => t.id === 'a1'); o.a3 = S.trades.find(t => t.id === 'a3'); o.a4 = S.trades.find(t => t.id === 'a4');
    o.ban1 = document.getElementById('banner').textContent; o.ev = S.eventos; o.ops = S.pend.map(x => x.t).join(',');
    MD.d.splits.ZZZZ3.push(['2026-09-01', 1, 10]); render(); o.ban2 = document.getElementById('banner').textContent;
    document.querySelector('[data-evign]').click(); o.ban3 = document.getElementById('banner').textContent; o.ev2 = S.eventos['ZZZZ3|2026-09-01'];
    showTab('ativos'); CARV = 'ext'; showTab('extrato'); document.getElementById('ev-de').value = 'zzzz3'; document.getElementById('ev-para').value = 'WWWW3';
    document.getElementById('ev-troca').requestSubmit(); o.msg = document.getElementById('ev-msg').textContent;
    o.troca = S.trades.filter(t => t.ticker === 'WWWW3').length; o.sobra = S.trades.filter(t => t.ticker === 'ZZZZ3').length;
    o.err = evTroca('YYYY3', 'YYYY3'); return o; });
  ok(r.nev === 1 && /ZZZZ3 teve desdobramento/.test(r.ban) && /conta 80 ações/.test(r.ban) && /viraram 160/.test(r.ban), 'aviso só do evento que pega compras anteriores (não do antigo nem do ativo que não tem)', r);
  ok(r.qty1 === 170 && Math.abs(r.cost1 - r.cost0) < 1e-6 && Math.abs(r.rA1 - r.rA0) < 1e-6, 'Ajustar: quantidade dobra antes da data, custo total e lucro realizado iguais', r);
  ok(r.a1.qty === 200 && r.a1.price === 20 && r.a1.taxa === 2 && r.a3.qty === 10 && r.a3.price === 25 && r.a4.price === 30, 'só compra/venda antes da data mudam; taxa e provento iguais', r);
  ok(r.ban1 === '' && r.ev['ZZZZ3|2026-06-15'] === 'ok' && /del,add/.test(r.ops) && /cfg/.test(r.ops), 'aviso some, escolha guardada e enviada à nuvem', r);
  ok(/grupamento \(cada 10 ações viraram 1\)/.test(r.ban2) && r.ban3 === '' && r.ev2 === 'ign', 'grupamento avisa; "Já está certo" só marca', r);
  ok(r.troca === 4 && r.sobra === 0 && /WWWW3/.test(r.msg) && /iguais/.test(r.err), 'troca de código passa tudo (inclusive provento) para o novo', r);
  ok(!er.length, 'sem erro de página', er);
  await b.close(); console.log(f ? '✗ Eventos: ' + f + ' falha(s)' : '✓ Eventos ok'); process.exit(f ? 1 : 0); })().catch(e => { console.log('ERRO', e.message); process.exit(1); });
