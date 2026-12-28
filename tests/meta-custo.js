/* 1.183.2: o progresso da meta usa o Custo dos ativos, não o Patrimônio total. Uso: node tests/meta-custo.js */
const path = require('path'), { chromium } = require('playwright');
let falhas = 0;
function ok(n, c, x) { if (!c) falhas++; console.log((c ? '  ok ' : 'ERRO ') + n + (c ? '' : ' → ' + JSON.stringify(x))); }
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), erros = [];
  p.on('pageerror', e => erros.push(e.message));
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.addInitScript(() => { window.__APORTE_TESTE__ = 1; localStorage.clear(); localStorage.setItem('minha-carteira-v1', JSON.stringify({ keys: {}, pend: [], fx: { rate: 5 }, quotes: { ALFA3: { price: 30, at: Date.now(), src: 'manual' } }, trades: [{ id: 'a', side: 'buy', market: 'BR', ticker: 'ALFA3', qty: 1000, price: 10, date: '2026-01-05' }], metas: { anos: { [new Date().getFullYear()]: 40000 } } })); });
  await p.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__aporte);
  const ler = () => p.evaluate(() => { showTab('resumo'); MTOPEN = 1; render(); const R = compute(); return { custo: custoAtivos(R), pat: R.tot.value + R.tot.cash, pc: document.querySelector('#summary .imeta .imp').textContent, pil: document.querySelector('#summary [data-hero="inv"] .num').textContent, painel: metasHtml(R), ia: String(asCtx('oi')) }; });
  let r = await ler();
  ok('meta = 10.000 de custo em 40.000 (25%), com patrimônio de 30.000', r.custo === 10000 && r.pat === 30000 && r.pc === '25,00%', r);
  ok('a pílula Custo dos ativos mostra o mesmo valor', /10\.000,00/.test(r.pil), r.pil);
  ok('quadro Ajustar e assistente usam o custo', /Seu custo dos ativos é R\$\s10\.000,00/.test(r.painel) && /custo dos ativos: R\$\s10\.000,00/.test(r.ia), 0);
  await p.evaluate(() => { S.quotes.ALFA3.price = 50; CMEMO = null; });
  r = await ler(); ok('preço sobe: patrimônio muda, a meta não', r.pat === 50000 && r.pc === '25,00%', r.pc);
  await p.evaluate(() => { S.trades.push({ id: 'b', side: 'buy', market: 'BR', ticker: 'ALFA3', qty: 1000, price: 20, fx: 1, date: '2026-02-05' }); CMEMO = null; });
  r = await ler(); ok('nova compra: custo e meta atualizam sozinhos (75%)', r.custo === 30000 && r.pc === '75,00%', r);
  ok('sem erro de JS', !erros.length, erros);
  await b.close(); console.log(falhas ? falhas + ' falha(s)' : 'Tudo certo.'); process.exit(falhas ? 1 : 0);
})();
