/* Índices sem fonte ao vivo: idxRobo() usa o último fechamento do robô; IPCA cai para MD.d.macro.ipca12. node tests/idx-robo.js */
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'mercado.js'), 'utf8'), fn = n => { const i = src.indexOf('function ' + n + '('); return src.slice(i, src.indexOf('\n', i)) };
const i0 = src.indexOf('function idxVal0('), i1 = src.indexOf('\nfunction idxFmt(');
const ctx = { MKT: { idx: {} }, MD: { d: null }, CDI: { dates: [] } };
vm.createContext(ctx); vm.runInContext(src.slice(i0, i1), ctx);
let f = 0; const ok = (n, c) => { console.log((c ? '✓ ' : '✗ ') + n); if (!c) f++ };
const ifix = { k: 'ifix', src: 'br' }, ipca = { k: 'ipca', src: 'ipca' };
ok('sem nada: null', ctx.idxVal0(ifix) === null && ctx.idxVal0(ipca) === null);
ctx.MD.d = { idx: { ifix: { d: [[20790, 12.68], [20791, 12.67]] } }, macro: { ipca12: { v: 4.63, ref: '2026-10-01' } } };
const r = ctx.idxVal0(ifix);
ok('IFIX pelo robô: valor e variação do último fechamento', r && r.v === 12.67 && Math.abs(r.p - (12.67 / 12.68 - 1) * 100) < 1e-9 && r.sub === 'último fechamento');
const q = ctx.idxVal0(ipca); ok('IPCA pelo robô', q && q.v === 4.63 && q.sub === 'até 10/2026');
ctx.MKT.idx = { ifix: { v: 13, p: 1 }, ipca: { v: 5, m: '01/11/2026' } };
ok('fonte ao vivo tem prioridade', ctx.idxVal0(ifix).v === 13 && ctx.idxVal0(ipca).v === 5);
if (f) { console.log('✗ ' + f + ' falha(s)'); process.exit(1) } console.log('✓ idxRobo ok');
