/* 1.166.0: Mercado em 3 colunas que cabem na tela (Brasil | Commodities e Moedas | Índices e Exterior), limites por coluna e pré-mercado em laranja. Uso: node tests/mercado-colunas.js */
const { chromium } = require('playwright'); const path = require('path');
const abre = async (b, quando, W) => { const p = await (await b.newContext({ viewport: { width: 360, height: 772 } })).newPage(); const er = []; p.on('pageerror', e => er.push(e.message));
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort()); await p.clock.setFixedTime(new Date(quando));
  await p.addInitScript(W => { window.__APORTE_TESTE__ = 1; localStorage.clear(); const q = {}; W.concat(['VT']).forEach((t, i) => q[t] = { price: 10 + i, prev: 10 + i, at: Date.now(), src: 'auto' });
    localStorage.setItem('minha-carteira-v1', JSON.stringify({ keys: { proxy: 'https://teste.workers.dev' }, pend: [], trades: [{ id: 'a', side: 'buy', market: 'US', ticker: 'VT', qty: 1, price: 100, fx: 5, date: '2026-01-05' }], watch: W.concat(['VT']), fx: { rate: 5, src: 'manual' }, quotes: q })) }, W);
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(300); return [p, er] };
(async () => { const b = await chromium.launch(); let f = 0, ers = []; const ok = (m, c, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  const BR = ['PETR4', 'VALE3', 'ITUB4', 'BBAS3', 'BBDC4', 'ABEV3', 'WEGE3', 'B3SA3', 'BBSE3', 'SUZB3', 'RENT3', 'PRIO3'];
  let [p, er] = await abre(b, '2026-12-14T15:00:00Z', BR);
  let r = await p.evaluate(() => { showTab('mercado'); MKV = 'home'; renderMkt(); const g = document.querySelector('.pn3'), nav = document.querySelector('nav.tabs').getBoundingClientRect().top, cols = [...g.children];
    const fundo = Math.max(...[...g.querySelectorAll('.pni')].map(x => x.getBoundingClientRect().bottom));
    return { cols: cols.map(c => [...c.querySelectorAll('.pnh b')].map(x => x.textContent).join('|')), br: cols[0].querySelectorAll('.pni').length, m2: cols[0].classList.contains('pnm2'), fundo: fundo, nav: nav, cheio: mkCabe('t', 'PETR3'), cabeUS: mkCabe('t', 'AAPL'), w: document.documentElement.scrollWidth } });
  ers = ers.concat(er);
  ok('C1 colunas: Brasil | Moedas | Índices e Exterior', r.cols[0] === 'Brasil' && r.cols[2].indexOf('Exterior') >= 0 && r.cols[1].indexOf('Exterior') < 0, r.cols);
  ok('C2 12 ações no Brasil cabem na tela (linha compacta), nada passa da barra de baixo', r.br === 12 && r.m2 && r.fundo <= r.nav + 1 && r.w <= 360, r);
  ok('C3 Brasil cheio (12): avisa ao pôr a 13ª; Índices e Exterior ainda cabem', /já tem 12/.test(r.cheio) && r.cabeUS === '', [r.cheio, r.cabeUS]);
  const pre = await p.evaluate(() => mkPre('VT')); ok('C4 com o mercado de Nova York aberto (10h) não tem pré-mercado', pre === null, pre); await p.context().close();
  [p, er] = await abre(b, '2026-12-14T13:00:00Z', ['PETR4']);   // 8h em Nova York, segunda
  r = await p.evaluate(() => { const ts = Math.floor(Date.now() / 1000) - 3600 * 12; MD.d = MD.d || {}; MD.d.tape = { ts: ts, it: [['IBOV', 120000, 119000, 'BRL', 'i', 'ibov', ts], ['VT', 155, 154, 'USD', 's', '', ts], ['AAPL', 200, 199, 'USD', 's', '', ts], ['PETR4', 30, 29, 'BRL', 's', '', ts]] }; try { tapeMerge() } catch (e) {} EXT.VT = { d: { fase: 'pre', p: 160, ref: 155, t: Date.now() / 1000 - 60 }, at: Date.now() }; showTab('mercado'); MKV = 'home'; renderMkt(); renderTape(); TPK = ''; renderTape();
    const it = document.querySelector('.pni[data-stk="VT"]'), pc = it && it.querySelector('.pnpc'), tp = document.querySelector('#tape [data-tp="VT"] em');
    return { pre: mkPre('VT'), cls: pc && pc.className, txt: pc && pc.textContent, val: it && it.querySelector('.pnv').textContent, tape: tp ? [tp.className, tp.textContent] : null, cor: pc && getComputedStyle(pc).color } });
  ers = ers.concat(er);
  ok('C5 pré-mercado (8h em Nova York): VT 160 sobre 155 = +3,23% em laranja no Mercado', r.pre && Math.abs(r.pre.pct - 3.2258) < 0.001 && /pnpre/.test(r.cls) && /\+3,23%/.test(r.txt) && /160,00/.test(r.val) && r.cor === 'rgb(255, 159, 67)', r);
  ok('C6 na faixa preta também fica laranja', r.tape && r.tape[0] === 'o' && /3,23%/.test(r.tape[1]), r.tape);
  const sab = await p.evaluate(() => { const D = Date.now; Date.now = () => Date.parse('2026-12-12T13:00:00Z'); const RD = Date; window.Date = class extends RD { constructor(...a) { super(...(a.length ? a : [Date.now()])) } static now() { return Date.parse('2026-12-12T13:00:00Z') } }; const x = mkHoraPre(); window.Date = RD; return x });
  ok('C7 sábado não tem pré-mercado', sab === false, sab); await p.context().close();
  ok('sem erro de JavaScript', ers.length === 0, ers);
  console.log(f ? '✗ Mercado colunas: ' + f + ' falha(s)' : '✓ Mercado colunas: tudo certo'); await b.close(); process.exit(f ? 1 : 0) })();
