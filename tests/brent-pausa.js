/* Brent às 19h01 (17h01 em Nova York, pausa diária do CME) e a base do corte de contrato (1.105.8):
   a variação não zera na pausa de segunda a quinta; zera no sábado; o corte usa a base do servidor (88,05) mesmo que o arquivo de 5 min traga 91,79. */
const path = require('path'); const { chromium } = require('playwright');
const APP = 'file://' + path.join(process.env.APORTE_APP_DIR || path.resolve(__dirname, '..'), 'index.html');
let f = 0, n = 0; const ok = (a, c, x) => { n++; if (!c) { f++; console.log('✗', a, x === undefined ? '' : JSON.stringify(x).slice(0, 400)); } };
async function pg(b, quando) {
  const c = await b.newContext({ timezoneId: 'America/Sao_Paulo' }), p = await c.newPage(), er = []; p.on('pageerror', e => er.push(e.message));
  await c.route(u => !/^(file|data):/.test(u.toString()), r => r.abort()); await p.addInitScript(() => { window.__APORTE_TESTE__ = true; });
  await p.clock.setFixedTime(new Date(quando)); await p.goto(APP); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(500); return { p, er, c };
}
(async () => {
  const b = await chromium.launch();
  for (const [nome, quando, zera] of [['segunda 19h01 (pausa do CME)', '2026-11-30T19:01:00-03:00', false], ['sábado', '2026-11-28T14:00:00-03:00', true]]) {
    const ag = Date.parse(quando) / 1000, { p, er, c } = await pg(b, quando);
    const r = await p.evaluate(([ag]) => { MD.d = { at: Date.now(), tape: { ts: ag - 600, it: [['PETRÓLEO', 88.1, 88.05, 'USD', 'i', 'brent']], v: 4 }, idx: {}, hist: {} }; FUT.d = { 'BZ=F': { p: 88.09, prev: 88.05, t: ag - 120 } }; var v = idxVal(idxDef('brent')); return { p: v.p, pausa: cmePausa(), parado: cmeParado() }; }, [ag]);
    if (zera) ok(nome + ': variação zerada (fim de semana)', r.p === 0, r); else ok(nome + ': variação continua (+0,05%), não zera', r.p !== 0 && Math.abs(r.p - 0.0454) < 0.01 && r.pausa === true && r.parado === true, r);
    ok('sem erro de JS (' + nome + ')', er.length === 0, er); await c.close(); }
  { const { p, er, c } = await pg(b, '2026-11-30T17:30:00-03:00');
    const r = await p.evaluate(() => {
      var ag = Date.now() / 1000, t0 = Math.floor(ag / 300) * 300 - 300 * 8, mk = v => v.map((x, i) => [t0 + i * 300, x]);
      MD.d = { at: Date.now(), tape: { ts: ag - 600, it: [['PETRÓLEO', 88.2, 88.05, 'USD', 'i', 'brent']], v: 4 }, idx: {}, hist: {} }; FUT.d = { 'BZ=F': { p: 88.2, prev: 88.05, t: ag - 60 } };
      var d = { p: mk([92, 92.2, 91.9, 89.3, 89.1, 88.9, 88.8, 88.2]), prev: 91.79, off: -10800, o: 92, h: 92.2, l: 88.2, at: t0 + 2100 };
      var a = finRolo('BZ=F', d); FUT.d = {}; MD.d.tape.it = []; var b2 = finRolo('BZ=F', d);
      return { n: a.p.length, prev: a.prev, o: a.o, rolo: a.rolo, semBase: b2 === d }; });
    ok('corte usa a base do servidor (88,05) mesmo com 91,79 no arquivo', r.n === 5 && r.prev === 88.05 && r.o === 89.3 && r.rolo === 1, r);
    ok('sem base do servidor nem da faixa: fica como antes (não corta com 91,79)', r.semBase === true, r);
    ok('sem erro de JS (corte)', er.length === 0, er); await c.close(); }
  await b.close(); console.log(f ? '✗ Brent/pausa: ' + f + ' falha(s) de ' + n : '✓ Brent/pausa: ' + n + ' conferências ok'); process.exit(f ? 1 : 0);
})();
