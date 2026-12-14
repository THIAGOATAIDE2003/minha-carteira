/* Aporte · js/inicio-dia.js — chave "Acumulado | Por dia" em todos os gráficos do Início (1.141.0).
   Por dia: quanto a carteira rendeu em cada dia (5D e 1M) ou em cada mês (6M para cima), em barras verdes e vermelhas, e o fechamento de cada mês.
   Aporte não é rendimento: o ganho do dia = valor no fim do dia − valor no dia anterior − o que entrou ou saiu (compras, vendas, taxas).
   Preço: fechamentos do robô (MD.d.hist; sem eles, AH.d das 100 maiores; preço de hoje = livePx). Dólar do dia: fxOn(). Renda fixa: CDI do dia (como rfCalc), já líquida de IR/IOF.
   Faz parte do app dividido em vários arquivos (veja a ordem em index.html): todos compartilham as mesmas variáveis e funções. */
var PDM=0,PDS=null,PDAH=0;
function pdBar(){return '<div class="rng rng2 pdbar"><button type="button" data-pdm="0" aria-pressed="'+(!PDM)+'">Acumulado</button><button type="button" data-pdm="1" aria-pressed="'+(!!PDM)+'">Por dia</button></div>'}
/* heroRender0 (inicio.js) desenha o acumulado; aqui escolhe o modo e põe a chave no topo */
function heroRender(){var b=$('stk-b');if(!b)return;
  if(PDM){if(STK.rng==='1d')STK.rng='1mo';pdRender(b,STK.hero);return}
  heroRender0();if(b.firstElementChild&&b.firstElementChild.classList.contains('pdbar'))return;var d=document.createElement('div');setHtml(d,pdBar());b.insertBefore(d.firstChild,b.firstChild)}
function pdDia(t){return new Date(t).toISOString().slice(0,10)}
function pdPx(tk){var h=(MD.d&&MD.d.hist&&MD.d.hist[tk])||(typeof AH!=='undefined'&&AH.d&&AH.d[tk]);if(!h)return null;var m={};(h.w||[]).concat(h.d||[]).forEach(function(p){if(p[1]>0)m[pdDia(p[0]*864e5)]=p[1]});return m}
function pdIni(rg){var hj=today(),D=new Date(hj+'T12:00:00Z'),dias={'5d':7,'1mo':31,'6mo':183,'1y':366,'5y':1830}[rg];
  if(rg==='ytd')return hj.slice(0,4)+'-01-01';if(rg==='max'){var f=S.trades.reduce(function(a,t){return !a||t.date<a?t.date:a},'');return f||hj}
  return pdDia(D.getTime()-(dias||31)*864e5)}
