/* Alocação › Editar metas › Simular Exterior / Simular Renda fixa (1.177.0): por % (vender, comprar, só aporte novo, cotas e custos do VT) e por valor (como fica o % de cada tipo). Uso: node tests/simular-tipos.js */
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 390, height: 840 } })).newPage(); let f = 0; const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  const er = []; p.on('pageerror', e => er.push(e.message));
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.addInitScript(() => { window.__APORTE_TESTE__ = 1; localStorage.clear();
    const T = [{ id: 'a', side: 'buy', market: 'BR', ticker: 'ALFA3', qty: 100, price: 10, taxa: 0, date: '2026-11-02' }, { id: 'b', side: 'buy', market: 'BR', ticker: 'BETA3', qty: 100, price: 10, taxa: 0, date: '2026-11-02' }, { id: 'c', side: 'buy', market: 'US', ticker: 'VT', qty: 10, price: 100, fx: 5, taxa: 0, date: '2026-11-02' }];
    localStorage.setItem('minha-carteira-v1', JSON.stringify({ keys: {}, pend: [], trades: T, fx: { rate: 5, src: 'manual' }, quotes: { ALFA3: { price: 10, prev: 10, at: Date.now(), src: 'auto' }, BETA3: { price: 10, prev: 10, at: Date.now(), src: 'auto' }, VT: { price: 100, prev: 100, at: Date.now(), src: 'auto' } },
      plano: { t: { BR: 40, US: 50, RF: 10 }, a: {}, f: { t: 5, a: 2 } } })) });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(300);
  /* carteira: ALFA3 1.000 + BETA3 1.000 + VT 5.000 (10 cotas × US$ 100 × R$ 5, sem lucro) = 7.000; renda fixa 0 */
  const tx = id => p.evaluate(id => document.getElementById(id).innerText.replace(/\s+/g, ' ').replace(/ /g, ' '), id);
  await p.evaluate(() => { showTab('carteira'); alocOpen(); PLED = true; alocRender() });
  const bt = await p.evaluate(() => [...document.querySelectorAll('[data-stopen]')].map(x => x.textContent));
  ok(bt.join('|') === '🧪 Simular Exterior|🧪 Simular Renda fixa', 'S1 botões Simular Exterior e Simular Renda fixa no editor de metas', bt);
  await p.click('[data-stopen="US"]'); await p.waitForTimeout(100); let t = await tx('st-US');
  ok(/Hoje Exterior tem R\$ 5\.000,00, que é 71,43%/.test(t) && /Vender de Exterior R\$ 1\.500,00/.test(t) && /≈ 3 cotas de VT/.test(t) && /aportando R\$ 3\.000,00 só nos outros tipos/.test(t), 'S2 por % começa na meta (50%): vender R$ 1.500 (3 cotas) ou aportar R$ 3.000 nos outros', t);
  ok(/spread R\$ 14,85 \+ IOF R\$ 5,64 \+ IR zero, sem lucro/.test(t) && /Ações 28,57% 50,00%/.test(t) && /Exterior 71,43% 50,00%/.test(t), 'S3 custos do VT proporcionais (IR zero sem lucro) e tabela hoje → depois', t);
  await p.fill('#st-p-US', '80'); await p.waitForTimeout(700); t = await tx('st-US'); const foco = await p.evaluate(() => document.activeElement.id);
  ok(/Comprar de Exterior R\$ 600,00/.test(t) && /precisa aportar R\$ 3\.000,00 em Exterior/.test(t) && /Exterior 71,43% 80,00%/.test(t) && foco === 'st-p-US', 'S4 80%: comprar R$ 600 trocando ou R$ 3.000 de dinheiro novo; o campo não perde o foco', [t, foco]);
  await p.click('[data-stuse="US"]'); await p.waitForTimeout(100);
  const mt = await p.evaluate(() => [document.querySelector('#pled [data-plt="US"]').value, S.plano.t.US]);
  ok(mt[0] === '80' && mt[1] === 50, 'S5 "Usar como meta" só preenche o campo do editor (vale ao Salvar metas)', mt);
  await p.click('[data-stopen="RF"]'); await p.waitForTimeout(100); await p.click('[data-stm="RF:v"]'); await p.waitForTimeout(100);
  await p.fill('#st-v-RF', '3.000'); await p.waitForTimeout(700); t = await tx('st-RF');
  ok(/Renda fixa vai de 0,00% para 30,00%/.test(t) && /carteira de R\$ 7\.000,00 para R\$ 10\.000,00/.test(t) && /Ações 28,57% 20,00%/.test(t) && /Exterior 71,43% 50,00%/.test(t), 'S6 por valor: colocar R$ 3.000 na renda fixa → 30%, Ações 20%, Exterior 50%', t);
  await p.click('[data-stm="US:v"]'); await p.waitForTimeout(100); await p.click('[data-sts="US:-1"]'); await p.waitForTimeout(100); await p.fill('#st-v-US', '1000'); await p.waitForTimeout(700); t = await tx('st-US');
  ok(/Tirando R\$ 1\.000,00/.test(t) && /Exterior vai de 71,43% para 66,67%/.test(t) && /cotas de VT/.test(t) && /Chegam uns/.test(t), 'S7 tirar R$ 1.000 do Exterior: 66,67%, cotas e custos', t);
  const rs = await p.evaluate(() => [JSON.stringify(S.plano.t), JSON.parse(localStorage.getItem('minha-carteira-v1-simt')).RF.v]);
  ok(rs[0] === '{"BR":40,"US":50,"RF":10}' && rs[1] === '3.000', 'S8 nada muda nas metas; o rascunho fica salvo no aparelho', rs);
  /* 1.179.5: Simular ações com os mesmos modos (Por % / Por valor) e o Ranking */
  await p.evaluate(() => { SMOPEN = true; localStorage.removeItem('minha-carteira-v1-simt'); ST.BR = { o: false, m: 'r', p: '', v: '', s: 1 }; alocRender() });
  const ch = await p.evaluate(() => [...document.querySelectorAll('#smbox [data-stm]')].map(x => x.textContent));
  ok(ch.join('|') === 'Por %|Por valor (R$)|Ranking', 'S9 Simular ações tem Por % | Por valor (R$) | Ranking', ch);
  await p.click('#smbox [data-stm="BR:p"]'); await p.waitForTimeout(100); t = await tx('smbox');
  ok(/Quero ter em Ações/.test(t) && /Ranking/.test(t) && /Por valor/.test(t), 'S10 Ações por %: mesmo painel dos outros tipos, com a aba Ranking', t.slice(0, 200));
  await p.click('#smbox [data-stm="BR:v"]'); await p.waitForTimeout(100); await p.fill('#st-v-BR', '1000'); await p.waitForTimeout(700); t = await tx('smbox');
  ok(/Colocando R\$ 1\.000,00 de dinheiro novo/.test(t) && /Dividindo os R\$ 1\.000,00 pelo seu ranking/.test(t) && /ALFA3/.test(t) && /BETA3/.test(t), 'S11 Ações por valor: coloca R$ 1.000 e divide pelo ranking', t);
  await p.click('#smbox [data-sts="BR:-1"]'); await p.waitForTimeout(100); t = await tx('smbox');
  ok(/Tirando R\$ 1\.000,00/.test(t), 'S12 Ações por valor: tirar', t);
  await p.click('#smbox [data-stm="BR:r"]'); await p.waitForTimeout(100); t = await tx('smbox');
  ok(/Eu digito os %/.test(t) && /Dividir pelo ranking/.test(t), 'S13 volta para o Ranking de antes', t.slice(0, 160));
  ok(er.length === 0, 'sem erro de JavaScript', er);
  console.log(f ? '✗ Simular tipos: ' + f + ' falha(s)' : '✓ Simular tipos: tudo certo'); await b.close(); process.exit(f ? 1 : 0) })();
