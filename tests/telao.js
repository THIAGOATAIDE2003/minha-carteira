/* 12/2026: o telão do topo busca índices, moedas, juros, commodities e bitcoin pelo app (tpLive, servidor de cotações), como as ações.
   O valor do robô só fica quando é mais novo ou quando o app não conseguiu buscar; minério e dólar automático continuam como antes. Uso: node tests/telao.js */
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 360, height: 772 } })).newPage(); let f = 0; const ok = (m, c, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  const er = []; p.on('pageerror', e => er.push(e.message));
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort()); await p.clock.setFixedTime(new Date('2026-12-14T15:00:00Z'));
  await p.addInitScript(() => { window.__APORTE_TESTE__ = 1; localStorage.clear(); localStorage.setItem('minha-carteira-v1', JSON.stringify({ keys: { proxy: 'https://teste.workers.dev' }, pend: [], trades: [], fx: { rate: 5.5, prev: 5.6, src: 'auto' }, quotes: {} })) });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(300);
  const r = await p.evaluate(async () => { const T = Date.parse('2026-12-14T15:00:00Z') / 1000, pedidos = [];
    MD.d = Object.assign(MD.d || {}, { tape: { ts: T - 3600, v: 4, it: [['IBOV', 160000, 159000, 'BRL', 'i', 'ibov', T - 3600], ['PETRÓLEO', 80, 82, 'USD', 'i', 'brent', T - 3600], ['MINÉRIO', 100, 99, 'USD', 'i', 'iron', T - 3600],
      ['OURO', 3700, 3690, 'USD', 'i', 'GLD', T - 60], ['DÓLAR', 5.7, 5.8, 'BRL', 'i', 'usd', T - 3600], ['BITCOIN', 47000, 46000, 'USD', 'i', 'btc', T - 3600]] } });
    window.getJSON = function (u) { pedidos.push(u); return Promise.resolve({ '^BVSP': { p: 165000, prev: 163000, t: T - 300 }, 'BZ=F': { p: 83, prev: 88, t: T - 300 }, 'GC=F': { p: 3600, prev: 3650, t: T - 7200 }, 'BRL=X': { p: 5.9, prev: 5.95, t: T - 60 }, 'BTC-USD': { p: 48000, prev: 47600, t: T - 30 } }) };
    const q = await tpLive(), it = {}; tapeItems().forEach(x => it[x.l] = Math.round(x.v * 100) / 100);
    return { pedido: decodeURIComponent(pedidos[0] || ''), lidos: Object.keys(q || {}).sort().join(), it };
  });
  ok('T1 pede os 13 itens do telão ao servidor de cotações numa chamada só (o mesmo das ações), sem o minério', /^https:\/\/teste\.workers\.dev\/q\?s=\^BVSP,\^GSPC,\^IXIC,\^DJI,BRL=X,EURBRL=X,\^TNX,BZ=F,GC=F,SI=F,ZS=F,KC=F,BTC-USD$/.test(r.pedido), r.pedido);
  ok('T2 preço do app mais novo que o do robô vale no telão (Ibovespa 165.000, petróleo 83, bitcoin 48.000)', r.it.IBOV === 165000 && r.it['PETRÓLEO'] === 83 && r.it.BITCOIN === 48000, r.it);
  ok('T3 preço do robô mais novo que o do app fica (ouro 3.700); minério só do robô (100); dólar automático do app continua (5,5)', r.it.OURO === 3700 && r.it['MINÉRIO'] === 100 && r.it['DÓLAR'] === 5.5, r.it);
  const r2 = await p.evaluate(async () => { window.getJSON = () => Promise.reject(new Error('fora do ar')); TPL = { at: 0, q: {} }; const q = await tpLive(); const it = {}; tapeItems().forEach(x => it[x.l] = x.v); return { q, ibov: it.IBOV } });
  ok('T4 servidor fora do ar: nada quebra e o telão mostra o valor do robô', r2.q === null && r2.ibov === 160000, r2);
  ok('sem erro de JavaScript', er.length === 0, er);
  console.log(f ? '✗ Telão: ' + f + ' falha(s)' : '✓ Telão: tudo certo'); await b.close(); process.exit(f ? 1 : 0) })();