/* o motor: um registro por dia com pr (preço), fx (dólar), dv (proventos), rf (renda fixa), ap (o que você colocou − tirou) e base (valor no dia anterior) */
function pdDias(t0){var hj=today(),T=compute().tot,set={},sem=0,tks={},out={};
  var add=function(d,k,v){if(d<t0||d>hj)return;var o=out[d]||(out[d]={d:d,pr:0,fx:0,dv:0,rf:0,ap:0,base:0});o[k]+=v};
  S.trades.forEach(function(t){if((t.side==='buy'||t.side==='sell')&&t.qty>0&&(t.market==='BR'||t.market==='US'))(tks[t.ticker]=tks[t.ticker]||[]).push(t)});
  var pm={};Object.keys(tks).forEach(function(tk){tks[tk].sort(function(a,b){return a.date<b.date?-1:a.date>b.date?1:0});pm[tk]=pdPx(tk);if(pm[tk])Object.keys(pm[tk]).forEach(function(d){if(d>=t0)set[d]=1});tks[tk].forEach(function(t){if(t.date>=t0)set[t.date]=1})});
  S.trades.forEach(function(t){if(t.date>=t0&&(t.side==='div'||t.side==='rf'||t.side==='rfout'))set[t.date]=1});
  CDI.dates.forEach(function(d){if(d>=t0)set[d]=1});set[hj]=1;
  var ds=Object.keys(set).filter(function(d){return d>=t0&&d<=hj}).sort();if(!ds.length)return {dias:[],sem:0};
  var fxd=function(d){if(d===hj&&T.fxNow)return T.fxNow;var f=fxOn(d);return f&&f.rate||T.fxNow||1};
  Object.keys(tks).forEach(function(tk){var tr=tks[tk],us=tr[0].market==='US',m=pm[tk],ks=m?Object.keys(m).sort():[],lv=livePx(tk);
    /* sem histórico (FII fora da lista, Tesouro lançado como ativo...): usa o preço das próprias operações e o de hoje; o ganho aparece nesses dias */
    if(!m){m={};tr.forEach(function(t){m[t.date]=t.price});ks=Object.keys(m).sort();if(tr.some(function(t){return t.date>=t0})||tr.reduce(function(a,t){return a+(t.side==='buy'?t.qty:-t.qty)},0)>1e-9)sem++}
    var pxAt=function(d){if(d===hj&&lv&&lv.p>0)return lv.p;var lo=0,hi=ks.length-1,r=null;while(lo<=hi){var md=(lo+hi)>>1;if(ks[md]<=d){r=m[ks[md]];lo=md+1}else hi=md-1}return r};
    var q=0,i=0;while(i<tr.length&&tr[i].date<ds[0]){q+=tr[i].side==='buy'?tr[i].qty:-tr[i].qty;i++}
    var P=pxAt(ds[0])||null,fx=us?fxd(ds[0]):1,V=q>1e-9&&P?q*P*fx:0,lastP=P;
    ds.forEach(function(d){var q0=q,fl=0;
      while(i<tr.length&&tr[i].date===d){var t=tr[i],F=us?(t.fx||fxd(d)):1;if(t.side==='buy'){fl+=t.qty*ePx(t)*F;q+=t.qty;if(!lastP)lastP=t.price}else{fl-=t.qty*ePx(t)*F;q-=t.qty}i++}
      var p=pxAt(d)||lastP;lastP=p;var f=us?fxd(d):1,nv=q>1e-9&&p?q*p*f:0;
      if(q0>1e-9||fl!==0){var g=nv-V-fl,gf=us&&q0>1e-9&&p?q0*p*(f-fx):0;add(d,'pr',g-gf);add(d,'fx',gf);add(d,'ap',fl);add(d,'base',V)}
      V=nv;fx=f})});
  S.trades.forEach(function(t){if(t.side==='div'&&t.date>=t0)add(t.date,'dv',t.price*(t.market==='US'?(t.fx||fxd(t.date)):1))});
  /* renda fixa: rendimento bruto do dia pelo CDI × a parte que sobra depois de IR/IOF (mesma conta do rfCalc) */
  S.trades.forEach(function(t){if(t.side!=='rf')return;var rs=S.trades.filter(function(x){return x.side==='rfout'&&x.ref===t.id})[0]||null,c=rfCalc(t,rs),end=rs?rs.date:(typeof rfEnd==='function'?rfEnd():hj);
    var net=rs?rs.price-t.price:c.liq-t.price,k=c.gain>0?net/c.gain:0,b=t.price;
    add(t.date,'ap',t.price);if(rs)add(rs.date,'ap',-rs.price);
    var dd=CDI.dates.filter(function(d){return d>=t.date&&d<end}),r0=CDI.dates.length?CDI.s[CDI.dates[CDI.dates.length-1]]:0;if(!rs)cdiEst(end).forEach(function(d){if(d>=t.date)dd.push(d)});
    dd.forEach(function(d){var r=(CDI.s[d]!=null?CDI.s[d]:r0)/100*(t.pct/100),g=b*r;add(d,'rf',g*k);add(d,'base',t.price+(b-t.price)*k);b+=g})});
  return {dias:ds.map(function(d){return out[d]}).filter(function(o){return o}),sem:sem}}
function pdHojeIni(){var R=compute(),T=R.tot,a=0,c=0,ok=0;
  R.held.forEach(function(x){var q=S.quotes[x.p.ticker];if(!q||!q.prev||q.src!=='auto')return;var us=x.p.market==='US',F=us?T.fxNow:1,v=x.p.qty*q.price*F,p=dzero(us,q.at)?v:x.p.qty*q.prev*F;a+=v;c+=p;ok++});
  var RFD=iniRF(R);if(!ok&&!RFD.d)return null;return {acoes:a-c,rf:RFD.d||0,base:c+(RFD.v>0?RFD.v-RFD.d:0)}}
