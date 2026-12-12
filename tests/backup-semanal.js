/* Cópia semanal da carteira: grava backups/carteira-AAAA-MM-DD.json uma vez por semana, sem tocar no carteira.json */
const path = require('path'), { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), pg = await b.newPage(), puts = [], erros = [];
  pg.on('pageerror', e => erros.push(e.message));
  const conteudo = Buffer.from(JSON.stringify({ versao: 1, trades: [], cambio: [] })).toString('base64');
  await pg.route('**/*', r => {
    const u = r.request().url(), m = r.request().method();
    if (u.startsWith('file:')) return r.continue();
    if (u.includes('api.github.com')) {
      if (m === 'PUT') { puts.push(u); return r.fulfill({ status: 201, contentType: 'application/json', body: '{}' }); }
      return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ sha: 'abc', content: conteudo, size: 10 }) });
    }
    return r.abort();
  });
  await pg.addInitScript(() => { window.__APORTE_TESTE__ = true; if (!sessionStorage.getItem('ok')) { localStorage.clear(); localStorage.setItem('minha-carteira-v1', JSON.stringify({ keys: { gh: 'x', repo: 'a/b' }, pend: [], trades: [] })); sessionStorage.setItem('ok', '1'); } });
  await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html'));
  await pg.waitForFunction(() => window.__aporte); await pg.waitForTimeout(1500);
  const bk = puts.filter(u => /backups\/carteira-\d{4}-\d{2}-\d{2}\.json/.test(u)).length;
  const outros = puts.filter(u => /contents\/carteira\.json/.test(u)).length;
  await pg.evaluate(() => window.__aporte.ghSync && window.__aporte.ghSync(true)); await pg.waitForTimeout(1200);
  const bk2 = puts.filter(u => /backups\//.test(u)).length;
  let ok = true; const c = (n, v) => { console.log((v ? '✓ ' : '✗ ') + n); if (!v) ok = false; };
  c('grava 1 cópia semanal', bk === 1); c('não altera o carteira.json', outros === 0); c('não repete na mesma semana', bk2 === 1); c('sem erro de página', !erros.length);
  await b.close(); if (!ok) process.exit(1); console.log('✓ Cópia semanal: tudo certo');
})();
