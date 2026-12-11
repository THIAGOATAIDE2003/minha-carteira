/* Página da ação nova (1.132.0, js/acao-nova.js): topo com nome, setor e "N classes ⓘ", classes coloridas (ON/PN/Unit), pílula de variação,
   períodos 1D 5D 1M 6M 1A + "Mais", faixa Hoje/Topo/Fundo, 6 atalhos que abrem a tela de detalhe com a barra "‹ TICKER" (Voltar do Android fecha só ela),
   ação dos EUA sem Resultados, índice continua na página antiga, nada de NaN e nada mais largo que a tela. Uso: node tests/acao-nova.js */
const { chromium } = require('playwright'); const path = require('path');
const APP = 'file://' + path.join(__dirname, '..', 'index.html'), NOW = '2026-12-08T15:00:00Z';
(async () => { const b = await chromium.launch(); let f = 0; const ok = (m, c, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  const p = await b.newPage({ viewport: { width: 360, height: 692 } }), er = []; p.on('pageerror', e => er.push(e.message));
  await p.clock.setFixedTime(new Date(NOW)); await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.addInitScript(() => { window.__APORTE_TESTE__ = true; if (!sessionStorage.getItem('ok')) { localStorage.clear(); localStorage.setItem('minha-carteira-v1', JSON.stringify({ keys: {}, pend: [], fx: { rate: 5.7, src: 'manual' }, quotes: {}, trades: [] })); sessionStorage.setItem('ok', '1') } });
  await p.goto(APP); await p.waitForFunction(() => window.__aporte, null, { timeout: 15000 }); await p.waitForTimeout(400);
  await p.evaluate(() => { var d = [], t = Math.floor(Date.now() / 864e5) - 300, v = 30; for (var i = 0; i < 300; i++) { v += Math.sin(i / 9) * .6 + .12; d.push([t + i, +v.toFixed(2)]) }
    var q = []; for (var y = 2024; y <= 2026; y++) for (var k = 1; k <= 4; k++) if (y < 2026 || k < 3) { var L = 10 + k + (y - 2024) * 2; q.push([y, k, 100 + k, L, L + 10, -6, -4]); }/* lucro = EBIT + financeiro + IR (balanço coerente) */
    var h = function (n) { return { d: d, w: d, last: d[299][1], name: n, cur: 'BRL', div: [] } };
    MD.d = { hist: { ABCD3: h('Abcd SA'), ABCD4: h('Abcd SA'), ABCD11: h('Abcd SA'), ZZUS: { d: d, w: d, last: d[299][1], name: 'Zz Corp', cur: 'USD', div: [] } }, idx: {}, at: Date.now(),
      fund: { cols: ['cot', 'pl', 'pvp', 'dy', 'roe', 'liq2m'], d: { ABCD3: [30, 10, 1.2, 5, 15, 5e6], ABCD4: [29, 10, 1.2, 6, 15, 9e7], ABCD11: [88, 10, 1.2, 5.5, 15, 2e7] } },
      cvm: { nomes: { ABCD3: 'ABCD SA', ABCD4: 'ABCD SA', ABCD11: 'ABCD SA' }, q: { ABCD4: q } }, res: { at: 1, acoes: { ABCD4: { news: [{ t: 'Abcd lucra', s: 'Jornal', d: '2026-12-08', l: 'https://x.com' }, { t: 'Abcd 2', s: 'J', d: '2026-12-05', l: 'https://x.com' }] } } },
      sobre: { v: 1, e: { 1: { a: 'Faz coisas.', f: 2000, c: 'privado', s: 'x', w: 'abcd.com.br', m: 'São Paulo', u: 'SP', g: 'Novo Mercado', un: '1 ON E 2 PN', fu: [0, 10, 0, 850, 100, 40], ac: [['União Federal', 29, 50.3, 1], ['Fundo Grande', 5.6, 5, 0], ['Demais acionistas (na bolsa)', 65.4, 44.7, 0]] } }, t: { ABCD4: '1' } }, risk: { v: 1, at: new Date().toISOString(), ac: {}, fatos: {}, dir: {}, pol: {} } };
    window.stkLoad = function () { STK.d = mdStk(STK.tk, STK.rng) || STK.d; if (STK.d) { STK.d.k = STK.d.k || {}; STK.d.k.hi = 40.5; STK.d.k.lo = 25.2; STK.d.mods = 1 } stkRender() } });
  const est = () => p.evaluate(() => { const b = document.getElementById('stk-b'), q = s => b.querySelectorAll(s).length; return { aberto: !document.getElementById('stk').hidden, det: !document.getElementById('stkvb').hidden, tit: document.getElementById('skvt').textContent, tk: document.getElementById('stk-h').textContent,
    skp: q('.skp'), pill: (b.querySelector('.skpl') || {}).textContent, at: [...b.querySelectorAll('.ski')].map(x => x.getAttribute('data-skv') + '=' + x.querySelector('.atvv').textContent), sib: [...b.querySelectorAll('.sksi')].map(x => x.className.replace('sksi ', '') + ':' + x.querySelector('b').textContent),
    rng: [...b.querySelectorAll('.rng button')].map(x => x.textContent.trim()), fx: [...b.querySelectorAll('.skfr')].map(x => x.querySelector('span').textContent.trim() + ' ' + x.querySelector('b').textContent.trim()), cls: (b.querySelector('.skn .bal') || { getAttribute: () => '' }).getAttribute('data-bal'),
    txt: b.innerText, larg: document.documentElement.scrollWidth, star: q('.skst'), gdl: q('.gdl'), sob: b.innerText.indexOf('Sobre a empresa') >= 0 } });
  await p.evaluate(() => stkOpen('ABCD4')); await p.waitForTimeout(700); let e = await est();
  ok('A1 topo: nome, "3 classes ⓘ" com ON, PN e Unit explicados e a mais negociada', e.skp === 1 && /ABCD3 \(ON\): vota/.test(e.cls) && /ABCD4 \(PN\): não vota/.test(e.cls) && /ABCD11 \(Unit\): um pacote/.test(e.cls) && /mais negociada é a ABCD4/.test(e.cls) && /Abcd/.test(e.txt), e.cls);
  ok('A2 classes coloridas por tipo, a aberta marcada', e.sib.join() === 'skon:ABCD3,skpn on:ABCD4,skun:ABCD11', e.sib);
  ok('A3 períodos: 1D 5D 1M 6M YTD + Mais', e.rng.join() === '1D,5D,1M,6M,YTD,Mais', e.rng);
  ok('A4 faixa: Topo do ano e Fundo do ano', e.fx.some(x => x === 'Topo do ano 40,50') && e.fx.some(x => x === 'Fundo do ano 25,20'), e.fx);
  ok('A5 seis atalhos com números (nota, preço justo, DY, P/L, resultados, notícias)', e.at.length === 6 && /^res=\d+,\d$/.test(e.at[0]) && /^div=DY 6%$/.test(e.at[2]) && /^ind=P\/L 10/.test(e.at[3]) && /^tri=[+−]\d+%$/.test(e.at[4]) && e.at[5] === 'news=1 hoje', e.at);
  ok('A6 sem NaN/undefined, Sobre a empresa na página, nada mais largo que a tela', !/NaN|undefined|Infinity/.test(e.txt) && e.sob && e.larg <= 360, [e.larg]);
  ok('A7 estrela para acompanhar (ação fora da carteira)', e.star === 1, e.star);
  await p.click('[data-skm]'); e = await est(); ok('A8 períodos igual ao Google: 1D 5D 1M 6M YTD + "Mais" com 1A, 5A, Máx (sem Anual)', e.rng.join() === '1D,5D,1M,6M,YTD,Mais,1A,5A,Máx', e.rng);
  await p.click('[data-rng="5y"]'); await p.waitForTimeout(400); e = await est(); ok('A9 escolher 5A mantém a linha aberta', e.rng.indexOf('5A') > 0, e.rng);
  for (const k of ['res', 'val', 'div', 'ind', 'tri', 'news']) {
    await p.click('[data-skv="' + k + '"]'); await p.waitForTimeout(300); e = await est();
    const nome = { res: 'Nota', val: 'Preço justo', div: 'Dividendos', ind: 'Indicadores', tri: 'Resultados', news: 'Notícias' }[k];
    ok('A10 atalho ' + nome + ': abre a tela com "‹ ABCD4 ' + nome + '", sem gráfico, com conteúdo', e.det && e.tit === nome && e.skp === 0 && e.txt.length > 30 && !/NaN|undefined/.test(e.txt), [e.det, e.tit, e.txt.slice(0, 80)]);
    if (k === 'res') ok('A11 a Tese fica dentro de Nota', /Escrever minha tese|Sua tese|tese/i.test(e.txt), e.txt.slice(-200));
    await p.click('#stkvb [data-skv="0"]'); await p.waitForTimeout(250); e = await est(); if (!(e.aberto && !e.det && e.skp === 1)) ok('A12 "‹ ABCD4" volta para a página', false, e);
  }
  ok('A12 "‹ ABCD4" volta para a página (6 vezes)', e.aberto && !e.det && e.skp === 1, e);
  await p.click('[data-skv="val"]'); await p.waitForTimeout(400); await p.goBack(); await p.waitForTimeout(700); e = await est();
  ok('A13 Voltar do Android na tela de detalhe: volta para a página, que continua aberta', e.aberto && !e.det && e.skp === 1, e);
  await p.click('[data-skv="div"]'); await p.waitForTimeout(300); await p.evaluate(() => stkClose()); await p.waitForTimeout(500); e = await est();
  ok('A14 fechar no ✕ com a tela de detalhe aberta fecha tudo', !e.aberto && !e.det, e);
  await p.evaluate(() => stkOpen('ABCD4')); await p.waitForTimeout(500); e = await est(); ok('A15 reabrir começa na página principal', e.aberto && !e.det && e.skp === 1, e);
  await p.click('.sksi[data-stk="ABCD11"]'); await p.waitForTimeout(500); e = await est(); ok('A16 tocar numa classe abre ela', e.tk === 'ABCD11' && e.sib.join() === 'skon:ABCD3,skpn:ABCD4,skun on:ABCD11', [e.tk, e.sib]);
  await p.click('.skst'); await p.waitForTimeout(200); const w = await p.evaluate(() => wlist().indexOf('ABCD11') >= 0); e = await est(); ok('A17 estrela adiciona à lista de acompanhar', w && /on/.test(await p.evaluate(() => document.querySelector('.skst').className)), w);
  await p.evaluate(() => { stkClose(); stkOpen('ZZUS') }); await p.waitForTimeout(500); e = await est();
  ok('A18 ação dos EUA: 5 atalhos (sem Resultados), sem classes', e.at.length === 5 && e.at.every(x => !/^tri/.test(x)) && e.sib.length === 0 && !/NaN|undefined/.test(e.txt), e.at);
  await p.evaluate(() => { stkClose(); MD.d.idx.ibov = { d: [[20700, 120000], [20790, 125000]], w: [[20790, 125000]], name: 'IBOVESPA', cur: 'BRL', last: 125000, sym: '^BVSP' }; try { idxOpen('ibov') } catch (x) { } }); await p.waitForTimeout(500); e = await est();
  ok('A19 página de índice continua a antiga (sem atalhos da ação)', e.at.length === 0 && e.skp === 0, [e.at, e.skp]);
  await p.evaluate(() => { stkClose(); stkOpen('ABCD4') }); await p.waitForTimeout(500);
  const so = await p.evaluate(() => { const s = document.querySelector('#stk-b .sksob'); if (!s) return null; const h = [...s.querySelectorAll('.skh')].map(x => x.textContent.trim());
    return { h: h, leg: [...s.querySelectorAll('.skleg li')].map(x => x.textContent.replace(/\s+/g, ' ').trim()), ols: [...s.querySelectorAll('.skol')].map(o => o.children.length), bals: s.querySelectorAll('.skol .bal').length, links: [...s.querySelectorAll('.skln')].map(a => a.getAttribute('href')), txt: s.innerText } });
  ok('A20 Sobre: O que faz, Para onde vai cada R$ 100, Onde atua, Para estudar e Ficha', so && /^O que faz/.test(so.h[0]) && so.h.some(x => /^Para onde vai cada R\$ 100/.test(x)) && so.h.some(x => /^Onde atua/.test(x)) && so.h.indexOf('Para estudar') >= 0 && so.h.indexOf('Ficha') >= 0, so && so.h);
  const soma = so ? so.leg.reduce((t, x) => t + (+((x.match(/R\$ (\d+)/) || [])[1] || 0)), 0) : 0;
  ok('A21 R$ 100: custos, juros, impostos e lucro somam 100 (balanço da CVM, 4 trimestres)', so && so.leg.length === 4 && soma >= 99 && soma <= 101 && /sobram de lucro/.test(so.leg[3]), so && so.leg);
  ok('A22 listas com no máximo 5 itens, cada um com ⓘ; links de estudo só http(s)', so && so.ols.every(n => n >= 1 && n <= 5) && so.bals === so.ols.reduce((a, b) => a + b, 0) && so.links.length >= 2 && so.links.every(u => /^https:\/\//.test(u)), so && [so.ols, so.bals, so.links]);
  ok('A23 Ficha com a constituição e o controle do cadastro; sem NaN', so && /Constituída em\s*2000/.test(so.txt) && /privado/.test(so.txt) && !/NaN|undefined|Infinity/.test(so.txt), so && so.txt.slice(-300));
  const s3 = await p.evaluate(() => { const s = document.querySelector('#stk-b .sksob'), tx = s.innerText.replace(/\s+/g, ' '); return { fu: [...s.querySelectorAll('.skfu')].map(x => x.textContent.replace(/\s+/g, ' ').trim()), don: [...s.querySelectorAll('.skdon li')].map(x => x.textContent.replace(/\s+/g, ' ').trim()), tx: tx, cls: (document.querySelector('#stk-b .skn .bal') || { getAttribute: () => '' }).getAttribute('data-bal') } });
  ok('A24 Onde atua: funcionários por região em % (maior primeiro), total na Ficha', s3.fu.join() === 'Sudeste 85%,Sul 10%,Exterior 4%,Nordeste 1%' && /Funcionários\s*1\.000/.test(s3.tx), [s3.fu, s3.tx.slice(-400)]);
  ok('A25 Maiores donos com quem manda e % dos votos; governo dono aparece em Do que depende', s3.don.length === 3 && /^União Federal manda · 50,3% dos votos ?29,0%$/.test(s3.don[0]) && /Governo é o dono/.test(s3.tx), s3.don);
  ok('A26 Governança: Novo Mercado na Ficha e no forte', /Governança na B3\s*Novo Mercado/.test(s3.tx) && /Novo Mercado na B3/.test(s3.tx), s3.tx.slice(0, 600));
  ok('A27 ⓘ das classes diz a composição da unit', /ABCD11 \(Unit\): um pacote: 1 ON \+ 2 PN/.test(s3.cls), s3.cls);
  const sv = await p.evaluate(() => { var ag = Math.floor(Date.now() / 1000), q = {}; q[ySym('BPAC5')] = { p: 30, t: ag - 40 * 86400 }; q[ySym('BPAC3')] = { p: 20, t: ag - 3600 }; return [sibVivas(['VALE3', 'VALE5'], 'VALE3', {}).join(), sibVivas(['BPAC3', 'BPAC5', 'BPAC11'], 'BPAC11', q).join()] });
  ok('A20 classes que não existem mais somem: VALE5 (virou VALE3) e classe sem cotação há mais de 30 dias', sv.join('|') === 'VALE3|BPAC3,BPAC11', sv);
  ok('sem erro de JavaScript', er.length === 0, er);
  await b.close(); if (f) { console.log('✗ ' + f + ' falha(s)'); process.exit(1) } console.log('✓ Página da ação nova: tudo certo') })();
