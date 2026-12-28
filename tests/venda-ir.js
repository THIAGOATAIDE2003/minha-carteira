/* IR da simulação de venda e da aba Imposto (1.183.0): ações, ETF, FII, isenção, day trade, Tesouro, prejuízo e despesas contadas uma vez só. */
const path = require('path'), { chromium } = require('playwright');
const APP = 'file://' + path.resolve(__dirname, '..', 'index.html');
let falhas = 0;
function ok(n, a, b) { const c = JSON.stringify(a) === JSON.stringify(b); if (!c) falhas++; console.log((c ? '  ok ' : 'ERRO ') + n + (c ? '' : ' → ' + JSON.stringify(a) + ' ≠ ' + JSON.stringify(b))); }
let n = 0;
const T = (side, date, ticker, qty, price, taxa) => ({ id: 'x' + (++n), side, date, ticker, market: 'BR', qty, price, fx: 1, taxa });
(async () => {
  const b = await chromium.launch(), pg = await b.newPage(), erros = [];
  pg.on('pageerror', e => erros.push(e.message));
  await pg.clock.setFixedTime(new Date('2026-06-15T12:00:00-03:00'));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.addInitScript(() => { window.__APORTE_TESTE__ = true; });
  await pg.goto(APP); await pg.waitForFunction(() => window.__aporte);
  const rodar = (trades, quotes, classe, dtc) => pg.evaluate(([trades, quotes, classe, dtc]) => {
    S.trades = trades; S.cambio = []; S.classe = classe; S.dtc = dtc; S.quotes = {}; Object.keys(quotes).forEach(k => S.quotes[k] = { price: quotes[k], src: 'manual' }); CMEMO = null;
    const r = x => Math.round(x * 100) / 100, R = compute(), V = vendaCalc(R), br = V && V.segs.filter(s => s.k === 'br')[0], D = irData();
    return { br: br && { ir: r(br.ir), tx: r(br.tx), custo: r(br.custo), cust: r(br.td.cust) }, conta: V && [r(V.valor - V.contrib - V.lucro), r(R.tot.gain - V.custo - V.lucro)], fees: r(R.tot.fees),
      meses: D.rows.map(m => ({ m: m.m, acao: r(m.acao.g), etf: r(m.etf.g), fii: r(m.fii.g), dt: r(m.dt.g), bruto: r(m.bruto), irrf: r(m.irrf), pdt: r(m.pdt) })),
      warn: D.warn.length, tipos: trades.map(t => brTipo(t.ticker)).join(), html: vendaHtml(R) || '' };
  }, [trades, quotes, classe || null, dtc || null]);

  let r = await rodar([T('buy', '2026-01-05', 'PETR4', 1000, 30, 30)], { PETR4: 33 });
  ok('ações: taxa de compra e de venda saem do ganho (15% de 2.937)', [r.br.ir, r.br.tx, r.br.custo], [440.55, 33, 473.55]);
  ok('despesas uma vez só: paga (30) no ganho, venda (33) e IR no custo', [r.fees, r.conta], [30, [0, 0]]);
  ok('percentual da taxa na tela', /estimativa de 0,1%/.test(r.html), true);

  r = await rodar([T('buy', '2026-01-05', 'BOVA11', 100, 100, 10)], { BOVA11: 120 });
  ok('ETF: 15% sem a isenção de 20 mil', [r.tipos, r.br.ir], ['etf', 296.7]);

  r = await rodar([T('buy', '2026-01-05', 'HGLG11', 100, 100, 10)], { HGLG11: 120 });
  ok('FII: 20% sem isenção', [r.tipos, r.br.ir], ['fii', 395.6]);

  r = await rodar([T('buy', '2026-01-05', 'ITUB4', 100, 100, 10)], { ITUB4: 120 });
  ok('ações até 20 mil no mês: isento', [r.br.ir, r.br.tx], [0, 12]);
  r = await rodar([T('buy', '2026-01-05', 'ITUB4', 100, 100), T('buy', '2026-01-05', 'PETR4', 1000, 10), T('sell', '2026-06-02', 'PETR4', 1000, 11)], { ITUB4: 120 });
  ok('isenção olha o mês todo: 11 mil já vendidos + 12 mil agora passam de 20 mil (15% de 3.000 menos a taxa de 0,03% na venda)', r.br.ir, 449.46);

  const par = [T('buy', '2026-05-04', 'PETR4', 100, 8), T('buy', '2026-05-11', 'PETR4', 50, 10), T('sell', '2026-05-11', 'PETR4', 100, 12)], k = 'PETR4|2026-05-11';
  r = await rodar(par, { PETR4: 12 });
  ok('sem conferir a corretora: não vira day trade e é sinalizado', [r.meses[0].dt, r.meses[0].acao, r.warn], [0, 333.33, 1]);
  r = await rodar(par, { PETR4: 12 }, null, { [k]: 0 });
  ok('corretoras diferentes: operação comum, sem aviso', [r.meses[0].dt, r.meses[0].acao, r.warn], [0, 333.33, 0]);
  r = await rodar(par, { PETR4: 12 }, null, { [k]: 1 });
  ok('mesma corretora: só as 50 casadas são day trade; o resto sai pelo médio antigo', [r.meses[0].dt, r.meses[0].acao, r.meses[0].bruto, r.meses[0].irrf], [100, 200, 20, 1]);
  const hoje = [T('buy', '2026-06-15', 'PETR4', 100, 10)];
  r = await rodar(hoje, { PETR4: 12 });
  ok('comprado hoje sem conferir: simulação trata como comum e avisa', [r.br.ir, /Day trade não conferido/.test(r.html)], [0, true]);
  r = await rodar(hoje, { PETR4: 12 }, null, { 'PETR4|2026-06-15': 1 });
  ok('comprado hoje, mesma corretora confirmada: 20% sem isenção (200 menos a taxa de 0,36)', r.br.ir, 39.93);
  r = await rodar([T('buy', '2026-05-04', 'BOVA11', 100, 10), T('buy', '2026-05-11', 'PETR4', 100, 10), T('sell', '2026-05-11', 'PETR4', 100, 9), T('sell', '2026-05-12', 'BOVA11', 100, 11)], {}, null, { 'PETR4|2026-05-11': 1 });
  ok('prejuízo de day trade não abate operação comum', [r.meses[0].bruto, r.meses[0].pdt], [15, 100]);

  /* simulação sem misturar categorias (sem histórico de taxa: 0,03% na venda) */
  r = await rodar([T('buy', '2026-05-04', 'PETR4', 100, 10), T('sell', '2026-05-04', 'PETR4', 100, 9), T('buy', '2026-01-05', 'BOVA11', 100, 100)], { BOVA11: 120 }, null, { 'PETR4|2026-05-04': 1 });
  ok('prejuízo guardado de day trade não reduz o IR comum da venda', r.br.ir, 299.46);
  r = await rodar([T('buy', '2026-01-05', 'ITUB4', 100, 10), T('sell', '2026-02-02', 'ITUB4', 100, 5), T('buy', '2026-06-15', 'BOVA11', 100, 100)], { BOVA11: 120 }, null, { 'BOVA11|2026-06-15': 1 });
  ok('prejuízo guardado de operação comum não reduz o IR de day trade', r.br.ir, 399.28);
  r = await rodar([T('buy', '2026-01-05', 'BOVA11', 200, 100), T('sell', '2026-06-02', 'BOVA11', 100, 120), T('buy', '2026-06-15', 'PETR4', 100, 10)], { BOVA11: 80, PETR4: 12 }, null, { 'PETR4|2026-06-15': 1 });
  ok('venda com perda comum não apaga o IR de day trade', r.br.ir, 39.93);

  r = await rodar([T('buy', '2026-01-05', 'TESOURO-IPCA+2032', 1, 10000)], { 'TESOURO-IPCA+2032': 11000 });
  ok('Tesouro: sem taxa de venda da B3, IR de 22,5% na fonte e custódia de 161 dias', [r.br.tx, r.br.ir, r.br.cust, r.br.custo], [0, 225, 9.7, 234.7]);
  r = await rodar([T('buy', '2026-01-05', 'TESOURO-SELIC+2029', 1, 9000)], { 'TESOURO-SELIC+2029': 9500 });
  ok('Tesouro Selic até 10 mil: sem custódia', [r.br.cust, r.br.ir], [0, 112.5]);
  r = await rodar([T('buy', '2026-05-04', 'TESOURO-IPCA+2032', 10, 3000), T('sell', '2026-05-20', 'TESOURO-IPCA+2032', 10, 2900)], {});
  ok('Tesouro não entra no DARF nem vira prejuízo de ações', r.meses, []);

  r = await rodar([T('buy', '2026-01-05', 'PETR4', 1000, 30, 30)], { PETR4: 25 });
  ok('prejuízo: nenhum imposto', r.br.ir, 0);
  r = await rodar([T('buy', '2026-01-05', 'PETR4', 1000, 30, 30)], { PETR4: 30.04 });
  ok('ganho menor que as despesas: nenhum imposto', r.br.ir, 0);
  r = await rodar([T('buy', '2026-01-05', 'BOVA11', 100, 100), T('buy', '2026-01-05', 'HGLG11', 100, 100)], { BOVA11: 80, HGLG11: 90 });
  ok('ETF e FII no prejuízo: nenhum imposto', r.br.ir, 0);

  r = await rodar([T('buy', '2026-01-05', 'XPTO11', 100, 100)], { XPTO11: 120 });
  ok('11 desconhecido: avisa para conferir o tipo', /Confira o tipo de XPTO11/.test(r.html), true);
  r = await rodar([T('buy', '2026-01-05', 'XPTO11', 100, 100)], { XPTO11: 120 }, { XPTO11: 'etf' });
  ok('tipo escolhido por você vale no lugar do ticker', [r.tipos, r.br.ir, /Confira o tipo/.test(r.html)], ['etf', 299.46, false]);
  ok('sem erro de JS', erros, []);
  await b.close();
  console.log(falhas ? falhas + ' falha(s)' : 'Tudo certo.');
  process.exit(falhas ? 1 : 0);
})();
