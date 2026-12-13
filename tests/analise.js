/* 1.174.0: Mercado › Análise abre numa tela inicial com 6 atalhos (Maiores do Brasil, Altas e baixas, Maiores do mundo, Filtrar, Comparar, Para estudar)
   e os setores da B3 em grupos com nomes simples; o setor aberto tem mediana, dica e colunas próprias; as telas antigas continuam a um toque. Uso: node tests/analise.js */
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 360, height: 772 } })).newPage(); let f = 0; const ok = (m, c, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  const er = []; p.on('pageerror', e => er.push(e.message));
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort()); await p.clock.setFixedTime(new Date('2026-12-14T15:00:00Z'));
  await p.addInitScript(() => { window.__APORTE_TESTE__ = 1; localStorage.clear(); localStorage.setItem('minha-carteira-v1', JSON.stringify({ keys: {}, pend: [], trades: [], fx: { rate: 5.5, prev: 5.6, src: 'auto' }, quotes: {}, watch: ['ITUB4', 'AAPL'] })) });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(300);
  await p.evaluate(() => {
    const cols = ['cot', 'pl', 'pvp', 'psr', 'dy', 'pativo', 'pebit', 'evebit', 'evebitda', 'mebit', 'ml', 'lc', 'roic', 'roe', 'liq2m', 'pl_r', 'divpl', 'cr5'];
    const row = (pl, pvp, dy, roe, liq) => cols.map(c => ({ pl, pvp, dy, roe, liq2m: liq, cot: 10 })[c] || 0);
    MD.d = Object.assign(MD.d || {}, {
      cat: { n: { 20: 'Intermediários Financeiros', 37: 'Serviços Financeiros Diversos', 14: 'Energia Elétrica', 99: 'Setor Novo Qualquer' },
        a: { ITUB4: ['', 20, 'Bancos'], BBAS3: ['', 20, 'Bancos'], BBDC4: ['', 20, 'Bancos'], B3SA3: ['', 37, 'Bolsa'], ZERO3: ['', 20, 'Bancos'], EQTL3: ['', 14, 'Energia'], XPTO3: ['', 99, 'X'], SEMS3: ['', null, ''] } },
      fund: { cols, d: { ITUB4: row(9, 2, 7, 21, 9e8), BBAS3: row(4, 0.7, 9, 18, 8e8), BBDC4: row(7, 0.8, 11, 13, 7e8), B3SA3: row(15, 4, 6, 30, 6e8), ZERO3: row(0, 0, 0, 0, 5e8), EQTL3: row(30, 2.5, 1, 9, 5e8), XPTO3: row(10, 1, 3, 10, 4e8), SEMS3: row(10, 1, 3, 10, 4e8) } } });
    showTab('mercado'); MKV = 'home'; render() });
  await p.click('[data-mkgo="rank"]'); await p.waitForTimeout(200);
  const q = s => p.evaluate(s => [...document.querySelectorAll(s)].map(x => x.innerText.replace(/\s+/g, ' ').trim()), s);
  const v = () => p.evaluate(() => [MKV, ANV, document.getElementById('mkvt').textContent, document.querySelector('#mkvb .cvbk span').textContent]);
  ok('A1 Análise abre na tela inicial com os 6 atalhos', JSON.stringify(await q('.anat button')) === JSON.stringify(['🏆 Maiores do Brasil', '📈 Altas e baixas', '🌎 Maiores do mundo', '🔎 Filtrar', '⚖️ Comparar', '⭐ Para estudar']) && (await v()).join() === 'ana,ini,Análise,Mercado', [await q('.anat button'), await v()]);
  const st = await q('.anst button > b');
  ok('A2 setores em grupos: Bancos e financeiras junta 2 setores do Fundamentus; setor desconhecido cai em Outros; sem setor fica de fora', JSON.stringify(st) === JSON.stringify(['Bancos e financeiras', 'Energia elétrica', 'Outros']) && /^5 ações/.test((await q('.anst .anse small'))[0]), [st, await q('.anst button small')]);
  await p.click('[data-anset="ban"]'); await p.waitForTimeout(150);
  const hd = await q('.anrh'), rows = await q('.anr:not(.anrh)'), tx = (await q('.antx'))[0];
  ok('A3 setor aberto: colunas P/VP, DY, ROE; título no topo; voltar diz Análise', /P\/VP DY ROE/.test(hd[0]) && (await v()).join() === 'ana,set,Bancos e financeiras,Análise', [hd, await v()]);
  ok('A4 ordem por mais negociadas; ação sem dado nenhum mostra — (não 0)', rows[0].indexOf('ITUB4') >= 0 && /ZERO3.*— — —$/.test(rows[4]), rows);
  ok('A5 mediana e dica de banco no texto', /dividendos de 9,00% ao ano e P\/L 9 e P\/VP 2\./.test(tx.replace(/ /g, ' ')) && /olhe mais ROE e P\/VP/.test(tx), tx);
  await p.click('[data-anso="dy"]'); await p.waitForTimeout(100);
  ok('A6 ordenar por dividendos: maior primeiro, sem dado no fim', JSON.stringify((await q('.anr:not(.anrh) .cct b')).map(x => x.split(' ')[0])) === JSON.stringify(['BBDC4', 'BBAS3', 'ITUB4', 'B3SA3', 'ZERO3']), await q('.anr:not(.anrh) .cct b'));
  await p.click('[data-ancmp]'); await p.waitForTimeout(150);
  ok('A7 "Comparar" do setor abre o comparador com as 2 primeiras', (await p.evaluate(() => [ANV, CMP.join()])).join() === 'cmp,BBDC4,BBAS3' && (await v())[2] === 'Comparar', await p.evaluate(() => [ANV, CMP]));
  await p.click('[data-mkback]'); await p.waitForTimeout(100); const vb = await v();
  await p.click('[data-mkback]'); await p.waitForTimeout(100); const vb1 = await v();
  await p.click('[data-mkback]'); await p.waitForTimeout(100); const vb2 = await v();
  ok('A8 voltar: do comparador para o setor, depois Análise, depois Mercado', vb.slice(0, 2).join() === 'ana,set' && vb1.slice(0, 2).join() === 'ana,ini' && vb2[0] === 'home', [vb, vb1, vb2]);
  await p.click('[data-mkgo="rank"]'); await p.waitForTimeout(100);
  const at = {}; for (const k of ['br', 'dia', 'mundo']) { await p.click('[data-ango="' + k + '"]'); await p.waitForTimeout(100); at[k] = (await p.evaluate(() => ANV + ':' + RKS + ':' + document.getElementById('mkvt').textContent + ':' + document.querySelectorAll('#anseg button').length)); await p.click('[data-mkback]'); await p.waitForTimeout(80) }
  ok('A9 os atalhos levam às telas de sempre (Maiores do Brasil, Altas e baixas, Maiores do mundo, com as 3 abas)', at.br === 'rank:mc:Maiores do Brasil:3' && at.dia === 'rank:dia:Altas e baixas:3' && at.mundo === 'rank:mundo:Maiores do mundo:3', at);
  await p.click('[data-ango="scr"]'); await p.waitForTimeout(100); const scr = await p.evaluate(() => [ANV, !!document.querySelector('[data-scr]')]); await p.click('[data-mkback]');
  await p.click('[data-ango="est"]'); await p.waitForTimeout(100); const est = await q('#mkbody .mkr .mkn b');
  ok('A10 Filtrar abre os filtros prontos; Para estudar lista o ☆ Acompanhar', scr.join() === 'scr,true' && est.join() === 'ITUB4,AAPL', [scr, est]);
  await p.click('[data-mkback]'); await p.waitForTimeout(100);
  const larg = await p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth && [...document.querySelectorAll('.anat button,.anst button')].every(e => e.getBoundingClientRect().right <= innerWidth));
  await p.click('[data-anset="ban"]'); await p.waitForTimeout(100); const sb = await q('.ansb button'); await p.click('[data-ansub="Bolsa"]'); await p.waitForTimeout(100);
  ok('A12 subsetores viram chips e filtram a lista', sb.join('|') === 'Todas (5)|Bancos (4)|Bolsa (1)' && (await q('.anr:not(.anrh) .cct b')).join() === 'B3SA3', [sb, await q('.anr:not(.anrh) .cct b')]);
  await p.click('[data-mkback]'); await p.click('[data-ango="scr"]'); await p.waitForTimeout(100); await p.click('[data-anfm="1"]'); await p.waitForTimeout(100);
  await p.evaluate(() => { MD.d.fund.d.BBAS3[MD.d.fund.cols.indexOf('dy')] = 45 });
  await p.click('[data-anfp*="Limpar"]').catch(() => {}); await p.evaluate(() => { const b = [...document.querySelectorAll('[data-anfp]')].find(x => x.textContent === 'Limpar'); b.click() }); await p.waitForTimeout(100);
  const tudo = await q('.anr:not(.anrh) .cct b');
  await p.fill('#anf-dy', '7'); await p.waitForTimeout(700); const dy7 = await q('.anr:not(.anrh) .cct b'), foco = await p.evaluate(() => document.activeElement.id);
  await p.fill('#anf-pl', '8'); await p.waitForTimeout(700); const pl8 = await q('.anr:not(.anrh) .cct b');
  await p.selectOption('#anf-g', 'ene'); await p.waitForTimeout(300); const ene = await p.evaluate(() => document.querySelector('.anhd h2').textContent);
  ok('A13 Monte o seu: vazio não filtra; DY ≥ 7 e P/L ≤ 8 combinam; setor filtra; DY de 30% ou mais fica de fora; o campo não perde o foco', tudo.map(x => x.split(' ')[0]).join() === 'BBDC4,ITUB4,B3SA3,XPTO3,SEMS3,EQTL3,ZERO3' && dy7.map(x => x.split(' ')[0]).join() === 'BBDC4,ITUB4' && pl8.join() === 'BBDC4' && foco === 'anf-dy' && /^0 ações/.test(ene), [tudo, dy7, pl8, foco, ene]);
  const salvo = await p.evaluate(() => JSON.parse(localStorage.getItem(LS + '-anf')));
  ok('A14 o filtro fica salvo no aparelho', salvo.dy === '7' && salvo.pl === '8' && salvo.g === 'ene', salvo);
  await p.click('[data-mkback]'); await p.waitForTimeout(100);
  ok('A11 nada passa da largura do celular (360 px)', larg, larg);
  ok('sem erro de JavaScript', er.length === 0, er);
  console.log(f ? '✗ Análise: ' + f + ' falha(s)' : '✓ Análise: tudo certo'); await b.close(); process.exit(f ? 1 : 0) })();
