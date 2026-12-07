/* Aporte · js/carteira.js — Carteira: hoje, desempenho, posições, ativos, extrato, câmbio.
   Faz parte do app dividido em vários arquivos (veja a ordem em index.html): todos compartilham as mesmas variáveis e funções. */
function hojeHtml(R){var T=R.tot,h='';
  var vBR=0,cBR=0,vUSu=0,cUSu=0,vUS=0,cUS=0,nBR=0,nUS=0;
  R.held.forEach(function(x){if(x.p.market==='US'){vUSu+=x.p.qty*x.P1;cUSu+=x.p.cN;vUS+=x.v;cUS+=x.p.cB;nUS++}else{vBR+=x.v;cBR+=x.p.cB;nBR++}});
  var res=function(v,c,f){var g=v-c;return '<span class="num small '+cls(g)+'">'+(f||sgn)(g)+' ('+pct(c?g/c:0)+')</span>'};
  var sgu=function(g){return (g>=0?'+':'−')+usd.format(Math.abs(g))};
  var nRF=(R.rfs||[]).filter(function(c){return !c.rs}).length;
  if(nBR||nUS||nRF){var vt=vBR+vUS+T.rfV,ct=cBR+cUS+T.rfC,ctp=cBR+cUSu*T.fxNow+T.rfC,vtp=vBR+vUSu*T.fxNow+T.rfV;
    h+='<div class="panel"><h2>Carteira hoje</h2><ul class="calc">'+
    (nBR?'<li><span>Brasil <span class="muted small">Nubank</span><br>'+res(vBR,cBR)+'</span><span class="num">'+brl.format(vBR)+'</span></li>':'')+
    (nUS?'<li><span>EUA <span class="muted small">Inter</span><br>'+bal('Em dólar: '+sgu(vUSu-cUSu)+' ('+pct(cUSu?(vUSu-cUSu)/cUSu:0)+'), você tem '+usd.format(vUSu)+'. Convertido pelo dólar de hoje (R$ '+num(T.fxNow,4)+'). Com o ganho do câmbio, ficaria '+sgn(vUS-cUS)+'.',res(vUSu*T.fxNow,cUSu*T.fxNow).replace('class="num small','class="num small u'))+'</span><span class="num">'+brl.format(vUS)+'</span></li>':'')+
    (nRF?'<li><span>Renda fixa <span class="muted small">líquido</span><br>'+res(T.rfV,T.rfC)+'</span><span class="num">'+brl.format(T.rfV)+'</span></li>':'')+
    '<li class="tot"><span>Total<br>'+res(vtp,ctp)+' '+bal('Quanto o preço de tudo que você tem hoje está acima (ou abaixo) do que você pagou, pelo preço médio. Sem câmbio, sem vendas antigas e sem proventos.')+'</span><span class="num">'+brl.format(vt)+'</span></li></ul></div>';
  }
  return h}
function investHtml(R){var T=R.tot,h='',ct=T.rfC;R.held.forEach(function(x){ct+=x.p.cB});if(!R.held.length&&!T.rfC)return '';var dA=ct-T.contrib;
    h+='<div class="panel"><h2>Quanto você investiu</h2><ul class="calc">'+
      '<li><span>Valor investido '+bal('O que você pagou pelo que tem hoje (preço médio × quantidade), como no Nubank e no Inter. O VT conta pelo dólar do dia da compra; no Início, "Custo dos ativos" conta o VT pelo dólar de hoje, por isso os dois números são diferentes. O que já foi vendido não entra.')+'</span><span class="num">'+brl.format(ct)+'</span></li>'+
      '<li><span>Aplicado do seu bolso '+bal('Dinheiro novo que saiu da sua conta para investir, menos o que você retirou.')+'</span><span class="num">'+brl.format(T.contrib)+'</span></li>'+
      '<li class="tot"><span>Diferença</span><span class="num">'+brl.format(Math.abs(dA))+'</span></li></ul>'+
      '<p class="note exp">'+(dA>=0?'O valor investido é maior porque parte das compras foi paga com lucro de vendas e com proventos, e não com dinheiro novo do seu bolso.':'O valor investido é menor porque parte do dinheiro aplicado ainda está parada, ou foi perdida em vendas com prejuízo.')+' O lucro total é calculado sobre o aplicado do seu bolso.</p></div>'
  return h}
/* Se vendesse os dólares hoje (1.21.0): spread do Inter + IOF da volta (dólar→real) + IR de 15% sobre o lucro em reais (Lei 14.754/2023) */
var VND={spr:0.99,iof:0.38,ir:15};
try{var vn0=JSON.parse(localStorage.getItem(LS+'-vnd')||'null');if(vn0){['spr','iof','ir'].forEach(function(k){if(typeof vn0[k]==='number'&&vn0[k]>=0&&vn0[k]<=100)VND[k]=vn0[k]})}}catch(e){}
function vendaCalc(R){
  var T=R.tot,out={segs:[]},br=R.held.filter(function(x){return x.p.market==='BR'}),us=R.held.filter(function(x){return x.p.market==='US'});
  var sum=function(a,f){return a.reduce(function(s,x){return s+f(x)},0)};
  if(br.length){
    var ac=br.filter(function(x){return !isFII(x.p.ticker)}),fi=br.filter(function(x){return isFII(x.p.ticker)});
    var va=sum(ac,function(x){return x.v}),ga=sum(ac,function(x){return x.gain}),gf=sum(fi,function(x){return x.gain});
    var iA=va>20000&&ga>0?ga*0.15:0,iF=gf>0?gf*0.20:0,luc=ga+gf;
    out.segs.push({k:'br',n:'Ações e FIIs do Brasil',v:va+sum(fi,function(x){return x.v}),luc:luc,custo:iA+iF,ir:iA+iF,iA:iA,iF:iF,va:va,isento:va<=20000})}
  if(us.length){
    var v=sum(us,function(x){return x.v}),c=sum(us,function(x){return x.p.cB});
    var spr=v*VND.spr/100,liq0=v-spr,iof=liq0*VND.iof/100,gan=v-c,ir=gan>0?gan*VND.ir/100:0;
    out.segs.push({k:'us',n:'Dólares (VT)',v:v,luc:gan,custo:spr+iof+ir,spr:spr,iof:iof,ir:ir,c:c})}
  if(T.rfV)out.segs.push({k:'rf',n:'Renda fixa',v:T.rfV,luc:T.rfU,custo:0});
  var held=sum(R.held,function(x){return x.gain})+T.rfU;
  out.bolso=T.gain-held;
  out.custo=sum(out.segs,function(x){return x.custo});
  out.pos=sum(out.segs,function(x){return x.v});out.pago=T.cost;out.contrib=T.contrib;out.cash=T.cash||0;out.posLuc=sum(out.segs,function(x){return x.luc});
  out.valor=out.pos-out.custo+out.cash;
  out.lucro=T.gain-out.custo;
  out.hoje=out.posLuc-out.custo;/* o que vender hoje ainda te dá: as posições de hoje menos os custos; o que você já ganhou antes (vendas e proventos) já está no seu bolso e fica de fora */
  out.v=sum(out.segs.filter(function(x){return x.k==='us'}),function(x){return x.v});
  var u=out.segs.filter(function(x){return x.k==='us'})[0];if(u){out.c=u.c;out.spr=u.spr;out.iof=u.iof;out.ir=u.ir;out.liq=u.v-u.custo}
  return out.segs.length?out:null}
