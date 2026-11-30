/* Lucro real do período (1.105.0, js/inicio-real.js): conta feita à mão com ALFA3 inventada.
   100 un. a R$ 10 antes da janela (fecham a 10 em 01/10); compra 50 a R$ 12 em 15/10 (taxa 5); vende 30 a R$ 13 em 10/11 (taxa 3); fecha a R$ 14 em 27/11.
   Lucro = 120×14 − 100×10 − (50×12+5) + (30×13−3) = 1680 − 1000 − 605 + 387 = 462; base = 1000 + 605 = 1605; 462/1605 = 28,79%. */
const path = require('path');
const { chromium } = require('playwright');
const APP = 'file://' + path.join(process.env.APORTE_APP_DIR || path.resolve(__dirname, '..'), 'index.html');
let falhas = 0, total = 0;
const ok = (n, c, x) => { total++; if (!c) { falhas++; console.log('✗', n, x === undefined ? '' : JSON.stringify(x).slice(0, 500)); } };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 360, height: 740 }, timezoneId: 'America/Sao_Paulo', locale: 'pt-BR' }), p = await ctx.newPage(), erros = [];
  p.on('pageerror', e => erros.push(e.message));
  await ctx.route(u => !/^(file|data):/.test(u.toString()), r => r.abort());
  await p.addInitScript(() => { window.__APORTE_TESTE__ = true; });
  await p.clock.setFixedTime(new Date('2026-11-27T11:30:00-03:00'));
  await p.goto(APP); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(900);
  const r = await p.evaluate(() => {
    var d = s => Date.parse(s) / 864e5, o = {};
    MD.d = { at: Date.now(), tape: { ts: Date.now() / 1000, it: [] }, idx: {}, hist: { ALFA3: { d: [[d('2026-10-01'), 10], [d('2026-10-15'), 12], [d('2026-11-10'), 13], [d('2026-11-27'), 14]], w: [] } } };
    S.quotes = {}; S.watch = []; S.example = false;
    S.trades = [
      { ticker: 'ALFA3', market: 'BR', side: 'buy', qty: 100, price: 10, date: '2026-09-01', taxa: 0 },
      { ticker: 'ALFA3', market: 'BR', side: 'buy', qty: 50, price: 12, date: '2026-10-15', taxa: 5 },
      { ticker: 'ALFA3', market: 'BR', side: 'sell', qty: 30, price: 13, date: '2026-11-10', taxa: 3 }];
    heroOpen('dia'); STK.rng = '6mo'; heroRender();
    var t = () => $('stk-b').textContent.replace(/\s+/g, ' ').replace(/ /g, ' ');
    o.preco = t(); o.btn0 = [].map.call(document.querySelectorAll('[data-dreal]'), x => x.getAttribute('data-dreal') + ':' + x.getAttribute('aria-pressed')).join(',');
    document.querySelector('[data-dreal="1"]').click(); o.real = t(); o.btn1 = [].map.call(document.querySelectorAll('[data-dreal]'), x => x.getAttribute('data-dreal') + ':' + x.getAttribute('aria-pressed')).join(',');
    o.svg = document.querySelectorAll('#stk-b .gch svg').length;
    document.querySelector('[data-dreal="0"]').click(); o.volta = t();
    heroOpen('dia'); o.reabre = !STK.real;
    return o;
  });
  ok('botões: preço marcado ao abrir', r.btn0 === '0:true,1:false', r.btn0);
  ok('lucro real: R$ 462,00', /462,00/.test(r.real), r.real);
  ok('lucro real: 28,79%', /28,79/.test(r.real), r.real);
  ok('botões: lucro real marcado', r.btn1 === '0:false,1:true', r.btn1);
  ok('gráfico desenhado', r.svg >= 1, r.svg);
  ok('voltar ao preço: texto de antes (título sem "· lucro real")', !/hoje · lucro real/.test(r.volta) && /Quanto as ações que você tem hoje/.test(r.volta), r.volta);
  ok('não lembra a escolha ao reabrir', r.reabre === true);
  ok('sem erro de JS', erros.length === 0, erros);
  await b.close();
  console.log(falhas ? '✗ Lucro real: ' + falhas + ' falha(s) de ' + total : '✓ Lucro real: ' + total + ' conferências ok'); process.exit(falhas ? 1 : 0);
})();
