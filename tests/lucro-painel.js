/* Carteira › Lucro em abas (1.143.0, js/lucro-painel.js): 5 abas, Resumo com 8 quadrinhos, Origem com "Resultado das vendas" (e o detalhe),
   Por ativo somando o lucro total (com o que já foi vendido), No tempo com meses e anos, Vender hoje; arrastar de lado troca de aba. Uso: node tests/lucro-painel.js */
const { chromium } = require('playwright'); const path = require('path');
const APP = 'file://' + path.join(__dirname, '..', 'index.html'), NOW = '2026-12-09T15:00:00-03:00';
(async () => { const b = await chromium.launch(); let f = 0; const ok = (m, c, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  const p = await b.newPage({ viewport: { width: 360, height: 740 } }), er = []; p.on('pageerror', e => er.push(e.message));
  await p.clock.setFixedTime(new Date(NOW)); await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.addInitScript(() => { window.__APORTE_TESTE__ = true; localStorage.clear();
    const T = [{ id: 'a', side: 'buy', market: 'BR', ticker: 'ALFA3', qty: 100, price: 10, taxa: 1, date: '2026-11-02' }, { id: 'b', side: 'buy', market: 'BR', ticker: 'BETA3', qty: 50, price: 20, taxa: 0, date: '2026-11-03' },
      { id: 's', side: 'sell', market: 'BR', ticker: 'BETA3', qty: 50, price: 24, taxa: 0, date: '2026-11-20' }, { id: 'd', side: 'div', market: 'BR', ticker: 'ALFA3', qty: 1, price: 30, date: '2026-11-25' },
      { id: 'v', side: 'buy', market: 'US', ticker: 'VT', qty: 2, price: 100, fx: 5, taxa: 0, date: '2026-11-04' }];
    localStorage.setItem('minha-carteira-v1', JSON.stringify({ keys: {}, pend: [], trades: T, fx: { rate: 5.5, src: 'manual' }, quotes: { ALFA3: { price: 11, prev: 10.8, at: Date.now(), src: 'auto' }, VT: { price: 110, prev: 109, at: Date.now(), src: 'auto' } } })) });
  await p.goto(APP); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(400);
  await p.evaluate(() => { showTab('desempenho'); LUV = 'res'; render() }); await p.waitForTimeout(200);
  const r = await p.evaluate(() => ({ tabs: [...document.querySelectorAll('#perftab [data-luv]')].map(x => x.textContent), tiles: [...document.querySelectorAll('#perftab .lut .lut-t')].map(x => x.textContent), w: document.documentElement.scrollWidth }));
  ok('L1 cinco abas e o Resumo com 8 quadrinhos', r.tabs.join() === 'Resumo,Origem,Por ativo,No tempo,Vender hoje' && r.tiles.length === 8 && /Lucro total/.test(r.tiles[0]) && r.w <= 360, r);
  const o = await p.evaluate(() => { document.querySelector('[data-luv="ori"]').click(); var t = document.getElementById('perftab').innerText; document.querySelector('[data-luenc]').click(); return [/De onde veio cada real/.test(t), /Resultado das vendas/.test(t), !!document.querySelector('#perftab details[data-g="enc"][open]')] });
  ok('L2 Origem: de onde veio cada real, com "Resultado das vendas" que abre o detalhe venda por venda', o.join() === 'true,true,true', o);
  const a = await p.evaluate(() => { LUV = 'atv'; render(); var R = compute(), l = luAtivos(R); return { soma: +l.reduce((s, x) => s + x.g, 0).toFixed(2), gain: +R.tot.gain.toFixed(2), tks: l.map(x => x.tk + ':' + x.g.toFixed(2)), rows: document.querySelectorAll('#perftab .lua').length } });
  ok('L3 Por ativo soma o lucro total (BETA3 vendida +200, ALFA3 com taxa e provento, VT com dólar)', Math.abs(a.soma - a.gain) < 0.01 && a.tks.includes('BETA3:200.00') && a.tks.includes('ALFA3:129.00') && a.rows === 3, a);
  const t = await p.evaluate(() => { LUV = 'tmp'; MD.d = MD.d || {}; var h = [], d0 = Math.floor(Date.parse('2026-11-02T12:00:00Z') / 864e5); for (var d = d0; d <= d0 + 37; d++)h.push([d, 10 + (d - d0) * 0.02]); MD.d.hist = { ALFA3: { d: h }, BETA3: { d: h.map(x => [x[0], 20 + (x[0] - d0) * 0.1]) }, VT: { d: h.map(x => [x[0], 100 + (x[0] - d0) * 0.3]) } }; render(); return [document.querySelectorAll('#perftab .lub').length, [...document.querySelectorAll('#perftab .pdmr span')].map(x => x.textContent).join('|')] });
  ok('L4 No tempo: barras dos meses e cada ano', t[0] === 2 && /nov\/26/.test(t[1]) && /dez\/26/.test(t[1]) && /2026/.test(t[1]), t);
  const v = await p.evaluate(() => { LUV = 'ven'; render(); return /Se vendesse tudo hoje/.test(document.getElementById('perftab').innerText) });
  ok('L5 Vender hoje: a conta completa de antes', v, v);
  const s = await p.evaluate(() => { LUV = 'res'; render(); var m = document.querySelector('#perftab .lupg'), r = m.getBoundingClientRect(), T = (x) => new Touch({ identifier: 1, target: m, clientX: x, clientY: r.top + 30 }); m.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [T(300)], changedTouches: [T(300)] })); m.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [T(80)] })); var a = LUV; m = document.querySelector('#perftab .lupg'); m.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [T(80)], changedTouches: [T(80)] })); m.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [T(300)] })); return [a, LUV] });
  ok('L6 arrastar para a esquerda vai para Origem; para a direita volta ao Resumo', s.join() === 'ori,res', s);
  ok('sem erro de JavaScript', er.length === 0, er);
  await b.close(); if (f) { console.log('✗ ' + f + ' falha(s)'); process.exit(1) } console.log('✓ Lucro em abas: tudo certo') })();
