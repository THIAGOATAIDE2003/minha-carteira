/* Aviso de faixa do robô parada (chave do GitHub do servidor de cotações vencida): só com a B3 aberta e mais de 75 min sem rodar. Uso: node tests/faixa-parada.js */
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(), p = await b.newPage(); let f = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) f++; };
  await p.clock.setFixedTime(new Date('2026-12-02T17:00:00Z'));   // quarta, 14h em Brasília, B3 aberta
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.addInitScript(() => { window.__APORTE_TESTE__ = 1; });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(300);
  const r = await p.evaluate(() => { S.keys.gh = 'x'; const n = Date.now() / 1000, out = {};
    MD.d = { ts: n, at: new Date().toISOString(), tape: { ts: n - 20 * 60, it: [] } }; out.fresca = saudeProblemas().filter(x => /Faixa/.test(x)).length;
    MD.d.tape.ts = n - 3 * 3600; out.parada = saudeProblemas().filter(x => /Faixa do robô parada desde/.test(x)).length;
    S.keys.gh = ''; out.semChave = saudeProblemas().filter(x => /Faixa/.test(x)).length; return out });
  ok(r.fresca === 0, 'faixa de 20 min atrás: sem aviso');
  ok(r.parada === 1, 'faixa de 3 h atrás com a B3 aberta: avisa');
  ok(r.semChave === 0, 'sem chave do GitHub: não avisa');
  const fl = await p.evaluate(() => { S.keys.gh = 'x'; const n = Date.now() / 1000; MD.d = { ts: n, at: '2026-12-02T12:00+00:00', tape: { ts: n, it: [] }, falhas: { fundamentus: ['2026-11-20', '2026-12-02'], consenso: ['2026-11-29', '2026-12-02'], velho: ['2026-10-01', '2026-10-20'] } };
    return saudeProblemas().filter(x => /^Robô:/.test(x)) });
  ok(fl.length === 1 && /indicadores \(Fundamentus\) falhando há 12 dias/.test(fl[0]), 'fonte do robô falhando há 12 dias avisa; 3 dias não; falha antiga que parou não', fl);
  const gk = await p.evaluate(() => { S.keys.gh = 'x'; const a = (MD.err = 'Não consegui ler os dados do robô agora (401).', saudeProblemas().filter(x => /chave do GitHub do app/.test(x)).length);
    const b = (MD.err = 'Não consegui ler os dados do robô agora (500).', saudeProblemas().filter(x => /chave do GitHub do app/.test(x)).length); MD.err = ''; return [a, b] });
  ok(gk[0] === 1 && gk[1] === 0, 'GitHub recusa a chave do app (401): avisa; erro 500 do GitHub não', gk);
  await p.clock.setFixedTime(new Date('2026-12-05T17:00:00Z'));   // sábado
  const s = await p.evaluate(() => { S.keys.gh = 'x'; MD.d.tape.ts = Date.now() / 1000 - 30 * 3600; return saudeProblemas().filter(x => /Faixa/.test(x)).length });
  ok(s === 0, 'sábado: não avisa');
  await b.close(); console.log(f ? '✗ Faixa parada: ' + f + ' falha(s)' : '✓ Faixa parada ok'); process.exit(f ? 1 : 0); })().catch(e => { console.log('ERRO', e.message); process.exit(1); });
