/* Ajustes > Aparência: os botões de tema mudam as cores (o #ajcol tem data-ajv e engolia o clique antes da 1.110.1). Uso: node tests/tema-ajustes.js */
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 800 } }); let f = 0; const er = []; p.on('pageerror', e => er.push(e.message));
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort()); await p.addInitScript(() => { window.__APORTE_TESTE__ = 1; });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__aporte);
  await p.evaluate(() => showTab('ajustes')); const h0 = await p.evaluate(() => [AJV, !!document.querySelector('#ajseg .ajr')].join()); if (h0 !== 'home,true') { f++; console.log('✗ Mais abre na lista dos ajustes', h0) } else console.log('✓ Mais abre na lista dos ajustes'); await p.click('#ajseg [data-ajv="aparencia"]');
  for (const [t, bg] of [['branco', 'rgb(232, 233, 235)'], ['preto', 'rgb(32, 33, 36)'], ['atual', 'rgb(10, 16, 23)']]) {
    await p.click(`#temas [data-tema="${t}"]`); const r = await p.evaluate(() => [localStorage.getItem('minha-carteira-v1-tema'), getComputedStyle(document.body).backgroundColor, AJV]);
    const c = r[0] === t && r[1] === bg && r[2] === 'aparencia'; console.log((c ? '✓ ' : '✗ ') + 'tema ' + t + (c ? '' : ' ' + JSON.stringify(r))); if (!c) f++; }
  await p.click('#ajbar [data-ajv="home"]'); await p.click('#ajseg [data-ajv="dados"]'); const v = await p.evaluate(() => AJV); if (v !== 'dados') { f++; console.log('✗ abas dos ajustes') } else console.log('✓ abas dos ajustes seguem trocando');
  if (er.length) { f++; console.log('✗', er) } await b.close(); console.log(f ? '✗ Tema: ' + f + ' falha(s)' : '✓ Tema ok'); process.exit(f ? 1 : 0); })().catch(e => { console.log('ERRO', e.message); process.exit(1); });
