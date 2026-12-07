/* Relógio de Brasília pelo fuso oficial: em dez/2018 havia horário de verão (UTC−2) e o pregão abria às 12h UTC. Uso: node tests/brt-fuso.js */
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); let f = 0; const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++; };
  const ver = async t => { const p = await b.newPage(); await p.clock.setFixedTime(new Date(t)); await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
    await p.addInitScript(() => { window.__APORTE_TESTE__ = 1; }); await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__aporte);
    const r = await p.evaluate(() => { const x = brt(); let on = null; try { on = mktState().filter(m => m.m.id === 'br')[0].on } catch (e) { on = 'erro ' + e.message } return { min: x.min, wd: x.wd, dia: x.d.toISOString().slice(0, 10), on } }); await p.close(); return r };
  let r = await ver('2026-12-07T13:30:00Z'); ok(r.min === 630 && r.on === true, 'hoje (UTC−3): 13h30 UTC = 10h30, B3 aberta', r);
  r = await ver('2018-12-03T12:30:00Z'); ok(r.min === 630 && r.on === true, 'com horário de verão (2018, UTC−2): 12h30 UTC = 10h30, B3 aberta', r);
  { const p = await b.newPage(); await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort()); await p.addInitScript(() => { window.__APORTE_TESTE__ = 1; });
    await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__aporte);
    const o = await p.evaluate(() => [brOff(Date.UTC(2026, 11, 7, 15)), brOff(Date.UTC(2018, 11, 3, 15)), brOff(Date.UTC(2019, 1, 17, 1)), brOff(Date.UTC(2019, 1, 17, 3))]); await p.close();
    ok(o[0] === -3 * 36e5 && o[1] === -2 * 36e5 && o[2] === -2 * 36e5 && o[3] === -3 * 36e5, 'brOff: −3 h hoje, −2 h no horário de verão de 2018 e a troca na madrugada de 17/02/2019', o); }
  r = await ver('2031-01-01T02:59:00Z'); ok(r.min === 23 * 60 + 59 && r.dia === '2030-12-31' && r.wd === 2, 'virada de ano: ainda 31/12 às 23h59', r);
  await b.close(); console.log(f ? '✗ Fuso: ' + f + ' falha(s)' : '✓ Fuso ok'); process.exit(f ? 1 : 0); })().catch(e => { console.log('ERRO', e.message); process.exit(1); });
