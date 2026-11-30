/* Troca de contrato nos futuros (1.105.2, finRolo em js/grafico.js): caso do Brent em 30/11 (antes ~92, depois ~89, fechamento anterior 88,05). */
const path = require('path'); const { chromium } = require('playwright');
const APP = 'file://' + path.join(process.env.APORTE_APP_DIR || path.resolve(__dirname, '..'), 'index.html');
let f = 0, n = 0; const ok = (a, c, x) => { n++; if (!c) { f++; console.log('✗', a, x === undefined ? '' : JSON.stringify(x).slice(0, 400)); } };
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ timezoneId: 'America/Sao_Paulo' }), p = await c.newPage(), er = [];
  p.on('pageerror', e => er.push(e.message)); await c.route(u => !/^(file|data):/.test(u.toString()), r => r.abort());
  await p.addInitScript(() => { window.__APORTE_TESTE__ = true; });
  await p.goto(APP); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(600);
  const r = await p.evaluate(() => {
    var t0 = Date.parse('2026-11-30T12:00:00Z') / 1000, mk = v => v.map((x, i) => [t0 + i * 300, x]), o = {};
    var d = { p: mk([92, 92.2, 91.9, 89.3, 89.1, 88.9]), prev: 88.05, off: -10800, o: 92, h: 92.2, l: 88.9, at: t0 + 1500 };
    var a = finRolo('BZ=F', d); o.a = { n: a.p.length, p0: a.p[0][1], o: a.o, h: a.h, l: a.l, rolo: a.rolo, orig: d.p.length };
    o.b = finRolo('AAPL', d) === d;
    var q = { p: mk([88, 88.1, 88.0, 85.0, 84.9, 85.1]), prev: 88.05, off: -10800 }; o.c = finRolo('BZ=F', q) === q;
    var s = { p: mk([88, 88.2, 88.1, 88.4, 88.3, 88.5]), prev: 88.05, off: -10800 }; o.d = finRolo('BZ=F', s) === s;
    var u = { p: mk([88.1, 89.5, 91, 92, 89.3, 89.1]), prev: 88.05, off: -10800 }; o.e = finRolo('BZ=F', u) === u;
    return o; });
  ok('corta os pontos do contrato velho', r.a.n === 3 && r.a.p0 === 89.3 && r.a.rolo === 1 && r.a.orig === 6, r.a);
  ok('abertura, máxima e mínima refeitas', r.a.o === 89.3 && r.a.h === 89.3 && r.a.l === 88.9, r.a);
  ok('ação comum não é mexida', r.b); ok('queda real (depois mais longe do fechamento anterior) não é cortada', r.c); ok('série calma não muda', r.d);
  ok('alta que depois reverte (começou perto do fechamento anterior) não é cortada', r.e);
  ok('sem erro de JS', er.length === 0, er); await b.close();
  console.log(f ? '✗ Rolo: ' + f + ' falha(s) de ' + n : '✓ Rolo: ' + n + ' conferências ok'); process.exit(f ? 1 : 0);
})();
