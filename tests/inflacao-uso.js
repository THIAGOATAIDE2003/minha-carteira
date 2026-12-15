/* 1.155.0: Lucro acima da inflação (js/inflacao.js) e contador de uso das telas (js/uso.js). Uso: node tests/inflacao-uso.js */
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 390, height: 840 } })).newPage(); let f = 0; const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  const er = []; p.on('pageerror', e => er.push(e.message));
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.addInitScript(() => { window.__APORTE_TESTE__ = 1; localStorage.clear();
    const T = [{ id: 'a', side: 'buy', market: 'BR', ticker: 'ALFA3', qty: 100, price: 10, taxa: 0, date: '2026-01-16' }, { id: 'b', side: 'div', market: 'BR', ticker: 'ALFA3', qty: 1, price: 30, date: '2026-02-10' },
      { id: 'c', side: 'sell', market: 'BR', ticker: 'ALFA3', qty: 50, price: 12, taxa: 0, date: '2026-02-20' }, { id: 'd', side: 'buy', market: 'BR', ticker: 'ALFA3', qty: 100, price: 11, taxa: 0, date: '2026-03-02' },
      { id: 'e', side: 'out', market: 'BR', ticker: '', qty: 1, price: 100, date: '2026-03-20' }];
    localStorage.setItem('minha-carteira-v1', JSON.stringify({ keys: {}, pend: [], trades: T, fx: { rate: 5, src: 'manual' }, quotes: { ALFA3: { price: 11, prev: 11, at: Date.now(), src: 'auto' } } }));
    localStorage.setItem('minha-carteira-v1-ipca', JSON.stringify({ ts: Date.now(), m: { '2026-01': 1, '2026-02': 0.5, '2026-03': 0.5 } })) });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(300);
  const a = await p.evaluate(() => { const R = compute(), ev = ipcAportes(), M = ipcLoad(), c = ipcConta(R);
    showTab('desempenho'); LUV = 'res'; render(); const tiles = [...document.querySelectorAll('#perftab .lur')].filter(e => /^(inf|rea)$/.test(e.dataset.k)).map(e => e.innerText.replace(/\s+/g, ' '));
    return { ev: ev, soma: ev.reduce((s, e) => s + e[1], 0), contrib: R.tot.contrib, f1: ipcFator('2026-01-16', M), f3: ipcFator('2026-03-31', M), fora: ipcFator('2026-05-01', M), c: c, gain: R.tot.gain, tiles: tiles } });
  /* aportes: 1.000 (16/01); venda 600 + provento 30 = 630 parado; compra 1.100 usa 630 e põe 470 (02/03); retirada de 100 (20/03, sem saldo: só tira) */
  ok(JSON.stringify(a.ev) === JSON.stringify([['2026-01-16', 1000], ['2026-03-02', 470], ['2026-03-20', -100], ['2026-03-20', 100]]), 'I1 dinheiro do bolso com data (compra com saldo parado não conta de novo)', a.ev);
  ok(Math.abs(a.soma - a.contrib) < 1e-9, 'I2 soma das entradas = "Você colocou" do app', [a.soma, a.contrib]);
  ok(Math.abs(a.f1 - (1 + 0.01 * 15 / 31) * 1.005 * 1.005) < 1e-12 && Math.abs(a.f3 - 1) < 1e-12 && a.fora === 1, 'I3 fator do IPCA: mês da entrada só pelos dias que faltavam; depois do último mês divulgado = 1', [a.f1, a.f3]);
  ok(a.c && Math.abs(a.c.real - (a.gain - a.c.perda)) < 1e-9 && a.c.perda > 0 && a.c.ate === '2026-03', 'I4 acima da inflação = lucro total − perda pela inflação', a.c);
  ok(a.tiles.length === 2 && /A inflação comeu/.test(a.tiles[0]) && /IPCA de \+.*até mar\/26/.test(a.tiles[0]) && /Ganho de verdade/.test(a.tiles[1]), 'I5 Resumo do Lucro com a inflação e o ganho de verdade (1.173.0: linhas explicadas)', a.tiles);
  /* I6 (1.179.2): sem IPCA do Banco Central no celular, usa o que o robô guardou (macro.ipcaM) */
  const rb = await p.evaluate(() => { localStorage.removeItem('minha-carteira-v1-ipca'); IPC.d = null; IPC.ts = 0; IPC.fa = Date.now(); MD.d = { macro: { ipcaM: { '2026-01': 1, '2026-02': 0.5, '2026-03': 0.5 } } }; const c = ipcConta(compute()); return { c: c && c.perda > 0, ate: c && c.ate } });
  ok(rb.c === true && rb.ate === '2026-03', 'I6 IPCA vem do robô quando o Banco Central não responde', rb);
  /* contador de uso */
  const u = await p.evaluate(() => { localStorage.removeItem('minha-carteira-v1-uso'); USO = null; USA = ''; USN = 0; const k = [];
    showTab('resumo'); k.push(usoKey()); usoTick(); usoTick(); usoTick();
    showTab('desempenho'); LUV = 'ori'; k.push(usoKey()); usoTick(); usoTick();
    heroOpen('luc'); k.push(usoKey()); usoTick(); document.getElementById('stk').hidden = true;/* só 1 tique: não conta */
    showTab('resumo'); usoTick(); usoTick();
    const U = usoLoad(); AJV = 'uso'; showTab('mais'); ajApply(); usoRender(); const h = (document.getElementById('usobox') || {}).innerText || '';
    return { k: k, t: Object.fromEntries(Object.entries(U.t).map(([a, b]) => [a, b.n])), h: h.replace(/\s+/g, ' ').slice(0, 300), mais: usoKey() } });
  ok(u.k.join('|') === 'Início|Carteira › Lucro › Origem|Gráfico: Lucro total', 'U1 nome de cada tela (aba, Lucro › aba, gráfico por cima)', u.k);
  ok(u.t['Início'] === 2 && u.t['Carteira › Lucro › Origem'] === 1 && !u.t['Gráfico: Lucro total'], 'U2 conta quando a tela fica (2 tiques); passada rápida não conta', u.t);
  ok(/Uso das telas/.test(u.h) && /Início 2×/.test(u.h) && /Nunca abertas/.test(u.h) && u.mais === 'Mais › Uso das telas', 'U3 Ajustes › Uso das telas mostra a contagem e as nunca abertas', u);
  /* U4 (1.157.1): fora da tela Uso das telas, o usoRender não faz nada (antes medía a tela a cada render e deixava o app lento) */
  const u4 = await p.evaluate(() => { showTab('resumo'); AJV = 'home'; const b = document.getElementById('usobox'); setHtml(b, '<i>x</i>'); let mediu = 0; const d = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetParent'); Object.defineProperty(b, 'offsetParent', { get() { mediu++; return d.get.call(this) } }); usoRender(); return { mediu: mediu, igual: b.innerHTML === '<i>x</i>' } });
  ok(u4.mediu === 0 && u4.igual, 'U4 fora da tela Uso das telas, o usoRender não mede nem redesenha nada', u4);
  ok(er.length === 0, 'sem erro de JavaScript', er);
  console.log(f ? '✗ Inflação e uso: ' + f + ' falha(s)' : '✓ Inflação e uso: tudo certo'); await b.close(); process.exit(f ? 1 : 0) })();
