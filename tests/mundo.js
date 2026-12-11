/* Maiores do mundo (1.152.0, js/mundo.js): top 100 do mundo em dólar, filtro por região, seta de posições desde ontem, histórico de entradas e saídas,
   acompanhar só para quem negocia nos EUA. Uso: node tests/mundo.js */

const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'), ROOT = path.join(__dirname, '..'), APP = 'http://aporte.test/index.html', NOW = '2026-12-11T10:58:00-03:00';
(async () => { const b = await chromium.launch(); let f = 0; const ok = (m, c, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  const p = await b.newPage({ viewport: { width: 360, height: 692 } }), er = []; p.on('pageerror', e => er.push(e.message));
  await p.clock.setFixedTime(new Date(NOW)); await p.route('**/*', r => { const u = new URL(r.request().url()); if (u.host !== 'aporte.test') return r.abort(); const fl = path.join(ROOT, decodeURIComponent(u.pathname)); if (!fl.startsWith(ROOT) || !fs.existsSync(fl) || fs.statSync(fl).isDirectory()) return r.fulfill({ status: 404, body: '' });
    const ct = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' }[path.extname(fl)] || 'application/octet-stream'; return r.fulfill({ status: 200, contentType: ct + '; charset=utf-8', body: fs.readFileSync(fl) }); });
  await p.addInitScript(() => { window.__APORTE_TESTE__ = true; if (localStorage.getItem('__t')) return; localStorage.clear(); localStorage.setItem('__t', '1');
    const T = [{ id: 'a', side: 'buy', market: 'BR', ticker: 'ITUB4', qty: 100, price: 30, fees: 0, date: '2026-01-05' }];
    localStorage.setItem('minha-carteira-v1', JSON.stringify({ keys: {}, pend: [], trades: T, fx: { rate: 5.5, src: 'manual' }, idxSel: ['ibov', 'usd'], quotes: { ITUB4: { price: 40, prev: 40, at: Date.now(), src: 'auto' } } })) });
  await p.goto(APP); await p.waitForFunction(() => window.__aporte, null, { timeout: 15000 }); await p.waitForTimeout(600);
  const r = await p.evaluate(() => { var L = (s, n, pa, mc, ex) => [s, n, pa, 'Technology Services', mc, 100, 'USD', 1.2, 10, 20, 0.5, 30, 1e11, '', ex];
    var it = [L('NASDAQ:AAPL', 'Apple Inc.', 'United States', 4.9e12, 'NASDAQ'), L('TADAWUL:2222', 'Saudi Arabian Oil Co.', 'Saudi Arabia', 1.7e12, 'TADAWUL'), L('HKEX:700', 'Tencent', 'China', 6e11, 'HKEX'), L('XETR:SAP', 'SAP SE', 'Germany', 3e11, 'XETR')];
    for (var i = 0; i < 120; i++) it.push(L('X:E' + i, 'Empresa ' + i, 'Japan', 2e11 - i * 1e9, 'TSE'));
    MD.d = MD.d || {}; MD.d.mundo = { v: 1, at: Math.floor(Date.now() / 1000), src: 'tradingview', dia: '2026-12-12', it: it, ant: { 'NASDAQ:AAPL': 1, 'TADAWUL:2222': 3, 'HKEX:700': 2 }, hist: [{ d: '2026-12-12', ent: [['XETR:SAP', 'SAP SE', 4]], sai: [['X:OLD', 'Velha SA']] }] };
    showTab('mercado'); MKV = 'ana'; ANV = 'rank'; RKS = 'mundo'; renderMkt(); var B = document.getElementById('mkbody'), q = s => [...B.querySelectorAll(s)];
    var o = { n: q('.mdr').length, seg: q('#anseg button').map(x => x.textContent + (x.getAttribute('aria-pressed') === 'true' ? '*' : '')).join('|'), m2: (q('.mdr')[1].querySelector('.mdm') || {}).textContent, m3: (q('.mdr')[2].querySelector('.mdm') || {}).textContent, m4: (q('.mdr')[3].querySelector('.mdm') || {}).textContent,
      us: !!q('.mdr')[0].querySelector('[data-wtog="AAPL"]'), sa: !q('.mdr')[1].querySelector('[data-wtog]') && /bolsa de origem/.test(q('.mdr')[1].textContent), hist: q('.mdh p').map(x => x.textContent).join('|') };
    document.querySelector('[data-mdr="eu"]').click(); o.eu = [...document.querySelectorAll('#mkbody .mdr .mdn b')].map(x => x.textContent).join(); document.querySelector('[data-mdr="all"]').click();
    return o });
  ok('W1 mostra só as 100 primeiras (de 124 guardadas)', r.n === 100, r.n);
  ok('W2 Rankings tem Maiores do Brasil, Maiores do mundo (marcado) e Altas e baixas', r.seg === 'Maiores do Brasil|Maiores do mundo*|Altas e baixas', r.seg);
  ok('W3 seta desde ontem: Aramco 3º → 2º (▲1), Tencent 2º → 3º (▼1), SAP novo', r.m2 === '▲1' && r.m3 === '▼1' && r.m4 === 'novo', [r.m2, r.m3, r.m4]);
  ok('W4 acompanhar só para quem negocia nos EUA (Apple sim; Aramco mostra os números e explica)', r.us && r.sa, [r.us, r.sa]);
  ok('W5 histórico de quem entrou e saiu', /entrou.*SAP SE entrou em 4º/.test(r.hist) && /saiu.*Velha SA saiu do top 100/.test(r.hist), r.hist);
  ok('W6 filtro Europa: só a SAP (nome curto, sem o "SE")', r.eu === 'SAP', r.eu);
  ok('sem erro de JavaScript', er.length === 0, er);
  await b.close(); if (f) { console.log('✗ ' + f + ' falha(s)'); process.exit(1) } console.log('✓ Maiores do mundo: tudo certo') })();
