/* futuros: o dia do pregão começa às 18h de Nova York (finDiaF/finSess em js/grafico.js). Uso: node tests/sessao.js */
const fs = require('fs');
// pega as funções inteiras (podem ter mais de uma linha)
const txt = fs.readFileSync(__dirname + '/../js/grafico.js', 'utf8'); const pega = n => { const i = txt.indexOf('function ' + n + '('); let j = txt.indexOf('\nfunction ', i + 1); const k = txt.indexOf('\n/*', i + 1); if (k > 0 && k < j) j = k; return txt.slice(i, j); };
var FUT = { d: { 'BZ=F': { p: 90.61, prev: 90.44 } } }, IDX = [], tapeIdx = () => null;
eval(['finDiaF', 'finSess', 'finRef', 'finRolo'].map(pega).join('\n'));
let falhas = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) falhas++; };
const ny = (d, h, m) => Date.UTC(2026, 10, d, h + 5, m) / 1000;  // horário de Nova York (−5h) -> segundos UTC
const d = { off: -18000, o: 91.87, h: 92.39, l: 90.34, prev: 91.79, p: [[ny(27, 13, 25), 90.5], [ny(29, 18, 5), 90.66], [ny(29, 22, 0), 91.2], [ny(30, 0, 5), 91.87], [ny(30, 4, 0), 92.3], [ny(30, 10, 0), 90.3], [ny(30, 16, 55), 90.61]] };
const r = finSess('BZ=F', d);
ok(r.o === 90.66, 'abertura = primeiro ponto desde as 18h de domingo (90,66), não o da meia-noite (' + r.o + ')');
ok(r.h === 92.39 && r.l === 90.3, 'máxima/mínima do pregão inteiro (' + r.h + ' / ' + r.l + ')');
ok(r.prev === 90.44, 'base = fechamento anterior do contrato (' + r.prev + ')');
ok(finSess('PETR4.SA', d) === d, 'ações ficam como estão');
ok(finDiaF('BZ=F', -18000)(ny(29, 18, 5)) === finDiaF('BZ=F', -18000)(ny(30, 10, 0)), 'domingo 18h05 de NY conta como segunda');
ok(finDiaF('VT', -18000)(ny(29, 18, 5)) !== finDiaF('VT', -18000)(ny(30, 10, 0)), 'em ação, domingo é domingo');
console.log(falhas ? '✗ Sessão: ' + falhas + ' falha(s)' : '✓ Sessão de futuros ok'); process.exit(falhas ? 1 : 0);
