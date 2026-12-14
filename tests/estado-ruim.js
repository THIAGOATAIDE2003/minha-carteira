/* Dado salvo corrompido (1.177.2): trades nulo, null dentro da lista e cotação nula não podem derrubar o app. Uso: node tests/estado-ruim.js */
const { chromium } = require('playwright'); const path = require('path'), APP = 'file://' + path.resolve(__dirname, '..', 'index.html');
const casos = { 'trades nulo': { trades: null, quotes: null }, 'null na lista de lançamentos': { trades: [null, { ticker: 'VALE3', side: 'buy', qty: 1, price: 10, date: '2026-01-05', cur: 'BRL' }] }, 'cotação nula': { trades: [], quotes: { VALE3: null, ITUB4: 5 } } };
(async () => { const b = await chromium.launch(); let falhou = 0;
  for (const nome of Object.keys(casos)) { const pg = await b.newPage({ viewport: { width: 400, height: 900 } }), er = []; pg.on('pageerror', e => er.push(e.message));
    await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
    await pg.addInitScript(o => { window.__APORTE_TESTE__ = true; localStorage.setItem('minha-carteira-v1', o) }, JSON.stringify(casos[nome]));
    await pg.goto(APP); await pg.waitForTimeout(900);
    for (const t of ['resumo', 'ativos', 'proventos', 'mercado', 'mais']) { await pg.evaluate(t => { const x = document.querySelector('[data-tab="' + t + '"]'); x && x.click() }, t); await pg.waitForTimeout(120) }
    const ok = !er.length; if (!ok) falhou++; console.log((ok ? '  ✓ ' : '  ✗ ') + nome + (ok ? '' : ' → ' + er[0])); await pg.close() }
  await b.close(); if (falhou) { console.log('✗ Estado ruim: ' + falhou + ' falha(s)'); process.exit(1) } console.log('✓ Estado ruim OK') })();
