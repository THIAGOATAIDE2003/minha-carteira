/* 1.169.0: nota única em 5 pilares (js/nota.js), a mesma no Radar e na página da ação. Uso: node tests/nota.js */
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 360, height: 780 } })).newPage(); let f = 0; const ok = (m, c, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  const er = []; p.on('pageerror', e => er.push(e.message));
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.addInitScript(() => { window.__APORTE_TESTE__ = 1; localStorage.clear(); localStorage.setItem('minha-carteira-v1', JSON.stringify({ keys: {}, pend: [], trades: [], fx: { rate: 5, src: 'manual' }, quotes: { BOAA3: { price: 20, prev: 20, at: Date.now(), src: 'auto' } } })) });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(300);
  const r = await p.evaluate(() => {
    const cols = ['cot', 'pl', 'pvp', 'psr', 'dy', 'pativo', 'pebit', 'evebit', 'evebitda', 'mebit', 'ml', 'lc', 'roic', 'roe', 'liq2m', 'pl_r', 'divpl', 'cr5'], d = {}, a = {};
    /* 7 empresas do mesmo subsetor (Programas e Serviços): BOAA3 é a melhor em tudo, RUIM3 a pior; CICL3 (Siderurgia) tem os números da BOAA3 num setor com só ela */
    const mk = (tk, i, sub) => { const x = { cot: 20, pl: 4 + i, pvp: 1 + i / 2, psr: 1, dy: 12 - i, pativo: 1, pebit: 3, evebit: 3 + i, evebitda: 3, mebit: 20, ml: 30 - i * 3, lc: 3 - i * 0.3, roic: 30 - i * 3, roe: 30 - i * 3, liq2m: 5e6, pl_r: 1e9, divpl: 10 + i * 20, cr5: 20 - i * 3 };
      d[tk] = cols.map(c => x[c]); a[tk] = ['', 1, sub] };
    ['BOAA3', 'BBBB3', 'CCCC3', 'DDDD3', 'EEEE3', 'FFFF3', 'RUIM3'].forEach((t, i) => mk(t, i, 'Programas e Serviços')); mk('CICL3', 0, 'Siderurgia');
    MD.d = Object.assign(MD.d || {}, { ts: 99, fund: { cols: cols, d: d, at: 1 }, cat: { a: a, n: { 1: 'Tecnologia' } } }); try { NTC = { k: '', m: {}, g: {} } } catch (e) {}
    const o = {}; ['BOAA3', 'RUIM3', 'CICL3', 'DDDD3'].forEach(t => { const x = notaNova(t); o[t] = x && { n: x.n, p: x.p, ciclo: x.ciclo, peers: x.peers, w: x.w.length } }); return o });
  ok('N1 a melhor do setor em tudo: Preço, Qualidade, Crescimento e Saúde perto de 10 e nota alta', r.BOAA3.p.preco >= 9 && r.BOAA3.p.qual >= 9 && r.BOAA3.p.cresc >= 9 && r.BOAA3.p.saude >= 9 && r.BOAA3.p.div === 10 && r.BOAA3.n >= 9, r.BOAA3);
  ok('N2 a pior do setor: nota baixa', r.RUIM3.n <= 2 && r.RUIM3.p.qual <= 1, r.RUIM3);
  ok('N3 comparada com as 7 do subsetor', r.BOAA3.peers === 7 && !r.BOAA3.ciclo, r.BOAA3.peers);
  ok('N4 a do meio fica perto de 5', Math.abs(r.DDDD3.n - 5) <= 1.5, r.DDDD3);
  ok('N5 cíclica (Siderurgia, comparada com o mercado porque o setor é pequeno) perde 1,5 e ganha o aviso', r.CICL3.ciclo && r.CICL3.w === 1 && r.CICL3.peers === 8, r.CICL3);
  const pg = await p.evaluate(() => { const x = notaNova('BOAA3'), d = { cur: 'BRL', price: 20, k: {} }; let h = '', res = null, velha = null; try { h = anResumo('BOAA3', d) } catch (e) { h = 'ERRO ' + e.message } try { res = skNums('BOAA3', d, {}, null).res } catch (e) { res = 'ERRO ' + e.message } try { velha = stkAna('BOAA3', d).score } catch (e) {}
    const div = document.createElement('div'); setHtml(div, h); const ans = div.querySelector('.ans'); return { n: num(x.n, 1), ans: ans ? ans.textContent.trim() : null, res: res, velha: velha, como: /média de 5 pilares/.test(div.textContent) && /Qualidade/.test(div.textContent) } });
  ok('N6 página da ação: o número da nota e o atalho "Nota" mostram a nota única; a conta antiga (stkAna) continua igual por trás', pg.ans && pg.ans.indexOf(pg.n) >= 0 && parseFloat(pg.res.replace(',', '.')) === parseFloat(pg.n.replace(',', '.')) && pg.velha != null && pg.como, pg);
  const rd = await p.evaluate(() => { const O = tk => ({ tk: tk, d: { cur: 'BRL', price: 20, k: {} }, score: 9, A: { chips: [['Qualidade', 'Alta']], N: {} }, cf: { n: 'Alta', w: [] }, al: [], fx: { ok: false, motivo: 'x' } });
    window.opData = () => ({ W: [], M: [], D: [O('RUIM3'), O('DDDD3'), O('BOAA3')], X: [], n: 0, cand: 8 }); const div = document.createElement('div'); setHtml(div, radarHtml());
    return [...div.querySelectorAll('.rdr')].map(x => x.dataset.rdtk + ':' + x.querySelector('.rdnt').textContent + ':' + x.querySelectorAll('.rdpil i').length) });
  ok('N7 Radar: só nota única 6 ou mais (a pior e a do meio saem, mesmo com nota antiga 9), com as 5 barrinhas', rd.length === 1 && /^BOAA3:/.test(rd[0]) && /:5$/.test(rd[0]), rd);
  ok('sem erro de JavaScript', er.length === 0, er);
  console.log(f ? '✗ Nota única: ' + f + ' falha(s)' : '✓ Nota única: tudo certo'); await b.close(); process.exit(f ? 1 : 0) })();
