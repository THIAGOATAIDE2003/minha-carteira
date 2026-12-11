/* Mercado novo (1.136.0, js/mercado-novo.js): Destaques (lista própria editável, 1º grande), "O que acompanho" (grupos coloridos, filtros,
   na carteira, recolher), "Subindo/Caindo mais", 6 atalhos de "Mais do mercado" com a barra "‹ Mercado" (Voltar do Android volta para a
   tela principal; pelo sino a barra não vira camada), busca de índices na tela principal. Uso: node tests/mercado-novo.js */
const { chromium } = require('playwright'); const path = require('path');
const fs = require('fs'), ROOT = path.join(__dirname, '..'), APP = 'http://aporte.test/index.html',/* servido por http (rota falsa): no file:// o Chromium às vezes perdia o localStorage no reload (M14 instável) */ NOW = '2026-12-09T13:00:00-03:00';
(async () => { const b = await chromium.launch(); let f = 0; const ok = (m, c, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  const p = await b.newPage({ viewport: { width: 360, height: 692 } }), er = []; p.on('pageerror', e => er.push(e.message));
  await p.clock.setFixedTime(new Date(NOW)); await p.route('**/*', r => { const u = new URL(r.request().url()); if (u.host !== 'aporte.test') return r.abort(); const f = path.join(ROOT, decodeURIComponent(u.pathname)); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: '' });
    const ct = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' }[path.extname(f)] || 'application/octet-stream'; return r.fulfill({ status: 200, contentType: ct + '; charset=utf-8', body: fs.readFileSync(f) }); });
  await p.addInitScript(() => { window.__APORTE_TESTE__ = true; if (localStorage.getItem('__t')) return; localStorage.clear(); localStorage.setItem('__t', '1');
    const n = Date.parse('2026-12-09T12:55:00-03:00');
    localStorage.setItem('minha-carteira-v1', JSON.stringify({ keys: {}, pend: [], fx: { rate: 5.6, src: 'manual' }, watch: ['ALFA3', 'IVVB11', 'AAPL'],
      trades: [{ id: 'a', side: 'buy', market: 'BR', ticker: 'ALFA3', qty: 10, price: 10, fees: 0, date: '2026-01-05' }],
      quotes: { ALFA3: { price: 10.5, prev: 10, at: n, src: 'auto' }, AAPL: { price: 198, prev: 200, at: n, src: 'auto' }, IVVB11: { price: 400, prev: 400, at: n, src: 'auto' } } })) });
  await p.goto(APP); await p.waitForFunction(() => window.__aporte, null, { timeout: 15000 }); await p.waitForTimeout(500);
  await p.evaluate(() => { var d = [], t = Math.floor(Date.now() / 864e5) - 40; for (var i = 0; i < 40; i++)d.push([t + i, 100 + i]);
    MD.d = Object.assign(MD.d || {}, { idx: { ibov: { d: d, w: d, last: 140, prev: 139, name: 'IBOVESPA', cur: 'BRL', sym: '^BVSP' }, btc: { d: d.slice().reverse().map((r, i) => [d[i][0], r[1]]) } }, fund: { cols: ['cot', 'pl'], d: { ALFA3: [10.5, 8] } }, hist: { ALFA3: { d: d } } });
    showTab('mercado'); renderMkt() }); await p.waitForTimeout(300);
  const st = () => p.evaluate(() => { const m = document.getElementById('mkbody'), q = s => [...m.querySelectorAll(s)];
    return { h2: q('h2').map(x => x.textContent.trim()), big: (m.querySelector('.mkc.big small') || {}).textContent || '', cards: q('.mkc').map(x => x.getAttribute('data-idxo')),
      grp: q('.pnl .pnh').map(x => x.textContent.replace(/[\s›⌃]+/g, ' ').trim()), rows: q('.pni').map(x => x.querySelector('b').textContent.trim() + (x.querySelector('.pncar') ? ' na carteira' : '')), fl: q('.mkfl button').map(x => x.textContent + (x.getAttribute('aria-pressed') === 'true' ? '*' : '')),
      mv: q('.mkm').map(x => x.innerText.replace(/\s+/g, ' ').trim()), mais: q('.mkmais [data-mkgo] .atn').map(x => x.textContent), ph: (document.getElementById('mk-q') || {}).placeholder,
      bar: !document.getElementById('mkvb').hidden, bar2: !document.getElementById('mkvb2').hidden, tit: document.getElementById('mkvt').textContent, mkv: MKV, tab: CURT, txt: m.innerText, w: document.documentElement.scrollWidth } });
  let e = await st();
  ok('M1 tela principal (Acompanhar): busca, Destaques, O que acompanho; "Mais do mercado" saiu (1.142.1, está no Analisar)', /ação, ETF, índice ou moeda/.test(e.ph) && ['Destaques', 'O que acompanho'].every(x => e.h2.indexOf(x) >= 0) && e.h2.indexOf('Mais do mercado') < 0, [e.ph, e.h2]);
  ok('M2 destaques padrão: Ibovespa grande + Dólar, S&P 500, Bitcoin deslizando', e.cards.join() === 'ibov,usd,SPY,btc' && /Ibovespa · hoje/.test(e.big), [e.cards, e.big]);
  ok('M3 (1.144.0) painéis na ordem: Brasil, Exterior, Índices, Moedas', e.grp[0] === '🇧🇷Brasil' && e.grp[1] === '🌎Exterior' && e.grp.some(g => /Índices/.test(g)) && e.grp.some(g => /Moedas/.test(g)), e.grp);
  ok('M4 "na carteira" só na que você tem', e.rows[0] === 'ALFA3 na carteira' && e.rows[1] === 'IVVB11' && e.rows[2] === 'AAPL', e.rows.slice(0, 3));
  ok('M5 Subindo mais (ALFA3) e Caindo mais (AAPL) na sua lista', e.mv.length === 2 && /^Subindo mais na sua lista ALFA3 \+5,00%$/.test(e.mv[0]) && /^Caindo mais AAPL −1,00%$/.test(e.mv[1]), e.mv);
  const m6 = await p.evaluate(() => { MKAN = 1; renderMkt(); const t = [...document.querySelectorAll('.mkal[data-mkgo] .ihn b')].map(x => x.textContent); MKAN = 0; renderMkt(); return t });
  ok('M6 seis atalhos (no Analisar)', m6.join() === 'Oportunidades,Ideias novas,Comparar,Ações por setor,Medo e ganância,Banco Central', m6);
  ok('M7 sem NaN, nada mais largo que a tela', !/NaN|undefined|Infinity/.test(e.txt) && e.w <= 360, [e.w]);
  await p.click('[data-mkf="acao"]'); e = await st(); ok('M8 filtro Ações: só o painel Brasil, só com a ação', e.grp.length === 1 && /Brasil/.test(e.grp[0]) && e.rows.join() === 'ALFA3 na carteira' && e.fl[1] === 'Ações*', [e.grp, e.rows, e.fl]);
  await p.click('[data-mkf="ixm"]'); e = await st(); ok('M9 filtro Índices e moedas: sem ações, ETFs e EUA', e.grp.length >= 2 && e.grp.every(g => !/Brasil|Exterior/.test(g)), e.grp);
  await p.click('[data-mkf="car"]'); e = await st(); ok('M10 filtro Na carteira: só o que você tem', e.rows.join() === 'ALFA3 na carteira', e.rows);
  await p.click('[data-mkf="all"]'); await p.click('[data-mked]'); const m11 = await p.evaluate(() => [document.querySelectorAll('#mkttab .mkr .mkx').length, document.querySelectorAll('#mkttab .pnl').length]); await p.click('[data-mked]'); e = await st();
  ok('M11 Editar mostra a lista com ✕ para tirar; Pronto volta aos painéis', m11[0] >= 2 && m11[1] === 0 && e.grp.length >= 3, [m11, e.grp]);
  await p.click('[data-dsed]'); await p.click('[data-dsq="usd"]'); await p.click('[data-dsq="brent"]'); await p.click('[data-dsup="btc"]'); await p.click('[data-dsed]'); e = await st();
  ok('M12 editar destaques: tira Dólar, põe Petróleo, sobe Bitcoin', e.cards.join() === 'ibov,btc,SPY,brent', e.cards);
  await p.click('[data-dsed]'); await p.click('[data-dsup="btc"]'); await p.click('[data-dsed]'); e = await st(); ok('M13 o 1º vira o cartão grande', e.cards[0] === 'btc' && /Bitcoin · hoje/.test(e.big), [e.cards, e.big]);
  await p.reload(); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(400); await p.evaluate(() => { showTab('mercado'); renderMkt() }); e = await st();
  ok('M14 destaques, grupo e filtro lembrados depois de reabrir', e.cards.join() === 'btc,ibov,SPY,brent', e.cards);
  const T = { opp: 'Oportunidades', gar: 'Ideias novas', cmp: 'Comparar', rank: 'Ações', fg: 'Medo e ganância', bc: 'Banco Central' };
  await p.evaluate(() => { MKAN = 1; renderMkt() });/* 1.142.1: os atalhos ficam no Analisar */
  for (const k of Object.keys(T)) { await p.click('[data-mkgo="' + k + '"]'); await p.waitForTimeout(200); e = await st();
    ok('M15 atalho ' + T[k] + ': abre com "‹ Mercado ' + T[k] + '"', e.bar && e.tit === T[k] && e.mkv !== 'home' && e.h2.indexOf('Destaques') < 0, [e.bar, e.tit, e.mkv]);
    await p.click('#mkvb [data-mkback]'); await p.waitForTimeout(150); e = await st(); if (!(e.mkv === 'home' && !e.bar)) ok('M16 ‹ Mercado volta', false, e) }
  ok('M16 "‹ Mercado" volta para a tela principal (6 vezes)', e.mkv === 'home' && !e.bar, e);
  await p.click('[data-mkgo="bc"]'); await p.waitForTimeout(300); await p.goBack(); await p.waitForTimeout(600); e = await st();
  ok('M17 Voltar do Android na tela de detalhe: volta para a tela principal do Mercado', e.mkv === 'home' && !e.bar && e.tab === 'mercado', [e.mkv, e.bar, e.tab]);
  await p.click('[data-mkgo="cmp"]'); await p.evaluate(() => showTab('resumo')); await p.waitForTimeout(150); await p.evaluate(() => { showTab('mercado'); renderMkt() }); e = await st();
  ok('M18 sair do Mercado e voltar abre a tela principal', e.mkv === 'home' && !e.bar, [e.mkv, e.bar]);
  await p.evaluate(() => { showTab('resumo'); avIdeias() }); await p.waitForTimeout(300); e = await st();
  ok('M19 pelo sino (Ideias): barra ‹ Mercado aparece, sem virar camada do Voltar', e.mkv === 'ana' && !e.bar && e.bar2 && /Ideias novas/.test(await p.evaluate(() => document.getElementById('mkvt2').textContent)), [e.mkv, e.bar, e.bar2]);
  await p.click('#mkvb2 [data-mkback]'); e = await st(); ok('M20 e o ‹ Mercado dela volta para a tela principal', e.mkv === 'home' && !e.bar2, [e.mkv, e.bar2]);
  await p.fill('#mk-q', 'euro'); await p.waitForTimeout(200); ok('M21 busca na tela principal acha índices e moedas', await p.evaluate(() => /Euro/.test(document.getElementById('mk-res').textContent) && !!document.querySelector('#mk-res [data-idxt="eur"]')), 0);
  const an = await p.evaluate(() => { showTab('mercado'); MKV = 'home'; MKAN = 0; renderMkt(); var tg = document.querySelector('#mkttab .mktg'), sq = document.querySelector('#mkttab .srch'), o = { home0: !document.querySelector('#mkttab .mkmais') && !!document.getElementById('mk-q') && !!(tg && sq && (tg.compareDocumentPosition(sq) & 4)), bar: document.querySelectorAll('#mkttab [data-mkan]').length };
    document.querySelector('[data-mkan="1"]').click(); o.n = document.querySelectorAll('#mkttab .mkal').length; o.busca = !document.getElementById('mk-q'); o.semLista = !document.querySelector('#mkttab .mkmais');
    document.querySelector('.mkal[data-mkgo="cmp"]').click(); o.det = MKV; document.querySelector('[data-mkback]').click(); o.volta = [MKV, MKAN, document.querySelectorAll('#mkttab .mkal').length].join();
    showTab('resumo'); showTab('mercado'); o.reabre = MKAN; return o });
  ok('M30 (1.142.1) chave no topo; Acompanhar com a busca e sem "Mais do mercado"; Analisar só com os 6 atalhos (sem busca); voltar fica no Analisar; reabrir o Mercado volta ao Acompanhar', an.home0 && an.bar === 2 && an.n === 6 && an.busca && an.semLista && an.det === 'ana' && an.volta === 'home,1,6' && an.reabre === 0, an);
  ok('sem erro de JavaScript', er.length === 0, er);
  await b.close(); if (f) { console.log('✗ ' + f + ' falha(s)'); process.exit(1) } console.log('✓ Mercado novo: tudo certo') })();
