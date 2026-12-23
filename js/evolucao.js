/* Aporte · js/evolucao.js — Carteira → Evolução: fechamento mês a mês.
   Faz parte do app dividido em vários arquivos (veja a ordem em index.html): todos compartilham as mesmas variáveis e funções. */
/* evolução do patrimônio: fechamento de cada mês */
var HI={px:{},at:0,busy:false,err:''},EVY=null;
try{var h0=JSON.parse(localStorage.getItem(LS+'-hist')||'null');if(h0){HI.px=h0.px||{};HI.at=h0.at||0}}catch(e){}
var EVYL='',EVMES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
function monthEnd(m){var y=+m.slice(0,4),mm=+m.slice(5,7);var d=new Date(Date.UTC(y,mm,0));return d.toISOString().slice(0,10)}
function evoMonths(){
  var ds=S.trades.map(function(t){return t.date}).sort();if(!ds.length)return [];
  var out=[],m=ds[0].slice(0,7),end=today().slice(0,7);
  while(m<=end){out.push(m);var y=+m.slice(0,4),mm=+m.slice(5,7)+1;if(mm>12){mm=1;y++}m=y+'-'+(mm<10?'0':'')+mm}
  return out;
}
function brHeldTickers(){
  var tks={};evoMonths().forEach(function(m){var e=monthEnd(m),q={};S.trades.forEach(function(t){if(t.market==='BR'&&t.date<=e&&(t.side==='buy'||t.side==='sell'))q[t.ticker]=(q[t.ticker]||0)+(t.side==='buy'?t.qty:-t.qty)});Object.keys(q).forEach(function(k){if(q[k]>1e-9)tks[k]=1})});
  return Object.keys(tks).filter(function(k){return /^[A-Z0-9]{4}\d{1,2}$/.test(k)});
}
function loadHist(force){
  if(!S.keys.brapi||HI.busy)return Promise.resolve();
  if(!force&&Date.now()-HI.at<24*3600000)return Promise.resolve();
  var tks=brHeldTickers();if(!tks.length)return Promise.resolve();
  HI.busy=true;var fails=0,wait=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
  var one=function(tk,ranges){
    if(!ranges.length){fails++;return Promise.resolve()}
    return getJSON('https://brapi.dev/api/quote/'+encodeURIComponent(tk)+'?range='+ranges[0]+'&interval=1d&token='+encodeURIComponent(S.keys.brapi)).then(function(d){
      var r=d&&d.results&&d.results[0],a=r&&r.historicalDataPrice;if(!a||!a.length)throw 0;
      var px=HI.px[tk]=HI.px[tk]||{};a.forEach(function(x){var dt=new Date((x.date>1e12?x.date:x.date*1000)+brOff(x.date>1e12?x.date:x.date*1000)).toISOString().slice(0,10);if(x.close>0){var mm=dt.slice(0,7);if(!px['d'+mm]||px['d'+mm]<=dt){px[mm]=x.close;px['d'+mm]=dt}}});
    }).catch(function(){return wait(800).then(function(){return one(tk,ranges.slice(1))})});
  };
  return tks.reduce(function(p,tk,i){return p.then(function(){return i?wait(700):null}).then(function(){return one(tk,['1y','6mo','3mo'])})},Promise.resolve()).then(function(){
    HI.at=Date.now();HI.err=fails?'Sem histórico de '+fails+(fails>1?' ativos':' ativo')+' no brapi.':'';
    try{localStorage.setItem(LS+'-hist',JSON.stringify({px:HI.px,at:HI.at}))}catch(e){}
    HI.busy=false;render();
  });
}
/* reservas do robô para meses sem histórico do brapi: fechamento do ativo (mercado.json hist, ou o histórico das 100 maiores) e dólar (índice usd do mercado.json) no último dia até a data */
function evMd(k,e){var h=(typeof MD!=='undefined'&&MD.d&&MD.d.hist&&MD.d.hist[k])||(typeof AH!=='undefined'&&AH.d&&AH.d[k]);if(!h)return null;var t=Math.floor(Date.parse(e)/864e5),best=null;
  [h.d||[],h.w||[]].forEach(function(a){for(var i=a.length-1;i>=0;i--)if(a[i][0]<=t){if(t-a[i][0]<10&&(!best||a[i][0]>best[0]))best=a[i];break}});return best&&best[1]>0?best[1]:null}
