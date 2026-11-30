/* ao-vivo.json (1.103.0, js/ao-vivo.js): GitHub simulado. 200 traz faixa/ranking mais novos que o mercado.json; 304 mantém; mercado.json velho que chega depois não desfaz;
   404 (robô antigo) deixa tudo como estava, sem erro e sem repetir a chamada. */
const path = require('path'); const { chromium } = require('playwright');
const APP = 'file://' + path.join(process.env.APORTE_APP_DIR || path.resolve(__dirname, '..'), 'index.html');
let f = 0, n = 0; const ok = (a, c, x) => { n++; if (!c) { f++; console.log('✗', a, x === undefined ? '' : JSON.stringify(x).slice(0, 400)); } };
async function pagina(b, modo) {
  const c = await b.newContext({ timezoneId: 'America/Sao_Paulo' }), p = await c.newPage(), er = [], cham = { vivo: 0, mer: 0, inm: [] };
  p.on('pageerror', e => er.push(e.message));
  await c.route(u => !/^(file|data):/.test(u.toString()), async r => {
    const u = r.request().url(), h = r.request().headers();
    if (/contents\/ao-vivo\.json/.test(u)) { cham.vivo++; cham.inm.push(h['if-none-match'] || '');
      if (modo === '404') return r.fulfill({ status: 404, body: '{}' });
      if (modo === '304' && h['if-none-match']) return r.fulfill({ status: 304, body: '' });
      return r.fulfill({ status: 200, headers: { etag: '"v1"', 'content-type': 'application/json', 'access-control-allow-origin': '*', 'access-control-expose-headers': 'ETag' }, body: JSON.stringify({ v: 1, ts: 200, tape: { ts: 200, it: [['DÓLAR', 5.4, 5.3, 'BRL', 'c', 'usd']], v: 4 }, rank: { d: [], marca: 'novo' }, fg: { score: 77 }, why: { x: 1 } }) }); }
    if (/contents\/mercado\.json/.test(u)) { cham.mer++; return r.fulfill({ status: 200, headers: { etag: '"m' + cham.mer + '"', 'content-type': 'application/json', 'access-control-allow-origin': '*', 'access-control-expose-headers': 'ETag' }, body: JSON.stringify({ ts: 100, tape: { ts: 100, it: [], v: 4 }, rank: { d: [], marca: 'velho' }, fg: { score: 10 }, prov: {}, hist: {}, idx: {} }) }); }
    return r.abort(); });
  await p.addInitScript(() => { window.__APORTE_TESTE__ = true; try { localStorage.setItem('minha-carteira-v1', JSON.stringify({ trades: [], keys: { gh: 'tok', repo: 'u/r' }, quotes: {}, pend: [] })); } catch (e) { } });
  await p.goto(APP); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(500); return { p, c, cham, er };
}
(async () => {
  const b = await chromium.launch();
  { const { p, cham, er } = await pagina(b, '200');
    await p.evaluate(() => loadMD(true)); await p.waitForTimeout(600);
    let r = await p.evaluate(() => ({ ts: MD.d.tape.ts, rk: MD.d.rank.marca, fg: MD.d.fg.score, w: MD.d.why.x }));
    ok('200: faixa, ranking, medo e ganância e por quê vêm do ao-vivo', r.ts === 200 && r.rk === 'novo' && r.fg === 77 && r.w === 1, r);
    await p.evaluate(() => { ML.at = 0; return loadLive(true) }); await p.waitForTimeout(400);
    ok('segunda chamada manda If-None-Match (ETag)', cham.inm[cham.inm.length - 1] === '"v1"', cham.inm);
    await p.evaluate(() => loadMD(true)); await p.waitForTimeout(600);
    r = await p.evaluate(() => ({ ts: MD.d.tape.ts, rk: MD.d.rank.marca }));
    ok('mercado.json velho que chega depois não desfaz o ao-vivo', r.ts === 200 && r.rk === 'novo', r);
    ok('sem erro de JS (200)', er.length === 0, er); }
  { const { p, cham, er } = await pagina(b, '304');
    await p.evaluate(() => loadMD(true)); await p.waitForTimeout(500); await p.evaluate(() => { ML.at = 0; return loadLive(true) }); await p.waitForTimeout(400);
    const r = await p.evaluate(() => MD.d.tape.ts); ok('304: mantém o que já tinha', r === 200, r); ok('sem erro de JS (304)', er.length === 0, er); }
  { const { p, cham, er } = await pagina(b, '404');
    await p.evaluate(() => loadMD(true)); await p.waitForTimeout(500); await p.evaluate(() => loadMD(true)); await p.waitForTimeout(500);
    const r = await p.evaluate(() => ({ ts: MD.d.tape.ts, rk: MD.d.rank.marca }));
    ok('404: fica com o mercado.json', r.ts === 100 && r.rk === 'velho', r);
    ok('404: não repete a chamada (espera 30 min)', cham.vivo === 1, cham.vivo); ok('sem erro de JS (404)', er.length === 0, er); }
  { /* 1.105.5: sem rede, a 1ª tela já usa o ao-vivo guardado (não a faixa velha do mercado.json guardado) */
    const c = await b.newContext({ timezoneId: 'America/Sao_Paulo' }), p = await c.newPage(), er = [];
    p.on('pageerror', e => er.push(e.message)); await c.route(u => !/^(file|data):/.test(u.toString()), r => r.abort());
    await p.addInitScript(() => { window.__APORTE_TESTE__ = true; try {
      localStorage.setItem('minha-carteira-v1', JSON.stringify({ trades: [], keys: { gh: 'tok', repo: 'u/r' }, quotes: {}, pend: [] }));
      localStorage.setItem('minha-carteira-v1-md', JSON.stringify({ d: { ts: 100, tape: { ts: 100, it: [['PETRÓLEO', 88.3, 90.19, 'USD', 'i', 'brent']], v: 4 }, rank: { marca: 'velho' }, idx: {}, hist: {} }, etag: '"m"', at: Date.now() }));
      localStorage.setItem('minha-carteira-v1-vivo', JSON.stringify({ j: { v: 1, ts: 200, tape: { ts: 200, it: [['PETRÓLEO', 88.3, 88.05, 'USD', 'i', 'brent']], v: 4 }, rank: { marca: 'novo' } }, etag: '"v"' })); } catch (e) { } });
    await p.goto(APP); await p.waitForFunction(() => window.__aporte);
    const r = await p.evaluate(() => ({ ts: MD.d.tape.ts, pr: MD.d.tape.it[0][2], rk: MD.d.rank.marca }));
    ok('sem rede: a faixa e o ranking guardados do ao-vivo valem desde a 1ª tela', r.ts === 200 && r.pr === 88.05 && r.rk === 'novo', r);
    ok('sem erro de JS (guardado)', er.length === 0, er); await c.close(); }
  { /* 1.105.6: cópia velha guardada, atualização a caminho: o card do Brent não mostra a variação velha (−2,06%) e depois mostra a certa */
    const AG = Date.parse('2026-11-30T14:00:00-03:00') / 1000, c = await b.newContext({ timezoneId: 'America/Sao_Paulo' }), p = await c.newPage(), er = [];
    p.on('pageerror', e => er.push(e.message));
    await c.route(u => !/^(file|data):/.test(u.toString()), async r => {
      const u = r.request().url(), cors = { 'access-control-allow-origin': '*', 'access-control-expose-headers': 'ETag', 'content-type': 'application/json' };
      if (/contents\/ao-vivo\.json/.test(u)) { await new Promise(x => setTimeout(x, 700)); return r.fulfill({ status: 200, headers: Object.assign({ etag: '"v1"' }, cors), body: JSON.stringify({ v: 1, ts: AG, tape: { ts: AG, it: [['PETRÓLEO', 88.3, 88.05, 'USD', 'i', 'brent']], v: 4 } }) }); }
      if (/contents\/mercado\.json/.test(u)) return r.fulfill({ status: 304, headers: cors, body: '' });
      return r.abort(); });
    await p.addInitScript((ag) => { window.__APORTE_TESTE__ = true; try {
      localStorage.setItem('minha-carteira-v1', JSON.stringify({ trades: [], keys: { gh: 'tok', repo: 'u/r' }, quotes: {}, pend: [] }));
      localStorage.setItem('minha-carteira-v1-md', JSON.stringify({ d: { ts: ag - 10800, tape: { ts: ag - 10800, it: [['PETRÓLEO', 88.3, 90.19, 'USD', 'i', 'brent']], v: 4 }, idx: {}, hist: {}, prov: {} }, etag: '"m"', at: Date.now() })); } catch (e) { } }, AG);
    await p.clock.setFixedTime(new Date(AG * 1000 + 60000));
    await p.goto(APP); await p.waitForFunction(() => window.__aporte);
    const lê = () => p.evaluate(() => { var v = idxVal(idxDef('brent')); return { p: v.p, sub: v.sub, tried: ML.tried }; });
    const a1 = await lê(); ok('cópia velha + atualização a caminho: sem variação velha', (a1.p == null || Number.isNaN(a1.p)) && a1.sub === 'atualizando...' && !a1.tried, a1);
    await p.waitForFunction(() => ML.tried, null, { timeout: 5000 }); const a2 = await lê();
    ok('depois da atualização: variação certa (+0,28%)', a2.p !== null && Math.abs(a2.p - 0.284) < 0.01, a2);
    ok('sem erro de JS (cópia velha)', er.length === 0, er); await c.close(); }
  await b.close(); console.log(f ? '✗ Ao vivo: ' + f + ' falha(s) de ' + n : '✓ Ao vivo: ' + n + ' conferências ok'); process.exit(f ? 1 : 0);
})();
