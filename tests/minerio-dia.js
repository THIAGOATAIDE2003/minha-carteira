/* 1.179.3: gráfico do dia do minério com os pontos do robô (tape.ip). Uso: node tests/minerio-dia.js */
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 390, height: 840 } })).newPage(); let f = 0; const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  const er = []; p.on('pageerror', e => er.push(e.message));
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.addInitScript(() => { window.__APORTE_TESTE__ = 1; localStorage.clear() });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(300);
  const r = await p.evaluate(async () => { const t0 = 1797250000; MD.d = { tape: { ts: t0, it: [['MINÉRIO', 88.7, 88.65, 'USD', 'i', 'iron', t0]], ip: [[t0, 88.6], [t0 + 900, 88.8], [t0 + 1800, 88.7]] } };
    const sem = ironIntra(); const g = await finGet('intra', 'SGX:FEF1!'); const g2 = await finGet('intra', 'TIO=F'); const vv = finView('SGX:FEF1!', '1d', true); MD.d.tape.ip = [[t0, 88.6]]; const um = ironIntra();
    return { n: sem && sem.p.length, h: sem && sem.h, l: sem && sem.l, prev: sem && sem.prev, g: g && g.p.length, um: um, g2: g2 && g2.p.length, v: vv && vv.st } });
  ok(r.n === 3 && r.h === 88.8 && r.l === 88.6 && r.prev === 88.65 && r.g === 3 && r.g2 === 3 && r.v === 'ok' && r.um === null, 'M1 ironIntra monta o dia com os pontos do robô e finGet/finView (símbolo SGX:FEF1! do robô, e TIO=F) devolvem sem rede (1 ponto só = sem gráfico)', r);
  const pd = await p.evaluate(() => { const t0 = 1797250000, x = idxDef('iron'); MD.d = { tape: { ts: t0, it: [['MINÉRIO', 88.7, 88.65, 'USD', 'i', 'iron', t0]], ip: [[t0, 88.6], [t0 + 900, 88.8]] } }; const com = pdPadrao(x); MD.d.tape.ip = [[t0, 88.6]]; return { com: com, sem: pdPadrao(x), cdi: pdPadrao(idxDef('cdi')), usd: pdPadrao(idxDef('usd')) } });
  ok(pd.com === '1d' && pd.sem === '1mo' && pd.cdi === '1mo' && pd.usd === '1d', 'M3 minério abre no 1D (com pontos do robô); sem pontos, no 1M como antes', pd);
  ok(er.length === 0, 'M2 sem erro de JS', er);
  await b.close(); process.exit(f ? 1 : 0) })();