/* evoData é pesado (um compute por mês) e várias partes da tela pedem na mesma atualização: guarda o resultado enquanto dura o compute() memorizado (CMEMO) */
var EVOC={r:null,v:null,k:''};
function evoData(){var R0=CMEMO;if(R0&&EVOC.r===R0)return EVOC.v;
  /* entre atualizações: só refaz se mudou algo que entra na conta (lançamentos, histórico, CDI, robô, valor de hoje, dia) */
  var k;try{var T=compute().tot;k=[JSON.stringify(S.trades).length,S.trades.length,HI.at,CDI.at,CDI.dates.length,AH.at,MD.at,T.value,T.cash,T.fxNow,today(),JSON.stringify(S.cambio||[]).length,MK.fxDates.length,MK.fxLatestDate,JSON.stringify(S.mclose||{}).length].join('|')}catch(e){k=''}
  if(k&&EVOC.k===k){if(R0)EVOC.r=R0;return EVOC.v}
  var v=evoData0();EVOC.k=k;EVOC.v=v;if(R0)EVOC.r=R0;return v}
function evoData0(){
  var ms=evoMonths(),cur=today().slice(0,7),R=compute(),rows=[];
  var ts=S.trades.slice().sort(trOrd);
  ms.forEach(function(m){
    var e=m===cur?today():monthEnd(m),pos={},cash=0,contrib=0,divs=0,rfo={},approx=[],dia='',fecha=function(){if(cash<0){contrib-=cash;cash=0}};
    ts.forEach(function(t){if(t.date>e)return;
      if(t.date!==dia){fecha();dia=t.date}
      var F=t.market==='US'?t.fx:1;
      if(t.side==='out'){var am=t.price*F;cash-=am;contrib-=am;return}
      if(t.side==='rf'){rfo[t.id]=t;cash-=t.price;return}
      if(t.side==='rfout'){delete rfo[t.ref];cash+=t.price;return}
      var p=pos[t.ticker]||(pos[t.ticker]={tk:t.ticker,mk:t.market,q:0,cN:0});
      if(t.side==='div'){cash+=t.price*F;divs+=t.price*F;return}
      if(t.side==='buy'){p.q+=t.qty;p.cN+=t.qty*t.price;cash-=t.qty*ePx(t)*F}
      else{var q=Math.min(t.qty,p.q);if(q<=0)return;p.cN-=p.cN*q/p.q;p.q-=q;if(p.q<1e-9){p.q=0;p.cN=0}cash+=q*ePx(t)*F}
    });
    fecha();
    var fx=m===cur?(fxToday()||{}).rate:(fxOn(e)||{}).rate,val=0,seg={BR:{v:0,c:0},US:{v:0,c:0},RF:{v:0,c:0}};
    Object.keys(pos).forEach(function(k){var p=pos[k];if(p.q<1e-9)return;
      var px=null;
      if(m===cur){var gq=getQuote(k);px=gq&&gq.price}
      if(!px&&HI.px[k]&&HI.px[k][m])px=HI.px[k][m];
      if(!px&&S.mclose&&S.mclose[k]&&S.mclose[k][m])px=S.mclose[k][m];
      if(!px)px=evMd(k,e);
      if(!px){px=p.cN/p.q;approx.push(k)}
      var F2=p.mk==='US'?(fx||1):1;if(p.mk==='US'&&!fx)approx.push('dólar');
      val+=p.q*px*F2;var sg=seg[p.mk==='US'?'US':'BR'];sg.v+=p.q*px*F2;sg.c+=p.cN*F2});
    Object.keys(rfo).forEach(function(id){var t=rfo[id];var c=m===cur?rfCalc(t,null):rfCalc(t,{date:e,price:0})/* 1.177.4: no mês atual usa a mesma conta do Início (com os dias de CDI ainda não publicados), para o último ponto bater com o patrimônio de hoje */,lv=CDI.dates.length?c.liq:t.price;val+=lv;seg.RF.v+=lv;seg.RF.c+=t.price});
    rows.push({m:m,pat:val+cash,apl:contrib,div:divs,approx:approx,seg:seg});
  });
  rows.forEach(function(r,i){var pv=i?rows[i-1]:null;r.lucro=r.pat-r.apl;r.rend=pv?(r.pat-pv.pat)-(r.apl-pv.apl):r.pat-r.apl;r.rendP=pv&&pv.pat?r.rend/(pv.pat+Math.max(0,r.apl-pv.apl)):null});
  return rows;
}
var EVF={p:'all',t:'all'};try{var ef0=JSON.parse(localStorage.getItem(LS+'-evof')||'null');if(ef0&&ef0.p)EVF=ef0}catch(e){}if(['6','12','all'].indexOf(EVF.p)<0)EVF.p='all';/* 1.158.6: só 6M · 1A · Tudo */
var EVTN={all:'Todos os tipos',BR:'Ações',US:'Exterior',RF:'Renda fixa'},EVPN={all:'Desde o início','6':'Últimos 6 meses','12':'Últimos 12 meses','24':'2 anos','60':'5 anos','120':'10 anos'};
function niceStep(r){var e=Math.pow(10,Math.floor(Math.log(r)/Math.LN10)),f=r/e;return (f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*e}
function kfmt(v){var a=Math.abs(v);return (v<0?'R$ -':'R$ ')+(a>=1000?num(a/1000,a%1000?1:0)+'K':num(a,2))}
function renderEvo(){
  var el=$('evotab');if(!el)return;
  var all=evoData();if(S.keys.gh&&!AH.at&&!AH.p&&all.some(function(r){return r.approx.some(function(k){return k!=='dólar'})}))ahLoad().then(function(){if(AH.d)render()});/* meses sem preço: tenta o histórico das 100 maiores do robô */
  if(!all.length){setHtml(el,'<div class="panel"><p class="muted">Lance sua primeira compra para começar a acompanhar a evolução.</p></div>');return}
  var rows=EVF.p==='all'?all:all.slice(-(+EVF.p));
  var has={BR:0,US:0,RF:0};all.forEach(function(r){['BR','US','RF'].forEach(function(k){if(r.seg[k].c>0)has[k]=1})});
  if(EVF.t!=='all'&&!has[EVF.t])EVF.t='all';
  var pick=function(r){var o={v:0,c:0};(EVF.t==='all'?['BR','US','RF']:[EVF.t]).forEach(function(k){o.v+=r.seg[k].v;o.c+=r.seg[k].c});o.g=o.v-o.c;return o};
  /* 1.158.6: tela nova (esboço 1 do Thiago): Patrimônio + Valor aplicado + Resultado; 6M · 1A · Tudo e os tipos em botões; linha do patrimônio e linha tracejada do aplicado,
     com o espaço entre elas verde (ganho) ou vermelho (perda); lista "Mês a mês" com o resultado de cada mês (quanto o ganho de capital mudou) */
  var P=rows.map(pick),n=rows.length,last=P[n-1];
  var hi=Math.max.apply(null,P.map(function(o){return Math.max(o.v,o.c)})),lo=Math.min.apply(null,P.map(function(o){return Math.min(o.v,o.c)}));
  var pad=(hi-lo)*0.25||Math.max(hi*0.1,1000);hi+=pad*0.4;lo=Math.max(0,lo-pad);if(hi<=lo)hi=lo+1;
  var H=200,PT=8,PB=4,W=300,X=function(i){return (i+.5)*W/n},Y=function(v){return PT+(hi-v)/(hi-lo)*(H-PT-PB)},yp=function(v){return (Y(v)/H*100).toFixed(2)+'%'};
  var lv='',st='',gap='',area='',grid='',ax='',lbl='',dots='';
  P.forEach(function(o,i){lv+=(i?' L':'M')+X(i).toFixed(1)+','+Y(o.v).toFixed(1);st+=(i?' L'+X(i).toFixed(1)+','+Y(P[i-1].c).toFixed(1)+' L':'M')+X(i).toFixed(1)+','+Y(o.c).toFixed(1);
    if(i){var a=P[i-1];gap+='<path d="M'+X(i-1).toFixed(1)+','+Y(a.v).toFixed(1)+' L'+X(i).toFixed(1)+','+Y(o.v).toFixed(1)+' L'+X(i).toFixed(1)+','+Y(o.c).toFixed(1)+' L'+X(i-1).toFixed(1)+','+Y(a.c).toFixed(1)+'Z" fill="'+(o.g>=0?'var(--gain)':'var(--loss)')+'" fill-opacity=".22"/>'}});
  if(n===1){var o1=P[0];lv='M0,'+Y(o1.v).toFixed(1)+' L'+W+','+Y(o1.v).toFixed(1);st='M0,'+Y(o1.c).toFixed(1)+' L'+W+','+Y(o1.c).toFixed(1)}
  area=lv+' L'+(n===1?W:X(n-1)).toFixed(1)+','+H+' L'+(n===1?0:X(0)).toFixed(1)+','+H+'Z';
  for(var q=0;q<=3;q++){var gv=lo+(hi-lo)*q/3;grid+='<line x1="0" x2="'+W+'" y1="'+Y(gv).toFixed(1)+'" y2="'+Y(gv).toFixed(1)+'" stroke="var(--line)" stroke-dasharray="2 4" vector-effect="non-scaling-stroke"/>';ax+='<span style="top:'+yp(gv)+'">'+kfmt(Math.round(gv/1000)*1000)+'</span>'}
  EVYL='';rows.forEach(function(r,i){if(n<=8||i%Math.ceil(n/7)===0||i===n-1){var lx=EVMES[+r.m.slice(5,7)-1]+(r.m.slice(0,4)!==EVYL&&i?' '+r.m.slice(2,4):'');EVYL=r.m.slice(0,4);lbl+='<span style="left:'+(X(i)/W*100).toFixed(2)+'%">'+lx+'</span>'}});
  dots='<i class="evdot v" style="left:'+(X(n-1)/W*100).toFixed(2)+'%;top:'+yp(last.v)+'"></i><i class="evdot c" style="left:'+(X(n-1)/W*100).toFixed(2)+'%;top:'+yp(last.c)+'"></i>';
  var tip={n:n,pts:rows.map(function(r,i){var o=P[i];return {i:i,t:EVMES[+r.m.slice(5,7)-1]+'/'+r.m.slice(2,4)+(r.m===today().slice(0,7)?' (até hoje)':''),r:[['var(--c1)','Patrimônio',brl.format(o.v)],['var(--muted)','Valor aplicado',brl.format(o.c)],[o.g>=0?'var(--gain)':'var(--loss)','Ganho de capital',sgn(o.g),o.g>=0?'gain':'loss']]}})};
  var chp=function(at,k,t,on){return '<button type="button" '+at+'="'+k+'" aria-pressed="'+on+'">'+t+'</button>'};
  var tps=['all','BR','US','RF'].filter(function(k){return k==='all'||has[k]});
  var h='<div class="panel evhd"><span class="lbl">Patrimônio'+(EVF.t!=='all'?' · '+EVTN[EVF.t]:'')+'</span><span class="num evbig">'+brl.format(last.v)+'</span>'+
    '<div class="evkp"><div><small>Valor aplicado '+bal('Quanto você pagou pelo que tem hoje (preço médio), com o VT pelo dólar da compra. Não é o mesmo que o "Você colocou" do Lucro: aqui não entram vendas, proventos nem saldo parado.')+'</small><b class="num">'+brl.format(last.c)+'</b></div>'+
    '<div class="evres '+(last.g>=0?'g':'l')+'"><small>Resultado</small><b class="num '+cls(last.g)+'">'+sgn(last.g)+(last.c?' <span>('+pct(last.g/last.c)+')</span>':'')+'</b></div></div></div>';
  h+='<div class="panel evp"><div class="evtop"><h2>Evolução do patrimônio</h2><div class="evq" role="group" aria-label="Período">'+chp('data-evq','6','6M',EVF.p==='6')+chp('data-evq','12','1A',EVF.p==='12')+chp('data-evq','all','Tudo',EVF.p==='all')+'</div></div>'+
    (tps.length>2?'<div class="evtp" role="group" aria-label="Tipo de ativo">'+tps.map(function(k){return chp('data-evt2',k,k==='all'?'Tudo':EVTN[k],EVF.t===k)}).join('')+'</div>':'')+
    '<div class="evch2"><div class="tipc evpl2"'+tipAttr(tip)+'><svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" width="100%" height="'+H+'" role="img" aria-label="Patrimônio e valor aplicado por mês">'+
    '<defs><linearGradient id="evgr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--c1)" stop-opacity=".26"/><stop offset="1" stop-color="var(--c1)" stop-opacity="0"/></linearGradient></defs>'+grid+
    '<path d="'+area+'" fill="url(#evgr)"/>'+gap+'<path d="'+st+'" fill="none" stroke="var(--muted)" stroke-width="1.6" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>'+
    '<path d="'+lv+'" fill="none" stroke="var(--c1)" stroke-width="2.6" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>'+dots+'</div><div class="evyax" aria-hidden="true">'+ax+'</div></div>'+
    '<div class="evxl2" aria-hidden="true">'+lbl+'</div>'+
    '<div class="evlg2"><span class="v">Patrimônio</span><span class="c">Valor aplicado</span><span class="d">Diferença</span></div></div>';
  var lin='';for(var k=n-1;k>=0;k--){var o=P[k],r=rows[k],pr=P[k-1],ap=pr?o.c-pr.c:o.c,rs=pr?o.g-pr.g:o.g,pc=pr?(pr.v>0?rs/pr.v:null):(o.c>0?rs/o.c:null);
    lin+='<div class="evm"><b class="evmn">'+EVMES[+r.m.slice(5,7)-1]+(r.m.slice(0,4)!==today().slice(0,4)?' '+r.m.slice(2,4):'')+(r.approx.length?' <span class="muted">*</span>':'')+(r.m===today().slice(0,7)?'<small>até hoje</small>':'')+'</b>'+
      '<span><b class="num">'+brl.format(o.v)+'</b><small>'+(ap>0.005?'aplicou '+brl.format(ap):ap<-0.005?'tirou '+brl.format(-ap):'sem aporte')+'</small></span>'+
      '<span class="num evmr '+cls(rs)+'">'+sgn(rs)+(pc!=null&&isFinite(pc)?'<small>'+pct(pc)+'</small>':'')+'</span></div>'}
  h+='<div class="panel evmm"><h2>Mês a mês '+bal('Patrimônio no fim de cada mês; "aplicou" é quanto o valor aplicado mudou no mês (compras menos o custo do que você vendeu). O resultado é quanto o ganho de capital mudou no mês, sem contar o dinheiro que entrou ou saiu.')+'</h2><p class="muted small">Resultado = quanto mudou, sem contar o que você aplicou.</p>'+lin+'</div>';
  var anyA=rows.some(function(r){return r.approx.length});
  h+='<p class="note exp" style="margin:0 4px"><b>Patrimônio</b> é quanto valia o que você tinha no fim de cada mês (ações pelo fechamento, VT pelo dólar daquele dia, renda fixa líquida). <b>Valor aplicado</b> é quanto você pagou por esses ativos (preço médio), com o VT pelo mesmo dólar. <b>Resultado</b> é a diferença: só o preço, sem câmbio, vendas ou proventos, igual ao Investidor10.'+
    (anyA?' * Mês em que faltou o preço de fechamento de algum ativo; usei o preço médio dele.':'')+(HI.busy?' Buscando preços antigos no brapi...':HI.err?' '+esc(HI.err):'')+'</p>';
  setHtml(el,h);
}

/* 1.158.6: botões de período (data-evq) e de tipo (data-evt2) direto na tela (saiu a janela Filtros) */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-evq],[data-evt2]');if(!b)return;
  if(b.hasAttribute('data-evq'))EVF.p=b.getAttribute('data-evq');else EVF.t=b.getAttribute('data-evt2');
  try{localStorage.setItem(LS+'-evof',JSON.stringify(EVF))}catch(x){}renderEvo()});
