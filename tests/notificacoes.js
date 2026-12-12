/* Sininho (1.147.0): Movimento forte vem direto da faixa do robô (petróleo −5% avisa mesmo sem estar na sua lista e sem motivo da IA),
   1 aviso por dia e por direção, bolsa fechada não repete a variação de ontem; Notícias no sininho só das suas ações ou grandes (3+ jornais ou muito importantes).
   Na 1.146.1 N1, N2, N5 e N6 FALHAM. Uso: node tests/notificacoes.js */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'), ROOT = path.join(__dirname, '..'), APP = 'http://aporte.test/index.html', NOW = '2026-12-11T10:58:00-03:00';
(async () => { const b = await chromium.launch(); let f = 0; const ok = (m, c, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  const p = await b.newPage({ viewport: { width: 360, height: 692 } }), er = []; p.on('pageerror', e => er.push(e.message));
  await p.clock.setFixedTime(new Date(NOW)); await p.route('**/*', r => { const u = new URL(r.request().url()); if (u.host !== 'aporte.test') return r.abort(); const fl = path.join(ROOT, decodeURIComponent(u.pathname)); if (!fl.startsWith(ROOT) || !fs.existsSync(fl) || fs.statSync(fl).isDirectory()) return r.fulfill({ status: 404, body: '' });
    const ct = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' }[path.extname(fl)] || 'application/octet-stream'; return r.fulfill({ status: 200, contentType: ct + '; charset=utf-8', body: fs.readFileSync(fl) }); });
  await p.addInitScript(() => { window.__APORTE_TESTE__ = true; if (localStorage.getItem('__t')) return; localStorage.clear(); localStorage.setItem('__t', '1');
    const T = [{ id: 'a', side: 'buy', market: 'BR', ticker: 'ITUB4', qty: 100, price: 30, fees: 0, date: '2026-01-05' }];
    localStorage.setItem('minha-carteira-v1', JSON.stringify({ keys: {}, pend: [], trades: T, fx: { rate: 5.5, src: 'manual' }, idxSel: ['ibov', 'usd'], quotes: { ITUB4: { price: 40, prev: 40, at: Date.now(), src: 'auto' } } })) });
  await p.goto(APP); await p.waitForFunction(() => window.__aporte, null, { timeout: 15000 }); await p.waitForTimeout(600);
  const r = await p.evaluate(() => { var ag = Math.floor(Date.now() / 1000); MD.d = MD.d || {}; MD.d.why = { v: 1, at: ag, it: {} };
    MD.d.tape = { ts: ag, it: [['PETRÓLEO', 85.18, 90.18, 'USD', 'i', 'brent', ag - 600], ['IBOV', 166324, 165566, 'BRL', 'i', 'ibov', ag - 300], ['S&P 500', 7046, 7258, 'USD', 'i', 'SPY', ag - 20 * 3600], ['OURO', 3754, 3745, 'USD', 'i', 'GLD', ag - 300], ['MGLU3', 9, 10, 'BRL', 's', '', ag - 25 * 3600]] };
    NT.seen = Date.now() - 1000; localStorage.removeItem(LS + '-mvseen');
    var a = mvAlerts(), k = a.map(x => x.k + ':' + x.p.toFixed(1)), u1 = ntUnread(); ndRender(); var h = document.getElementById('nd-b').innerHTML;
    var t1 = a[0] && a[0].ts; var a2 = mvAlerts(); var same = a2[0] && a2[0].ts === t1;
    MD.d.why.it.brent = { p: -5.5, u: 2, at: ag, ok: 1, t: 'Petróleo cai com aumento de produção da Opep.', n: [] }; var a3 = mvAlerts();
    NT.d = { at: ag, itens: [{ id: '1', t: 'Itaú anuncia recompra de ações', s: 'G1', d: ag - 600, l: 'https://g1.globo.com/a', c: 'BR', sc: 7, n: 1 }, { id: '2', t: 'Petróleo despenca após decisão da Opep', s: 'InfoMoney', d: ag - 900, l: 'https://x.com/b', c: 'EX', sc: 9, n: 3 },
      { id: '3', t: 'Varejo tem semana morna no país', s: 'UOL Economia', d: ag - 300, l: 'https://x.com/c', c: 'BR', sc: 8, n: 1 }, { id: '4', t: 'Fed corta juros e bolsas disparam', s: 'Exame', d: ag - 100, l: 'https://x.com/d', c: 'EX', sc: 14, n: 1 }] };
    ND.tab = 'all'; NT.seen = 0; ndRender(); var hn = document.getElementById('nd-b').innerText; ND.tab = 'all';
    return { k: k, u1: u1, mov: /PETRÓLEO|Petróleo/i.test(h) && /data-ndw="brent"/.test(h) && /Queda forte hoje/.test(h), same: same, why: a3[0] && a3[0].e && /Opep/.test(a3[0].e.t), hn: hn, first: (h.match(/data-ndt="(\w+)"/g) || [])[1], tk: [...document.querySelectorAll('#nd-b .ndtk')].map(x => x.textContent), big: [...document.querySelectorAll('#nd-b .ndhot')].map(x => x.textContent) } });
  ok('N1 petróleo −5,5% (fora da sua lista) e Ibovespa +0,5%? só o petróleo avisa; S&P de ontem e ação de 25 h atrás não; ouro +0,2% não', r.k.length === 1 && /^brent:-5\.5/.test(r.k[0]), r.k);
  ok('N2 aviso aparece no sininho mesmo sem motivo da IA ("Queda forte hoje") e conta como novo', r.mov && r.u1 >= 1, [r.mov, r.u1]);
  ok('N3 o mesmo movimento não vira aviso novo a cada atualização (1 por dia e direção)', r.same, r.same);
  ok('N4 quando a IA explica, o motivo entra no aviso', r.why, r.why);
  ok('N5 Notícias no sininho: das suas ações (Itaú) e grandes (3 jornais, ou Fed com juros); a comum fica só no ícone de jornal', /Itaú anuncia/.test(r.hn) && /Petróleo despenca/.test(r.hn) && /Fed corta juros/.test(r.hn) && !/Varejo tem semana/.test(r.hn), r.hn.slice(0, 300));
  ok('N6 (1.164.0) só dois botões em cima: Todas e Suas ações', r.first === 'data-ndt="mine"', r.first);
  ok('N7 (1.148.0) notícia sua tem a etiqueta do código (ITUB4); grande mostra quantos jornais', r.tk.indexOf('ITUB4') >= 0 && r.big.indexOf('3 jornais') >= 0, [r.tk, r.big]);
  const al = await p.evaluate(() => { DV.up = [{ tk: 'ITUB4', tipo: 'JCP', dc: '2026-11-30', pay: '2027-01-04', val: 2.28, q: 100, r: 0.0228 }]; localStorage.setItem(LS + '-dvseen', JSON.stringify({})); ND.tab = 'all'; ndRender(); var it = document.querySelector('#nd-b .ndal'), d = document.querySelector('#nd .ndb'); return it ? [getComputedStyle(it).position, Math.round(it.getBoundingClientRect().height), Math.round(d.getBoundingClientRect().height)] : null });
  ok('N8 (1.148.1) aviso de dividendo é um item normal da lista, não ocupa a tela inteira', al && al[0] !== 'fixed' && al[1] < 140, al);
  /* N-lado (1.153.3): arrastar as abas (Tudo/Mercado/...) para o lado não fecha a gaveta; arrastar fora delas fecha */
  const nl = await p.evaluate(async () => { ndOpen(); await new Promise(r => setTimeout(r, 350));
    const sw = (el, x0, x1) => { const y = el.getBoundingClientRect().top + 10, mk = x => new Touch({ identifier: 1, target: el, clientX: x, clientY: y });
      el.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [mk(x0)], changedTouches: [mk(x0)] })); el.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [mk(x1)] })) };
    const ch = document.querySelector('#nd .ndt'), rola = ch.scrollWidth > ch.clientWidth; sw(ch.querySelector('button:last-child'), 300, 100); await new Promise(r => setTimeout(r, 300)); const aberta = !document.getElementById('nd').hidden;
    sw(document.querySelector('#nd h2, #nd .ndhd, #nd') , 300, 100); await new Promise(r => setTimeout(r, 400)); return { rola: rola, aberta: aberta, fechou: document.getElementById('nd').hidden } });
  ok('N-lado (1.164.0: os 2 botões não rolam de lado) arrastar para o lado fecha a gaveta', nl.fechou, nl);
  ok('sem erro de JavaScript', er.length === 0, er);
  await b.close(); if (f) { console.log('✗ ' + f + ' falha(s)'); process.exit(1) } console.log('✓ Notificações: tudo certo') })();
