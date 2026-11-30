/* Aporte · js/inicio-periodo.js — "Variação de hoje" (Início) com todos os períodos (1.99.0).
   1D e 5D: pontos de 5 min (heroIntra, inicio.js). 1M, 6M, YTD, 1A, 5A, Máx: fechamentos diários/semanais do robô (MD.d.hist)
   somados com as quantidades de HOJE (só o efeito do preço; compras e vendas do período não entram). */
function heroDiaLong(b){
  var R=compute(),T=R.tot,rg=STK.rng,dias={'1mo':31,'6mo':183,'ytd':366,'1y':366,'5y':1830,'max':36500}[rg]||31,t0=Date.now()-dias*864e5,lista=[],sem=0;
  if(STK.real){heroDiaReal(b,rg,t0,T);return}
  R.held.forEach(function(x){
    if(!(x.p.qty>0))return;
    var tk=x.p.ticker,h=MD.d&&MD.d.hist&&MD.d.hist[tk],src=h&&(rg==='5y'||rg==='max'?h.w:h.d);
    if(!src||src.length<2){sem++;return}
    var hs=src.map(function(p){return {t:p[0]*864e5,c:p[1]}}).filter(function(p){return p.t>=t0&&p.c>0});
    if(rg==='ytd')hs=rgCut(hs,'ytd');
    var lv=livePx(tk);if(lv&&lv.p>0&&hs.length)hs.push({t:Date.now(),c:lv.p});
    if(hs.length<2){sem++;return}
    lista.push({q:x.p.qty,f:x.p.market==='US'?T.fxNow:1,h:hs});
  });
  var rgb=rngBar(rg,['yr'])+dRealBar();
  if(!lista.length){setHtml(b,rgb+'<p class="muted small" style="margin:12px 0">Ainda não há histórico de preços das suas ações para esse período.</p>');return}
  var ts={};lista.forEach(function(a){a.h.forEach(function(p){ts[p.t]=1})});
  var tt=Object.keys(ts).map(Number).sort(function(a,c){return a-c}),idx=lista.map(function(){return 0}),px=lista.map(function(a){return a.h[0].c}),pts=[];
  tt.forEach(function(t){var v=0;lista.forEach(function(a,i){while(idx[i]<a.h.length&&a.h[idx[i]].t<=t){px[i]=a.h[idx[i]].c;idx[i]++}v+=a.q*a.f*px[i]});pts.push({t:t,c:v})});
  var ref=pts[0].c,d=pts[pts.length-1].c-ref;
  setHtml(b,gHead(HERON.dia,'',brl.format(d),d,ref>0?d/ref*100:null,rg,(d>=0?'+':'−')+brl.format(Math.abs(d)),gWhen(Date.now()))+rgb+pdNota()+
    lineChart(pts.map(function(p){return {t:p.t,c:p.c-ref}}),'BRL',null)+
    '<p class="note">Quanto as ações que você tem hoje variaram no período: quantidade de hoje × preço de fechamento de cada dia. Compras e vendas do período não entram. Renda fixa e caixa ficam parados; o VT entra pelo dólar de hoje.'+(sem?' '+sem+(sem===1?' ação sem histórico ficou de fora.':' ações sem histórico ficaram de fora.'):'')+'</p>')}
