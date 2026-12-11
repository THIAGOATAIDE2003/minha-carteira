/* Início › "Por dia" (1.141.0, js/inicio-dia.js): a chave Acumulado | Por dia em todos os gráficos, barras por dia (1M) e por mês (6M+),
   aporte não conta como rendimento, a soma dos dias desde o começo bate com o lucro total do app, toque numa barra mostra o dia. Uso: node tests/inicio-dia.js */
const { chromium } = require('playwright'); const path = require('path');
const APP = 'file://' + path.join(__dirname, '..', 'index.html'), NOW = '2026-12-09T15:00:00-03:00';
(async () => { const b = await chromium.launch(); let f = 0; const ok = (m, c, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  const p = await b.newPage({ viewport: { width: 360, height: 740 } }), er = []; p.on('pageerror', e => er.push(e.message));
  await p.clock.setFixedTime(new Date(NOW)); await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.addInitScript(() => { window.__APORTE_TESTE__ = true; localStorage.clear();
    const T = [{ id: 'a', side: 'buy', market: 'BR', ticker: 'ALFA3', qty: 100, price: 10, taxa: 0, date: '2026-11-02' }, { id: 'b', side: 'buy', market: 'BR', ticker: 'ALFA3', qty: 100, price: 11, taxa: 0, date: '2026-11-16' },
      { id: 's', side: 'sell', market: 'BR', ticker: 'ALFA3', qty: 50, price: 12, taxa: 0, date: '2026-11-23' }, { id: 'd', side: 'div', market: 'BR', ticker: 'ALFA3', qty: 1, price: 30, date: '2026-11-25' }];
    localStorage.setItem('minha-carteira-v1', JSON.stringify({ keys: {}, pend: [], trades: T, fx: { rate: 5, src: 'manual' }, quotes: { ALFA3: { price: 11.5, prev: 11, at: Date.now(), src: 'auto' } } })) });
  await p.goto(APP); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(400);
  await p.evaluate(() => { var h = [], d0 = Math.floor(Date.parse('2026-11-02T12:00:00Z') / 864e5), px = 10; for (var d = d0; d <= d0 + 37; d++) { var w = new Date(d * 864e5).getUTCDay(); if (w === 0 || w === 6) continue; px = d === d0 ? 10 : +(px + (d % 3 === 0 ? -0.2 : 0.15)).toFixed(2); h.push([d, px]) } MD.d = MD.d || {}; MD.d.hist = { ALFA3: { d: h, w: [] } }; CMEMO = null; render() });
  const e1 = await p.evaluate(() => { var R = pdDias('2026-11-01'), s = function (k) { return R.dias.reduce(function (a, o) { return a + o[k] }, 0) }, T = compute().tot, n2 = R.dias.filter(function (o) { return o.d === '2026-11-16' })[0], h = MD.d.hist.ALFA3.d, pB = h.filter(function (x) { return new Date(x[0] * 864e5).toISOString().slice(0, 10) === '2026-11-16' })[0][1], pA = h.filter(function (x) { return new Date(x[0] * 864e5).toISOString().slice(0, 10) === '2026-11-13' })[0][1];
    return { soma: +(s('pr') + s('fx') + s('dv') + s('rf')).toFixed(2), gain: +T.gain.toFixed(2), dv: s('dv'), ap: +s('ap').toFixed(2), dia16: +(n2.pr).toFixed(2), esp16: +(100 * (pB - pA) + 100 * (pB - 11)).toFixed(2) } });
  ok('D1 a soma de todos os dias bate com o lucro total do app (preço + vendas + proventos)', Math.abs(e1.soma - e1.gain) < 0.02, e1);
  ok('D2 dia de compra: só o rendimento conta (100 × variação do dia + 100 novas × (fechamento − preço pago)); o aporte não', Math.abs(e1.dia16 - e1.esp16) < 0.02, e1);
  ok('D3 aportes do período = 1.000 + 1.100 − 600 da venda', e1.ap === 1500 && e1.dv === 30, e1);
  await p.evaluate(() => heroOpen('luc')); await p.waitForTimeout(300);
  const u1 = await p.evaluate(() => [document.querySelectorAll('#stk-b .pdbar').length, document.querySelector('#stk-b [data-pdm="0"]').getAttribute('aria-pressed')]);
  ok('D4 Lucro total abre no Acumulado, com a chave Acumulado | Por dia uma vez só', u1.join() === '1,true', u1);
  await p.evaluate(() => document.querySelector('#stk-b [data-pdm="1"]').click()); await p.waitForTimeout(300);
  const u2 = await p.evaluate(() => ({ rng: STK.rng, bars: document.querySelectorAll('#stk-b .pdb').length, d1: !!document.querySelector('#stk-b [data-rng="1d"]'), cap: document.getElementById('pdcap').textContent, mes: [...document.querySelectorAll('.pdmr')].map(x => x.innerText.replace(/\s+/g, ' ')), pdbar: document.querySelectorAll('#stk-b .pdbar').length, w: document.documentElement.scrollWidth }));
  ok('D5 Por dia: vai para 1M (sem 1D), barras por dia e fechamento por mês', u2.rng === '1mo' && u2.bars >= 15 && !u2.d1 && u2.mes.length >= 2 && /^dez\/26 \(até hoje\)/.test(u2.mes[0]) && u2.pdbar === 1 && u2.w <= 360, u2);
  const u3 = await p.evaluate(() => { var sv = document.querySelector('#stk-b .pdch'), r = sv.getBoundingClientRect(), bs = sv.querySelectorAll('.pdb'), n = bs.length, o = [];
    sv.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.left + 1, clientY: r.top + 2 })); o.push(document.getElementById('pdcap').textContent, bs[0].classList.contains('on'));
    document.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, buttons: 1, clientX: r.left + r.width * (n - 2.5) / n, clientY: r.top + 2 })); o.push(bs[n - 3].classList.contains('on'), sv.querySelectorAll('.pdb.on').length);
    document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); document.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, buttons: 0, pointerType: 'mouse', clientX: r.left + 1 })); o.push(bs[n - 3].classList.contains('on')); return o });
  ok('D6 (1.141.1) tocar em qualquer altura da coluna escolhe o dia; arrastar de lado troca o dia; soltar para', /^(seg|ter|qua|qui|sex), \d\d\/\d\d · [+−]R\$/.test(u3[0]) && u3[1] && u3[2] && u3[3] === 1 && u3[4], u3);
  await p.evaluate(() => { STK.rng = '6mo'; heroRender() }); await p.waitForTimeout(200);
  const u4 = await p.evaluate(() => [document.querySelectorAll('#stk-b .pdb').length, document.getElementById('pdcap').textContent]);
  ok('D7 6M: barras por mês', u4[0] === 2 && /^dez\/26 · /.test(u4[1]), u4);
  for (const k of ['dia', 'val', 'cam', 'pat', 'inv']) { await p.evaluate(k => { heroOpen(k); PDM = 1; heroRender() }, k); await p.waitForTimeout(150); const ok1 = await p.evaluate(() => !!document.querySelector('#stk-b .pdbar') && (!!document.querySelector('#stk-b .pdch') || /Ainda não há/.test(document.getElementById('stk-b').innerText))); ok('D8 ' + k + ': Por dia abre sem erro', ok1, k) }
  await p.evaluate(() => { PDM = 0; heroOpen('dia') }); await p.waitForTimeout(200);
  ok('D9 voltar para Acumulado: Variação de hoje abre no 1D, como antes', await p.evaluate(() => STK.rng === '1d' && document.querySelectorAll('#stk-b .pdbar').length === 1), null);
  /* D10 (1.152.5): o dia de hoje no "Por dia" da Variação de hoje é o mesmo valor do quadradinho "Hoje" do Início (o fechamento de ontem do robô aqui é diferente do da cotação de propósito) */
  const d10 = await p.evaluate(() => { document.getElementById('stk').hidden = true; showTab('resumo'); render(); var tile = (document.querySelector('.iti-dia .atsb') || {}).textContent || ''; heroOpen('dia'); PDM = 1; STK.rng = '5d'; heroRender(); var cap = (document.querySelector('#stk-b .pdcap') || {}).textContent || ''; document.getElementById('stk').hidden = true; PDM = 0; return { tile: tile.trim(), cap: cap.replace(/\s+/g, ' ') } });
  ok('D10 hoje no "Por dia" = "Hoje" do Início (150 × R$ 0,50 = R$ 75,00)', /75,00/.test(d10.tile) && d10.cap.indexOf('75,00') >= 0, d10);
  /* D11 (1.152.6): em "Sua carteira hoje", alta pequena (+0,27%) fica verde e queda pequena fica vermelha */
  const d11 = await p.evaluate(() => { var r = []; [11.03, 10.99].forEach(function (px) { S.quotes.ALFA3.price = px; CMEMO = null; showTab('resumo'); render(); var b = document.querySelector('.ihr b.num'); r.push(b ? b.className + ' ' + b.textContent : '') }); S.quotes.ALFA3.price = 11.5; CMEMO = null; render(); return r });
  ok('D11 variação pequena colorida: +0,27% verde, −0,09% vermelho', /gain/.test(d11[0]) && /\+/.test(d11[0]) && /loss/.test(d11[1]) && /−/.test(d11[1]), d11);
  ok('sem erro de JavaScript', er.length === 0, er);
  await b.close(); if (f) { console.log('✗ ' + f + ' falha(s)'); process.exit(1) } console.log('✓ Por dia: tudo certo') })();
