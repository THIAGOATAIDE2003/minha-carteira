/* CDI sem o Banco Central: cdiRobo() usa a série diária do robô (% ao ano) como taxa do dia. node tests/cdi-robo.js */
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'dados.js'), 'utf8'), pega = n => { const i = src.indexOf('function ' + n + '('); return src.slice(i, src.indexOf('\n', i)) };
const i = src.indexOf('function cdiRobo('), corpo = src.slice(i, src.indexOf('\n/*', i) > 0 ? src.indexOf('\n/*', i) : undefined);
const ctx = { MD: { d: null }, CDI: { s: {}, dates: [], at: 0, start: '', err: '' } };
vm.createContext(ctx); vm.runInContext(pega('ingestCdi') + '\n' + corpo, ctx);
let f = 0; const ok = (n, c) => { console.log((c ? '✓ ' : '✗ ') + n); if (!c) f++ };
ok('sem robô: não usa', ctx.cdiRobo('2026-06-01') === false && !ctx.CDI.dates.length);
const dia = s => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 864e5;
ctx.MD.d = { idx: { cdi: { d: [[dia('2026-06-01'), 14.9], [dia('2026-06-02'), 14.9], [dia('2026-06-05'), 13.65]] } } };
ok('robô começa depois do 1º lançamento: não usa', ctx.cdiRobo('2026-05-01') === false);
ok('cobre: usa', ctx.cdiRobo('2026-06-01') === true && ctx.CDI.robo === true);
ok('datas em ISO, só dias úteis', ctx.CDI.dates.join() === '2026-06-01,2026-06-02,2026-06-05');
const v = ctx.CDI.s['2026-06-05'], esp = (Math.pow(1.1365, 1 / 252) - 1) * 100;
ok('13,65% a.a. → ' + v.toFixed(6) + '% a.d. (BC publica 0,050788)', Math.abs(v - esp) < 1e-12 && Math.abs(v - 0.050788) < 2e-6);
ok('expira em 15 min para tentar o BC de novo', ctx.CDI.at < Date.now() - 2.7 * 3600e3);
ctx.MD.d = { idx: { cdi: { d: [[dia('2026-06-05'), 13.65], [dia('2026-06-08'), 13.65]], dl: [[dia('2021-06-01'), 4.15], [dia('2026-06-05'), 13.65], [dia('2026-06-08'), 13.65]] } } };
ok('série longa (dl, 5 anos) cobre lançamento antigo', ctx.cdiRobo('2022-01-03') === true && ctx.CDI.dates[0] === '2021-06-01');
if (f) { console.log('✗ ' + f + ' falha(s)'); process.exit(1) } console.log('✓ cdiRobo ok');