function vendaHtml(R){
  var V=vendaCalc(R);if(!V)return '';
  var fm=function(n){return String(n).replace('.',',')},T=R.tot;
  var row=function(l,n,o){o=o||{};return '<li'+(o.tot?' class="tot"':'')+'><span>'+l+'</span><span class="num '+(o.cl===undefined?'':o.cl)+'">'+(o.sg?sgn(n):brl.format(n))+'</span></li>'};
  var br=V.segs.filter(function(x){return x.k==='br'})[0],us=V.segs.filter(function(x){return x.k==='us'})[0],rf=V.segs.filter(function(x){return x.k==='rf'})[0];
  var liqSeg=function(x){return '<div class="vsr"><div class="vsh"><span>'+x.n+'</span><b class="num">'+brl.format(x.v-x.custo)+'</b></div><small>Vale '+brl.format(x.v)+' hoje'+(x.custo>0.005?' · custos de venda −'+brl.format(x.custo):' · sem custos de venda')+'</small></div>'};
  var h='<div class="panel"><h2>Se vendesse tudo hoje '+bal('Quanto você teria em reais e quanto as posições de hoje ainda te dariam de lucro se vendesse tudo agora e trouxesse o dinheiro para a conta brasileira, já descontando os custos e os impostos. O que você já ganhou antes com vendas e proventos aparece à parte, porque esse dinheiro já está no seu bolso. É uma estimativa: o spread muda a cada dia e o IR final é fechado na declaração anual.')+'</h2>'+
    '<p class="note" style="margin:-6px 0 4px">Você ficaria com</p><div class="num" style="font-size:30px;font-weight:700">'+brl.format(V.valor)+'</div>'+
    '<p style="margin:6px 0 0">Lucro se vender hoje: <b class="num '+cls(V.hoje)+'">'+sgn(V.hoje)+'</b> <span class="muted small">(depois dos custos e impostos)</span></p>'+
    '<h3 style="margin:18px 0 0;font-size:15px">1. O que você teria</h3><div style="padding-top:2px">'+V.segs.map(liqSeg).join('')+
    (V.cash>0.005?'<div class="vsr"><div class="vsh"><span>Saldo parado na carteira</span><b class="num">'+brl.format(V.cash)+'</b></div><small>Dinheiro de proventos e vendas que você ainda não reinvestiu</small></div>':'')+
    '<div class="vsr tot"><div class="vsh"><span>Total que você teria</span><b class="num">'+brl.format(V.valor)+'</b></div></div></div>'+
    '<h3 style="margin:14px 0 0;font-size:15px">2. Lucro se vender hoje</h3><ul class="calc" style="margin-top:6px">'+
    (br?row('Ações e FIIs do Brasil (preço)',br.luc,{sg:1,cl:cls(br.luc)}):'')+(us?row('Dólares (VT e câmbio)',us.luc,{sg:1,cl:cls(us.luc)}):'')+(rf?row('Renda fixa',rf.luc,{sg:1,cl:cls(rf.luc)}):'')+
    row('Custos para vender (IR, IOF e spread)',-V.custo,{sg:1,cl:cls(-V.custo)})+
    row('Lucro se vender hoje',V.hoje,{sg:1,cl:cls(V.hoje),tot:1})+'</ul>'+
    '<p class="note" style="margin:8px 0 0">Só o que as posições de hoje te dariam: você pagou <b>'+brl.format(V.pago)+'</b> e elas valem <b>'+brl.format(V.pos)+'</b> ('+sgn(V.posLuc)+'), menos os custos para vender.</p>'+
    (Math.abs(V.bolso)>0.005?'<ul class="calc" style="margin-top:10px"><li><span>Já ganho antes <span class="muted small">(vendas e proventos, menos taxas da B3) — já está no seu bolso e foi reinvestido, por isso não entra acima</span></span><span class="num muted">'+sgn(V.bolso)+'</span></li>'+
      row('Lucro total, já sem os custos de venda',V.lucro,{sg:1,cl:cls(V.lucro),tot:1})+'</ul>':'')+
    '<h3 style="margin:14px 0 0;font-size:15px">3. Conferindo</h3><ul class="calc" style="margin-top:6px">'+row('Você colocou do seu bolso',V.contrib)+row('Você ficaria com',V.valor)+row('Diferença (lucro total, já sem os custos de venda)',V.valor-V.contrib,{sg:1,cl:cls(V.valor-V.contrib),tot:1})+'</ul>'+
    '<details><summary>Ver os impostos e ajustar</summary><ul class="calc small" style="margin-top:10px">'+
    (br?'<li><span>IR nas ações do Brasil '+(br.isento?'(vendas até R$ 20 mil no mês: isento)':'(15% sobre o lucro)')+'</span><span class="num">'+brl.format(br.iA)+'</span></li>'+(br.iF>0.005?'<li><span>IR nos FIIs (20% sobre o lucro)</span><span class="num">'+brl.format(br.iF)+'</span></li>':''):'')+
    (us?'<li><span>Spread do Inter ('+fm(VND.spr)+'%)</span><span class="num">'+brl.format(us.spr)+'</span></li><li><span>IOF dólar para real ('+fm(VND.iof)+'%)</span><span class="num">'+brl.format(us.iof)+'</span></li><li><span>IR no exterior ('+fm(VND.ir)+'% do lucro em reais)</span><span class="num">'+brl.format(us.ir)+'</span></li>':'')+
    '</ul>'+(us?'<div class="keys" style="margin-top:10px">'+
    '<label class="small muted" for="vn-spr">Spread do Inter (%), confira na tela de conversão</label><input id="vn-spr" data-vnd="spr" inputmode="decimal" value="'+fm(VND.spr)+'" autocomplete="off">'+
    '<label class="small muted" for="vn-iof">IOF dólar para real (%)</label><input id="vn-iof" data-vnd="iof" inputmode="decimal" value="'+fm(VND.iof)+'" autocomplete="off">'+
    '<label class="small muted" for="vn-ir">IR sobre o lucro no exterior (%)</label><input id="vn-ir" data-vnd="ir" inputmode="decimal" value="'+fm(VND.ir)+'" autocomplete="off"></div>':'')+
    '<p class="note" style="margin:10px 0 0">Brasil: ações têm isenção se você vender até R$ 20 mil no mês (senão 15% do lucro) e FIIs pagam 20% do lucro, sem contar prejuízos de meses anteriores nem outras vendas do mês. Dólares: spread de 0,99% (o Inter mostra o seu na hora da conversão), IOF de 0,38% na volta e IR de 15% sobre o lucro em reais (Lei 14.754/2023). Renda fixa já está líquida de IR e IOF. Estimativa para estudo: confirme com seu contador.</p></details></div>'
  return h}
