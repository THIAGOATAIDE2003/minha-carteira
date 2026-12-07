/* Aba Resultados com o consenso dos analistas (dados inventados no formato do robô, scripts/consenso.py). Uso: node tests/consenso.js */
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 } }); let f = 0; const er = []; p.on('pageerror', e => er.push(e.message)); const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++; };
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort()); await p.addInitScript(() => { window.__APORTE_TESTE__ = 1; });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__aporte);
  const r = await p.evaluate(() => { MD.d = Object.assign({}, MD.d || {}, { cons: { v: 1, at: '2026-12-07T02:00:00+00:00', d: { ZZZZ3: { n: 14, alvo: [18, 27, 14], rec: [1, 5, 8, 0, 0], rk: null, cur: 'BRL',
      ph: [['2025-12-31', 0.2753, 0.32536, -0.15], ['2026-03-31', 0.3, 0.29, 0.03], ['2026-06-30', 0.28, 0.34, -0.17], ['2026-09-30', 0.28, 0.2812, 0]],
      est: { '0q': [0.31, 0.12, 2.94e9, 0.11, 3, '2026-12-31'], '+1y': [1.3, 0.053, 1.2e10, 0.07, 9, '2027-12-31'] }, at: '2026-12-07' } } } });
    const el = document.createElement('div'); el.className = 'panel'; el.style.width = '358px'; document.body.appendChild(el); setHtml(el, resHtml('ZZZZ3', { price: 15, cur: 'BRL' }));
    const t = el.innerText, larg = Math.max(...[...el.querySelectorAll('table')].map(x => x.scrollWidth)); return { t, larg, w: el.clientWidth } });
  ok(/Consenso: Manter · 14 analistas/.test(r.t), 'sem nota do Yahoo, calcula pela contagem (2,5 = Manter)', r.t.slice(0, 300));
  ok(/R\$\s18,00/.test(r.t) && /\+20,00% contra o preço de hoje/.test(r.t), 'preço-alvo e distância do preço de hoje', r.t);
  ok(/3T26/.test(r.t) && /Abaixo/.test(r.t) && /Em linha/.test(r.t) && /1 acima e 2 abaixo/.test(r.t), 'superou o esperado, trimestres curtos', r.t);
  ok(/2027/.test(r.t) && /Tri atual/.test(r.t) && /2,94 bi/.test(r.t), 'projeções com o ano e receita sem moeda repetida', r.t);
  ok(r.larg <= r.w, 'tabelas cabem no celular (' + r.larg + ' de ' + r.w + ' px)', r);
  ok(!/NaN|undefined/.test(r.t) && !er.length, 'sem NaN nem erro', er);
  await b.close(); console.log(f ? '✗ Consenso: ' + f + ' falha(s)' : '✓ Consenso ok'); process.exit(f ? 1 : 0); })().catch(e => { console.log('ERRO', e.message); process.exit(1); });
