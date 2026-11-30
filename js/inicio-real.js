/* Aporte · js/inicio-real.js — "Lucro real" do período no cartão "Variação de hoje" (1.105.0), com botão para alternar com a variação só do preço.
   Lucro real = (valor no fim − valor no começo) − o que você colocou (compras + taxas) + o que tirou (vendas − taxas), em reais, por ação, com o preço de fechamento do robô.
   Só vale de 1M para cima. Ações dos EUA pelo dólar de hoje (como o resto desse cartão). Proventos, câmbio, renda fixa e caixa ficam de fora. Não lembra a escolha ao fechar. */
function dRealBar(){var r=!!STK.real;return '<div class="rng rng2"><button type="button" data-dreal="0" aria-pressed="'+(!r)+'">Variação do preço</button><button type="button" data-dreal="1" aria-pressed="'+r+'">Lucro real</button></div>'}
function dRealTr(){var m={};S.trades.forEach(function(t){if((t.market==='BR'||t.market==='US')&&(t.side==='buy'||t.side==='sell')&&t.qty>0){(m[t.ticker]=m[t.ticker]||[]).push(t)}});
  Object.keys(m).forEach(function(k){m[k].sort(function(a,c){return a.date<c.date?-1:a.date>c.date?1:0})});return m}
/* lucro real de UMA ação ao longo de hs (fechamentos do período): [{t,c}] com c = lucro acumulado em reais; base = dinheiro empregado */
function dRealUma(tr,hs,F){
  var d0=new Date(hs[0].t).toISOString().slice(0,10),q0=0,i;
  for(i=0;i<tr.length;i++){if(tr[i].date<=d0)q0+=tr[i].side==='buy'?tr[i].qty:-tr[i].qty}
  var P0=hs[0].c,base=q0*P0*F,pts=[],tem=q0>1e-9;
  hs.forEach(function(p,j){var d=new Date(p.t).toISOString().slice(0,10),q=0,fl=0;
    tr.forEach(function(t){var s=t.side==='buy'?1:-1;if(t.date<=d)q+=s*t.qty;if(t.date>d0&&t.date<=d){tem=true;fl+=s>0?t.qty*t.price+(t.taxa||0):-(t.qty*t.price-(t.taxa||0))}});
    pts.push({t:p.t,c:(q*p.c-q0*P0-fl)*F})});
  tr.forEach(function(t){if(t.side==='buy'&&t.date>d0)base+=(t.qty*t.price+(t.taxa||0))*F});
  return {pts:pts,base:base,tem:tem}
}
function heroDiaReal(b,rg,t0,T){
  var m=dRealTr(),dias,lista=[],sem=0,base=0,rgb=rngBar(rg,['yr'])+dRealBar();
  Object.keys(m).forEach(function(tk){
    var tr=m[tk],mk=tr[0].market,h=MD.d&&MD.d.hist&&MD.d.hist[tk],src=h&&(rg==='5y'||rg==='max'?h.w:h.d),hs;
    if(!src||src.length<2){var ult=tr[tr.length-1],q=0;tr.forEach(function(t){q+=t.side==='buy'?t.qty:-t.qty});if(q>1e-9||new Date(ult.date).getTime()>=t0)sem++;return}
    hs=src.map(function(p){return {t:p[0]*864e5,c:p[1]}}).filter(function(p){return p.t>=t0&&p.c>0});
    if(rg==='ytd')hs=rgCut(hs,'ytd');
    var lv=livePx(tk);if(lv&&lv.p>0&&hs.length)hs.push({t:Date.now(),c:lv.p});
    if(hs.length<2)return;
    var r=dRealUma(tr,hs,mk==='US'?T.fxNow:1);if(!r.tem)return;
    lista.push(r.pts);base+=r.base});
  if(!lista.length){setHtml(b,rgb+'<p class="muted small" style="margin:12px 0">Ainda não há histórico de preços das suas ações para esse período.</p>');return}
  var ts={};lista.forEach(function(a){a.forEach(function(p){ts[p.t]=1})});
  var tt=Object.keys(ts).map(Number).sort(function(a,c){return a-c}),idx=lista.map(function(){return 0}),cur=lista.map(function(){return 0}),pts=[];
  tt.forEach(function(t){var v=0;lista.forEach(function(a,i){while(idx[i]<a.length&&a[idx[i]].t<=t){cur[i]=a[idx[i]].c;idx[i]++}v+=cur[i]});pts.push({t:t,c:v})});
  var d=pts[pts.length-1].c;
  setHtml(b,gHead(HERON.dia+' · lucro real','',brl.format(d),d,base>0?d/base*100:null,rg,(d>=0?'+':'−')+brl.format(Math.abs(d)),gWhen(Date.now()))+rgb+
    lineChart(pts,'BRL',null)+
    '<p class="note">Quanto você realmente ganhou ou perdeu nas ações no período, já tirando o que você colocou (compras e taxas) e somando o que tirou (vendas). A porcentagem é sobre o que estava investido no começo mais o que você colocou depois. Proventos, câmbio, renda fixa e caixa ficam de fora; ações dos EUA pelo dólar de hoje.'+(sem?' '+sem+(sem===1?' ação sem histórico ficou de fora.':' ações sem histórico ficaram de fora.'):'')+'</p>')
}
