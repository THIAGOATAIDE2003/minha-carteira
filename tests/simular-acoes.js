/* Alocação › Editar metas › Simular ações (1.153.0): ranking, vender/comprar por ação, dividir pelo ranking, nada muda até "Usar como metas". Uso: node tests/simular-acoes.js */
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 390, height: 840 } })).newPage(); let f = 0; const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  const er = []; p.on('pageerror', e => er.push(e.message));
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.addInitScript(() => { window.__APORTE_TESTE__ = 1; localStorage.clear();
    const T = [{ id: 'a', side: 'buy', market: 'BR', ticker: 'ALFA3', qty: 100, price: 10, taxa: 0, date: '2026-11-02' }, { id: 'b', side: 'buy', market: 'BR', ticker: 'BETA3', qty: 100, price: 10, taxa: 0, date: '2026-11-02' }, { id: 'c', side: 'buy', market: 'US', ticker: 'VT', qty: 10, price: 100, fx: 5, taxa: 0, date: '2026-11-02' }];
    localStorage.setItem('minha-carteira-v1', JSON.stringify({ keys: {}, pend: [], trades: T, fx: { rate: 5, src: 'manual' }, quotes: { ALFA3: { price: 10, prev: 10, at: Date.now(), src: 'auto' }, BETA3: { price: 10, prev: 10, at: Date.now(), src: 'auto' }, VT: { price: 100, prev: 100, at: Date.now(), src: 'auto' } },
      plano: { t: { BR: 40, US: 60, RF: 0 }, a: { ALFA3: 25, BETA3: 15 }, f: { t: 5, a: 2 } } })) });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(300);
  /* carteira: ALFA3 1.000 + BETA3 1.000 + VT 5.000 = 7.000 */
  const a = await p.evaluate(() => { showTab('carteira'); alocOpen(); PLED = true; alocRender(); document.querySelector('[data-smopen="1"]').click();
    var r = { lista: SMA.l.map(function (x) { return x.tk + ':' + x.p }) };
    SMPX.GAMA3 = 20; document.getElementById('smq').value = 'gama3'; document.querySelector('[data-smadd]').click();
    document.getElementById('smq').value = 'GAMA3'; document.querySelector('[data-smadd]').click(); r.dup = document.getElementById('smmsg').textContent;
    document.getElementById('smq').value = 'XX'; document.querySelector('[data-smadd]').click(); r.inv = document.getElementById('smmsg').textContent;
    SMA.l[0].p = 10; SMA.l[1].p = 20; SMA.l[2].p = 10; smRedraw();
    var C = smConta(plFoto(compute())); r.it = C.it.map(function (x) { return [x.tk, Math.round(x.d), x.n] }); r.ven = Math.round(C.ven); r.com = Math.round(C.com); r.soma = C.soma;
    r.txt = document.getElementById('smbox').innerText.replace(/\s+/g, ' '); r.plano = JSON.stringify(S.plano.a);
    return r });
  ok(a.lista.join() === 'ALFA3:25,BETA3:15', 'S1 começa com as ações que você tem, na ordem e com a meta de hoje', a.lista);
  ok(a.it.length === 3 && a.it[2][0] === 'GAMA3' && /já está na lista/.test(a.dup) && /sigla/.test(a.inv), 'S2 adiciona ação nova em maiúsculas; recusa repetida e sigla errada', a);
  ok(JSON.stringify(a.it) === JSON.stringify([['ALFA3', -300, 30], ['BETA3', 400, 40], ['GAMA3', 700, 35]]) && a.ven === 300 && a.com === 1100, 'S3 10/20/10% de 7.000: ALFA3 vende 300 (30 ações), BETA3 compra 400 (40), GAMA3 compra 700 (35 a R$ 20)', a);
  ok(/Soma: 40% de 40% ✓/.test(a.txt) && /Falta R\$\s?800/.test(a.txt) && /isentas de IR/.test(a.txt), 'S4 soma bate com Ações, mostra o aporte que falta (1.100 − 300) e o aviso de IR', a.txt);
  ok(a.plano === '{"ALFA3":25,"BETA3":15}', 'S5 simular não muda as metas', a.plano);
  const r = await p.evaluate(() => { document.querySelector('[data-smm="rank"]').click(); var x = SMA.l.map(function (y) { return y.p }); document.querySelector('[data-smup="2"]').click(); var o = SMA.l.map(function (y) { return y.tk }).join(); var ro = !!document.querySelector('[data-smp="0"][readonly]'); return { p: x, o: o, ro: ro, rk: smRank(5, 20) } });
  ok(r.p.join() === '20,13.5,6.5' && r.o === 'ALFA3,GAMA3,BETA3' && r.ro, 'S6 dividir pelo ranking: 40% em 3 = 20 / 13,5 / 6,5; ▲ troca a ordem; % fica travado', r);
  ok(r.rk.reduce((s, v) => s + v, 0) === 20 && r.rk[0] >= r.rk[1], 'S7 ranking de 5 em 20% soma 20 e o 1º leva mais', r.rk);
  const u = await p.evaluate(() => { document.querySelector('[data-smm="eu"]').click(); SMA.l[0].p = 20; SMA.l[1].p = 15; SMA.l[2].p = 5; smRedraw(); document.querySelector('[data-smusa]').click();
    var h = document.getElementById('alocbd').innerText; return { a: S.plano.a, t: S.plano.t, pend: S.pend.some(function (x) { return x.k === 'plano' }), gama: /GAMA3/.test(h), it: plFoto(compute()).t.BR.it.map(function (x) { return x.k + ':' + x.v }).join() } });
  ok(JSON.stringify(u.a) === '{"ALFA3":20,"GAMA3":15,"BETA3":5}' && u.t.BR === 40 && u.pend, 'S8 Usar como metas grava as metas das ações (e vai para a nuvem)', u);
  ok(u.gama && u.it === 'ALFA3:1000,BETA3:1000,GAMA3:0', 'S9 ação que você ainda não tem aparece na Alocação com zero', u);
  ok(er.length === 0, 'sem erro de JavaScript', er);
  console.log(f ? '✗ Simular ações: ' + f + ' falha(s)' : '✓ Simular ações: tudo certo'); await b.close(); process.exit(f ? 1 : 0) })();
