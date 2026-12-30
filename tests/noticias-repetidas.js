/* 1.183.2: manchetes repetidas viram um aviso só, sem perder notícias diferentes; café arábica e prata ficam fora. Uso: node tests/noticias-repetidas.js */
const path = require('path'), { chromium } = require('playwright');
let falhas = 0;
function ok(n, a, b) { const c = JSON.stringify(a) === JSON.stringify(b); if (!c) falhas++; console.log((c ? '  ok ' : 'ERRO ') + n + (c ? '' : ' → ' + JSON.stringify(a) + ' ≠ ' + JSON.stringify(b))); }
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), erros = [];
  p.on('pageerror', e => erros.push(e.message));
  await p.clock.setFixedTime(new Date('2026-12-28T15:00:00-03:00'));
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.addInitScript(() => { window.__APORTE_TESTE__ = 1; localStorage.clear(); localStorage.setItem('minha-carteira-v1', JSON.stringify({ keys: {}, pend: [], quotes: {}, trades: [{ id: 'a', side: 'buy', market: 'BR', ticker: 'SBSP3', qty: 10, price: 100, date: '2026-01-05' }] })); });
  await p.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__aporte);
  const r = await p.evaluate(() => {
    const H = ['Arujá vai à Justiça contra Sabesp e pede multa diária de R$ 100 mil', 'Prefeitura de Arujá processa Sabesp e solicita multa diária de R$ 100 mil', 'Justiça acata pedido de Arujá e manda Sabesp regularizar abastecimento sob pena de multa diária de R$ 20 mil'];
    const it = t => ({ t, s: 'J', d: today(), l: 'https://x/' + encodeURIComponent(t), g: 1 });
    MD.d = { risk: { ac: { SBSP3: [it(H[0])] }, fatos: {} } };
    localStorage.setItem(RISKSK, '{}');
    const um = riAlerts().length;
    MD.d.risk.ac.SBSP3 = [it(H[1]), it(H[0])];
    const dois = riAlerts(), chaves = Object.values(JSON.parse(localStorage.getItem(RISKSK)));
    MD.d.risk.ac.SBSP3 = [it(H[2]), it(H[1]), it(H[0])];
    const tres = riAlerts().length;
    NT.d = { at: Date.now() / 1000, itens: [H[0], 'Preço do café arábica sobe em Nova York', 'Prata dispara e renova recorde', 'Camil (CAML3) lucra mais com café em alta', 'Ouro fecha em alta recorde'].map((t, i) => ({ id: 'n' + i, t, s: 'J', d: Date.now() / 1000 - 60, l: 'https://x/n' + i, c: 'BR', sc: 14, n: 3 })) };
    MD.d.tape = { ts: Date.now() / 1000, it: [['Prata', 30, 25, '', '', 'silver'], ['Café', 30, 25, '', '', 'coffee'], ['Brent', 90, 80, '', '', 'brent']] };
    const nd = ndItems();
    return { um, dois: dois.length, mesmaHora: new Set(chaves).size, tres, feed: ntItems().map(x => x.id), risco: nd.filter(z => z.tag === 'Risco').length, cvm: nd.filter(z => z.tag === 'CVM').length, mv: mvAlerts().map(m => m.k) };
  });
  ok('uma manchete: um aviso', r.um, 1);
  ok('outro jornal com o mesmo fato: continua um aviso, já conhecido', [r.dois, r.mesmaHora], [1, 1]);
  ok('fato novo sobre a mesma empresa (R$ 20 mil) avisa', r.tres, 2);
  ok('café arábica e prata fora do feed; empresa e ouro ficam', r.feed, ['n0', 'n3', 'n4']);
  ok('a manchete que já é notícia não repete como aviso, e manchete não sai como CVM', [r.risco, r.cvm], [1, 0]);
  ok('prata e café não geram aviso de movimento', r.mv, ['brent']);
  ok('sem erro de JS', erros, []);
  await b.close(); console.log(falhas ? falhas + ' falha(s)' : 'Tudo certo.'); process.exit(falhas ? 1 : 0);
})();
