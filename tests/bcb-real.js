/* Teste de INTEGRAÇÃO REAL com o Banco Central (precisa de internet; não entra na suíte offline). Uso: node tests/bcb-real.js [pasta de saída]
   1) SGS 1 (venda) e SGS 10813 (compra)  2) Olinda PTAX, boletim de Fechamento  3) arquivo oficial de fechamento do dia (www4.bcb.gov.br/Download/fechamento/AAAAMMDD.csv)
   4) o próprio app, num navegador de verdade (CORS + CSP), pelas duas fontes. Não usa nenhum dado de usuário: só períodos genéricos. */
const fs = require('fs'), path = require('path'), http = require('http');
const OUT = process.argv[2] || 'bcb-out'; fs.mkdirSync(OUT, { recursive: true });
let f = 0; const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ') + m + (x === undefined ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
const iso = d => d.toISOString().slice(0, 10), br = s => s.slice(8) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4), us = s => s.slice(5, 7) + '-' + s.slice(8) + '-' + s.slice(0, 4);
const INI = '2020-01-01', FIM = iso(new Date());
async function get(u, json = true) { for (let i = 0; i < 4; i++) { try { const r = await fetch(u, { signal: AbortSignal.timeout(30000) }); if (r.status === 404) return { status: 404 }; if (!r.ok) throw new Error('HTTP ' + r.status); return { status: r.status, body: json ? await r.json() : await r.text() } } catch (e) { if (i === 3) return { status: 0, err: String(e.message || e) }; await new Promise(s => setTimeout(s, 3000 * (i + 1))) } } }
(async () => {
  const sgs = async n => { const r = await get(`https://api.bcb.gov.br/dados/serie/bcdata.sgs.${n}/dados?formato=json&dataInicial=${br(INI)}&dataFinal=${br(FIM)}`); const o = {}; (Array.isArray(r.body) ? r.body : []).forEach(x => { const p = x.data.split('/'); o[`${p[2]}-${p[1]}-${p[0]}`] = parseFloat(x.valor) }); return o };
  const v = await sgs(1), c = await sgs(10813);
  ok(Object.keys(v).length > 1000 && Object.keys(c).length > 1000, 'SGS 1 e 10813 responderam de verdade', [Object.keys(v).length, Object.keys(c).length]);
  const semFim = await get(`https://api.bcb.gov.br/dados/serie/bcdata.sgs.1/dados?formato=json&dataInicial=${br(INI)}`);
  ok(Array.isArray(semFim.body) && semFim.body.length > 1000, 'SGS aceita a consulta como o app faz (só dataInicial)', [semFim.status, semFim.body && semFim.body.length]);
  const ol = await get(`https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/CotacaoDolarPeriodo(dataInicial=@dataInicial,dataFinalCotacao=@dataFinalCotacao)?@dataInicial=%27${us(INI)}%27&@dataFinalCotacao=%27${us(FIM)}%27&$top=100000&$format=json&$select=cotacaoCompra,cotacaoVenda,dataHoraCotacao`);
  const bol = (ol.body && ol.body.value) || [], ov = {}, oc = {}, n = {};
  bol.forEach(x => { const d = x.dataHoraCotacao.slice(0, 10); n[d] = (n[d] || 0) + 1; ov[d] = x.cotacaoVenda; oc[d] = x.cotacaoCompra });
  ok(Object.keys(ov).length > 1000, 'Olinda CotacaoDolarPeriodo respondeu de verdade', [ol.status, bol.length, Object.keys(ov).length]);
  console.log('boletins por dia na Olinda (contagem de dias):', JSON.stringify(Object.values(n).reduce((a, k) => (a[k] = (a[k] || 0) + 1, a), {})));
  const filt = await get(`https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/CotacaoDolarPeriodo(dataInicial=@dataInicial,dataFinalCotacao=@dataFinalCotacao)?@dataInicial=%2701-01-2024%27&@dataFinalCotacao=%2701-31-2024%27&$filter=tipoBoletim%20eq%20%27Fechamento%27&$top=100&$format=json&$select=cotacaoCompra,cotacaoVenda,dataHoraCotacao,tipoBoletim`);
  console.log('Olinda com filtro tipoBoletim:', filt.status, JSON.stringify((filt.body && filt.body.value || []).slice(0, 2)), filt.body && filt.body.value && filt.body.value.length);
  const dif = (a, b) => Object.keys(a).filter(d => b[d] === undefined || Math.abs(a[d] - b[d]) > 0.00005);
  const dv = dif(v, ov), dc = dif(c, oc), so = Object.keys(ov).filter(d => v[d] === undefined);
  ok(dv.length === 0, 'SGS 1 = cotação de VENDA do fechamento da Olinda em todos os dias', dv.slice(0, 10).map(d => [d, v[d], ov[d]]));
  ok(dc.length === 0, 'SGS 10813 = cotação de COMPRA do fechamento da Olinda em todos os dias', dc.slice(0, 10).map(d => [d, c[d], oc[d]]));
  ok(so.length === 0, 'nenhum dia na Olinda que falte no SGS', so.slice(0, 10));
  ok(Object.keys(v).every(d => c[d] !== undefined && c[d] < v[d]), 'em todos os dias compra < venda');
  /* arquivo oficial do dia */
  const amostra = ['2021-12-31', '2022-06-15', '2022-12-30', '2023-12-29', '2024-01-02', '2024-03-28', '2024-06-28', '2024-12-18', '2024-12-31', '2025-06-24', '2025-12-31', '2026-06-23', '2026-09-22'];
  for (const d of amostra) { const r = await get(`https://www4.bcb.gov.br/Download/fechamento/${d.replace(/-/g, '')}.csv`, false); const l = String(r.body || '').split('\n').map(x => x.split(';')).find(x => x[3] === 'USD');
    const vc = l && parseFloat(l[4].replace(',', '.')), vv = l && parseFloat(l[5].replace(',', '.'));
    if (v[d] === undefined) ok(r.status === 404 || !l, d + ': sem cotação no SGS e sem arquivo oficial', [r.status]); else ok(l && Math.abs(vc - c[d]) < 0.00005 && Math.abs(vv - v[d]) < 0.00005, d + ': arquivo oficial de fechamento = SGS (compra, venda)', [vc, vv, c[d], v[d], r.status]) }
  /* sem publicação */
  for (const d of ['2023-12-30', '2023-12-31', '2024-01-01', '2024-02-12', '2024-02-13', '2024-03-29', '2024-12-25', '2025-01-01', '2026-06-04']) { const r = await get(`https://www4.bcb.gov.br/Download/fechamento/${d.replace(/-/g, '')}.csv`, false); console.log('dia', d, '| SGS:', v[d] === undefined ? 'sem cotação' : v[d], '| Olinda:', ov[d] === undefined ? 'sem cotação' : ov[d], '| arquivo:', r.status) }
  console.log('COTACOES-2026 ' + Object.keys(v).filter(d => d >= '2026-05-25').sort().map(d => d + ':' + v[d] + ':' + c[d]).join(' '));
  fs.writeFileSync(path.join(OUT, 'ptax.json'), JSON.stringify({ baixadoEm: new Date().toISOString(), venda: v, compra: c, olindaVenda: ov, olindaCompra: oc }));
  /* o app num navegador de verdade */
  const { chromium } = require('playwright'); const root = path.join(__dirname, '..');
  const srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); try { const t = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }[path.extname(p)] || 'application/octet-stream'; const b = fs.readFileSync(p); s.writeHead(200, { 'content-type': t }); s.end(b) } catch (e) { s.writeHead(404); s.end() } });
  await new Promise(r => srv.listen(8799, r));
  const b = await chromium.launch(), pg = await b.newPage(); const blocked = []; pg.on('console', m => { if (/Refused|CORS|blocked/i.test(m.text())) blocked.push(m.text().slice(0, 200)) });
  await pg.addInitScript(() => { window.__APORTE_TESTE__ = true; localStorage.clear(); localStorage.setItem('minha-carteira-v1', JSON.stringify({ keys: {}, pend: [], trades: [], quotes: {} })) });
  await pg.route('**/*', r => /localhost|bcb\.gov\.br/.test(r.request().url()) ? r.continue() : r.abort());
  await pg.goto('http://localhost:8799/'); await pg.waitForFunction(() => window.__aporte, null, { timeout: 20000 });
  const run = () => pg.evaluate(() => { S.trades = [{ id: 'a', side: 'buy', market: 'US', ticker: 'VT', qty: 1, price: 100, date: '2021-01-04' }]; PT.v = {}; PT.c = {}; PT.kv = []; PT.kc = []; PT.at = 0; PT.src = ''; PT.busy = false; return ptLoad().then(() => ({ src: PT.src, err: PT.err, n: PT.kv.length, v: PT.v['2024-12-18'], c: PT.c['2024-12-18'], ult: PT.kv[PT.kv.length - 1] })) });
  const a1 = await run(); ok(a1.src === 'sgs' && a1.v === v['2024-12-18'] && a1.c === c['2024-12-18'], 'APP no navegador, fonte principal (SGS) real: carregou sem bloqueio de CORS/CSP', a1);
  await pg.route(/api\.bcb\.gov\.br/, r => r.abort());
  const a2 = await run(); ok(a2.src === 'olinda' && a2.v === v['2024-12-18'] && a2.c === c['2024-12-18'], 'APP no navegador, 2ª fonte (Olinda) REAL, com a principal derrubada', a2);
  ok(blocked.length === 0, 'nenhum bloqueio de CORS/CSP no console', blocked.slice(0, 3));
  await b.close(); srv.close();
  console.log(f ? 'FALHOU ' + f : 'tudo certo'); process.exit(f ? 1 : 0)
})();
