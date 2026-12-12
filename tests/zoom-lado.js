/* 1.158.5: sem zoom de pinça e nenhuma tela rola de lado (360 px, letra normal e 130%). Uso: node tests/zoom-lado.js */
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => { const b = await chromium.launch(); let f = 0; const ok = (m, c, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) f++ };
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  ok('Z1 viewport sem zoom (maximum-scale=1, user-scalable=no)', /<meta name="viewport" content="[^"]*maximum-scale=1,user-scalable=no/.test(html), 0);
  const p = await (await b.newContext({ viewport: { width: 360, height: 760 }, hasTouch: true, isMobile: true })).newPage(); const er = []; p.on('pageerror', e => er.push(e.message));
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.addInitScript(() => { window.__APORTE_TESTE__ = 1 });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(300);
  await p.evaluate(() => { try { __aporte.loadExample && __aporte.loadExample() } catch (e) {} });
  const ta = await p.evaluate(() => getComputedStyle(document.documentElement).touchAction);
  ok('Z2 a página só deixa rolar (pan-x pan-y): pinça e toque duplo não dão zoom', /pan-x/.test(ta) && /pan-y/.test(ta) && !/pinch|manipulation|auto/.test(ta), ta);
  for (const z of ['1', '1.3']) {
    const r = await p.evaluate(async (z) => { document.documentElement.style.zoom = z; const W = ms => new Promise(x => setTimeout(x, ms)), o = {};
      const VW = document.documentElement.clientWidth, cabe = el => { for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) { const x = getComputedStyle(e).overflowX; if ((x === 'auto' || x === 'scroll' || x === 'hidden' || x === 'clip') && e.getBoundingClientRect().right <= VW * (+z) + 1) return true } return false };
      /* conta o que passa da borda direita sem estar dentro de uma fileira que rola (ou corta) de lado */
      const ve = n => { const fora = []; document.querySelectorAll('main *, #tabs *, body > div *').forEach(el => { if (el.closest('svg') && el.tagName !== 'svg') return; const r = el.getBoundingClientRect(); if (!r.width || !r.height || getComputedStyle(el).position === 'fixed') return; if (r.right > VW * (+z) + 1 && !cabe(el)) fora.push((el.id || el.className || el.tagName) + ' ' + (el.textContent || '').trim().slice(0, 30)) }); o[n] = fora.length ? fora.slice(0, 3) : 0 };
      const telas = [['inicio', () => showTab('resumo')], ['carteira', () => showTab('ativos')], ['extrato', () => showTab('extrato')], ['lucro', () => showTab('desempenho')], ['proventos', () => showTab('proventos')], ['mercado', () => { showTab('mercado'); MKV = 'home'; render() }],
        ['rankings', () => { showTab('mercado'); MKV = 'home'; render(); document.querySelector('[data-mkgo="rank"]').click() }], ['ideias', () => { showTab('mercado'); MKV = 'home'; render(); document.querySelector('[data-mkgo="comp"]').click() }], ['mais', () => { showTab('mais'); AJV = 'home'; render() }]];
      for (const [n, fn] of telas) { try { fn() } catch (e) { o[n] = 'erro ' + e.message; continue } await W(400); ve(n) }
      document.documentElement.style.zoom = ''; return o }, z);
    ok('Z3 nenhuma tela mais larga que o celular (letra ' + (z === '1' ? 'normal' : '130%') + ')', Object.values(r).every(v => v === 0), r);
  }
  ok('sem erro de JavaScript', er.length === 0, er);
  console.log(f ? '✗ Zoom e lado: ' + f + ' falha(s)' : '✓ Zoom e lado: tudo certo'); await b.close(); process.exit(f ? 1 : 0) })();
