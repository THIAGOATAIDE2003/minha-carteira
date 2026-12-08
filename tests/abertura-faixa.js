/* Abertura da B3 (10:00): o robô roda às 10:00 e o Yahoo ainda dá o fechamento de ontem como "último". Com a hora do último negócio
   em cada item (7º campo), a faixa mostra variação zero até sair o 1º negócio do dia. Uso: node tests/abertura-faixa.js */
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(), p = await b.newPage(); let f = 0; const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++; };
  await p.clock.setFixedTime(new Date('2026-12-08T13:11:00Z'));   // terça, 10:11 em Brasília, B3 aberta
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.addInitScript(() => { window.__APORTE_TESTE__ = 1; });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(300);
  const r = await p.evaluate(() => { const ts = Date.UTC(2026, 11, 8, 13, 0, 45) / 1000, ontem = Date.UTC(2026, 11, 7, 20, 7) / 1000, hoje = Date.UTC(2026, 11, 8, 13, 5) / 1000;
    const it = [['SUZB3', 52.34, 52.44, 'BRL', 's', '', ontem], ['VALE3', 60, 59, 'BRL', 's', '', hoje], ['PETR4', 42.18, 41.78, 'BRL', 's', '']];
    MD.d = { ts: ts, at: new Date(ts * 1000).toISOString(), tape: { ts: ts, it: it } }; TPTS = 0; try { tapeMerge() } catch (e) {}
    const o = {}; tapeItems().forEach(x => { o[x.l] = x.p }); o.lvS = (livePx('SUZB3') || {}).pct; return o });
  ok(Math.abs(r.SUZB3) < 0.005, 'último negócio de ontem: faixa com variação zero (era −0,19% às 10:11)', r);
  ok(Math.abs(r.VALE3 - (60 / 59 - 1) * 100) < 1e-6, 'último negócio de hoje: mostra a variação', r);
  ok(r.PETR4 != null && Math.abs(r.PETR4) > 0.5, 'robô antigo (sem o 7º campo): continua como antes', r);
  ok(r.lvS == null || Math.abs(r.lvS) < 0.005, 'preço único (livePx) do SUZB3 também sem a variação de ontem', r);
  await b.close(); console.log(f ? '✗ Abertura: ' + f + ' falha(s)' : '✓ Abertura da faixa ok'); process.exit(f ? 1 : 0); })().catch(e => { console.log('ERRO', e.message); process.exit(1); });
