/* 1.168.0: Radar (antigas Ideias): topo, Vigia da sua carteira, Descobertas, tela da empresa com Acompanhar e Não gosto. Uso: node tests/radar.js */
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 360, height: 780 } })).newPage(); let f = 0; const ok = (m, c, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  const er = []; p.on('pageerror', e => er.push(e.message));
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.addInitScript(() => { window.__APORTE_TESTE__ = 1; localStorage.clear();
    localStorage.setItem('minha-carteira-v1', JSON.stringify({ keys: {}, pend: [], trades: [{ id: 'a', side: 'buy', market: 'BR', ticker: 'CART3', qty: 10, price: 10, date: '2026-01-05' }, { id: 'b', side: 'buy', market: 'BR', ticker: 'BOMM3', qty: 10, price: 10, date: '2026-01-05' }, { id: 'c', side: 'buy', market: 'US', ticker: 'VT', qty: 1, price: 100, fx: 5, date: '2026-01-05' }], fx: { rate: 5, src: 'manual' }, quotes: {} })) });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(300);
  await p.evaluate(() => { const O = (tk, v) => { v = v || {}; return { tk: tk, d: { cur: 'BRL', price: 10, k: {} }, score: v.score == null ? 8 : v.score, A: { chips: [['Qualidade', 'Alta']], N: { dy: 5 } }, cf: { n: 'Alta', w: [] }, al: v.al || [], gq: { t: 'balanço do 3º tri de 2026 · preço sem hora' },
      fx: { ok: true, cons: 12, oti: 18, cen: 15, opp: true, est: 'abaixo', F: brl, espPct: 0.4, ms: 0.2, trap: v.trap } } };
    window.__R = { W: [], M: [O('CART3', { trap: 'lucro' }), O('BOMM3')], D: [O('NOVA3', { score: 8.4 }), O('DESC3', { score: 6.2 })], X: [], n: 0, cand: 157 };
    window.opData = function () { return window.__R }; showTab('mercado'); MKV = 'home'; renderMkt(); document.querySelector('[data-mkgo="comp"]').click() });
  await p.waitForTimeout(300);
  let r = await p.evaluate(() => { const m = document.getElementById('mkbody'); return { tit: document.getElementById('mkvt').textContent, txt: m.innerText.replace(/\s+/g, ' '), abas: !!m.querySelector('[data-anv^="opp:"]'), selo: !!m.querySelector('.opbdg, .opbadge'),
    vig: [...m.querySelectorAll('.rdvr')].map(x => x.dataset.stk + ':' + x.querySelector('.rddot').className.replace('rddot ', '') + ':' + x.querySelector('small').textContent), desc: [...m.querySelectorAll('.rdr')].map(x => x.dataset.rdtk + ':' + x.querySelector('.rdnt').textContent), w: document.documentElement.scrollWidth } });
  ok('R1 Radar: título, "157 empresas analisadas", Vigia e Descobertas; sem as abas Sua lista/Sua carteira/Novas', r.tit === 'Radar' && /157 empresas analisadas/.test(r.txt) && /Vigia da sua carteira/.test(r.txt) && /Descobertas/.test(r.txt) && !r.abas && !/Sua lista|Sua carteira|Novas/.test(r.txt) && r.w <= 360, r);
  ok('R2 Vigia: ação com armadilha fica laranja com o motivo; a outra "Tudo em ordem · balanço do 3º tri"; VT cinza (EUA)', r.vig[0] === 'CART3:rd-at:Armadilha de valor: o lucro caiu 3 trimestres seguidos; o cenário central foi rebaixado' && /^BOMM3:rd-ok:Tudo em ordem · balanço do 3º tri de 2026$/.test(r.vig[1]) && /^VT:rd-nd:/.test(r.vig[2]), r.vig);
  ok('R3 Descobertas só de quem você não tem, com a nota', r.desc.join() === 'NOVA3:8,4,DESC3:6,2', r.desc);
  await p.click('[data-rdtk="NOVA3"]'); await p.waitForTimeout(200);
  r = await p.evaluate(() => ({ bar: !document.getElementById('rdbar').hidden, mkvb: document.getElementById('mkvb').hidden, tit: document.getElementById('rdtit').textContent, card: !!document.querySelector('#mkbody .opk'), aberto: !!document.querySelector('#mkbody .opd:not([hidden])'), btn: [...document.querySelectorAll('#mkbody .rdb')].map(x => x.textContent) }));
  ok('R4 tocar na empresa: tela dela com "‹ Radar", cartão aberto, Acompanhar e Não gosto', r.bar && r.mkvb && r.tit === 'NOVA3' && r.card && r.aberto && r.btn.join() === '⭐ Acompanhar,🚫 Não gosto', r);
  await p.click('[data-rdnao="NOVA3"]'); await p.waitForTimeout(200);
  r = await p.evaluate(() => { localStorage.setItem(AVSK, JSON.stringify({ v: 1, ini: '', at: Date.now(), cand: 1, t: {}, ck: {}, log: [{ k: 'n1', ty: 'nova', tk: 'NOVA3', g: 2, gv: 5, ts: Date.now(), tx: 'Nova ideia', sub: '', n: 0, tks: [] }, { k: 'n2', ty: 'nova', tk: 'DESC3', g: 2, gv: 5, ts: Date.now(), tx: 'Nova ideia', sub: '', n: 0, tks: [] }] })); AV.st = null; AV.rd = 0;
    return { naoS: S.radarNao.join(), pend: S.pend.some(x => x.t === 'cfg' && x.k === 'radarNao'), lista: [...document.querySelectorAll('#mkbody .rdr')].map(x => x.dataset.rdtk).join(), esc: /Escondidas por você \(1\)/.test(document.getElementById('mkbody').innerText), bar: document.getElementById('rdbar').hidden, av: avAlertas().map(a => a.tk).join() } });
  ok('R5 Não gosto: volta para a lista sem a empresa, vai para "Escondidas", some do aviso de Nova ideia e vai para a nuvem', r.naoS === 'NOVA3' && r.pend && r.lista === 'DESC3' && r.esc && r.bar && r.av === 'DESC3', r);
  await p.evaluate(() => document.querySelector('.rdesc').open = true); await p.click('.rdesc [data-rdnao="NOVA3"]'); await p.waitForTimeout(200);
  ok('R6 Mostrar de novo devolve a empresa', await p.evaluate(() => [...document.querySelectorAll('#mkbody .rdr')].map(x => x.dataset.rdtk).join() === 'NOVA3,DESC3' && S.radarNao.length === 0));
  await p.click('[data-rdtk="DESC3"]'); await p.waitForTimeout(150); await p.click('#rdbar [data-rdback]'); await p.waitForTimeout(150);
  ok('R7 ‹ Radar volta para a lista', await p.evaluate(() => RDTK === '' && document.getElementById('rdbar').hidden && !!document.querySelector('#mkbody .rdtop')));
  ok('sem erro de JavaScript', er.length === 0, er);
  console.log(f ? '✗ Radar: ' + f + ' falha(s)' : '✓ Radar: tudo certo'); await b.close(); process.exit(f ? 1 : 0) })();
