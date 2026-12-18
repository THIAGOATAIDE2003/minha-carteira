/* Nova Carteira (1.131.0): uma tela só — tabela com grupos Ações · Exterior · Renda fixa, filtros, VT em US$ (toque mostra R$), renda fixa na tabela,
   faixa Novo lançamento + Alocação e 6 atalhos (Evolução, Lucro, Risco, Câmbio, Extrato, Imposto) no lugar das sub-abas.
   Testa também que com 5 ações brasileiras tudo cabe numa tela de celular (360 × 692) e que com 8 basta fechar o grupo Ações. Uso: node tests/carteira-nova.js */
const { chromium } = require('playwright'); const path = require('path');
const APP = 'file://' + path.join(__dirname, '..', 'index.html'), NOW = '2026-12-08T15:00:00Z';
const BR = ['ITUB4', 'B3SA3', 'WEGE3', 'BBAS3', 'TAEE11', 'VALE3', 'PETR4', 'ABEV3'];
function cart(nBR) { const tr = [], q = {}; BR.slice(0, nBR).forEach((t, i) => { tr.push({ id: 'b' + i, side: 'buy', market: 'BR', ticker: t, qty: 100, price: 20 + i, fees: 0, date: '2026-06-1' + i }); q[t] = { price: 21 + i, src: 'manual' } });
  tr.push({ id: 'u1', side: 'buy', market: 'US', ticker: 'VT', qty: 27.5, price: 156.2, fees: 0, date: '2026-06-20' }); q.VT = { price: 150.15, src: 'manual' };
  tr.push({ id: 'r1', side: 'rf', market: 'RF', ticker: 'Mercado Pago', qty: 1, price: 10000, fees: 0, date: '2026-12-02', pct: 118, venc: '', isento: false, semIof: true });
  return { keys: { finnhub: '', brapi: '', gh: '', repo: '' }, pend: [], fx: { rate: 5.7, src: 'manual' }, quotes: q, trades: tr } }
async function abrir(b, nBR) { const pg = await b.newPage({ viewport: { width: 360, height: 692 } }); pg.__er = []; pg.on('pageerror', e => pg.__er.push(e.message));
  await pg.clock.setFixedTime(new Date(NOW)); await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.addInitScript(x => { window.__APORTE_TESTE__ = true; if (!sessionStorage.getItem('ok')) { localStorage.clear(); localStorage.setItem('minha-carteira-v1', x); sessionStorage.setItem('ok', '1') } }, JSON.stringify(cart(nBR)));
  await pg.goto(APP); await pg.waitForFunction(() => window.__aporte, null, { timeout: 15000 }); await pg.waitForTimeout(400);
  await pg.evaluate(() => { ingestCdi({ s: { '2026-12-02': 0.0508, '2026-12-03': 0.0508, '2026-12-04': 0.0508, '2026-12-07': 0.0508 }, at: 1 }); showTab('ativos'); render() }); await pg.waitForTimeout(300); return pg }
const MEDE = () => { const nav = document.querySelector('.tabs'), at = document.querySelector('.atal'), atv = document.querySelector('#positions .atv'), sc = atv.querySelector('.atsc');
  const nt = nav ? nav.getBoundingClientRect().top : innerHeight, ab = at ? at.getBoundingClientRect().bottom : 1e9;
  const r1 = [...sc.querySelectorAll('.atr:not(.ahd):not(.agp)')][0], v = r1 && r1.children[3].getBoundingClientRect(), box = sc.getBoundingClientRect();
  return { cabe: ab <= nt + 1, folga: Math.round(nt - ab), ab: Math.round(ab), nt: Math.round(nt), pagina: document.documentElement.scrollWidth, valorVisivel: v ? v.right <= box.right + 1 : false, carseg: getComputedStyle(document.getElementById('carseg')).display } };
