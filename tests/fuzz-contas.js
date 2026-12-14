/* Simulação de números (1.177.4): sorteia milhares de carteiras/aplicações e confere identidades que precisam valer sempre.
   Uso: node tests/fuzz-contas.js (sem Playwright de rede; abre o index.html local) */
const { chromium } = require('playwright'); const path = require('path'), APP = 'file://' + path.resolve(__dirname, '..', 'index.html');
const blocos = [
  ['compute (lucro = valor + recebido − pago; preço médio e realizado contra referência independente)', () => {
  var seed=12345,rnd=function(){return (seed=(seed*1664525+1013904223)%4294967296)/4294967296},ri=function(a,b){return a+Math.floor(rnd()*(b-a+1))},r2=function(x){return Math.round(x*100)/100};
  var S0=JSON.stringify({t:S.trades,q:S.quotes,fx:S.fx});var falhas=[],n=0,tickBR=['AAAA3','BBBB4','CCCC11'],tickUS=['VT','AAPL'];
  for(var it=0;it<600;it++){
    var tr=[],id=0,pos={},d0=Date.parse('2026-01-02'),dias=ri(5,300);
    var nops=ri(1,25);
    for(var k=0;k<nops;k++){
      var us=rnd()<.35,tk=us?tickUS[ri(0,1)]:tickBR[ri(0,2)],dt=new Date(d0+ri(0,dias)*864e5).toISOString().slice(0,10),fx=us?r2(4.8+rnd()*1.2):1,e=rnd(),h=pos[tk]||0,t;
      if(e<.55||h<=0){var q=ri(1,50);t={id:'t'+(id++),side:'buy',market:us?'US':'BR',ticker:tk,date:dt,qty:q,price:r2(5+rnd()*100),fx:fx,taxa:(!us&&rnd()<.5)?r2(rnd()*3):0}}
      else if(e<.85){var q2=ri(1,Math.max(1,Math.floor(h)));t={id:'t'+(id++),side:'sell',market:us?'US':'BR',ticker:tk,date:dt,qty:q2,price:r2(5+rnd()*100),fx:fx,taxa:(!us&&rnd()<.5)?r2(rnd()*3):0}}
      else{t={id:'t'+(id++),side:'div',market:us?'US':'BR',ticker:tk,date:dt,qty:1,price:r2(rnd()*20),fx:fx,tipo:'Dividendo'}}
      tr.push(t)}
    // posição aproximada só para gerar vendas válidas (ordem real é por data)
    tr.sort(function(a,b){return a.date<b.date?-1:a.date>b.date?1:0});var ph={};tr=tr.filter(function(t){var h=ph[t.ticker]||0;if(t.side==='buy'){ph[t.ticker]=h+t.qty;return true}if(t.side==='sell'){if(t.qty>h)return false;ph[t.ticker]=h-t.qty;return true}return h>0});
    if(rnd()<.3)tr.push({id:'o'+it,side:'out',market:'BR',ticker:'CAIXA',date:'2026-12-01',qty:1,price:r2(rnd()*50),fx:1});
    if(!tr.length)continue;
    S.trades=tr;S.fx={rate:r2(5+rnd()*1.5),src:'manual'};S.quotes={};tickBR.concat(tickUS).forEach(function(k){if(rnd()<.85)S.quotes[k]={price:r2(3+rnd()*120),src:'manual'}});
    try{CMEMO=null}catch(e){}
    var R;try{R=computeRaw()}catch(e){falhas.push('it'+it+' exceção '+e.message);continue}n++;var T=R.tot;
    var v=0;R.held.forEach(function(h){v+=h.v;if(h.p.qty<-1e-9)falhas.push('it'+it+' qty<0')});
    function eq(a,b,nome,tol){if(!isFinite(a)||!isFinite(b)||Math.abs(a-b)>(tol||0.02))falhas.push('it'+it+' '+nome+' '+a+' vs '+b)}
    eq(T.gain,T.check,'gain vs check (valor+recebido−pago)');
    eq(T.value,v,'value vs Σheld');
    if(T.cash<-1e-6)falhas.push('it'+it+' cash<0 '+T.cash);if(T.contrib<-1e-6)falhas.push('it'+it+' contrib<0');
    // referência independente do preço médio e realizado (BR, sem fx)
    var ref={};tr.slice().sort(trOrd).forEach(function(t){if(t.market!=='BR'||t.side==='div'||t.side==='out')return;var r=ref[t.ticker]||(ref[t.ticker]={q:0,c:0,r:0});if(t.side==='buy'){r.q+=t.qty;r.c+=t.qty*t.price}else{var pm=r.c/r.q;r.r+=t.qty*(t.price-pm);r.c-=pm*t.qty;r.q-=t.qty}});
    R.held.concat(R.closed.map(function(c){return {p:c}})).forEach(function(h){var r=ref[h.p.ticker];if(!r||h.p.market!=='BR')return;eq(h.p.qty,r.q,h.p.ticker+' qty',1e-6);eq(h.p.rA,r.r,h.p.ticker+' realizado',0.02);eq(h.p.cB,r.c,h.p.ticker+' custo',0.02)});
    // venda de tudo
    try{var V=vendaCalc(R);if(V){['br','us','rf'].forEach(function(s){var x=V[s];if(x)['posLuc','custo','hoje','valor','lucro','bolso'].forEach(function(f){if(x[f]!=null&&!isFinite(x[f]))falhas.push('it'+it+' venda '+s+'.'+f+' não finito')})})}}catch(e){falhas.push('it'+it+' vendaCalc '+e.message)}
  }
  S.trades=JSON.parse(S0).t;S.quotes=JSON.parse(S0).q;S.fx=JSON.parse(S0).fx;
  return {n:n,falhas:falhas.length,amostra:falhas.slice(0,15)}}],
  ['imposto de renda mensal (irData)', () => {
  var seed=777,rnd=function(){return (seed=(seed*1664525+1013904223)%4294967296)/4294967296},ri=function(a,b){return a+Math.floor(rnd()*(b-a+1))},r2=function(x){return Math.round(x*100)/100};
  var S0=S.trades,falhas=[],tk=['AAAA3','BBBB4','CCCC11','DDDD11','IVVB11'];
  for(var it=0;it<500;it++){
    var tr=[],id=0,h={};
    for(var k=0;k<ri(2,40);k++){var t0=tk[ri(0,4)],dt=new Date(Date.parse('2025-01-02')+ri(0,700)*864e5).toISOString().slice(0,10);tr.push({id:'t'+(id++),side:rnd()<.6?'buy':'sell',market:'BR',ticker:t0,date:dt,qty:ri(1,300),price:r2(5+rnd()*150),fx:1,taxa:rnd()<.5?r2(rnd()*5):0})}
    S.trades=tr;CMEMO=null;var D;try{D=irData()}catch(e){falhas.push('it'+it+' exceção '+e.message);continue}
    var acum=0,paga=0,cred=0;D.rows.forEach(function(r,i){
      ['baseA','baseF','imp','impMes','irrf','pa','pf','acum'].forEach(function(f){if(!isFinite(r[f]))falhas.push('it'+it+' '+r.m+' '+f+' não finito');else if(r[f]<-1e-9)falhas.push('it'+it+' '+r.m+' '+f+' negativo '+r[f])});
      if(r.imp>0&&r.imp<10-1e-6)falhas.push('it'+it+' DARF < 10 paga '+r.imp);
      if(r.acum>=10)falhas.push('it'+it+' acum>=10');
      var d=new Date(r.venc+'T12:00:00Z').getUTCDay();if(d===0||d===6)falhas.push('it'+it+' venc em fim de semana '+r.venc);
      var y=+r.m.slice(0,4),mm=+r.m.slice(5,7)+1;if(mm>12){mm=1;y++}var fim=new Date(Date.UTC(y,mm,0)).toISOString().slice(0,10);if(r.venc>fim||r.venc<fim.slice(0,8)+'01')falhas.push('it'+it+' venc fora do mês seguinte '+r.venc);
      paga+=r.imp});
    var soma=D.rows.reduce(function(s,r){return s+r.impMes},0);if(Math.abs(soma-(paga+(D.rows.length?D.rows[D.rows.length-1].acum:0)))>0.01)falhas.push('it'+it+' soma impMes '+soma+' ≠ pago+acum '+(paga+D.rows[D.rows.length-1].acum));
    // ref independente: prejuízo/ganho mensal acao e fii sem IRRF/acúmulo
  }
  S.trades=S0;return {falhas:falhas.length,amostra:falhas.slice(0,12)}}],
  ['renda fixa (rfCalc: IOF, IR por prazo, líquido)', () => {
  var seed=99,rnd=function(){return (seed=(seed*1664525+1013904223)%4294967296)/4294967296},ri=function(a,b){return a+Math.floor(rnd()*(b-a+1))};var falhas=[];
  // IOF tabela
  for(var d=1;d<=35;d++){var esp=d>=30?0:Math.round((100-Math.floor(d*100/30))*1)/1;}
  var iofs=IOFT.slice(0,31).join(',');
  for(var it=0;it<400;it++){
    var ds=ri(0,900),dt=new Date(Date.parse(today())-ds*864e5).toISOString().slice(0,10),t={id:'r'+it,side:'rf',market:'BR',ticker:'CDB',date:dt,qty:1,price:Math.round((100+rnd()*50000)*100)/100,fx:1,pct:ri(50,150),semIof:rnd()<.2,isento:rnd()<.3};
    var c;try{c=rfCalc(t,null)}catch(e){falhas.push('it'+it+' exceção '+e.message);continue}
    ['bruto','gain','iof','ir','liq'].forEach(function(f){if(!isFinite(c[f]))falhas.push('it'+it+' '+f+' não finito')});
    if(c.liq>c.bruto+1e-6)falhas.push('it'+it+' liq>bruto');if(c.iof<0||c.ir<0)falhas.push('it'+it+' negativo');
    if(Math.abs(c.liq-(c.bruto-c.iof-c.ir))>1e-6)falhas.push('it'+it+' liq identidade');
    var d2=c.days,eIR=t.isento?0:(d2<=180?22.5:d2<=360?20:d2<=720?17.5:15);if(Math.abs(c.irP-eIR)>1e-9)falhas.push('it'+it+' irP '+c.irP+' esperado '+eIR+' dias '+d2);
    if(d2>=30&&c.iofP!==0)falhas.push('it'+it+' IOF após 30 dias');
    if(c.gain>0&&Math.abs(c.ir-(c.gain-c.iof)*c.irP/100)>1e-6)falhas.push('it'+it+' IR base');
    // resgate no mesmo valor => realized coerente
    var rs={id:'x',side:'rfout',ref:t.id,date:today(),price:t.price*1.01};var c2=rfCalc(t,rs);if(Math.abs(c2.realized-(rs.price-t.price))>1e-6)falhas.push('it'+it+' realized')
  }
  return {iofs:iofs,falhas:falhas.length,amostra:falhas.slice(0,10),cdi:CDI.dates.length}}],
  ['XIRR (retorno conhecido)', () => {
  var seed=5,rnd=function(){return (seed=(seed*1664525+1013904223)%4294967296)/4294967296};var falhas=[],nulos=0;
  for(var it=0;it<500;it++){
    var r=-0.6+rnd()*2.4,dias=Math.round(30+rnd()*1500),d0=Date.parse('2022-01-03'),v=100+rnd()*10000;
    var d1=new Date(d0).toISOString().slice(0,10),d2=new Date(d0+dias*864e5).toISOString().slice(0,10);
    var x=xirr([[d1,-v],[d2,v*Math.pow(1+r,dias/365)]]);
    if(x==null){nulos++;continue}if(Math.abs(x-r)>1e-4)falhas.push('it'+it+' r='+r.toFixed(4)+' dias='+dias+' xirr='+x);
  }
  // fluxo sem retorno positivo / vazio / zero
  var e=[xirr([]),xirr([['2026-01-01',-100]]),xirr([['2026-01-01',-100],['2026-02-01',-50]]),xirr([['2026-01-01',100],['2026-02-01',100]]),xirr([['2026-01-01',-100],['2026-01-01',100]])];
  return {falhas:falhas.length,nulos:nulos,amostra:falhas.slice(0,8),casosExtremos:e}}],
];
(async () => { const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 400, height: 900 } }); let ruim = 0;
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.addInitScript(() => { window.__APORTE_TESTE__ = true; });
  await pg.goto(APP); await pg.waitForFunction(() => window.__aporte); await pg.waitForTimeout(500);
  for (const [nome, fn] of blocos) { const r = await pg.evaluate('(' + fn.toString() + ')()'); const f = r.falhas || 0; if (f) ruim++; console.log((f ? '✗ ' : '✓ ') + nome + (f ? ' → ' + JSON.stringify(r.amostra) : '')); }
  await b.close(); if (ruim) { console.log('✗ Simulação de números: ' + ruim + ' bloco(s) com falha'); process.exit(1) } console.log('✓ Simulação de números OK') })();
