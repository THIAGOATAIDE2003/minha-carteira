/* Saúde da carteira (1.140.0, js/checkup.js): regras do checkup com dados montados à mão (sem o robô).
   Itaú e B3 são negócios diferentes (bancos × serviços financeiros); ETF não é "uma empresa"; limites folgados (empresa 20/30%, negócio 25/40%);
   controle do governo pela CVM; queda de 3 meses; renda só dos ativos que você tem; nota e plano de ação. Uso: node tests/checkup.js */
const { chromium } = require('playwright'); const path = require('path');
const APP = 'file://' + path.join(__dirname, '..', 'index.html');
(async () => { const b = await chromium.launch(); let f = 0; const ok = (m, c, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  const p = await b.newPage(), er = []; p.on('pageerror', e => er.push(e.message));
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.addInitScript(() => { window.__APORTE_TESTE__ = true; localStorage.clear() });
  await p.goto(APP); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(300);
  const run = (cfg) => p.evaluate(cfg => {
    MD.d = MD.d || {}; MD.d.sect = { ITUB4: ['Intermediários Financeiros', 'Bancos', 20], B3SA3: ['Serviços Financeiros Diversos', 'Serviços Financeiros Diversos', 37], BBAS3: ['Intermediários Financeiros', 'Bancos', 20], CMIG4: ['Energia Elétrica', 'Energia Elétrica', 9] };
    MD.d.sobre = { t: { CMIG4: 'c1', ITUB4: 'c2' }, e: { c1: { ac: [['Estado de Minas Gerais (Casa Civil)', 17, 51, 1], ['Outros', 83, 49, 0]] }, c2: { ac: [['IUPAR', 26.3, 51.7, 1]] } } };
    MD.d.hist = MD.d.hist || {}; if (cfg.queda) { var w = []; for (var i = 0; i < 20; i++)w.push([i, i < 10 ? 10 : 7]); MD.d.hist.CMIG4 = { w: w } } else delete MD.d.hist.CMIG4;
    var tot = cfg.as.reduce(function (s, a) { return s + a.v }, 0) + (cfg.rf || 0);
    var r = { as: cfg.as.map(function (a) { return { tk: a.tk, us: !!a.us, v: a.v, w: a.v / tot } }), tot: tot, rfv: cfg.rf || 0, usdV: cfg.as.filter(function (a) { return a.us }).reduce(function (s, a) { return s + a.v }, 0), cor: cfg.cor || [] };
    var P = { vol: 0.12, ibVol: 0.19, dd: -0.15 }, R = { tot: { cash: cfg.cash || 0 }, held: [] };
    if (cfg.div) S.trades = cfg.div.map(function (d, i) { return { id: 'd' + i, side: 'div', market: 'BR', ticker: d[0], qty: 1, price: d[1], date: new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10) } }); else S.trades = [];
    var D = ckData(r, P, R), h = ckHtml(r, P, R);
    return { it: D.it.map(function (i) { return i.pl + ':' + i.lv + ':' + i.t }), nota: D.nota, plano: (h.match(/class="sdst"/g) || []).length, txt: h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ') } }, cfg);
  /* 1: Itaú 15% + B3 5% + VT 55% + RF 25% → negócios separados, nenhuma empresa pesa demais */
  let a = await run({ as: [{ tk: 'ITUB4', v: 15 }, { tk: 'B3SA3', v: 5 }, { tk: 'VT', v: 55, us: 1 }], rf: 25 });
  ok('K1 Itaú (bancos) e B3 (serviços financeiros) não somam como um só negócio', a.it.includes('div:ok:Negócios bem separados') && /bancos 15,00% · serviços financeiros diversos 5,00%/.test(a.txt), a);
  ok('K2 15% numa empresa não é alerta (limite folgado de 20%) e o VT não conta como empresa', a.it.includes('div:ok:Nenhuma empresa pesa demais') && /ETFs como o VT/.test(a.txt), a.it);
  /* 2: dois bancos somando 30% → atenção no negócio; Itaú 25% → atenção na empresa */
  a = await run({ as: [{ tk: 'ITUB4', v: 25 }, { tk: 'BBAS3', v: 5 }, { tk: 'VT', v: 45, us: 1 }], rf: 25 });
  ok('K3 bancos 30% → "Muito num mesmo tipo de negócio" (atenção)', a.it.includes('div:at:Muito num mesmo tipo de negócio'), a.it);
  ok('K4 uma empresa com 25% → atenção; 35% seria alerta', a.it.includes('div:at:Uma empresa pesa muito'), a.it);
  a = await run({ as: [{ tk: 'ITUB4', v: 45 }, { tk: 'VT', v: 30, us: 1 }], rf: 25 });
  ok('K5 empresa 45% e negócio 45% → alertas, nota cai abaixo de 7', a.it.includes('div:al:Uma empresa pesa muito') && a.it.includes('div:al:Muito num mesmo tipo de negócio') && a.nota < 7, a);
  /* 3: governo e queda */
  a = await run({ as: [{ tk: 'CMIG4', v: 30 }, { tk: 'VT', v: 50, us: 1 }], rf: 20, queda: 1 });
  ok('K6 CMIG4 controlada pelo Estado de MG com 30% → "Muito em empresas do governo"', a.it.includes('pro:at:Muito em empresas do governo'), a.it);
  ok('K7 caiu 30% em 3 meses → "Reveja a tese de CMIG4" com botão para a análise', a.it.includes('pro:at:Reveja a tese de CMIG4') && /Abrir a análise de CMIG4/.test(a.txt), a.it);
  /* 4: dólar fora da faixa folgada, dinheiro parado, renda */
  a = await run({ as: [{ tk: 'ITUB4', v: 10 }, { tk: 'B3SA3', v: 10 }, { tk: 'CMIG4', v: 10 }], rf: 70, cash: 10, div: [['ITUB4', 80], ['B3SA3', 10], ['BBSE3', 500]] });
  ok('K8 0% em dólar → "Quase nada fora do Brasil" (atenção)', a.it.includes('div:at:Quase nada fora do Brasil'), a.it);
  ok('K9 R$ 10 parados de R$ 110 → "Dinheiro parado"', a.it.includes('pla:at:Dinheiro parado'), a.it);
  ok('K10 renda: ignora BBSE3 que você não tem mais; Itaú dá 89% → "Renda depende muito de uma empresa"', a.it.includes('ren:at:Renda depende muito de uma empresa') && /88,89%/.test(a.txt), a.it);
  ok('K11 plano de ação com até 3 passos', a.plano >= 1 && a.plano <= 3, a.plano);
  a = await run({ as: [{ tk: 'ITUB4', v: 10 }, { tk: 'B3SA3', v: 10 }, { tk: 'VT', v: 50, us: 1 }], rf: 30 });
  ok('K12 tudo certo (só falta o perfil) → nota alta e "Está bom, continue assim"', a.nota >= 9 && /Está bom, continue assim/.test(a.txt), a);
  const al = await p.evaluate(() => { S.alvos = { classes: { BR: 20, US: 30, RF: 50 } }; S.plano = null; const a = alvoCls(); S.plano = { t: { BR: 20, US: 50, RF: 30 }, a: {} }; const b = alvoCls().US; S.plano = null; S.alvos = null; return [a, b, alvoCls()] });
  ok('K13 divisão por tipo: só a da Alocação (plano); a antiga das Metas (alvos) não vale mais (1.140.2)', JSON.stringify(al) === '[null,50,null]', al);
  ok('sem erro de JavaScript', er.length === 0, er);
  await b.close(); if (f) { console.log('✗ ' + f + ' falha(s)'); process.exit(1) } console.log('✓ Saúde da carteira: tudo certo') })();
