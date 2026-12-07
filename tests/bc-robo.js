/* Banco Central sem o Focus direto: bcRobo() mostra o resumo do robô (MD.d.macro) e some sem dados. node tests/bc-robo.js */
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'bc.js'), 'utf8'), i = src.indexOf('function bcRobo(');
const fim = src.indexOf('\n/*', i); const ctx = { esc: s => String(s), bal: () => '', MD: { d: null } };
vm.createContext(ctx); vm.runInContext(src.slice(i, fim), ctx);
let f = 0; const ok = (n, c) => { console.log((c ? '✓ ' : '✗ ') + n); if (!c) f++ };
ok('sem dados do robô não mostra nada', ctx.bcRobo() === '');
ctx.MD.d = { macro: { coleta: '2026-12-07', selic: { meta: 13.75 }, ipca12: { v: 4.63 }, dolar: { v: 5.6934 }, focus: { fim: { 2028: 11.25, 2026: 13.75, 2027: 13, 2029: 10.75 } } } };
const h = ctx.bcRobo();
ok('Selic hoje', /Selic hoje<\/span><b>13,75%/.test(h));
ok('IPCA 12 meses', /4,63%/.test(h));
ok('Focus em ordem, só 3 anos', h.indexOf('fim de 2026') < h.indexOf('fim de 2027') && h.indexOf('fim de 2027') < h.indexOf('fim de 2028') && h.indexOf('2029') < 0);
ok('dólar PTAX', /R\$ 5,69/.test(h));
ok('data curta', />07\/12</.test(h));
if (f) { console.log('✗ ' + f + ' falha(s)'); process.exit(1) } console.log('✓ bcRobo ok');