document.addEventListener('change',function(e){var t=e.target,k=t&&t.getAttribute&&t.getAttribute('data-vnd');if(!k)return;
  var n=parseFloat(String(t.value).replace(',','.'));if(isNaN(n)||n<0||n>100)n=VND[k];VND[k]=n;try{localStorage.setItem(LS+'-vnd',JSON.stringify(VND))}catch(er){}render()});
function perfHtml(R){
  var T=R.tot,h='',bm=cdiBench(R),nBR=R.held.some(function(x){return x.p.market==='BR'}),nUS=R.held.some(function(x){return x.p.market==='US'});
  var pz=T.uA+T.rfU,rz=T.rA+T.rF+T.rfR;
  var VZ=valoriz(R),fxp=pz+T.uF-VZ.pv;var nRF=(R.rfs||[]).some(function(c){return !c.rs}),wfi=[['Preço das ações que você tem',nRF?VZ.pv-T.rfU:VZ.pv]];if(nUS||Math.abs(fxp)>0.005)wfi.push(['Dólar (sobre o VT que você tem)',fxp]);if(nRF)wfi.push(['Renda fixa (rendimento líquido)',T.rfU]);wfi.push(['Resultado das vendas',rz],['Proventos recebidos',T.div]);if(T.fees>0.005)wfi.push(['Taxas da B3 pagas nas notas',-T.fees]);
  var wmx=Math.max.apply(null,wfi.map(function(w){return Math.abs(w[1])}))||1;
  h+='<div class="panel"><h2>Tudo que você já '+(T.gain>=0?'lucrou':'perdeu')+'</h2><p class="note" style="margin:-6px 0 12px">Juntando preço, dólar, vendas e proventos, antes dos custos para vender (IR, IOF e spread, que aparecem em "Se vendesse tudo hoje").</p><ul class="calc wf">'+
    wfi.map(function(w){var hk=w[0].indexOf('Preço das')===0?'val':w[0].indexOf('Dólar')===0?'cam':'';return '<li'+(hk?' class="hcl" data-hero="'+hk+'" role="button" tabindex="0"':'')+'><span>'+w[0]+(hk?' ›':'')+'</span><span class="num '+cls(w[1])+'">'+sgn(w[1])+'</span><span class="trk"><i class="'+(w[1]>=0?'g':'l')+'" style="width:'+Math.max(1.5,Math.abs(w[1])/wmx*100).toFixed(1)+'%"></i></span></li>'}).join('')+
    '<li class="tot hcl" data-hero="luc" role="button" tabindex="0"><span>'+(T.gain>=0?'Lucro':'Prejuízo')+' total ›</span><span class="num '+cls(T.gain)+'">'+sgn(T.gain)+'</span></li></ul>'+
    '<div class="split" style="margin-top:14px;padding-top:14px;border-top:1px solid var(--line)"><div><span class="lbl">Rentabilidade simples '+bal('O lucro total dividido pelo que saiu do seu bolso. Ex.: aplicou R$ 100 e ganhou R$ 7, rendeu 7%. Não importa quando cada aporte entrou.')+'</span><span class="num '+cls(T.gain)+'">'+pct(T.simple)+'</span></div>'+
    '<div><span class="lbl">Anualizada (XIRR) '+bal('Quanto a carteira renderia em 1 ano inteiro no ritmo atual, levando em conta a data de cada compra e venda. Com menos de 1 ano de carteira, esse número exagera: olhe mais a simples.')+'</span><span class="num '+(T.xirr==null?'muted':cls(T.xirr))+'">'+(T.xirr==null?'—':pct(T.xirr))+'</span></div></div>'+
    '<details><summary>Como a conta é feita</summary><ul class="calc small" style="margin-top:12px">'+
    '<li><span>Valor atual dos ativos</span><span class="num">'+brl.format(T.value)+'</span></li>'+
    '<li><span>+ Saldo parado (vendas e proventos não reinvestidos)</span><span class="num">'+brl.format(T.cash)+'</span></li>'+
    '<li><span>− Aplicado do seu bolso</span><span class="num">'+brl.format(T.contrib)+'</span></li>'+
    '<li class="tot"><span>= Resultado</span><span class="num '+cls(T.gain)+'">'+sgn(T.check)+'</span></li></ul>'+
    '<p class="note"><b>Aplicado do seu bolso</b> é o dinheiro novo que você colocou. Se você vende uma ação e compra outra com o dinheiro da venda, isso não conta como aporte novo.<br><b>Simples</b> é o resultado dividido pelo aplicado do seu bolso. Não considera quando cada aporte entrou.<br><b>XIRR</b> considera a data de cada compra e venda e mostra o ritmo anual equivalente'+(T.days<365?'. Com menos de 1 ano de carteira ('+T.days+' dias) esse número exagera, então olhe mais a simples.':'.')+'</p>'+
    (Math.abs(T.check-T.gain)>0.01?'<p class="warn">A conta não fecha em '+brl.format(Math.abs(T.check-T.gain))+'. Revise os lançamentos.</p>':'')+
    '</details></div>';

  /* só o que o que você tem hoje rendeu: preço, dólar e renda fixa, sem vendas e proventos (que você já reinvestiu e estão dentro dos ativos) */
  var so=T.uA+T.uF+T.rfU,soF=so-T.fees,bs=T.cost||0;
  if(bs>0)h+='<div class="panel"><h2>Só o que você tem hoje rendeu '+bal('Tira do lucro total as vendas e os proventos, porque esse dinheiro você já reinvestiu e ele está dentro dos ativos de hoje. Sobra só quanto o que você tem na carteira está acima (ou abaixo) do que você pagou: preço das ações, dólar sobre o VT e rendimento da renda fixa. A porcentagem é sobre o que você pagou nesses ativos. O lucro total acima continua valendo: esse número só mostra a parte que a carteira de hoje fez sozinha.')+'</h2><ul class="calc">'+
    '<li><span>Sem as taxas da B3</span><span class="num '+cls(so)+'">'+sgn(so)+' <span class="muted small">('+pct(so/bs)+')</span></span></li>'+
    '<li class="tot"><span>Com as taxas da B3 pagas</span><span class="num '+cls(soF)+'">'+sgn(soF)+' <span class="muted small">('+pct(soF/bs)+')</span></span></li></ul>'+
    '<p class="note exp">Preço das ações + dólar + renda fixa, sem o resultado das vendas e sem os proventos.</p></div>';
  h+=vendaHtml(R);
  /* renda fixa contra 100% do CDI no mesmo período (bruto contra bruto) */
  var srf=null;(R.rfs||[]).forEach(function(c){if(c.rs||!CDI.dates.length)return;var t2={},k;for(k in c.t)t2[k]=c.t[k];t2.pct=100;var b=rfCalc(t2,null);srf=srf||{gP:0,gB:0,ap:0};srf.gP+=c.gain;srf.gB+=b.gain;srf.ap+=c.t.price});
  if(srf&&srf.ap>0){srf.pP=srf.gP/srf.ap;srf.pB=srf.gB/srf.ap;if(!(srf.gP||srf.gB))srf=null}
  var sb=nBR?benchSeg('BR','BOVA11'):null,su=nUS?benchSeg('US','IVVB11'):null;
  if(sb||su||srf){var ln=function(lab,a,bl,b){var d=a.gP-a.gB;return '<li class="vsli"><span><b>'+lab+'</b></span><span class="num '+cls(d)+'">'+sgn(d)+'</span>'+vsBars(a.pP,'Você',a.pB,bl)+'</li>'};
    h+='<div class="panel"><h2>Sua carteira contra o mercado</h2><ul class="calc">'+(sb?ln('Ações do Brasil',sb,'Ibovespa'):'')+(su?ln('VT (em reais)',su,'S&P 500'):'')+(srf?ln('Renda fixa',srf,'100% do CDI'):'')+'</ul>'+
      '<p class="note exp">Valor em reais: quanto você ganhou a mais (+) ou a menos (−) do que teria ganho se, em cada compra e venda, tivesse comprado e vendido o índice no mesmo dia. Ibovespa pelo BOVA11 e S&P 500 pelo IVVB11, que já inclui o dólar. Inclui seus proventos; os ETFs não pagam proventos. As porcentagens são sobre o total que você comprou em cada parte.'+(srf?' Renda fixa: rendimento antes de IOF e IR contra o que 100% do CDI teria rendido no mesmo período.':'')+'</p></div>'}
  else if(S.keys.brapi&&(nBR||nUS)&&!BX.at)h+='<div class="panel"><h2>Sua carteira contra o mercado</h2><p class="muted small">'+(BX.err?esc(BX.err):'Buscando Ibovespa e S&P 500...')+'</p></div>';
  if(bm){var dif=(T.value+T.cash)-bm.val;
    h+='<div class="panel"><h2>Sua carteira contra o CDI</h2><ul class="calc">'+
      '<li><span>Sua carteira hoje</span><span class="num">'+brl.format(T.value+T.cash)+'</span></li>'+
      '<li><span>Se o mesmo dinheiro estivesse no CDI</span><span class="num">'+brl.format(bm.val)+'</span></li>'+
      '<li class="tot"><span>'+(dif>=0?'Você está à frente do CDI':'Você está atrás do CDI')+'</span><span class="num '+cls(dif)+'">'+sgn(dif)+'</span></li></ul>'+
      '<div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--line)">'+vsBars(T.simple,'Sua carteira',bm.gain/bm.apl,'CDI')+'</div>'+
      '<p class="note exp">Cada real que você aplicou foi colocado no CDI na mesma data em que entrou na carteira, rendendo 100% do CDI até '+fmtDate(bm.last)+' (último CDI do Banco Central). Retiradas saem do CDI na mesma data. Sem IR, para comparar com a carteira, que também está sem IR.</p></div>'}
  else if(S.trades.length&&!CDI.dates.length)h+='<div class="panel"><h2>Sua carteira contra o CDI</h2><p class="muted small">'+(CDI.err?esc(CDI.err):'Buscando o CDI no Banco Central...')+'</p></div>';
  h+=hojeHtml(R)+investHtml(R);
  return h;
}
function renderPerf(R){var el=$('perftab');if(!el)return;var h=S.trades.length?perfHtml(R):'';setHtml(el,h||'<div class="panel"><p class="muted">Lance suas compras para comparar a carteira com o mercado e com o CDI.</p></div>')}
function posCard(x){
  var p=x.p,us=p.market==='US',cur=us?usd:brl;
  return '<div class="pos"><div class="row"><span class="tk">'+esc(p.ticker)+'</span><span class="val num">'+brl.format(x.v)+'</span></div>'+
    '<div class="row"><span class="det">'+num(p.qty)+' un. a '+(x.hasQuote?cur.format(x.P1):'—')+(us?' ('+usd.format(p.qty*x.P1)+')':'')+'</span>'+
    '<span class="num '+cls(x.gain)+'" style="white-space:nowrap">'+sgn(x.gain)+' ('+pct(x.pct)+')</span></div>'+
    '<div class="det">Preço médio '+cur.format(x.P0)+(us?', dólar médio R$ '+num(x.F0,4):'')+'</div>'+
    (us?'<div class="parts"><span>Ação <span class="num '+cls(x.a)+'">'+sgn(x.a)+'</span></span><span>Câmbio <span class="num '+cls(x.f)+'">'+sgn(x.f)+'</span></span></div>':'')+
    '<div class="det">'+(!x.qt?'Sem cotação ainda':x.qt.src==='auto'?'Preço automático de '+hm(x.qt.at):x.qt.src==='online'?'Preço online'+(x.qt.asOf?', fechamento de '+esc(fmtDate(x.qt.asOf)):''):'Último preço salvo, de '+hm(x.qt.at||Date.now()))+'</div></div>';
}
function rfCard(c){
  var t=c.t,lg=c.liq-t.price,dm=function(d){return d?fmtDate(d).slice(0,5):''};
  return '<div class="pos"><div class="row"><span class="tk">'+esc(t.ticker)+'</span><span class="val num">'+brl.format(c.liq)+'</span></div>'+
    '<div class="row"><span class="det">'+num(t.pct,2)+'% do CDI, aplicado em '+fmtDate(t.date)+' ('+c.days+(c.days===1?' dia':' dias')+')'+(t.venc?', vence em '+fmtDate(t.venc):'')+(t.isento?', isento de IR':'')+(t.semIof?', sem IOF':'')+'</span>'+
    '<span class="num '+cls(lg)+'" style="white-space:nowrap">'+sgn(lg)+' ('+pct(t.price?lg/t.price:0)+')</span></div>'+
    '<ul class="calc small" style="margin-top:6px">'+
    '<li><span>Valor aplicado</span><span class="num">'+brl.format(t.price)+'</span></li>'+
    '<li><span>+ Rendimento bruto <span class="muted">('+c.n+(c.n===1?' dia útil':' dias úteis')+')</span></span><span class="num '+cls(c.gain)+'">'+sgn(c.gain)+'</span></li>'+
    '<li><span>− IOF <span class="muted">('+(c.iofP?c.iofP+'% do rendimento, resgate antes de 30 dias':t.semIof?'o banco não cobra':'zerado após 30 dias')+')</span></span><span class="num">'+brl.format(c.iof)+'</span></li>'+
    '<li><span>− IR <span class="muted">('+(t.isento?'isento':num(c.irP,1)+'% do rendimento')+')</span></span><span class="num">'+brl.format(c.ir)+'</span></li>'+
    '<li class="tot"><span>= Líquido se resgatar hoje</span><span class="num">'+brl.format(c.liq)+'</span></li></ul>'+
    '<div class="det">'+(c.n?'Último rendimento: '+sgn(c.lastGain)+' (dia '+dm(c.last)+(c.est?', estimado'+bal('O Banco Central só publica o CDI do dia na manhã seguinte. Até lá o app credita o rendimento logo depois da meia-noite pela última taxa oficial (o CDI só muda quando o Copom mexe na Selic) e troca pelo valor oficial assim que ele sai. A diferença, quando tem, é de centavos.',null,'Rendimento estimado')+')':', CDI oficial)')+'.':(CDI.dates.length?'Ainda sem rendimento: o primeiro entra logo depois da meia-noite do próximo dia útil.':'Esperando o CDI do Banco Central para calcular.'))+'</div>'+
    '<p style="margin:8px 0 0"><button class="link" type="button" data-edit="'+esc(t.id)+'">Editar aplicação (% do CDI, sem IOF, isento de IR)</button></p>'+
    (c.n?'<details style="margin-top:6px"'+(RFAOK&&RFAOK.id===t.id?' open':'')+'><summary>Acertar pelo saldo do banco</summary><div class="stack" style="margin-top:10px">'+
      '<p class="small muted" style="margin:0">Digite o saldo que o app do banco mostra hoje. O app descobre a taxa de verdade (o % do CDI que bate com esse saldo) e passa a usar ela.</p>'+
      '<label class="small muted">Saldo no banco hoje (R$)<input inputmode="decimal" id="rfa-'+esc(t.id)+'" placeholder="ex.: '+String((Math.round(c.liq*100)/100).toFixed(2)).replace('.',',')+'"></label>'+
      '<button type="button" class="btn" data-rfacerta="'+esc(t.id)+'">Acertar</button><p class="small" id="rfam-'+esc(t.id)+'" style="margin:0">'+(RFAOK&&RFAOK.id===t.id?esc(RFAOK.msg):'')+'</p></div></details>':'')+
    '<details style="margin-top:6px"><summary>Resgatar</summary><div class="stack" style="margin-top:10px">'+
    '<label class="small muted">Data do resgate<input type="date" id="rfd-'+esc(t.id)+'" value="'+today()+'"></label>'+
    '<label class="small muted">Valor que caiu na conta (R$)<input inputmode="decimal" id="rfv-'+esc(t.id)+'" value="'+String(Math.round(c.liq*100)/100).replace('.',',')+'"></label>'+
    '<button class="btn small" type="button" data-rfok="'+esc(t.id)+'">Confirmar resgate</button></div></details></div>';
}
function renderPositions(R){
  var el=$('positions'),rfs=R.rfs||[],rfo=rfs.filter(function(c){return !c.rs}),rfc=rfs.filter(function(c){return c.rs}),T=R.tot;
  if(!R.held.length&&!R.closed.length&&!rfs.length){setHtml(el,'<div class="panel"><p class="muted">Nenhum ativo ainda.</p><button class="btn" data-novo="1" type="button" style="margin-top:10px">Lançar uma compra</button></div>');return}
  var grp=function(title,sub,total,body,res,key){return '<details class="panel gbox" data-g="'+key+'"'+(GOPEN[key]?' open':'')+'><summary><div class="grp"><div><h2>'+title+'</h2>'+(sub?'<span class="det">'+sub+'</span>':'')+'</div><div class="gr">'+(total!=null?'<span class="num gt">'+brl.format(total)+'</span>':'')+(res?'<span class="num small '+cls(res[0])+'">'+sgn(res[0])+(res[1]!=null?' ('+pct(res[1])+')':'')+'</span>':'')+'</div></div></summary><div class="gbody">'+body+'</div></details>'};
  var gsum=function(a){var g=sum(a,function(x){return x.gain}),c=sum(a,function(x){return x.p.cB});return [g,c?g/c:null]};
  var sum=function(a,f){return a.reduce(function(s,x){return s+f(x)},0)};
  var br=R.held.filter(function(x){return x.p.market!=='US'}),us=R.held.filter(function(x){return x.p.market==='US'}),h='';
  if(br.length||us.length)h+=atvTable(R);
  if(rfo.length)h+=grp('Renda fixa','Valor líquido, já sem IOF e IR',T.rfV,rfo.map(rfCard).join('')+(typeof thRF==='function'?thRF():'')+
    '<details><summary>Como a renda fixa é calculada</summary><div class="small" style="margin-top:10px;display:flex;flex-direction:column;gap:8px">'+
    '<p><b>Rendimento:</b> todo dia útil o CDI do dia (taxa do Banco Central) é aplicado sobre o seu saldo, multiplicado pelo seu % do CDI. Por exemplo, CDI de 0,055% ao dia × 110% dá 0,0605% naquele dia. O banco credita de madrugada o rendimento do dia anterior, e o app também: logo depois da meia-noite ele credita pela última taxa oficial (estimado) e troca pelo CDI oficial quando o Banco Central publica, de manhã.</p>'+
    '<p><b>IOF:</b> só se resgatar antes de 30 dias. Começa em 96% do rendimento no 1º dia e cai até zerar no 30º. Se o banco não cobra IOF, marque "Sem IOF" ao lançar (ou editar) a aplicação.</p>'+
    '<p><b>IR:</b> sobre o rendimento, pela tabela regressiva: 22,5% até 180 dias, 20% até 360, 17,5% até 720 e 15% depois. LCI e LCA são isentas.</p>'+
    '<p><b>Líquido:</b> aplicado + rendimento − IOF − IR. É o que cai na conta se resgatar hoje. Pode diferir alguns centavos do banco por arredondamento do CDI.</p>'+
    (CDI.err?'<p class="msg err">'+esc(CDI.err)+'</p>':'')+'</div></details>',[T.rfU,T.rfC?T.rfU/T.rfC:null],'rf');
  var VR=vendasRes(R,rfc);
  if(VR)h+=grp('Resultado das vendas',VR.sub,null,VR.body,[VR.tot,null],'enc');
  setHtml(el,h);
}

