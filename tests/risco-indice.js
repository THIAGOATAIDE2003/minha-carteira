/* Aba Risco: veredito antes do relatório da IA e índice que rola até cada parte. Precisa da carteira real (../minha-carteira-dados), por isso fica fora do CI. Uso: node tests/risco-indice.js */
const { chromium } = require('playwright'); const { abrirReal } = require('./lib-real.js');
(async () => { const b = await chromium.launch(); let f = 0; const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++; };
  const p = await abrirReal(b, require('path').resolve(__dirname, '../../minha-carteira-dados'), { width: 390, height: 844 }); const er = p.__erros;
  const r = await p.evaluate(async () => { showTab('risco'); render(); const el = $('risktab'), h = el.innerHTML;
    const ids = [...el.querySelectorAll('[data-rkj]')].map(x => x.getAttribute('data-rkj'));
    return { hero: h.indexOf('rkhero'), rel: h.indexOf('id="rk-rel"'), diag: h.indexOf('id="rk-diag"'), ids, todos: ids.every(i => !!document.getElementById(i)), hash: location.hash } });
  ok(r.hero >= 0 && r.hero < r.diag && r.diag < r.rel, 'veredito, depois diagnóstico, depois relatório da IA', r);
  ok(r.ids.length >= 3 && r.todos, 'índice só com partes que existem', r.ids);
  const y0 = await p.evaluate(() => window.pageYOffset); await p.click('[data-rkj="rk-cen"]'); await p.waitForTimeout(900);
  const s = await p.evaluate(() => ({ y: window.pageYOffset, top: $('rk-cen').getBoundingClientRect().top, hash: location.hash }));
  ok(s.y > y0 && s.top < 200 && s.top > 0 && s.hash === r.hash, 'botão Cenários rola até a parte e não mexe no endereço', s);
  ok(!er.length, 'sem erro', er);
  await b.close(); console.log(f ? '✗ Risco índice: ' + f + ' falha(s)' : '✓ Risco índice ok'); process.exit(f ? 1 : 0); })().catch(e => { console.log('ERRO', e.message); process.exit(1); });
