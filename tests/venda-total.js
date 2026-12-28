/* Simulação de venda (1.183.0): resumo, custos sem dupla contagem, taxa da B3 estimada, aviso de IOF fora do custo, VET no lançamento. */
const path = require('path'), { chromium } = require('playwright');
const APP = 'file://' + path.resolve(__dirname, '..', 'index.html');
let falhas = 0;
function ok(n, a, b) { const c = JSON.stringify(a) === JSON.stringify(b); if (!c) falhas++; console.log((c ? '  ok ' : 'ERRO ') + n + (c ? '' : ' → ' + JSON.stringify(a) + ' ≠ ' + JSON.stringify(b))); }
const trades = [
  { id: 'a', date: '2026-02-02', ticker: 'ITUB4', market: 'BR', side: 'buy', qty: 100, price: 30, fx: 1, taxa: 0.9 },
  { id: 'b', date: '2026-03-02', ticker: 'VT', market: 'US', side: 'buy', qty: 1, price: 100, fx: 5.0 },
  { id: 'c', date: '2026-03-10', ticker: 'VT', market: 'US', side: 'buy', qty: 1, price: 100, fx: 5.3 },
  { id: 'd', date: '2026-04-01', ticker: 'ITUB4', market: 'BR', side: 'div', qty: 1, price: 20, fx: 1 },
  { id: 'e', date: '2026-05-04', ticker: 'ITUB4', market: 'BR', side: 'sell', qty: 40, price: 35, fx: 1, taxa: 0.42 }
];
/* 02/03: lançada sem IOF (VET 5,05); 10/03: lançada com o VET */
const cambio = [['2026-03-02', 100, 5.0, 500, 5, 505], ['2026-03-10', 100, 5.247, 524.7, 5.3, 530]];
async function abrir(b, preco) {
  const pg = await b.newPage(), erros = [];
  pg.on('pageerror', e => erros.push(e.message));
  await pg.clock.setFixedTime(new Date('2026-06-15T12:00:00-03:00'));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.addInitScript(o => { window.__APORTE_TESTE__ = true; localStorage.setItem('minha-carteira-v1', o); },
    JSON.stringify({ trades, cambio, pend: [], keys: {}, fx: { rate: 5.2, src: 'manual' }, quotes: { ITUB4: { price: preco, src: 'manual' }, VT: { price: 100 * preco / 30, src: 'manual' } } }));
  await pg.goto(APP); await pg.waitForFunction(() => window.__aporte); await pg.waitForTimeout(300);
  return { pg, erros };
}
(async () => {
  const b = await chromium.launch();
  for (const [nome, preco] of [['lucro', 40], ['prejuízo', 20]]) {
    const { pg, erros } = await abrir(b, preco);
    const r = await pg.evaluate(() => { const a = window.__aporte, R = a.compute(), V = a.vendaCalc(R), C = a.custosPagos(R), br = V.segs.filter(x => x.k === 'br')[0], n = x => Math.round(x * 100) / 100;
      return { conta: [n(V.pos - V.custo + V.cash - V.valor), n(V.valor - V.contrib - V.lucro), n(R.tot.value + R.tot.cash - R.tot.contrib - R.tot.gain)], tx: n(br.tx), pct: a.taxaB3Pct(), v: br.v, pagos: [n(C.b3), n(C.iof)], baixas: C.baixas.map(x => [x.d, n(x.falta)]), html: a.vendaHtml(R) }; });
    console.log(nome);
    ok('bruto − custos + saldo = líquido; líquido − bolso = lucro; sem dupla contagem', r.conta, [0, 0, 0]);
    const pct = (0.9 + 0.42) / (3000 + 1400);
    ok('taxa da B3 da venda pela média paga', [r.pct.toFixed(8), r.tx], [pct.toFixed(8), Math.round(r.v * pct * 100) / 100]);
    ok('custos já pagos: B3 e IOF', r.pagos, [1.32, 10.3]);
    ok('só a compra sem IOF é avisada', r.baixas, [['2026-03-02', 5]]);
    ok('tela mostra resumo, custos pagos e aviso', ['Resumo', 'Saiu do seu bolso', 'Custos que você já pagou', 'Compra de VT em'].every(t => r.html.includes(t)), true);
    ok('sem erro de JS', erros, []);
    if (nome === 'lucro') {
      const f = await pg.evaluate(() => { const g = id => document.getElementById(id), muda = (id, v) => { g(id).value = v; g(id).dispatchEvent(new Event('change')); };
        muda('f-market', 'US'); muda('f-side', 'buy'); muda('f-date', '2026-03-02'); const com = g('f-fx').value, t = g('fx-show').textContent; muda('f-date', '2026-03-03'); return [com, /com IOF/.test(t), g('f-fx').value === com]; });
      ok('lançamento nos EUA em dia de câmbio usa o dólar pago (VET)', f, ['5.05', true, false].map((x, i) => i === 0 ? '5,05' : x));
    }
    await pg.close();
  }
  await b.close();
  console.log(falhas ? falhas + ' falha(s)' : 'Tudo certo.');
  process.exit(falhas ? 1 : 0);
})();