/* o que cada gráfico mostra por dia */
var PDK={dia:['pr','rf'],val:['pr'],cam:['fx'],luc:['pr','fx','dv','rf'],pat:['pr','fx','dv','rf'],inv:['ap']};
var PDT={dia:'Quanto a carteira variou em cada dia: preço das ações e do VT e o rendimento da renda fixa, igual ao "Hoje" do Início. O efeito do dólar fica no Câmbio; proventos e aportes não entram.',
  val:'Quanto o preço das suas ações e do VT rendeu em cada dia, sem o efeito do dólar e sem aportes.',cam:'Quanto o dólar fez você ganhar ou perder em cada dia, no que você tem nos EUA. Aqui o dólar é contado dia a dia, então a soma pode diferir um pouco do atalho Câmbio, que separa preço e dólar pelo preço médio.',
  luc:'Quanto a carteira rendeu em cada dia: preço, dólar, proventos e renda fixa (já sem IR). Aportes não contam como lucro.',pat:'Quanto o patrimônio rendeu em cada dia, sem contar o dinheiro que você colocou ou tirou: preço, dólar, proventos e renda fixa.',
  inv:'Quanto você colocou (compras e aplicações) menos o que tirou (vendas e resgates) em cada dia.'};
var PDMN=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
function pdRender(b,k){var rg=STK.rng,t0=pdIni(rg),hj=today(),y1=pdDia(Date.parse(hj+'T12:00:00Z')-400*864e5),R=pdDias(t0<y1?t0:y1),cs=PDK[k]||PDK.luc,inv=k==='inv';
  if(!PDAH&&R.sem&&typeof ahLoad==='function'&&S.keys.gh){PDAH=1;try{ahLoad().then(function(){if(!$('stk').hidden&&STK.hero)heroRender()})}catch(e){}}
  /* 1.152.5: no gráfico da Variação de hoje, o dia de hoje é exatamente o "Hoje" do Início (mesma conta: preço de agora contra o fechamento de ontem da cotação, dólar de hoje nos dois, e a renda fixa creditada hoje) */
  if(k==='dia'){var H=null;try{H=pdHojeIni()}catch(e){}if(H){var oh=null;R.dias.forEach(function(o){if(o.d===hj)oh=o});if(!oh){oh={d:hj,pr:0,fx:0,dv:0,rf:0,ap:0,base:H.base};R.dias.push(oh)}R.dias=R.dias.map(function(o){return o.d===hj?Object.assign({},o,{pr:H.acoes,rf:H.rf}):o})}}
  var val=function(o){return cs.reduce(function(a,c){return a+o[c]},0)},dd=R.dias.filter(function(o){return o.d>=t0}),mes=rg!=='5d'&&rg!=='1mo';
  var pts=[];if(!mes)dd.forEach(function(o){var v=val(o);if(Math.abs(v)>=0.005||o.base>0)pts.push({l:o.d,v:v,b:o.base})});
  var agr=function(lst){var m={},o=[];lst.forEach(function(x){var mk=x.d.slice(0,7),e=m[mk];if(!e){e=m[mk]={l:mk,v:0,b:x.base,n:0};o.push(e)}e.v+=val(x);if(!e.b&&x.base)e.b=x.base;e.n++});return o};
  if(mes)pts=agr(dd);
  var tot=pts.reduce(function(a,p){return a+p.v},0),bs=dd.filter(function(o){return o.base>0}),b0=bs.length?bs.reduce(function(a,o){return a+o.base},0)/bs.length:0,/* % do período: sobre o valor médio aplicado no período */mL=agr(R.dias.filter(function(o){return o.d>=y1})).slice(-12).reverse();
  var nm=function(p){if(p.l.length===7)return PDMN[+p.l.slice(5,7)-1]+'/'+p.l.slice(2,4);var dt=new Date(p.l+'T12:00:00Z');return ['dom','seg','ter','qua','qui','sex','sáb'][dt.getUTCDay()]+', '+p.l.slice(8,10)+'/'+p.l.slice(5,7)};
  var txt=function(p){return nm(p)+' · '+(p.v>=0?'+':'−')+brl.format(Math.abs(p.v))+(!inv&&p.b>0?' ('+(p.v>=0?'+':'−')+pf.format(Math.abs(p.v/p.b*100))+'%)':'')};
  PDS=pts.map(txt);
  var rgb=pdBar()+rngBar(rg,['yr']).replace(/<button type="button" data-rng="1d"[^>]*>1D<\/button>/,'');
  if(!pts.length){setHtml(b,rgb+'<p class="muted small" style="margin:12px 0">Ainda não há '+(mes?'meses':'dias')+' com movimento nesse período.</p>');return}
  var W=320,H=130,n=pts.length,mx=Math.max.apply(null,pts.map(function(p){return Math.abs(p.v)}))||1,bw=Math.max(2,Math.min(26,W/n*0.7)),z=H/2;
  var bars=pts.map(function(p,i){var x=(i+0.5)*W/n-bw/2,h=Math.max(1,Math.abs(p.v)/mx*(H/2-6)),y=p.v>=0?z-h:z;
    return '<rect class="pdb '+(p.v>0?'g':p.v<0?'l':'n')+(i===n-1?' on':'')+'" data-pdi="'+i+'" x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+h.toFixed(1)+'" rx="2"><title>'+esc(PDS[i])+'</title></rect>'}).join('');
  var up=pts.filter(function(p){return p.v>0.005}).length,dn=pts.filter(function(p){return p.v<-0.005}).length,best=pts.reduce(function(a,p){return !a||p.v>a.v?p:a},null),worst=pts.reduce(function(a,p){return !a||p.v<a.v?p:a},null),u=mes?['mês','meses']:['dia','dias'];
  var head=gHead((HERON[k]||'')+(inv?' · por '+(mes?'mês':'dia'):' · por '+(mes?'mês':'dia')),'',(tot>=0?'+':'−')+brl.format(Math.abs(tot)),tot,!inv&&b0>0?tot/b0*100:null,rg,(tot>=0?'+':'−')+brl.format(Math.abs(tot)),'');
  setHtml(b,head+rgb+'<svg class="pdch sel" data-pdn="'+n+'" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" role="img" aria-label="'+(inv?'Aportes':'Rendimento')+' por '+u[0]+'. Toque ou arraste o dedo para ver cada '+u[0]+'"><rect class="pdband" x="'+((n-1)*W/n).toFixed(1)+'" y="0" width="'+(W/n).toFixed(1)+'" height="'+H+'"/><line x1="0" y1="'+z+'" x2="'+W+'" y2="'+z+'" class="pdz"/>'+bars+'</svg>'+
    '<p class="pdcap" id="pdcap" aria-live="polite">'+esc(PDS[n-1])+'</p>'+
    (inv?'':'<p class="muted small" style="margin:2px 0 10px">'+up+' '+(up===1?u[0]:u[1])+' de alta · '+dn+' de queda'+(best&&best.v>0?' · melhor '+esc(nm(best))+' '+sgn(best.v):'')+(worst&&worst.v<0?' · pior '+esc(nm(worst))+' '+sgn(worst.v):'')+'</p>')+
    (mL.length?'<div class="pdml"><h3>'+(inv?'Aportes por mês':'Fechamento por mês')+'</h3>'+mL.map(function(p){return '<div class="pdmr"><span>'+nm(p)+(p.l===hj.slice(0,7)?' <small>(até hoje)</small>':'')+'</span><b class="num '+cls(p.v)+'">'+(p.v>=0?'+':'−')+brl.format(Math.abs(p.v))+(!inv&&p.b>0?' · '+(p.v>=0?'+':'−')+pf.format(Math.abs(p.v/p.b*100))+'%':'')+'</b></div>'}).join('')+'</div>':'')+
    '<p class="note">'+PDT[k]+(R.sem?' '+R.sem+(R.sem===1?' ativo sem histórico diário de preço entra só pelos dias das operações e por hoje.':' ativos sem histórico diário de preço entram só pelos dias das operações e por hoje.'):'')+'</p>')}
document.addEventListener('click',function(e){var t=e.target;
  var m=t.closest&&t.closest('[data-pdm]');if(m){PDM=m.getAttribute('data-pdm')==='1'?1:0;STK.auto=0;heroRender();return}
});
/* 1.141.1: escolher o dia pela coluna inteira (não só pela barra): toque em qualquer altura ou arraste o dedo de lado pelo gráfico */
function pdSel(sv,x){var n=+sv.getAttribute('data-pdn')||0;if(!n||!PDS)return;var r=sv.getBoundingClientRect(),i=Math.max(0,Math.min(n-1,Math.floor((x-r.left)/r.width*n)));
  var bs=sv.querySelectorAll('.pdb'),bd=sv.querySelector('.pdband'),c=$('pdcap');if(!bs[i]||bs[i].classList.contains('on'))return;
  Array.prototype.forEach.call(sv.querySelectorAll('.pdb.on'),function(q){q.classList.remove('on')});bs[i].classList.add('on');
  if(bd)bd.setAttribute('x',(i*320/n).toFixed(1));if(c)c.textContent=PDS[i]||''}
var PDDR=null;
document.addEventListener('pointerdown',function(e){var sv=e.target.closest&&e.target.closest('.pdch');if(!sv)return;PDDR=sv;pdSel(sv,e.clientX)});
document.addEventListener('pointermove',function(e){if(PDDR&&(e.buttons||e.pointerType==='touch'))pdSel(PDDR,e.clientX)});
['pointerup','pointercancel'].forEach(function(v){document.addEventListener(v,function(){PDDR=null})});
