/* save() com o armazenamento cheio: apaga cópias que se baixam de novo e grava a carteira; se nem assim couber, avisa. Uso: node tests/save-cheio.js */
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage(); let falhas = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) falhas++; };
  await pg.addInitScript(() => { window.__APORTE_TESTE__ = 1; });
  await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(800);
  const r = await pg.evaluate(() => {
    const real = Storage.prototype.setItem; let cheio = true;
    Storage.prototype.setItem = function (k, v) { if (cheio && k === LS && localStorage.getItem(LS + '-md') != null) { const e = new Error('cheio'); e.name = 'QuotaExceededError'; throw e; } return real.call(this, k, v); };
    localStorage.setItem(LS + '-md', 'x'.repeat(1000)); localStorage.setItem(LS + '-asm1', 'x'); localStorage.setItem(LS + '-asmem', 'mem');
    S.__marca = 'gravou'; const a = save(); const gravou = (localStorage.getItem(LS) || '').indexOf('gravou') > 0;
    const sobrou = { md: localStorage.getItem(LS + '-md'), asm1: localStorage.getItem(LS + '-asm1'), asmem: localStorage.getItem(LS + '-asmem') };
    Storage.prototype.setItem = function (k, v) { if (k === LS) { const e = new Error('cheio'); e.name = 'QuotaExceededError'; throw e; } return real.call(this, k, v); };
    const b2 = save(); const aviso = (document.getElementById('status') || {}).textContent || '';
    Storage.prototype.setItem = real; delete S.__marca; save();
    return { a, gravou, sobrou, b2, aviso, err: SAVEERR };
  });
  ok(r.a === true && r.gravou, 'com o espaço cheio, apaga as cópias e grava a carteira');
  ok(r.sobrou.md === null && r.sobrou.asm1 === null && r.sobrou.asmem === 'mem', 'apaga só cópias (a memória do assistente fica)');
  ok(r.b2 === false && /espaço do navegador cheio/.test(r.aviso), 'se nem assim couber, avisa na tela');
  ok(r.err === 0, 'depois de gravar de novo, some o erro');
  await b.close(); console.log(falhas ? '✗ save cheio: ' + falhas + ' falha(s)' : '✓ save cheio ok'); process.exit(falhas ? 1 : 0);
})().catch(e => { console.log('ERRO', e.message); process.exit(1); });
