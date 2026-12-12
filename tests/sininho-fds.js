/* 1.162.0: sininho 7 dias. Fim de semana mais exigente, sem "ao vivo", "Notícias de HH:MM", Resumo e Agenda da semana. Uso: node tests/sininho-fds.js */
const { chromium } = require('playwright'); const path = require('path');
const roda = async (b, quando, fn) => { const p = await (await b.newContext({ viewport: { width: 360, height: 800 } })).newPage(); const er = []; p.on('pageerror', e => er.push(e.message));
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort()); await p.clock.setFixedTime(new Date(quando));
  await p.addInitScript(() => { window.__APORTE_TESTE__ = 1; localStorage.clear();
    localStorage.setItem('minha-carteira-v1', JSON.stringify({ keys: {}, pend: [], trades: [{ id: 'a', side: 'buy', market: 'BR', ticker: 'ALFA3', qty: 10, price: 10, date: '2026-01-05' }], fx: { rate: 5, src: 'manual' }, quotes: { ALFA3: { price: 11, prev: 11, at: Date.now(), src: 'auto' } } })) });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(200);
  const r = await p.evaluate(fn); await p.context().close(); return [r, er] };
(async () => { const b = await chromium.launch(); let f = 0, ers = []; const ok = (m, c, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  const prep = () => { const now = Date.now() / 1000, day = Math.floor(now / 86400);
    NT.d = { at: now - 600, itens: [{ id: '1', t: 'SpaceNow ao vivo: Ibovespa, dólar e bolsas hoje', s: 'X', d: now - 3600, l: 'https://a/1', c: 'BR', sc: 20, n: 1 },
      { id: '2', t: 'Petróleo sobe com tensão no Oriente Médio', s: 'X', d: now - 3600, l: 'https://a/2', c: 'EX', sc: 9, n: 1 },
      { id: '3', t: 'Empresa aérea europeia sofre vazamento de dados', s: 'X', d: now - 3600, l: 'https://a/3', c: 'EX', sc: 14, n: 1 },
      { id: '4', t: 'Ibovespa cai 3% na semana', s: 'X', d: now - 3600, l: 'https://a/4', c: 'BR', sc: 16, n: 5 }] };
    NT.seen = 0; MD.d = MD.d || {}; const mon = day - ((new Date().getDay() + 6) % 7);
    MD.d.idx = { ibov: { w: [[mon - 14, 100], [mon - 7, 200], [mon, 190]] }, SPY: { w: [[mon - 7, 50], [mon, 55]] } }; MD.d.hist = { ALFA3: { w: [[mon - 7, 10], [mon, 12]] } };
    document.getElementById('bell').click(); const bx = document.getElementById('nd-b'); const r = { big: ntItems().filter(ntBig).map(x => x.id).join(), bell: ntItems().filter(x => ntBell(x)).map(x => x.id).join(), txt: bx.textContent, old: !!bx.querySelector('.ndold'), cards: !!bx.querySelector('.ndcards') };
    const c1 = bx.querySelector('[data-ndx="sem"]'); if (c1) { c1.click(); r.sem = bx.textContent; bx.querySelector('[data-ndx="agd"]').click(); r.agd = bx.textContent } return r };
  let [s, e1] = await roda(b, '2027-01-23T15:00:00-03:00', prep); ers = ers.concat(e1);
  ok('F1 sábado: só entra a de assunto de mercado (petróleo) e a de 5 jornais; "ao vivo" e a fraca de 14 pontos saem', s.big === '2,4' && s.bell === '2,4', s);
  ok('F2 topo: "Notícias de" com a hora do robô (recente, sem laranja)', /Notícias de \d\d:\d\d/.test(s.txt) && !s.old, s.txt.slice(0, 120));
  ok('F3 Resumo da semana: Ibovespa −5,00%, S&P +10,00%, ALFA3 +20,00%', s.cards && /Ibovespa\s*−5,00%/.test(s.txt) && /Resumo da semana/.test(s.sem) && /S&P 500\s*\+10,00%/.test(s.sem) && /ALFA3\s*\+20,00%/.test(s.sem) && !/Dólar\s*[+−]/.test(s.sem), s.sem);
  ok('F4 Agenda da semana: Copom e Fed de 27/01', /2 compromissos em 7 dias/.test(s.txt) && /Agenda da semana/.test(s.agd) && /qua 27\/01.*Copom decide a Selic/.test(s.agd) && /Fed decide os juros/.test(s.agd), s.agd);
  [s, e1] = await roda(b, '2027-01-25T15:00:00-03:00', prep); ers = ers.concat(e1);
  ok('F5 segunda: regra de dia útil (14 pontos entra, 9 não), "ao vivo" nunca', s.big === '3,4', s.big);
  ok('F6 segunda: sem os cartões de Semana e Agenda', !s.cards, s.txt.slice(0, 200));
  [s, e1] = await roda(b, '2027-01-24T15:00:00-03:00', () => { NT.d = { at: Date.now() / 1000 - 5 * 3600, itens: [] }; document.getElementById('bell').click(); return { old: !!document.querySelector('#nd-b .ndold') } }); ers = ers.concat(e1);
  ok('F7 notícias com mais de 3 h: hora em laranja', s.old, s);
  [s, e1] = await roda(b, '2027-01-23T15:00:00-03:00', () => { const t = Math.floor(Date.now() / 1000); MD.d = MD.d || {}; MD.d.tape = { ts: t, it: [['BITCOIN', 105000, 100000, 'USD', 'i', 'btc', t - 600], ['IBOV', 120000, 100000, 'BRL', 'i', 'ibov', t - 86400 + 3600]] }; return mvAlerts().map(m => m.k).join() }); ers = ers.concat(e1);
  ok('F8 sábado: bitcoin +5% entra em "Mexeu forte"; o Ibovespa de sexta não', s === 'btc', s);
  [s, e1] = await roda(b, '2027-01-25T15:00:00-03:00', async () => { const now = Date.now() / 1000, w = ms => new Promise(r => setTimeout(r, ms));
    NT.d = { at: now - 600, itens: [{ id: 'a', t: 'Fed corta juros e bolsas disparam', s: 'X', d: now - 600, l: 'https://a/a', c: 'EX', sc: 14, n: 1 }, { id: 'b', t: 'Petróleo despenca após Opep', s: 'X', d: now - 900, l: 'https://a/b', c: 'EX', sc: 9, n: 3 }] };
    NT.seen = 1; document.addEventListener('click', e => { if (e.target.closest('a')) e.preventDefault() }); const o = {};
    ndOpen(); await w(3000); o.aberto = ntUnread(); ndClose(); await w(300); o.fechou = ntUnread(); ndOpen(); await w(300);
    document.querySelector('#nd [data-nid="a"]').click(); await w(500); o.tocou = ntUnread(); o.aNova = !!document.querySelector('#nd .nw[data-nid="a"]'); o.bNova = !!document.querySelector('#nd .nw[data-nid="b"]'); o.badge = document.getElementById('bellb').textContent;
    document.querySelector('#nd [data-ndlido]').click(); o.marcou = ntUnread(); o.vazio = /Você já viu tudo/.test(document.getElementById('nd-b').textContent); return o }); ers = ers.concat(e1);
  ok('F9 abrir 3 s e fechar não marca como lida; tocar marca só a tocada; "Marcar lidas" zera', s.aberto === 2 && s.fechou === 2 && s.tocou === 1 && !s.aNova && s.bNova && s.badge === '1' && s.marcou === 0 && s.vazio, s);
  ok('sem erro de JavaScript', ers.length === 0, ers);
  console.log(f ? '✗ Sininho 7 dias: ' + f + ' falha(s)' : '✓ Sininho 7 dias: tudo certo'); await b.close(); process.exit(f ? 1 : 0) })();
