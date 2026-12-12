/* Início novo (1.135.0, js/inicio-novo.js): Patrimônio com 👁, 6 atalhos no lugar do carrossel (mesmos números), "Sua carteira hoje"
   (maior alta/queda + divisão Brasil/VT/renda fixa), "Próximos proventos", Proventos 12m, Distribuição com abas, Metas por último,
   botão ✦ do assistente só com a chave de Ajustes ligada. Uso: node tests/inicio-novo.js */
const { chromium } = require('playwright'); const path = require('path');
const fs = require('fs'), ROOT = path.join(__dirname, '..'), APP = 'http://aporte.test/index.html',/* servido por http (rota falsa): no file:// o Chromium às vezes perdia o localStorage no reload */ NOW = '2026-12-09T15:00:00-03:00';
(async () => { const b = await chromium.launch(); let f = 0; const ok = (m, c, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  const p = await b.newPage({ viewport: { width: 360, height: 692 } }), er = []; p.on('pageerror', e => er.push(e.message));
  await p.clock.setFixedTime(new Date(NOW)); await p.route('**/*', r => { const u = new URL(r.request().url()); if (u.host !== 'aporte.test') return r.abort(); const f = path.join(ROOT, decodeURIComponent(u.pathname)); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: '' });
    const ct = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' }[path.extname(f)] || 'application/octet-stream'; return r.fulfill({ status: 200, contentType: ct + '; charset=utf-8', body: fs.readFileSync(f) }); });
  await p.addInitScript(() => { window.__APORTE_TESTE__ = true; if (localStorage.getItem('__t')) return; localStorage.clear(); localStorage.setItem('__t', '1');
    const T = [{ id: 'a', side: 'buy', market: 'BR', ticker: 'ALFA3', qty: 100, price: 10, fees: 0, date: '2026-01-05' }, { id: 'b', side: 'buy', market: 'BR', ticker: 'BETA3', qty: 50, price: 20, fees: 0, date: '2026-02-05' },
      { id: 'c', side: 'buy', market: 'BR', ticker: 'GAMA3', qty: 10, price: 30, fees: 0, date: '2026-03-05' },
      { id: 'v', side: 'buy', market: 'US', ticker: 'VT', qty: 10, price: 100, fx: 5, fees: 0, date: '2026-03-01' },
      { id: 'd1', side: 'div', market: 'BR', ticker: 'ALFA3', qty: 1, price: 40, date: '2026-06-10', tipo: 'JCP' }, { id: 'd2', side: 'div', market: 'BR', ticker: 'BETA3', qty: 1, price: 25, date: '2026-11-20', tipo: 'Dividendo' },
      { id: 'd0', side: 'div', market: 'BR', ticker: 'BETA3', qty: 1, price: 99, date: '2025-06-01', tipo: 'Dividendo' },
      { id: 'd3', side: 'div', market: 'BR', ticker: 'BETA3', qty: 1, price: 12.5, date: '2026-12-20', tipo: 'Dividendo' }, { id: 'd4', side: 'div', market: 'BR', ticker: 'ALFA3', qty: 1, price: 7, date: '2026-12-15', tipo: 'JCP' }];
    const n = Date.parse('2026-12-09T14:55:00-03:00');
    localStorage.setItem('minha-carteira-v1', JSON.stringify({ keys: {}, pend: [], trades: T, fx: { rate: 5.5, src: 'manual' },
      quotes: { ALFA3: { price: 11, prev: 10.5, at: n, src: 'auto' }, BETA3: { price: 19, prev: 19.8, at: n, src: 'auto' }, GAMA3: { price: 30.3, prev: 30, at: n, src: 'auto' }, VT: { price: 110, prev: 110, at: n, src: 'auto' } } })) });
  await p.goto(APP); await p.waitForFunction(() => window.__aporte, null, { timeout: 15000 }); await p.waitForTimeout(800);
  await p.evaluate(() => { showTab('resumo'); render() }); await p.waitForTimeout(300);
  const st = () => p.evaluate(() => { const s = document.getElementById('summary'), q = x => [...s.querySelectorAll(x)];
    return { tiles: q('.iat .iti').map(t => t.querySelector('.atn').textContent + '=' + t.querySelector('.atvv').textContent + (t.querySelector('.atsb') ? '|' + t.querySelector('.atsb').textContent : '')),
      hoje: q('.ibk')[0] ? q('.ibk')[0].innerText.replace(/\s+/g, ' ') : '', prox: q('.ibk')[1] ? q('.ibk')[1].innerText.replace(/\s+/g, ' ') : '', blocos: q(':scope > section, :scope > div.panel, :scope > nav').map(x => (x.querySelector('h2') || x).textContent.trim().slice(0, 22)),
      tabs: q('.dtabs button').map(b => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')), leg: q('.leg3 li b').map(x => x.textContent), txt: s.innerText, w: document.documentElement.scrollWidth,
      hid: document.body.classList.contains('hidev'), blur: getComputedStyle(s.querySelector('.ipv .pv')).filter, fab: getComputedStyle(document.querySelector('.asfab')).display,
      R: (function () { var R = compute(); return { v: R.tot.value + R.tot.cash, g: R.tot.gain } })() } });
  let e = await st();
  ok('I1 (1.158.0) quatro atalhos: Valorização, Lucro total em cima; Hoje e Câmbio maiores embaixo', e.tiles.map(x => x.split('=')[0]).join() === 'Valorização,Lucro total,Hoje,Câmbio', e.tiles);
  const dia = await p.evaluate(() => { var R = compute(), T = R.tot, dn = 0, dp = 0; R.held.forEach(function (x) { var q = S.quotes[x.p.ticker], us = x.p.market === 'US', F = us ? T.fxNow : 1; dn += x.p.qty * q.price * F; dp += x.p.qty * q.prev * F }); return { pc: pct((dn - dp) / dp), rs: sgn(dn - dp) } });
  ok('I2 Hoje mostra a % e os R$ do dia (mesma conta do cartão antigo)', e.tiles[2] === 'Hoje=' + dia.pc + (dia.pc.charAt(0) === '+' ? ' ▲' : dia.pc.charAt(0) === '−' ? ' ▼' : '') + '|' + dia.rs, [e.tiles[2], dia]);
  const hh = await p.evaluate(() => { showTab('resumo'); var h = s => { var e = document.querySelector('.iat ' + s); return e ? Math.round(e.getBoundingClientRect().height) : -1 }; return [h('.iti-dia'), h('.iti-val'), h('.iti-cam'), h('.iti-luc')] });
  ok('I3 (1.158.0) sem Proventos 12m e sem Evolução nos atalhos; Hoje e Câmbio maiores que os outros', !e.tiles.some(x => /Proventos|Evolução/.test(x)) && hh[0] > hh[1] + 10 && hh[2] > hh[3] + 10, e.tiles);
  ok('I4 Sua carteira hoje (1.138.1): todos os ativos da maior alta à maior queda, com o R$ do dia', /Sua carteira hoje/.test(e.hoje) && /ALFA3 maior alta · \+R\$ 50,00 \+4,76% GA GAMA3 subindo · \+R\$ 3,00 \+1,00% VT VT parado 0,00% BE BETA3 maior queda · −R\$ 40,00 −4,04%/.test(e.hoje) && /Brasil [+−][\d,]+% · VT 0,00%/.test(e.hoje), e.hoje);
  ok('I5 (1.145.1) Próximos proventos não aparece mais no Início', !/Próximos proventos/.test(e.txt) && e.blocos.indexOf('Próximos proventos') < 0, e.blocos);
  ok('I6 ordem (1.146.1): patrimônio, meta do ano grudada, atalhos, carteira hoje, distribuição; sem o quadro de Metas no fim', /^Patrimônio/.test(e.blocos[0]) && /^Meta/.test(e.blocos[1]) && e.blocos[3] === 'Sua carteira hoje' && e.blocos[4] === 'Distribuição' && !e.blocos.some(b => /^Metas/.test(b)), e.blocos);
  const aj = await p.evaluate(() => { document.querySelector('[data-mtopen]').click(); var a = [!!document.getElementById('metasbox'), document.querySelector('#summary .imeta + #metasbox') !== null, !!document.querySelector('#mt-an') && document.querySelector('#metasbox details').open, document.querySelector('[data-mtopen]').textContent]; document.querySelector('[data-mtopen]').click(); a.push(!!document.getElementById('metasbox')); return a });
  ok('I6b Ajustar abre a edição logo embaixo da meta; Fechar some com ela', aj[0] && aj[1] && aj[2] && aj[3] === 'Fechar' && !aj[4], aj);
  ok('I7 patrimônio igual ao compute, sem NaN, nada mais largo que a tela', e.txt.indexOf(await p.evaluate(v => brl.format(v), e.R.v)) >= 0 && !/NaN|undefined|Infinity/.test(e.txt) && e.w <= 360, [e.w]);
  ok('I8 Distribuição com abas (Por tipo marcada)', e.tabs.join() === 'Por tipo*,Ativos,Ações,Exterior', e.tabs);
  await p.click('[data-dtab="1"]'); await p.waitForTimeout(200); let e2 = await st();
  ok('I9 aba Ativos troca a rosca para cada ativo', e2.tabs[1] === 'Ativos*' && e2.leg.indexOf('ALFA3') >= 0 && e2.leg.indexOf('VT') >= 0, [e2.tabs, e2.leg]);
  await p.click('[data-dtab="0"]');
  await p.click('[data-hidev]'); await p.waitForTimeout(100); e = await st(); ok('I10 👁 esconde os valores', e.hid && /blur/.test(e.blur), [e.hid, e.blur]);
  ok('I10b o clique grava a escolha no aparelho', await p.evaluate(() => localStorage.getItem('minha-carteira-v1-hidev') === '1'), null);
  await p.reload(); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(600); e = await st(); ok('I11 continua escondido depois de reabrir', e.hid && /blur/.test(e.blur), [e.hid, e.blur]);
  await p.click('[data-hidev]'); await p.waitForTimeout(100); e = await st(); ok('I12 👁 de novo mostra', !e.hid && !/blur/.test(e.blur), [e.hid, e.blur]);
  await p.click('.iti[data-hero="dia"]'); await p.waitForTimeout(300); ok('I13 Hoje abre o gráfico do dia', await p.evaluate(() => !document.getElementById('stk').hidden && /Variação de hoje/.test(document.getElementById('stk-h').textContent)), 0);
  await p.evaluate(() => stkClose());
  for (const [k, aba] of [['desempenho', 'perf']]) { await p.evaluate(() => showTab('resumo')); await p.click('.iti[data-igo="' + k + '"] .atvv'); await p.waitForTimeout(250);
    const v = await p.evaluate(([k, aba]) => aba ? !document.querySelector('[data-tab="ativos"][data-sub2="' + aba + '"]').hidden : !document.querySelector('[data-tab="proventos"]').hidden, [k, aba]); ok('I14 atalho ' + k + ' abre a tela certa', v, k) }
  await p.evaluate(() => showTab('resumo')); e = await st(); ok('I15 botão ✦ escondido por padrão', e.fab === 'none', e.fab);
  await p.evaluate(() => { showTab('ajustes'); var c = document.getElementById('k-asfab'); c.click() }); await p.waitForTimeout(200); e = await st(); ok('I16 chave em Ajustes › Assistente mostra o ✦', e.fab !== 'none' && await p.evaluate(() => S.asfab === true), e.fab);
  ok('I16b (1.157.2) o ✦ começa escondido no HTML (enquanto o app atualiza ou abre, antes do render)', /<body class="asoff">/.test(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')), 0);
  await p.reload(); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(600); await p.evaluate(() => showTab("resumo")); e = await st(); ok('I17 o ✦ continua ligado depois de reabrir', e.fab !== 'none', e.fab);
  await p.evaluate(() => { S.trades = S.trades.filter(t => t.market !== 'US'); render() }); e = await st(); ok('I18 sem ativo nos EUA: 3 atalhos (sem Câmbio; o Hoje ocupa a linha toda)', e.tiles.length === 3 && await p.evaluate(() => !!document.querySelector('.iat.iat3')) && e.tiles.every(x => !/^Câmbio/.test(x)), e.tiles);
  const ipr = await p.evaluate(() => { var R = compute(), T = R.tot, c = 0, v = 0; R.held.forEach(function (x) { if (x.p.market === 'US') { c += x.p.cN * T.fxNow; v += x.p.qty * x.P1 * T.fxNow } else { c += x.p.cB; v += x.v } }); c += T.rfC; v += T.rfV; return { t: document.querySelector('#summary .ipr').textContent, e: sgn(v - c) + ' ' + (v - c > 0 ? 'acima' : 'abaixo') + ' do que você pagou' + (T.cash > 0.005 ? ' nos ativos' : '') } });
  ok('I19 embaixo da % sobre o custo: os reais (só preço) e se está acima ou abaixo do que pagou', ipr.t === ipr.e, ipr);
  ok('sem erro de JavaScript', er.length === 0, er);
  await b.close(); if (f) { console.log('✗ ' + f + ' falha(s)'); process.exit(1) } console.log('✓ Início novo: tudo certo') })();