/* tabela de ativos (estilo Investidor10): logo, quantidade, variação total e do dia; toque no % mostra o valor, toque na linha abre a análise */
var ATF='all',ASRT={k:'v',d:-1},CXALL=false;
function tkLogo(tk,us){var ini=esc(tk.slice(0,2));return '<span class="tlg"><span>'+ini+'</span><img alt="" loading="lazy" src="'+(us?'https://financialmodelingprep.com/image-stock/'+encodeURIComponent(tk)+'.png':'https://icons.brapi.dev/icons/'+encodeURIComponent(tk)+'.svg')+'"></span>'}
function vpill(p,txt){if(p==null||!isFinite(p))return '<span class="vpl n">—</span>';var z=Math.abs(p*100)<0.005;return bal(txt,'<span class="vpl '+(z?'n':p>0?'g':'l')+'">'+(z?'':p>0?'+':'−')+pf.format(Math.abs(p*100))+'%'+(z?'':' <i>'+(p>0?'▲':'▼')+'</i>')+'</span>')}
function sgU(n){return (n>0.005?'+':n<-0.005?'−':'')+usd.format(Math.abs(n))}
function atvTable(R){
  var T=R.tot,fx=T.fxNow||1,dl=dayLbl(),rows=R.held.map(function(x){var us=x.p.market==='US',F=us?fx:1,pm=x.p.cN/x.p.qty,q=S.quotes[x.p.ticker];
    var tg=(x.P1-pm)*x.p.qty*F,dd=q&&q.prev&&q.src==='auto'?(dzero(us,q.at)?0:(q.price-q.prev)*x.p.qty*F):null;
    return {x:x,tk:x.p.ticker,us:us,q:x.p.qty,v:x.p.qty*x.P1*F,vU:us?x.p.qty*x.P1:null,pm:pm,px:x.P1,t:pm?x.P1/pm-1:null,tg:tg,tgU:us?(x.P1-pm)*x.p.qty:null,dgU:us&&dd!=null?(dzero(us,q.at)?0:(q.price-q.prev)*x.p.qty):null,d:dd!=null?(dzero(us,q.at)?0:q.price/q.prev-1):null,dg:dd,prev:q&&q.prev}});
  var has={BR:rows.some(function(r){return !r.us}),US:rows.some(function(r){return r.us})};if(ATF!=='all'&&!has[ATF])ATF='all';
  var vis=rows.filter(function(r){return ATF==='all'||(ATF==='US')===r.us});
  vis.sort(function(a,b){var k=ASRT.k,A=k==='n'?a.tk:a[k],B=k==='n'?b.tk:b[k];if(A==null)return 1;if(B==null)return -1;return (A<B?-1:A>B?1:0)*ASRT.d});
  var tv=vis.reduce(function(s,r){return s+r.v},0),tc=vis.reduce(function(s,r){return s+r.v-r.tg},0),tgt=tv-tc,tdd=vis.reduce(function(s,r){return s+(r.dg||0)},0),tdp=vis.reduce(function(s,r){return s+(r.dg!=null?r.v-r.dg:0)},0);
  var vU=vis.reduce(function(s,r){return s+(r.us&&isFinite(r.vU)?r.vU:0)},0),F2=function(r){return r.us?usd:brl},hd=function(k,l,cl){return '<button type="button" class="ath'+(cl?' '+cl:'')+'" data-asrt="'+k+'">'+l+' <i>'+(ASRT.k===k?(ASRT.d<0?'↓':'↑'):'⇅')+'</i></button>'};
  var h='<div class="panel atv"><div class="grp"><div><h2>Ativos '+bal('Arraste a tabela para o lado para ver quantidade, preço médio, preço atual e valor. Toque no % para ver em reais; toque no nome do ativo para abrir a análise.')+'</h2><span class="det">'+brl.format(tv)+' em '+vis.length+(vis.length>1?' ativos':' ativo')+'</span>'+(vU>0&&isFinite(vU)?'<span class="det" style="display:block">Nos EUA: '+usd.format(vU)+'</span>':'')+'</div><div class="gr">'+
      vpill(tc?tgt/tc:null,'Desde a compra, só pelo preço: '+sgn(tgt)+'. O VT entra pelo dólar de hoje, sem o câmbio.')+(tdp?vpill(tdd/tdp,(dl.t==='hoje'?'Hoje':'No último pregão ('+dl.d+')')+': '+sgn(tdd)+'.'):'')+'</div></div>'+
    (has.BR&&has.US?'<div class="chips atf">'+[['all','Todos'],['BR','Ações'],['US','ETFs Intern.']].map(function(f){return '<button type="button" data-atf="'+f[0]+'" aria-pressed="'+(ATF===f[0])+'">'+f[1]+'</button>'}).join('')+'</div>':'')+
    '<div class="atsc"><div class="atr ahd">'+hd('n','Ativo','a1')+hd('t','Total')+hd('d',dl.t==='hoje'?'Hoje':'Dia')+hd('q','Quant.')+hd('tg','Total R$')+hd('pm','Preço médio')+hd('px','Preço atual')+hd('v','Valor')+'</div>'+
    vis.map(function(r){var F=F2(r),qt=num(r.q,r.us?4:0),qs=num(r.q,r.us?2:0),vk=r.v>=1e3?'R$ '+num(r.v/1e3,1)+' mil':brl.format(r.v);
      return '<div class="atr"><button type="button" class="a1" data-stk="'+esc(r.tk)+'" aria-label="Abrir análise de '+esc(r.tk)+'">'+tkLogo(r.tk,r.us)+'<span class="an"><b>'+esc(r.tk)+'</b><small>'+vk+'</small>'+(r.us&&isFinite(r.vU)?'<small class="du">'+usdK(r.vU)+'</small>':'')+'</span></button>'+
        vpill(r.t,r.tk+': '+sgn(r.tg)+' desde a compra ('+qt+(r.us?' cotas':' ações')+', preço médio '+F.format(r.pm)+', agora '+F.format(r.x.P1)+(r.us?'; em reais pelo dólar de hoje, sem câmbio. Em dólar: '+sgU(r.tgU):'')+').')+
        vpill(r.d,r.tk+(dl.t==='hoje'?' hoje':' no último pregão ('+dl.d+')')+': '+(r.dg!=null?sgn(r.dg)+(r.us&&r.dgU!=null?' · em dólar '+sgU(r.dgU):'')+' (de '+F.format(r.prev)+' para '+F.format(r.x.P1)+')':'sem dado')+'.')+
        '<span class="aq">'+qs+'</span>'+
        '<span class="av '+cls(r.tg)+'">'+sgn(r.tg)+(r.us?'<small class="avu">'+sgU(r.tgU)+'</small>':'')+'</span><span class="av">'+F.format(r.pm)+'</span><span class="av">'+F.format(r.x.P1)+'</span><span class="av">'+brl.format(r.v)+'</span></div>'}).join('')+
    '</div></div>';
  return h;
}
var TRF='all',GOPEN={};
document.addEventListener('toggle',function(e){var d=e.target;if(d&&d.dataset&&d.dataset.g)GOPEN[d.dataset.g]=d.open},true);
function trKind(t){return t.side==='div'?'div':(t.side==='rf'||t.side==='rfout')?'rf':t.side==='buy'?'buy':t.side==='sell'?'sell':'out'}
function renderTrades(){
  var el=$('trades');
  if(!S.trades.length){setHtml(el,'<p class="muted">Nada lançado ainda.</p>');return}
  var fs=[['all','Tudo'],['buy','Compras'],['sell','Vendas'],['div','Proventos'],['rf','Renda fixa']];
  var h='<div class="yrs">'+fs.map(function(f){return '<button type="button" data-trf="'+f[0]+'" aria-pressed="'+(TRF===f[0])+'">'+f[1]+'</button>'}).join('')+'</div>';
  var q=($('tr-q').value||'').trim().toUpperCase();
  var ts=S.trades.filter(function(t){return (TRF==='all'||trKind(t)===TRF)&&(!q||String(t.ticker).toUpperCase().indexOf(q)>-1||String(t.note||'').toUpperCase().indexOf(q)>-1)}).sort(function(a,b){return a.date<b.date?1:a.date>b.date?-1:(a.id<b.id?1:-1)});
  if(!ts.length)h+='<p class="muted" style="margin-top:14px">'+(q?'Nada encontrado para "'+esc(q)+'".':'Nenhum lançamento desse tipo.')+'</p>';
  else if(q){var sb=0,ss=0,sd=0;ts.forEach(function(t){var v=t.qty*ePx(t)*(t.market==='US'?t.fx:1);if(t.side==='buy'||t.side==='rf')sb+=v;else if(t.side==='sell'||t.side==='rfout')ss+=v;else if(t.side==='div')sd+=v});
    h+='<p class="det" style="margin:12px 0 0">'+ts.length+(ts.length>1?' lançamentos':' lançamento')+(sb?' · comprou '+brl.format(sb):'')+(ss?' · vendeu '+brl.format(ss):'')+(sd?' · proventos '+brl.format(sd):'')+'</p>'}
  var cm='',nowm=today().slice(0,7),mcnt={};ts.forEach(function(t){var m=t.date.slice(0,7);mcnt[m]=(mcnt[m]||0)+1});
  var first=ts.length?ts[0].date.slice(0,7):'';
  ts.forEach(function(t){
    var m=t.date.slice(0,7);if(m!==cm){if(cm)h+='</details>';cm=m;var mn=MESL[+m.slice(5)-1],gk='m'+m,op=q||(GOPEN[gk]!=null?GOPEN[gk]:(m===nowm||m===first));
      h+='<details class="mbox" data-g="'+gk+'"'+(op?' open':'')+'><summary>'+mn.charAt(0).toUpperCase()+mn.slice(1)+' de '+m.slice(0,4)+'<span class="mc">'+mcnt[m]+(mcnt[m]>1?' lançamentos':' lançamento')+'</span></summary>'}
    var us=t.market==='US',cur=us?usd:brl,tot=t.qty*ePx(t)*(us?t.fx:1),k=t.side;
    var lab=k==='buy'?'Compra':k==='sell'?'Venda':k==='out'?'Retirada':k==='rf'?'Aplicação':k==='rfout'?'Resgate':'Provento';
    var sc=k==='sell'||k==='out'||k==='rfout'?' s':k==='div'?' p':'';
    var det=[(t.auto?'automático':''),(k==='rf'?num(t.pct,2)+'% do CDI'+(t.isento?', isento':''):k==='div'||k==='out'||k==='rfout'?(us?cur.format(t.price)+' a R$ '+num(t.fx,4):''):num(t.qty)+' × '+cur.format(t.price)+(us?' a R$ '+num(t.fx,4):'')+(t.taxa?(k==='sell'?' − ':' + ')+brl.format(t.taxa)+' de taxas':''))].filter(Boolean).join(', ');
    h+='<div class="tr"><span class="side'+sc+'">'+lab+'</span><span><b>'+esc(k==='out'?(t.note||'Dinheiro retirado'):t.ticker)+'</b> <span class="d">'+fmtDate(t.date).slice(0,5)+'</span></span><span class="num">'+brl.format(tot)+'</span>'+
      '<div class="x"><span class="num">'+det+'</span><span style="display:flex;gap:14px">'+(k==='rfout'||k==='out'?'':'<button class="link" type="button" data-edit="'+esc(t.id)+'">Editar</button>')+'<button class="link" type="button" data-del="'+esc(t.id)+'">Excluir</button></span></div></div>';
  });
  if(cm)h+='</details>';
  setHtml(el,h);
}

