/* Testes da etapa U1 (1.84.0): nomes novos, alvos de toque de 44 px, setas ▲/▼ e nada cortado a 360 px. Só texto e CSS. Uso: node tests/ux-u1.js   --mutantes */
const path = require('path'), fs = require('fs'), cp = require('child_process');
const { chromium } = require('playwright');
const RAIZ = process.env.APORTE_APP_DIR || path.resolve(__dirname, '..'), APP = 'file://' + path.join(RAIZ, 'index.html'), arg = process.argv;
let falhas = 0, total = 0;
const ok = (n, c, x) => { total++; if (!c) { falhas++; console.log('✗', n, x === undefined ? '' : JSON.stringify(x).slice(0, 500)); } };
const ler = f => fs.readFileSync(path.join(RAIZ, f), 'utf8');
const MUTANTES = {
  'volta-BC': ['js/mercado-novo.js', "['bc','Banco Central'", "['bc','BC'"],/* 1.136.0: os nomes viraram atalhos de Mais do mercado */
  'volta-Ideias-e-analise': ['js/mercado-novo.js', "['opp','Oportunidades'", "['opp','Ideias e análise'"],
  'seta-antiga': ['js/grafico.js', "(up?'▲':'▼')", "(up?'↑':'↓')"],
  'balt-sem-Cotacoes': ['js/ui.js', "'Cotações':", "'Cotacoes':"],
  'sem-44px': ['style-extras.css', '.rng button{min-height:44px}', '.rng button{min-height:30px}'],
  'sem-area-invisivel': ['style-extras.css', '.bal::after,', '.balx::after,'],
  'ajustes-rola': ['style-extras.css', '#ajseg{display:grid;', '#ajseg{display:flex;'],
  'organizar-antigo': ['js/organizar.js', "'Mercado → Análise'", "'Mercado → Ideias e análise'"],
  'bc-sigla': ['js/bc.js', 'previsão do Banco Central.', 'previsão do BC.'],
  'foto-antiga': ['js/foto.js', 'Mercado → Análise).', 'Mercado → Ideias).'],
  'icone-antigo': ['index.html', '<circle cx="5" cy="12" r="1.9" fill="currentColor"/>', '<circle cx="5" cy="12" r="0"/>'],
};
async function principal(b) {
  const ctx = await b.newContext({ viewport: { width: 360, height: 780 }, timezoneId: 'America/Sao_Paulo', locale: 'pt-BR' }), p = await ctx.newPage(), er = [];
  p.on('pageerror', e => er.push(e.message)); await ctx.route(u => !/^(file|data):/.test(u.toString()), r => r.abort());
  await p.addInitScript(() => { window.__APORTE_TESTE__ = true; });
  await p.goto(APP); await p.waitForFunction(() => window.__aporte); await p.waitForTimeout(900);
  const r = await p.evaluate(async () => {
    var tx = function (s) { return [].map.call(document.querySelectorAll(s), function (e) { return e.textContent.trim(); }); };
    var fim = function () { return new Promise(function (r) { requestAnimationFrame(function () { requestAnimationFrame(r); }); }); };
    var o = {}; o.car = tx('#carseg button'); o.mais = document.querySelector('[data-go="mais"] svg').querySelectorAll('circle[r="1.9"]').length + '/' + document.querySelector('[data-go="mais"]').textContent.trim();
    showTab('mercado'); await fim(); o.ix = tx('.mkfl button'); o.h2 = tx('#mkttab h2'); MKAN = 1; renderMkt(); await fim(); o.mk = tx('.mkal[data-mkgo] .ihn b'); o.mkh = [].map.call(document.querySelectorAll('.mkal[data-mkgo]'), function (e) { return Math.round(e.getBoundingClientRect().height); });
    var W = document.documentElement.clientWidth; o.estouro = [].some.call(document.querySelectorAll('.mkal[data-mkgo]'), function (e) { var q = e.getBoundingClientRect(); return q.right > W + 1 || q.left < -1; }) || document.documentElement.scrollWidth > W + 1;
    MKAN = 0; renderMkt(); o.balt = [typeof BALT['Cotações'], typeof BALT['Minha lista'], typeof BALT['Acompanhando'], typeof BALT['Índices']];
    o.css = [].map.call(document.querySelectorAll('.rng button,.seg button'), function (e) { return e; }).length;
    var t = document.createElement('div'); t.className = 'rng'; t.innerHTML = '<button type="button">1D</button>'; document.body.appendChild(t); o.rng = Math.round(t.firstChild.getBoundingClientRect().height); t.remove();
    return o;
  });
  ok('U1 Carteira: sem "Próximo aporte" (1.106.7); Plano dentro do Risco e Câmbio na Carteira (1.126.0)', r.car.join() === 'Ativos,Evolução,Desempenho,Risco,Câmbio,Extrato', r.car);
  ok('U1 barra de baixo: ícone de 3 pontos e rótulo "Mais"', r.mais === '3/Mais', r.mais);
  ok('U1 Mercado (1.142.1): atalhos no Analisar: Oportunidades, Ideias novas, Comparar, Ações por setor, Medo e ganância, Banco Central', JSON.stringify(r.mk) === JSON.stringify(['Oportunidades', 'Ideias novas', 'Comparar', 'Ações por setor', 'Medo e ganância', 'Banco Central']), r.mk);
  ok('U1 botões do Mercado com pelo menos 44 px de altura', r.mkh.every(h => h >= 44), r.mkh);
  ok('U1 nada cortado nem estourando a largura a 360 px', r.estouro === false, r);
  ok('U1 Mercado (1.136.0): filtros Todos…Na carteira; títulos Destaques, O que acompanho (Mais do mercado foi para o Analisar)', r.ix[0] === 'Todos' && r.ix[r.ix.length - 1] === 'Na carteira' && ['Destaques', 'O que acompanho'].every(x => r.h2.some(t => t.indexOf(x) === 0)), [r.ix, r.h2]);
  ok('U1 BALT: chaves novas existem, antigas saíram (o ⓘ acompanha o título)', r.balt[0] === 'string' && r.balt[1] === 'string' && r.balt[2] === 'undefined' && r.balt[3] === 'undefined', r.balt);
  ok('U1 botão de período com 44 px de altura', r.rng >= 44, r.rng);
  const aj = [];
  for (const fs_ of ['100%', '130%']) aj.push(await p.evaluate(async f => { document.documentElement.style.fontSize = f; showTab('ajustes'); AJV = 'home'; ajApply(); await new Promise(function (r) { requestAnimationFrame(function () { requestAnimationFrame(r); }); });
    var W = document.documentElement.clientWidth, bs = [].slice.call(document.querySelectorAll('#ajseg button')); document.documentElement.style.fontSize = '';
    return { f: f, n: bs.length, fora: bs.filter(function (e) { var q = e.getBoundingClientRect(); return q.right > W + 1 || q.left < -1 || e.scrollWidth > e.clientWidth + 1 || q.height < 44; }).map(function (e) { return e.textContent.trim(); }), sobra: document.documentElement.scrollWidth > W + 1 }; }, fs_));
  aj.forEach(a => ok('U1.1 Ajustes (' + a.f + ', 360 px): 6 linhas inteiras (1.138.0), 44 px, sem rolar nem estourar', a.n === 6 && a.fora.length === 0 && !a.sobra, a));
  ok('U1.1 Organizar abas: barra #anseg chamada "Mercado → Análise"; Mercado → Índices e Ideias ficam', /'#anseg','Mercado → Análise'/.test(ler('js/organizar.js')) && /'#ixseg','Mercado → Índices'/.test(ler('js/organizar.js')) && !/Ideias e análise/.test(ler('js/organizar.js')), 0);
  ok('U1.1 foto das ideias manda abrir "Mercado → Análise"', /abra Mercado → Análise\)/.test(ler('js/foto.js')), 0);
  const bcs = ler('js/bc.js').split('\n').filter(l => !/^\s*\/\*/.test(l)).join('\n').replace(/\/\*[^]*?\*\//g, '');
  ok('U1.1 bc.js: nenhuma frase de tela com a sigla "BC" solta', !/(do|o|no|para o|previsão do) BC\b/.test(bcs.replace(/BC\.[a-z]+/g, '')) && !/Site do BC/.test(bcs), (bcs.match(/.{20}\bBC\b.{10}/g) || []).slice(0, 4));
  const g = ler('js/grafico.js'), bc = ler('js/bc.js');
  ok('U1 cabeçalho de gráfico usa ▲/▼ e não ↑/↓', /'▲':'▼'/.test(g) && !/class="arr">'\+\([^)]*'↑'/.test(g) && !/\?'↑':'↓'/.test(g), 0);
  ok('U1 título do BC sem sigla', /<h2>Banco Central<\/h2>/.test(bc) && !/Banco Central \(BC\)/.test(bc), 0);
  ok('U1 mercado-setores.js dentro do limite de 25.600 bytes', Buffer.byteLength(ler('js/mercado-setores.js')) <= 25600, Buffer.byteLength(ler('js/mercado-setores.js')));
  const c = ler('style-extras.css'); ok('U1 CSS: regra de 44 px, área invisível e seta menor', /\.rng button\{min-height:44px\}/.test(c) && /\.bal::after/.test(c) && /\.gdl \.arr\{font-weight:700;font-size:11px/.test(c), 0);
  ok('sem erro de JavaScript', er.length === 0, er); await ctx.close();
}
(async () => {
  if (arg.includes('--mutantes')) {
    let fraco = 0; const nomes = Object.keys(MUTANTES);
    nomes.forEach(n => {
      const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'mutu-')), [f, a, b2] = MUTANTES[n];
      cp.execSync('tar --exclude=node_modules --exclude=.git -cf - . | tar -xf - -C ' + tmp, { cwd: RAIZ, shell: '/bin/bash' }); try { fs.symlinkSync(path.join(RAIZ, 'node_modules'), path.join(tmp, 'node_modules')); } catch (e) { }
      const tx = fs.readFileSync(path.join(tmp, f), 'utf8'); if (!tx.includes(a)) { console.log('✗ trecho não achado:', n); fraco++; return; } fs.writeFileSync(path.join(tmp, f), tx.replace(a, () => b2));
      const r = cp.spawnSync('node', [__filename], { encoding: 'utf8', cwd: RAIZ, timeout: 200000, env: Object.assign({}, process.env, { APORTE_APP_DIR: tmp }) });
      const q = r.status !== 0; console.log((q ? '✓ pego   ' : '✗ ESCAPOU') + ' ' + n); if (!q) fraco++;
    });
    console.log(fraco ? '✗ ' + fraco + ' escaparam' : '✓ Todos os ' + nomes.length + ' defeitos pegos'); process.exit(fraco ? 1 : 0);
  }
  const b = await chromium.launch(); try { await principal(b); } catch (e) { falhas++; console.log('✗ erro:', e.message); } await b.close();
  console.log(falhas ? '✗ UX U1: ' + falhas + ' falha(s) de ' + total : '✓ UX U1: ' + total + ' conferências ok'); process.exit(falhas ? 1 : 0);
})();
