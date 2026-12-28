/* Aporte · js/ir-classe.js — classificação fiscal de cada ativo do Brasil e custos de venda do Tesouro Direto (1.183.0). Mesmo escopo global de js/*.js. */
var FIIS={HGLG11:1};
var UNITS={};'AEDU11,ALLL11,ALUP11,BAHI11,BBTG11,BIDI11,BMGB11,BPAC11,BRBI11,BRGE11,CPLE11,DUFB11,ENGI11,ESTC11,IDVL11,IGTI11,KLBN11,KROT11,LATM11,MODL11,PALF11,RNEW11,SANB11,SAPR11,SEBB11,STBP11,SULA11,TAEE11,TARP11,TEFC11,TIET11,TMGC11,UBBR11,VVAR11'.split(',').forEach(function(k){UNITS[k]=1});
var ETFRF={IMAB11:1,B5P211:1,IB5M11:1,IRFM11:1,FIXA11:1,LFTS11:1,B5MB11:1,DEBB11:1,NTNS11:1};
var CLASSES=[['acao','Ação ou unit'],['etf','ETF de renda variável'],['etfrf','ETF de renda fixa'],['fii','FII ou Fiagro'],['bdr','BDR']];
/* ordem: o que você escolheu (S.classe) > Tesouro > listas conhecidas > base do robô > regra do código na B3. ok=false: foi palpite, confira */
function brClasse(tk){tk=String(tk||'');var u=S.classe&&S.classe[tk];if(u&&CLASSES.some(function(c){return c[0]===u}))return {c:u,ok:true};
  if(/^TESOURO/i.test(tk))return {c:'td',ok:true};
  if(FIIS[tk])return {c:'fii',ok:true};if(UNITS[tk])return {c:'acao',ok:true};if(ETFRF[tk])return {c:'etfrf',ok:true};
  if(typeof CKETF!=='undefined'&&CKETF[tk])return {c:'etf',ok:true};
  var M=typeof MD!=='undefined'&&MD.d,sc=M&&M.sect&&M.sect[tk],base=!!(sc||M&&(M.fund&&M.fund.d&&M.fund.d[tk]||M.cat&&M.cat.a&&M.cat.a[tk]));
  if(sc&&sc[0]==='Fundos imobiliários')return {c:'fii',ok:true};
  if(base)return {c:'acao',ok:true};
  if(/(3[1-5]|39)$/.test(tk))return {c:'bdr',ok:false};
  if(!/11$/.test(tk))return {c:'acao',ok:/\d$/.test(tk)&&/[3-6]$/.test(tk)};
  return {c:'fii',ok:false}}
function brTipo(tk){return brClasse(tk).c}
function isFII(tk){return brTipo(tk)==='fii'}

/* Tesouro vendido hoje, lote a lote (o mais antigo sai primeiro): IOF antes de 30 dias, IR regressivo na fonte e custódia da B3 (0,20% a.a. desde a última cobrança de 1º/jan ou 1º/jul;
   Tesouro Selic isento até R$ 10 mil). Renda+ e Educa+ têm regra própria de custódia: não estimo */
function tdVenda(held){var o={ir:0,iof:0,cust:0,semCust:0,selic:0},hj=today(),desde=hj.slice(0,4)+(hj.slice(5,7)>='07'?'-07-01':'-01-01'),selic=[];
  held.forEach(function(x){var tk=x.p.ticker,lots=[];
    S.trades.filter(function(t){return t.market==='BR'&&t.ticker===tk&&(t.side==='buy'||t.side==='sell')}).sort(trOrd).forEach(function(t){
      if(t.side==='buy'){lots.push({d:t.date,q:t.qty,px:ePx(t)});return}
      var q=t.qty;while(q>1e-9&&lots.length){var k=Math.min(q,lots[0].q);lots[0].q-=k;q-=k;if(lots[0].q<1e-9)lots.shift()}});
    lots.forEach(function(l){var d=Math.max(0,dayDiff(l.d,hj)),v=l.q*x.P1,g=v-l.q*l.px,iof=g>0&&d<30?g*IOFT[Math.max(1,d)-1]/100:0;
      o.iof+=iof;if(g-iof>0)o.ir+=(g-iof)*irRate(d)/100;
      var dc=Math.max(0,dayDiff(l.d>desde?l.d:desde,hj));
      if(/RENDA|EDUCA/i.test(tk))o.semCust=1;else if(/SELIC/i.test(tk))selic.push({v:v,dc:dc});else o.cust+=v*0.002*dc/365})});
  var tot=selic.reduce(function(a,l){return a+l.v},0),ex=tot>10000?(tot-10000)/tot:0;selic.forEach(function(l){o.cust+=l.v*ex*0.002*l.dc/365});
  return o}