function renderBanner(){var h='';try{h=evBanner()}catch(e){}setHtml($('banner'),h)}

function renderFx(){
  var el=$('fxtab');if(!el)return;
  var T={usd:0,tot:0,nac:0,ref:0,iof:0,spread:0,okUsd:0},rows=(S.cambio||[]).map(function(c){
    var f=fxOn(c[0]),ref=f?f.rate:null,r={d:c[0],usd:c[1],taxa:c[2],nac:c[3],iof:c[4],tot:c[5],est:!!c[6],ref:ref};if(r.est)T.estTot=(T.estTot||0)+r.tot;
    T.usd+=r.usd;T.tot+=r.tot;T.nac+=r.nac;T.iof+=r.iof;
    if(ref){r.refBrl=r.usd*ref;r.spread=r.nac-r.refBrl;T.ref+=r.refBrl;T.spread+=r.spread;T.okUsd+=r.usd}
    return r});
  var h='';
  var cost=T.spread+T.iof;
  h+='<div class="panel hero"><h2>Custo do câmbio</h2><div class="big loss">'+brl.format(cost)+'</div><div class="sub"><span class="num">'+pf.format(T.ref?cost/T.ref*100:0)+'%</span><span class="muted small">a mais do que o dólar de referência custaria</span></div></div>';
  h+='<div class="panel" style="margin-top:16px"><ul class="calc" style="margin:0;font-size:15px">'+
    '<li><span>Dólar de referência (sem spread)</span><span class="num">'+brl.format(T.ref)+'</span></li>'+
    '<li><span>+ Spread do Inter (estimado)</span><span class="num loss">'+brl.format(T.spread)+'</span></li>'+
    '<li><span>+ IOF (1,1%, exato)</span><span class="num loss">'+brl.format(T.iof)+'</span></li>'+
    '<li class="tot"><span>= Total que saiu do bolso</span><span class="num">'+brl.format(T.tot)+'</span></li></ul></div>';
  var avgPaid=T.tot/T.usd,avgRef=T.okUsd?T.ref/T.okUsd:null,ft=fxToday();
  h+='<div class="panel" style="margin-top:16px"><div class="split">'+
    '<div><span class="lbl">Dólares comprados</span><span class="num">'+usd.format(T.usd)+'</span></div>'+
    '<div><span class="lbl">Dólar médio pago (com tudo)</span><span class="num">'+brl.format(avgPaid)+'</span></div>'+
    '<div><span class="lbl">Dólar médio de referência</span><span class="num">'+(avgRef?brl.format(avgRef):'—')+'</span></div>'+
    '<div><span class="lbl">Dólar de hoje</span><span class="num">'+(ft?'R$ '+num(ft.rate,4):'—')+'</span></div></div></div>';
  if(!(S.cambio||[]).length){setHtml(el,'<div class="panel"><p class="muted" style="margin:0">Nenhuma compra de dólar registrada. Use "Nova compra de dólar" acima.</p></div>');return}
  var buys=0,dvu=0;S.trades.forEach(function(t){if(t.market==='US'){if(t.side==='div'){dvu+=t.price;return}var c=t.qty*t.price;buys+=t.side==='buy'?c:-c}});
  if(T.estTot)h+='<div class="msg muted" style="margin-top:12px">Duas compras de dólar de 05/06 ('+usd.format(461)+') estão no extrato do Inter Global, mas sem comprovante. Usei a taxa do comprovante de US$ 1 do mesmo dia, então esses '+brl.format(T.estTot)+' são estimados. Se mandar o comprovante, eu troco pelo valor exato.</div>';
  if(buys-T.usd-dvu>5)h+='<div class="msg muted" style="margin-top:12px">Suas compras nos EUA somam '+usd.format(buys)+', mas os comprovantes somam '+usd.format(T.usd)+'. Faltam cerca de '+usd.format(buys-T.usd)+' sem comprovante (esses dólares usam o dólar de mercado do dia).</div>';
  h+='<div class="panel" style="margin-top:16px"><h2 style="margin-bottom:12px">Cada compra de dólar</h2>';
  rows.slice().reverse().forEach(function(r,i){
    h+='<div class="pos"'+(i>=5&&!CXALL?' hidden':'')+'><div class="row"><span><strong>'+fmtDate(r.d)+'</strong> <span class="muted small">'+usd.format(r.usd)+(r.est?' · estimado, sem comprovante':'')+'</span></span><span class="val">'+brl.format(r.tot)+'</span></div>'+
      '<div class="det">Inter cobrou '+num(r.taxa,4)+(r.ref?' · referência '+num(r.ref,4):'')+'</div>'+
      '<div class="parts">'+(r.ref?'<span>Spread <span class="num loss">'+brl.format(r.spread)+'</span></span>':'')+'<span>IOF <span class="num loss">'+brl.format(r.iof)+'</span></span><button class="link" type="button" data-camdel="'+esc(r.d+'|'+r.usd)+'">Excluir</button></div></div>'});
  if(rows.length>5)h+='<div style="text-align:center;margin-top:10px"><button type="button" class="evfbtn" data-cxall="1">'+(CXALL?'Mostrar só as 5 últimas':'Ver todas ('+rows.length+')')+'</button></div>';  /* lista longa: as 5 mais novas, o resto num toque */
  h+='</div>';
  h+='<details class="panel" style="margin-top:16px"><summary>Como esses números são calculados</summary><div class="small" style="margin-top:10px;display:flex;flex-direction:column;gap:8px">'+
    '<p>Cada comprovante do Inter traz o valor em dólar, a taxa cambial cobrada, o valor em reais e o IOF.</p>'+
    '<p><b>IOF</b> é exato, vem direto do comprovante.</p>'+
    '<p><b>Spread</b> = (taxa cobrada pelo Inter − dólar de referência do dia) × dólares comprados. O dólar de referência é o fechamento diário do mercado. Como o Inter cota durante o dia, o spread é uma estimativa, pode variar um pouco para mais ou para menos.</p>'+
    '<p><b>Total</b> = dólar de referência + spread + IOF, e bate com o valor debitado na sua conta.</p></div></details>';
  setHtml(el,h);
}

