/* 1.170.0 (etapa 1): o Crivo, segunda opinião independente (js/crivo.js). Uso: node tests/crivo.js */
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 360, height: 780 } })).newPage(); let f = 0; const ok = (m, c, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  const er = []; p.on('pageerror', e => er.push(e.message));
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.addInitScript(() => { window.__APORTE_TESTE__ = 1; localStorage.clear(); localStorage.setItem('minha-carteira-v1', JSON.stringify({ keys: {}, pend: [], trades: [{ id: 'a', side: 'buy', market: 'BR', ticker: 'MINH3', qty: 10, price: 10, date: '2026-01-05' }], fx: { rate: 5, src: 'manual' }, quotes: {} })) });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(300);
  await p.evaluate(() => {
    const cols = ['cot', 'pl', 'pvp', 'psr', 'dy', 'pativo', 'pebit', 'evebit', 'evebitda', 'mebit', 'ml', 'lc', 'roic', 'roe', 'liq2m', 'pl_r', 'divpl', 'cr5'], d = {}, a = {};
    const F = (tk, sub, x) => { x = Object.assign({ cot: 20, pl: 8, pvp: 2, psr: 1, dy: 6, pativo: 1, pebit: 5, evebit: 6, evebitda: 5, mebit: 20, ml: 14, lc: 2, roic: 25, roe: 20, liq2m: 5e6, pl_r: 1e9, divpl: 20, cr5: 10 }, x || {}); d[tk] = cols.map(c => x[c]); a[tk] = ['', 1, sub] };
    ['ATIP3', 'MARG3', 'CAIX3', 'DIVI3', 'NADA3', 'MINH3'].forEach(t => F(t, 'Programas e Serviços')); ['NORM3', 'QUEB3'].forEach(t => F(t, 'Programas e Serviços', { pl: 4, evebit: 3, roe: 40, roic: 40, ml: 30, cr5: 25, divpl: 5, lc: 4, dy: 10 }));/* boas nos pilares: só o Crivo separa */ F('CICL3', 'Siderurgia'); F('BANK3', 'Bancos'); F('WACC3', 'Programas e Serviços', { pvp: 2, pl_r: 1e9, roic: 9 });
    for (let i = 0; i < 6; i++) F('PAR' + i + '3', 'Programas e Serviços');
    MD.d = Object.assign(MD.d || {}, { ts: 7, fund: { cols: cols, d: d, at: 1 }, cat: { a: a, n: { 1: 'X' } }, idx: { selic: { last: 10 } } }); try { NTC = { k: '', m: {}, g: {} } } catch (e) {}
    /* trimestres: receita 1000, EBIT 200 (20%), resultado financeiro 0, IR 30% → lucro 140; caixa 150; dívida líquida 100 */
    const Q = (n, f) => { const t = []; for (let i = 0; i < n; i++) { const a0 = 2024 + Math.floor(i / 4), q = { a: a0, t: i % 4 + 1, rec: 1000e6, ebit: 200e6, rf: 0, luc: 140e6, fco: 150e6, dl: 100e6, div: 300e6, pl: 1e9, cx: 200e6 }; t.push(Object.assign(q, f ? f(i, q) : {})) } return t };
    window.__DOCS = { NORM3: Q(8), ATIP3: Q(8, (i, q) => i === 7 ? { luc: 280e6 } : {}), MARG3: Q(8, (i) => i >= 4 ? { rec: 1200e6, ebit: 120e6, luc: 84e6, fco: 90e6 } : {}), CAIX3: Q(8, () => ({ fco: 50e6 })),
      DIVI3: Q(8, (i) => i === 7 ? { dl: 1700e6 } : {}), QUEB3: Q(8, (i) => ({ rec: 1000e6 + (i % 2) * 100e6, ebit: i % 2 ? 50e6 : 10e6, rf: -40e6, luc: i % 2 ? 7e6 : -21e6, dl: 2000e6 })),
      NADA3: Q(8, () => ({ fco: null, ebit: null, rf: null })), CICL3: Q(8), MINH3: Q(8, (i) => ({ rec: 1000e6 + (i % 2) * 100e6, ebit: i % 2 ? 50e6 : 10e6, rf: -40e6, luc: i % 2 ? 7e6 : -21e6, dl: 2000e6 })), WACC3: Q(8) };
    Object.keys(__DOCS).forEach(tk => { FIN['cvm/' + tk] = { d: { t: __DOCS[tk], nr: [] }, at: Date.now() } }) });
  const C = await p.evaluate(() => { const o = {}; Object.keys(__DOCS).concat(['BANK3']).forEach(tk => { const r = crivoFor(tk, null); o[tk] = { c: r.c, conf: r.conf, it: r.it.map(x => x.tp + ':' + x.s + ':' + x.t), lr12: r.lr12, lu12: r.lu12, w: r.w, es: r.es && { ok: r.es.ok, quebra: r.es.quebra, luS: r.es.luS }, cal: r.cal && r.cal.t, r10: r.r10.length } }); return o });
  const tem = (tk, re) => C[tk].it.filter(x => re.test(x));
  ok('C1 empresa normal: lucro recorrente = reportado (R$ 560 mi), caixa ok, estresse resiste, nenhuma ressalva → "Passou no crivo" com confiança 70% (3 itens não disponíveis)', C.NORM3.c === 'ok' && Math.round(C.NORM3.lr12 / 1e6) === 560 && C.NORM3.conf === 70 && C.NORM3.es.ok && C.NORM3.r10 === 10, C.NORM3);
  ok('C2 lucro não recorrente: 4T25 com R$ 280 mi e recorrente de R$ 140 mi; lucro de 12 meses normalizado para R$ 560 mi; ressalva leve, não reprova', Math.round(C.ATIP3.lu12 / 1e6) === 700 && Math.round(C.ATIP3.lr12 / 1e6) === 560 && tem('ATIP3', /^calc:1:Lucro de 12 meses.*Fora do normal: 4T25/).length === 1 && C.ATIP3.c === 'ress', C.ATIP3.it[0]);
  ok('C3 margem EBIT cai de 20% para 10% com receita subindo: ressalva "os custos sobem mais rápido"', tem('MARG3', /^fato:1:Margem EBIT: 10,00%.*20,00%.*A receita cresce e a margem cai/).length === 1, C.MARG3.it);
  ok('C4 caixa da operação 0,36× o lucro: ressalva', tem('CAIX3', /^calc:1:Caixa da operação.*0,36×/).length === 1, C.CAIX3.it);
  ok('C5 dívida líquida sobe 2× o EBIT em um ano: ressalva', tem('DIVI3', /^fato:1:Dívida líquida/).length === 1, C.DIVI3.it);
  ok('C6 lucro recorrente negativo e prejuízo no estresse com dívida: "Reprovada no crivo"', C.QUEB3.c === 'rej' && !C.QUEB3.es.ok, C.QUEB3);
  ok('C7 sem EBIT e sem caixa: tudo "não disponível", confiança cai para 60% e NADA disso vira ressalva', C.NADA3.conf === 60 && C.NADA3.it.filter(x => /^nd:/.test(x)).length >= 5 && C.NADA3.it.every(x => !/^nd:[12]/.test(x)) && C.NADA3.c === 'ok', C.NADA3);
  ok('C8 cíclica com estresse ok não é reprovada (a característica do setor vira ressalva leve)', C.CICL3.c !== 'rej' && tem('CICL3', /^setor:1:Setor cíclico \(Siderurgia\)|^setor:[01]:O setor \(Siderurgia\)/).length === 1, C.CICL3.it);
  /* WACC à mão: taxa livre 10 (Selic, sem Focus); mercado = 2 × 1 bi = 2 bi; dívida bruta 300 mi; D/E 0,15; beta 0,8 × (1 + 0,66 × 0,15) = 0,8792; Ke = 10 + 0,8792 × 5 = 14,396;
     dívida líquida ÷ EBIT 12 m = 100 ÷ 800 ≤ 1 → spread 1,5 → Kd = 11,5 × 0,66 = 7,59; WACC = (2000 × 14,396 + 300 × 7,59) ÷ 2300 = 13,508 */
  ok('C9 WACC estimado conferido à mão: 13,51% (ROIC 9% abaixo da faixa = ressalva grave "destrói valor")', Math.abs(C.WACC3.w.c - 13.508) < 0.01 && tem('WACC3', /^est:2:Custo de capital.*Destrói valor/).length === 1, C.WACC3.w);
  ok('C10 banco: o Crivo da etapa 1 não se aplica (sem inventar)', C.BANK3.c === 'na', C.BANK3);
  const intacto = await p.evaluate(() => { NTC = { k: '', m: {}, g: {} }; const a = JSON.stringify(['NORM3', 'QUEB3', 'CICL3'].map(t => notaNova(t))), s1 = JSON.stringify(stkAna('NORM3', { cur: 'BRL', price: 20, k: {} }).score);
    ['NORM3', 'QUEB3', 'CICL3'].forEach(t => crivoFor(t, null)); NTC = { k: '', m: {}, g: {} }; return a === JSON.stringify(['NORM3', 'QUEB3', 'CICL3'].map(t => notaNova(t))) && s1 === JSON.stringify(stkAna('NORM3', { cur: 'BRL', price: 20, k: {} }).score) });
  ok('C11 os 5 pilares (notaNova) e a nota antiga (stkAna) saem idênticos antes e depois do Crivo', intacto);
  const rd = await p.evaluate(() => { const O = tk => ({ tk: tk, d: { cur: 'BRL', price: 20, k: {} }, score: 9, A: { chips: [['Qualidade', 'Alta']], N: {} }, cf: { n: 'Alta', w: [] }, al: [], fx: { ok: false, motivo: 'x' } });
    window.opData = () => ({ W: [], M: [O('MINH3')], D: [O('NORM3'), O('QUEB3')], X: [], n: 0, cand: 9 }); const div = document.createElement('div'); setHtml(div, radarHtml());
    const o = { lista: [...div.querySelectorAll('.rdr')].map(x => x.dataset.rdtk + ':' + (x.querySelector('.crsel') || {}).textContent), rej: /Reprovadas no Crivo \(1\)/.test(div.textContent), vig: (div.querySelector('.rdvr[data-stk="MINH3"] small') || {}).textContent, dot: (div.querySelector('.rdvr[data-stk="MINH3"] .rddot') || {}).className };
    RDTK = 'NORM3'; const d2 = document.createElement('div'); setHtml(d2, radarHtml()); RDTK = ''; o.det = { crivo: !!d2.querySelector('.crv'), tipos: [...new Set([...d2.querySelectorAll('.crtp')].map(x => x.textContent))].sort().join(), pergs: d2.querySelectorAll('.crr p').length };
    localStorage.setItem(LS + '-crv', JSON.stringify({ MINH3: { c: 'ok', ts: 0 } })); o.alerta = crAlertas().map(a => a.tk + ':' + a.tx).join(); o.sino = ndItems().filter(z => /Crivo/.test(z.tag)).map(z => z.t).join(); return o });
  ok('C12 Radar: a reprovada sai das Descobertas e fica em "Reprovadas no Crivo"; a outra mostra o selo', rd.lista.join() === 'NORM3:Passou no crivo' && rd.rej, rd);
  ok('C13 tela da empresa: painel do Crivo com Fato, Cálculo, Estimativa e Não disponível, e as 10 perguntas', rd.det.crivo && /Cálculo/.test(rd.det.tipos) && /Estimativa/.test(rd.det.tipos) && /Fato/.test(rd.det.tipos) && /Não disponível/.test(rd.det.tipos) && rd.det.pergs === 10, rd.det);
  ok('C14 Vigia: a sua ação reprovada fica laranja com o motivo; ao piorar (Passou → Reprovada) vira aviso no sininho', /rd-at/.test(rd.dot) && /^Reprovada no crivo/.test(rd.vig) && rd.alerta === 'MINH3:Piorou no Crivo: Reprovada no crivo' && rd.sino === 'Piorou no Crivo: Reprovada no crivo · MINH3', rd);
  ok('sem erro de JavaScript', er.length === 0, er);
  console.log(f ? '✗ Crivo: ' + f + ' falha(s)' : '✓ Crivo: tudo certo'); await b.close(); process.exit(f ? 1 : 0) })();