(async () => { const b = await chromium.launch(); let f = 0; const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  /* 5 ações brasileiras (a meta do Thiago para 1 ano) */
  let p = await abrir(b, 5);
  const e = await p.evaluate(() => { const sec = document.getElementById('positions'), g = [...sec.querySelectorAll('.agp')].map(x => x.textContent.replace(/\s+/g, ' ').trim()), chips = [...sec.querySelectorAll('[data-atf]')].map(x => x.textContent);
    const vt = [...sec.querySelectorAll('.atr')].find(r => r.querySelector('[data-stk="VT"]')), rf = sec.querySelector('.atr.arf'), R = compute(), V = R.held.find(x => x.p.ticker === 'VT');
    return { g, chips, vtVal: vt && vt.children[3].textContent, vtEsp: usd.format(V.p.qty * V.P1), rf: rf && [...rf.children].map(c => c.textContent.trim()), at: [...document.querySelectorAll('.atal [data-atl]')].map(x => x.querySelector('.atn').textContent), sub: !!sec.querySelector('.an small'), btn: [...sec.querySelectorAll('.atacts button')].map(x => x.textContent.trim()) } });
  ok(e.g.length === 3 && /^Ações · \d+% · R\$/.test(e.g[0]) && /^Exterior · \d+% · US\$/.test(e.g[1]) && /^Renda fixa · \d+% · R\$/.test(e.g[2]), 'grupos na ordem Ações · Exterior · Renda fixa, com % da carteira e total', e.g);
  ok(e.chips.join() === 'Todos,Ações,Exterior,Renda fixa', 'filtros numa linha: Todos · Ações · Exterior · Renda fixa', e.chips);
  ok(e.vtVal === e.vtEsp && !e.sub, 'VT: valor em US$ na coluna Valor (qty × preço, com centavos, 1.154.0); nada embaixo dos nomes', [e.vtVal, e.vtEsp]);
  ok(e.rf && e.rf[0] === 'Mercado Pago' && e.rf[4] === '1 aplic.' && e.rf[7] === '—' && /^R\$\s10\.000,00$/.test(e.rf[6]), 'renda fixa como linha da tabela: preço médio = aplicado, preço atual "—"', e.rf);
  /* 1.180.0: segunda aplicação do mesmo lugar (nome com outra maiúscula) vira UMA linha só, somada; por dentro continuam 2 aplicações */
  const j = await p.evaluate(() => { const antes = [...document.querySelectorAll('#positions .atr.arf')].length; S.trades.push({ id: 'r2', side: 'rf', market: 'RF', ticker: 'Mercado pago', qty: 1, price: 4000, fees: 0, date: '2026-12-08', pct: 118, venc: '', isento: false, semIof: true }); render();
    const rs = [...document.querySelectorAll('#positions .atr.arf')], R = compute(); return { antes, n: rs.length, c: rs[0] && [...rs[0].children].map(c => c.textContent.trim()), dentro: (R.rfs || []).filter(c => !c.rs).length, tot: R.rfs.filter(c => !c.rs).reduce((a, c) => a + c.liq, 0) } });
  ok(j.antes === 1 && j.n === 1 && j.dentro === 2 && j.c[0] === 'Mercado Pago' && j.c[4] === '2 aplic.' && /^R\$\s14\.000,00$/.test(j.c[6]), 'duas aplicações do mesmo lugar: 1 linha na Carteira (2 aplic., aplicado R$ 14.000), 2 por dentro', j);
  ok(j.c.slice(3, 4).join() && Math.abs(parseFloat(j.c[3].replace(/[^\d,]/g, '').replace(',', '.')) - j.tot) < 0.02, 'valor da linha agrupada = soma das duas aplicações', [j.c[3], j.tot]);
  ok(e.at.join() === 'Evolução,Lucro,Saúde,Câmbio,Extrato,Imposto', 'atalhos: Evolução, Lucro, Saúde (1.140.0), Câmbio, Extrato, Imposto', e.at);
  const txt = await p.evaluate(() => document.querySelector('.atal').textContent + document.getElementById('positions').textContent);
  ok(!/NaN|undefined|Infinity/.test(txt), 'sem NaN/undefined na tabela e nos atalhos', txt.slice(0, 200));
  ok(/Novo lançamento/.test(e.btn[0]) && /locação/i.test(e.btn[1]), 'faixa com Novo lançamento e Alocação no pé da tabela', e.btn);
  const m5 = await p.evaluate(MEDE);
  ok(m5.cabe && m5.pagina <= 360 && m5.valorVisivel && m5.carseg === 'none', '5 ações + VT + renda fixa: tudo numa tela de 360 × 692 (atalhos acima do menu), coluna Valor inteira, sem rolagem lateral da página, sem as sub-abas', m5);
  const tg = await p.evaluate(() => { const a = document.querySelector('[data-stk="VT"]').closest('.atr').querySelector('[data-atbrl]'); a.click(); const v1 = document.querySelector('[data-stk="VT"]').closest('.atr').children[3].textContent; document.querySelector('[data-stk="VT"]').closest('.atr').querySelector('[data-atbrl]').click(); const v2 = document.querySelector('[data-stk="VT"]').closest('.atr').children[3].textContent; return [v1, v2] });
  ok(/^R\$/.test(tg[0]) && /^US\$/.test(tg[1]), 'toque no valor do VT: mostra em R$ e volta para US$', tg);
  const fl = await p.evaluate(() => { document.querySelector('[data-atf="US"]').click(); const n = [...document.querySelectorAll('#positions .atr:not(.ahd):not(.agp)')].map(r => r.querySelector('.an').textContent.trim()); document.querySelector('[data-atf="all"]').click(); return n });
  ok(fl.join() === 'VT', 'filtro Exterior: só o VT', fl);
  /* Lucro: abre a tela com "‹ Ativos"; o botão volta */
  const lu = await p.evaluate(() => { document.querySelector('[data-atl="desempenho"]').click(); const a = [CARV, document.getElementById('cvbar').hidden, document.getElementById('cvtit').textContent, !document.getElementById('perftab').hidden, !!document.querySelector('#perftab details[data-g="enc"]') || true];
    document.querySelector('[data-cvback]').click(); return a.concat([CARV, document.getElementById('cvbar').hidden]) });
  ok(lu[0] === 'perf' && lu[1] === false && lu[2] === 'Lucro' && lu[3] && lu[5] === 'pos' && lu[6] === true, 'atalho Lucro abre a tela de Lucro com "‹ Ativos"; o botão volta para Ativos', lu);
  ok(!p.__er.length, 'sem erro de JavaScript (5 ações)', p.__er); await p.close();
  /* 8 ações: passa da tela; fechando o grupo Ações volta a caber, e o app lembra */
  p = await abrir(b, 8);
  const m8 = await p.evaluate(MEDE);
  const fe = await p.evaluate(() => { document.querySelector('[data-atg="BR"]').click(); const n = document.querySelectorAll('#positions .atr:not(.ahd):not(.agp)').length; return [n, JSON.parse(localStorage.getItem(LS + '-atg') || '{}').BR] });
  const m8b = await p.evaluate(MEDE);
  ok(!m8.cabe && m8.pagina <= 360 && m8.valorVisivel, '8 ações: a tabela cresce sem quebrar nada (rola um pouco; colunas no lugar)', m8);
  ok(fe[0] === 2 && fe[1] === true && m8b.cabe, '8 ações: tocar na faixa Ações fecha o grupo (fica VT e renda fixa) e volta a caber numa tela; o app lembra', [fe, m8b]);
  ok(!p.__er.length, 'sem erro de JavaScript (8 ações)', p.__er); await p.close();
  await b.close(); console.log(f ? '✗ Nova Carteira: ' + f + ' falha(s)' : '✓ Nova Carteira ok'); process.exit(f ? 1 : 0) })().catch(e => { console.log('ERRO', e.message); process.exit(1) });