var RFAOK=null;
/* Acertar pelo saldo do banco: acha o % do CDI que faz o líquido de hoje bater com o saldo que o banco mostra (busca binária de 1% a 300%) e grava como edição da aplicação */
function rfAcerta(id){var t=S.trades.filter(function(x){return x.id===id})[0],inp=$('rfa-'+id),m=$('rfam-'+id);if(!t||!inp)return;var v=parseNum(inp.value);
  var liq=function(p){var u={},k;for(k in t)u[k]=t[k];u.pct=p;return rfCalc(u,null).liq};
  if(!(v>0)){RFAOK={id:id,err:1,msg:'Digite o saldo, por exemplo 10.009,33.'};m.className='small err';m.textContent=RFAOK.msg;return}
  if(v<=t.price){RFAOK={id:id,err:1,msg:'O saldo precisa ser maior que o valor aplicado ('+brl.format(t.price)+').'};m.className='small err';m.textContent=RFAOK.msg;return}
  var lo=1,hi=300;if(liq(hi)<v||liq(lo)>v){RFAOK={id:id,err:1,msg:'Esse saldo não bate com nenhuma taxa entre 1% e 300% do CDI. Confira o valor.'};m.className='small err';m.textContent=RFAOK.msg;return}
  for(var i=0;i<60;i++){var md=(lo+hi)/2;if(liq(md)<v)lo=md;else hi=md}
  var p=Math.round((lo+hi)/2*100)/100,nt={},k;for(k in t)nt[k]=t[k];nt.id=newId();nt.pct=p;
  S.trades=S.trades.filter(function(x){return x.id!==id});S.pend.push({t:'del',id:id});S.trades.push(nt);S.pend.push({t:'add',tr:nt});RFAOK={id:nt.id,msg:'Pronto: a taxa passou de '+num(t.pct,2)+'% para '+num(p,2)+'% do CDI. O líquido de hoje agora bate com o banco.'};save();render();ghSync();
}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-rfacerta]');if(b)rfAcerta(b.getAttribute('data-rfacerta'))});

document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-cxall]');if(!b)return;CXALL=!CXALL;render()});
/* carteira vazia: "Lançar uma compra" leva ao Extrato com o formulário já aberto */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-novo]');if(!b)return;CARV='ext';try{vlHash('extrato')}catch(x){}showTab('extrato');
  var nb=$('newbox');if(nb){nb.open=true;setTimeout(function(){try{nb.scrollIntoView({block:'start'});var i=nb.querySelector('input,select');if(i)i.focus({preventScroll:true})}catch(x){}},60)}});
