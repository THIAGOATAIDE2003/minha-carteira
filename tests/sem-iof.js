/* renda fixa "Sem IOF": resgate antes de 30 dias sem IOF, só IR (rfCalc em js/dados.js). Uso: node tests/sem-iof.js */
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); let f = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) f++; };
  await p.addInitScript(() => { window.__APORTE_TESTE__ = 1; });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(500);
  const r = await p.evaluate(() => {
    const ini = new Date(Date.now() - 10 * 864e5).toISOString().slice(0, 10);
    for (let k = 10; k >= 1; k--) { const d = new Date(Date.now() - k * 864e5).toISOString().slice(0, 10); if (!CDI.s[d]) { CDI.s[d] = 0.055; CDI.dates.push(d); } } CDI.dates.sort();
    const base = { side: 'rf', ticker: 'Teste', date: ini, price: 10000, pct: 120 };
    const com = rfCalc(Object.assign({}, base)), sem = rfCalc(Object.assign({ semIof: true }, base));
    return { com: [com.iofP, com.iof, com.ir, com.liq, com.gain], sem: [sem.iofP, sem.iof, sem.ir, sem.liq, sem.gain, sem.irP] };
  });
  ok(r.com[0] > 0 && r.com[1] > 0, 'sem marcar: IOF cobrado antes de 30 dias (' + r.com[0] + '%)');
  ok(r.sem[0] === 0 && r.sem[1] === 0, 'marcado "Sem IOF": IOF zero');
  ok(Math.abs(r.sem[2] - r.sem[4] * 0.225) < 0.01, 'IR de 22,5% sobre todo o rendimento');
  ok(Math.abs(r.sem[3] - (10000 + r.sem[4] - r.sem[2])) < 0.01 && r.sem[3] > r.com[3], 'líquido = aplicado + rendimento − IR (e maior que com IOF)');
  await b.close(); console.log(f ? '✗ Sem IOF: ' + f + ' falha(s)' : '✓ Sem IOF ok'); process.exit(f ? 1 : 0);
})().catch(e => { console.log('ERRO', e.message); process.exit(1); });
