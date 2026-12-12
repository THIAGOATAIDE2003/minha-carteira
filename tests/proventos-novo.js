/* Proventos novo (1.137.0, js/proventos-novo.js): total recebido com pílulas (Brasil em R$, VT em US$ e, ao tocar, em R$ pelo dólar de hoje),
   6 atalhos no lugar do carrossel (mesmos números), "Próximos pagamentos", títulos novos, rendimento sobre o custo em pílula, 👁 esconde os valores.
   Uso: node tests/proventos-novo.js */
const { chromium } = require('playwright'); const path = require('path');
const APP = 'file://' + path.join(__dirname, '..', 'index.html'), NOW = '2026-12-09T15:00:00-03:00';
(async () => { const b = await chromium.launch(); let f = 0; const ok = (m, c, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  const p = await b.newPage({ viewport: { width: 360, height: 692 } }), er = []; p.on('pageerror', e => er.push(e.message));
  await p.clock.setFixedTime(new Date(NOW)); await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.addInitScript(() => { window.__APORTE_TESTE__ = true; if (sessionStorage.getItem('ok')) return; sessionStorage.setItem('ok', '1'); localStorage.clear();
    const T = [{ id: 'a', side: 'buy', market: 'BR', ticker: 'ALFA3', qty: 100, price: 10, fees: 0, date: '2026-01-05' }, { id: 'v', side: 'buy', market: 'US', ticker: 'VT', qty: 10, price: 100, fx: 5, fees: 0, date: '2026-03-01' },
      { id: 'd1', side: 'div', market: 'BR', ticker: 'ALFA3', qty: 1, price: 40, date: '2026-06-10', tipo: 'JCP' }, { id: 'd2', side: 'div', market: 'BR', ticker: 'ALFA3', qty: 1, price: 12, date: '2026-12-02', tipo: 'Dividendo' },
      { id: 'u1', side: 'div', market: 'US', ticker: 'VT', qty: 1, price: 2, fx: 5, date: '2026-06-20', tipo: 'Dividendo' }, { id: 'u2', side: 'div', market: 'US', ticker: 'VT', qty: 1, price: 3, fx: 5.4, date: '2026-09-20', tipo: 'Dividendo' },
      { id: 'f1', side: 'div', market: 'BR', ticker: 'ALFA3', qty: 1, price: 7, date: '2026-12-20', tipo: 'JCP' }, { id: 'f2', side: 'div', market: 'BR', ticker: 'ALFA3', qty: 1, price: 9, date: '2027-02-10', tipo: 'Dividendo' }];
    localStorage.setItem('minha-carteira-v1', JSON.stringify({ keys: {}, pend: [], trades: T, fx: { rate: 6, src: 'manual' }, quotes: { ALFA3: { price: 11, prev: 11, at: Date.now(), src: 'auto' }, VT: { price: 110, prev: 110, at: Date.now(), src: 'auto' } } })) });
  await p.goto(APP); await p.waitForFunction(() => window.__aporte, null, { timeout: 15000 }); await p.waitForTimeout(600);
  await p.evaluate(() => { showTab('proventos'); render() }); await p.waitForTimeout(300);
  const st = () => p.evaluate(() => { const d = document.getElementById('divtab'), q = s => [...d.querySelectorAll(s)];
    return { pil: q('.pvtop .ipil').map(x => x.textContent.replace(/[\s\u00a0]+/g, ' ').trim()), tot: ((d.querySelector('.pvtop .ipv') || {}).textContent || '').replace(/\u00a0/g, ' '), tiles: q('.pvat .iti').map(x => x.innerText.replace(/\s+/g, ' ').trim()),
      prox: (d.querySelector('#pvprox') || { innerText: '' }).innerText.replace(/\s+/g, ' '), h2: q('h2').map(x => x.textContent.trim()), yc: q('.pvyc').map(x => x.className), blur: d.querySelector('.pvtop .ipv .pv') ? getComputedStyle(d.querySelector('.pvtop .ipv .pv')).filter : '',
      fx: compute().tot.fxNow, txt: d.innerText, w: document.documentElement.scrollWidth } });
  let e = await st();
  ok('P1 total recebido = Brasil 52 + VT 2×5 + 3×5,4 = R$ 78,20 (dólar do dia de cada pagamento)', e.tot === 'R$ 78,20', e.tot);
  ok('P2 pílulas: Brasil em R$, VT em US$ (o que caiu na conta), pagamentos', e.pil[0] === '🇧🇷 Brasil R$ 52,00' && e.pil[1] === '🇺🇸 VT US$ 5,00' && e.pil[2] === '4 pagamentos', e.pil);
  await p.click('[data-pvusd]'); e = await st();
  ok('P3 tocar no VT: R$ pelo dólar de hoje (US$ 5 × dólar de hoje)', e.pil[1] === '🇺🇸 VT ' + await p.evaluate(v => brl.format(5 * v).replace(/\u00a0/g, ' '), e.fx) + ' no dólar de hoje', [e.pil[1], e.fx]);
  await p.click('[data-pvusd]'); e = await st(); ok('P4 tocar de novo volta para US$', e.pil[1] === '🇺🇸 VT US$ 5,00', e.pil[1]);
  ok('P5 (1.165.0) cinco quadrados: Evolução, Histórico, A receber, Quanto rende, Meta de renda', e.tiles.length === 5 && /^Evolução R\$ [\d,]+ média por mês/.test(e.tiles[0]) && /^Histórico 4 pagamentos/.test(e.tiles[1]) && /^A receber R\$ 16,00 2 pagamentos/.test(e.tiles[2]) && /^Quanto rende [\d,]+% sobre o que pagou/.test(e.tiles[3]) && /^Meta de renda Definir/.test(e.tiles[4]), e.tiles);
  ok('P6 Próximos pagamentos em ordem de data', /^Próximos pagamentos 20\/12 .*ALFA3 JCP R\$ 7,00 10\/02 .*ALFA3 Dividendo R\$ 9,00/.test(e.prox), e.prox);
  const vw = {}; for (const v of ['evo', 'hist', 'rec', 'rende']) { await p.click('[data-pvgo="v:' + v + '"]'); await p.waitForTimeout(250); vw[v] = await p.evaluate(() => { const d = document.getElementById('divtab'); return { h2: [...d.querySelectorAll('h2')].map(x => x.textContent.trim()), bar: !document.getElementById('pvbar').hidden, tit: document.getElementById('pvtit').textContent, pk: [...d.querySelectorAll('.pvsum .pvk')].map(x => x.className), rec: d.querySelectorAll('rect[fill="var(--c2)"]').length, li: [...d.querySelectorAll('.pvr5')].map(x => x.innerText.replace(/\s+/g, ' ').trim()), yr: [...d.querySelectorAll('.pvyw')].map(x => x.innerText.replace(/\s+/g, ' ').trim()), yc: [...d.querySelectorAll('.pvyc')].map(x => x.className), txt: d.innerText.replace(/\s+/g, ' '), w: document.documentElement.scrollWidth } }); await p.click('#pvbar [data-pvv]'); await p.waitForTimeout(200) }
  ok('P7 (1.165.0) tela principal só com Próximos pagamentos; cada quadrado abre a sua tela com a barra de voltar; "Quem mais pagou" saiu', e.h2.join() === 'Próximos pagamentos' && vw.evo.bar && vw.evo.tit === 'Evolução' && vw.evo.h2[0].indexOf('Evolução de proventos') === 0 && vw.hist.h2[0].indexOf('Meus proventos') === 0 && vw.rende.h2[0].indexOf('Quanto cada ativo rende') === 0 && /Total a receber R\$ 16,00/.test(vw.rec.txt) && !Object.values(vw).some(v => v.h2.some(h => /Quem mais pagou/.test(h))) && Object.values(vw).every(v => v.w <= 360) && await p.evaluate(() => PVV === '' && document.getElementById('pvbar').hidden), vw);
  ok('P8 rendimento sobre o custo em pílula colorida', vw.rende.yc.length >= 1 && vw.rende.yc.every(c => /pvyc (ok|lo)/.test(c)), vw.rende.yc);
  ok('P9 sem NaN, nada mais largo que a tela', !/NaN|undefined|Infinity/.test(e.txt) && e.w <= 360, e.w);
  await p.click('#divtab [data-hidev]'); e = await st(); ok('P10 👁 esconde os valores de Proventos', /blur/.test(e.blur), e.blur); await p.click('#divtab [data-hidev]');
  ok('P11 (1.165.0) Histórico abre a lista Meus proventos', vw.hist.bar && vw.hist.tit === 'Histórico' && vw.hist.li.length >= 1, vw.hist.tit);
  await p.click('.pvi-meta'); await p.waitForTimeout(400); ok('P12 Meta de renda leva para as Metas do Início', await p.evaluate(() => CURT === 'resumo'), 0);
  await p.evaluate(() => { showTab('proventos'); render() }); await p.waitForTimeout(200);
  const b2 = { pk: vw.evo.pk, rec: vw.evo.rec, li: vw.hist.li, yr: vw.rende.yr };
  ok('P13 Evolução: a receber em amarelo e os dois totais em quadrinhos coloridos', b2.rec >= 1 && b2.pk.join() === 'pvk ok,pvk up', b2);
  ok('P14 Meus proventos: data em pílula, tipo e conta, valor e status ("a receber")', b2.li.length >= 1 && /^\d\d\/\d\d(\/\d\d)? (AL )?ALFA3 (JCP|Dividendo)( · .*)? R\$ [\d,]+ a receber$/.test(b2.li[0]), b2.li);
  ok('P15 Quanto cada ativo rende: linhas com pílula e "Carteira toda" no fim', b2.yr.length >= 2 && /^(AL )?ALFA3 recebeu R\$ [\d,]+ · /.test(b2.yr[0]) && /^Carteira toda/.test(b2.yr[b2.yr.length - 1]), b2.yr);
  const p16 = await p.evaluate(() => { DV.br = [{ tk: 'ALFA3', tipo: 'Dividendo', dc: '2026-11-25', pay: '2026-12-02', val: 12, q: 100, r: 0.12 }, { tk: 'ALFA3', tipo: 'JCP', dc: '2026-12-30', pay: '2027-03-01', val: 5, q: 100, r: 0.05 }]; mergeUp(); return DV.up.map(u => u.pay) });
  ok('P16 (1.144.2) anúncio antigo já pago e lançado não volta como "a receber"; o futuro fica', p16.indexOf('2026-12-02') < 0 && p16.indexOf('2027-03-01') >= 0, p16);
  ok('sem erro de JavaScript', er.length === 0, er);
  await b.close(); if (f) { console.log('✗ ' + f + ' falha(s)'); process.exit(1) } console.log('✓ Proventos novo: tudo certo') })();
