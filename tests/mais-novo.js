/* Carteira › Imposto e Mais só com ajustes (1.138.0, js/mais-novo.js): o Imposto abre dentro da Carteira (atalho, #imposto, barra ‹ Ativos),
   cartão do mês com cor (verde/amarelo/vermelho), 4 quadrinhos, mês a mês em linhas, declaração fechada numa linha;
   o Mais abre na lista dos ajustes (perfil + 5 linhas), cada linha abre a seção e "‹ Ajustes" volta. Uso: node tests/mais-novo.js */
const { chromium } = require('playwright'); const path = require('path');
const APP = 'file://' + path.join(__dirname, '..', 'index.html'), NOW = '2026-12-09T15:00:00-03:00';
(async () => { const b = await chromium.launch(); let f = 0; const ok = (m, c, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  const p = await b.newPage({ viewport: { width: 360, height: 692 } }), er = []; p.on('pageerror', e => er.push(e.message));
  await p.clock.setFixedTime(new Date(NOW)); await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.addInitScript(() => { window.__APORTE_TESTE__ = true; if (sessionStorage.getItem('ok')) return; sessionStorage.setItem('ok', '1'); localStorage.clear();
    const T = [{ id: 'a', side: 'buy', market: 'BR', ticker: 'ALFA3', qty: 2000, price: 10, fees: 0, date: '2026-01-05' }, { id: 'f', side: 'buy', market: 'BR', ticker: 'HGLG11', qty: 100, price: 100, fees: 0, date: '2026-02-01' },
      { id: 's1', side: 'sell', market: 'BR', ticker: 'ALFA3', qty: 1500, price: 12, fees: 0, date: '2026-11-10' }, { id: 's2', side: 'sell', market: 'BR', ticker: 'HGLG11', qty: 100, price: 110, fees: 0, date: '2026-10-05' },
      { id: 's3', side: 'sell', market: 'BR', ticker: 'ALFA3', qty: 500, price: 11, fees: 0, date: '2026-12-03' }];
    localStorage.setItem('minha-carteira-v1', JSON.stringify({ keys: {}, pend: [], trades: T, fx: { rate: 6, src: 'manual' }, quotes: { ALFA3: { price: 11, prev: 11, at: Date.now(), src: 'auto' } } })) });
  await p.goto(APP); await p.waitForFunction(() => window.__aporte, null, { timeout: 15000 }); await p.waitForTimeout(600);
  const tx = s => (s || '').replace(/[\s ]+/g, ' ').trim();
  /* Imposto pela Carteira */
  await p.evaluate(() => { document.querySelector('.tabs [data-go=ativos]').click() }); await p.waitForTimeout(300);
  await p.evaluate(() => { document.querySelector('[data-atl="imposto"]').click() }); await p.waitForTimeout(400);
  const a = await p.evaluate(() => { const ir = document.getElementById('irtab'); return { curt: CURT, carv: CARV, vis: !ir.hidden && ir.offsetParent !== null, bar: !document.getElementById('cvbar').hidden, tit: (document.getElementById('cvtit') || {}).textContent, hash: location.hash,
    top: (ir.querySelector('.irtop') || {}).className, val: (ir.querySelector('.irtop .ipv') || {}).textContent, pil: [...ir.querySelectorAll('.irtop .ipil')].map(x => x.textContent),
    tiles: [...ir.querySelectorAll('.ir4 .iti')].map(x => x.innerText), meses: [...ir.querySelectorAll('.irm')].map(x => x.innerText), dec: !!document.getElementById('irdec') && !document.getElementById('irdec').open, mais: !!document.getElementById('maisseg'), w: document.documentElement.scrollWidth } });
  ok('C1 atalho Imposto abre dentro da Carteira, com a barra "‹ Ativos · Imposto"', a.curt === 'ativos' && a.carv === 'ir' && a.vis && a.bar && a.tit === 'Imposto' && a.hash === '#imposto', a);
  ok('C2 cartão do mês: dezembro R$ 5.500,00, verde e "isento"', /ir-g/.test(a.top) && tx(a.val) === 'R$ 5.500,00' && tx(a.pil[0]) === 'isento', a);
  ok('C3 4 quadrinhos: DARF R$ 199,45 do FII (200 − IRRF 0,005% de 11.000 = 0,55), próximo DARF 30/11/2026, prejuízos', a.tiles.length === 4 && /DARF a pagar R\$ 199,45 1 guia/.test(tx(a.tiles[0])) && /Próximo DARF 30\/11\/2026/.test(tx(a.tiles[1])) && /Prejuízo ações/.test(tx(a.tiles[2])) && /Prejuízo FIIs/.test(tx(a.tiles[3])), a.tiles);
  ok('C4 mês a mês em linhas com pílula (dez isento? sem lucro; nov Isento; out DARF)', a.meses.length >= 4 && a.meses.some(x => /^nov\/26.*Isento$/.test(tx(x))) && a.meses.some(x => /^out\/26.*DARF R\$ 199,45/.test(tx(x))), a.meses);
  ok('C5 declaração anual fechada numa linha; o seletor Imposto/Ajustes do Mais saiu; sem rolar para o lado', a.dec && !a.mais && a.w <= 360, a);
  const c6 = await p.evaluate(() => { document.querySelector('#irdec summary').click(); const o1 = document.getElementById('irdec').open; const y = document.querySelector('#irdec [data-iry]'); if (y) y.click(); return [o1, document.getElementById('irdec').open, /Bens e Direitos/.test(document.getElementById('irdec').innerText)] });
  ok('C6 tocar abre a declaração; trocar o ano mantém aberta', c6.join() === 'true,true,true', c6);
  const c7 = await p.evaluate(() => { const D = { rows: [], pa: 0, pf: 0, warn: [] }, mn = m => 'Dezembro', z = { v: 0, g: 0 };
    return [16000, 25000].map(v => /ir-(\w)/.exec(irTopo(D, { acao: { v: v, g: 100 }, fii: z, venc: '2027-01-29' }, '2026-12', mn))[1]) });
  ok('C7 cor do cartão: amarelo de R$ 15 mil para cima, vermelho acima de R$ 20 mil', c7.join() === 'm,l', c7);
  await p.evaluate(() => { location.hash = 'imposto' }); await p.waitForTimeout(300);
  ok('C8 link antigo #imposto cai na Carteira › Imposto', await p.evaluate(() => CURT === 'ativos' && CARV === 'ir'), null);
  /* Mais = lista dos ajustes */
  await p.evaluate(() => { document.querySelector('.tabs [data-go=mais]').click() }); await p.waitForTimeout(300);
  const m = await p.evaluate(() => { const c = document.getElementById('ajcol'), vis = s => [...c.querySelectorAll(s)].filter(e => e.offsetParent !== null);
    return { ajv: AJV, rows: [...document.querySelectorAll('#ajseg .ajr')].map(x => x.getAttribute('data-ajv')), secs: vis('[data-aj]').length, bar: document.getElementById('ajbar').hidden, ir: document.getElementById('irtab').offsetParent !== null, txt: tx => 0, sobre: (document.querySelector('.ajk-sobre small') || {}).textContent } });
  ok('M1 Mais abre na lista: perfil + aparência, dados, preços, assistente, uso das telas, sobre; nenhuma seção aberta; sem Imposto', m.ajv === 'home' && m.rows.join() === 'perfil,aparencia,dados,precos,assistente,uso,sobre' && m.secs === 0 && m.bar && !m.ir, m);
  ok('M2 "Sobre o app" mostra a versão', await p.evaluate(() => document.querySelector('.ajk-sobre small').textContent === 'Versão ' + VERSAO && document.getElementById('ver').textContent === VERSAO), m.sobre);
  const m3 = await p.evaluate(() => { document.querySelector('#ajseg [data-ajv=aparencia]').click(); const c = document.getElementById('ajcol'), v = [...c.querySelectorAll('[data-aj]')].filter(e => e.offsetParent !== null).map(e => e.getAttribute('data-aj')).join();
    const r = [v, !document.getElementById('ajbar').hidden, document.getElementById('ajtit').textContent, document.getElementById('ajseg').offsetParent === null]; document.querySelector('#ajbar [data-ajv=home]').click();
    return r.concat([AJV, document.getElementById('ajbar').hidden, document.getElementById('ajseg').offsetParent !== null]) });
  ok('M3 tocar em Aparência abre só ela com "‹ Ajustes"; voltar mostra a lista de novo', m3.join() === 'aparencia,true,Aparência,true,home,true,true', m3);
  const m4 = await p.evaluate(() => { document.querySelector('#ajseg [data-ajv=sobre]').click(); const v = [...document.querySelectorAll('#ajcol [data-aj]')].filter(e => e.offsetParent !== null).map(e => e.getAttribute('data-aj')).join(); return [v, !!document.getElementById('ajupd')] });
  ok('M4 "Sobre o app" abre com o botão de procurar atualização', m4.join() === 'sobre,true', m4);
  await p.evaluate(() => { document.querySelector('.tabs [data-go=resumo]').click() }); await p.waitForTimeout(300);
  ok('M5 sair do Mais esconde a barra ‹ Ajustes', await p.evaluate(() => document.getElementById('ajbar').hidden && CURT === 'resumo'), null);
  ok('sem erro de JavaScript', er.length === 0, er);
  await b.close(); if (f) { console.log('✗ ' + f + ' falha(s)'); process.exit(1) } console.log('✓ Imposto e Mais: tudo certo') })();
