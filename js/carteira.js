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
/* 1.143.0: perfHtml continua devolvendo tudo junto, e guarda as partes em PERFP para o painel de abas do Lucro (lucro-painel.js) */
var PERFP={},PERFW=[];
function perfHtml(R){
  var P={},T=R.tot,h='',bm=cdiBench(R),nBR=R.held.some(function(x){return x.p.market==='BR'}),nUS=R.held.some(function(x){return x.p.market==='US'});
  var pz=T.uA+T.rfU,rz=T.rA+T.rF+T.rfR;
  var VZ=valoriz(R),fxp=pz+T.uF-VZ.pv;var nRF=(R.rfs||[]).some(function(c){return !c.rs}),wfi=[['Preço das ações que você tem',nRF?VZ.pv-T.rfU:VZ.pv]];if(nUS||Math.abs(fxp)>0.005)wfi.push(['Dólar (sobre o VT que você tem)',fxp]);if(nRF)wfi.push(['Renda fixa (rendimento líquido)',T.rfU]);wfi.push(['Resultado das vendas',rz],['Proventos recebidos',T.div]);if(T.fees>0.005)wfi.push(['Taxas da B3 pagas nas notas',-T.fees]);
  var wmx=Math.max.apply(null,wfi.map(function(w){return Math.abs(w[1])}))||1;
  h+='<div class="panel"><h2>Tudo que você já '+(T.gain>=0?'lucrou':'perdeu')+'</h2><p class="note" style="margin:-6px 0 12px">Juntando preço, dólar, vendas e proventos, antes dos custos para vender (IR, IOF e spread, que aparecem em "Se vendesse tudo hoje").</p><ul class="calc wf">'+
    wfi.map(function(w){var hk=w[0].indexOf('Preço das')===0?'val':w[0].indexOf('Dólar')===0?'cam':'';return '<li'+(hk?' class="hcl" data-hero="'+hk+'" role="button" tabindex="0"':'')+'><span>'+w[0]+(hk?' ›':'')+'</span><span class="num '+cls(w[1])+'">'+sgn(w[1])+'</span><span class="trk"><i class="'+(w[1]>=0?'g':'l')+'" style="width:'+Math.max(1.5,Math.abs(w[1])/wmx*100).toFixed(1)+'%"></i></span></li>'}).join('')+
    '<li class="tot hcl" data-hero="luc" role="button" tabindex="0"><span>'+(T.gain>=0?'Lucro':'Prejuízo')+' total ›</span><span class="num '+cls(T.gain)+'">'+sgn(T.gain)+'</span></li></ul>'+
    '<div class="split" style="margin-top:14px;padding-top:14px;border-top:1px solid var(--line)"><div><span class="lbl">Rentabilidade simples '+bal('O lucro total dividido pelo que saiu do seu bolso. Ex.: aplicou R$ 100 e ganhou R$ 7, rendeu 7%. Não importa quando cada aporte entrou.')+'</span><span class="num '+cls(T.gain)+'">'+pct(T.simple)+'</span></div>'+
    (T.days<365&&xirrPer(T)!=null?'<div><span class="lbl">No período '+bal('Quanto a carteira rendeu desde a 1ª compra ('+T.days+' dias), levando em conta a data de cada compra e venda (TIR do período). Embaixo, o mesmo ritmo esticado para 1 ano inteiro (anualizada, XIRR): com menos de 1 ano de carteira ela exagera.')+'</span><span class="num '+cls(xirrPer(T))+'">'+pct(xirrPer(T))+'</span><span class="small muted" style="display:block">ao ano: '+pct(T.xirr)+'</span></div></div>':
    '<div><span class="lbl">Anualizada (XIRR) '+bal('Quanto a carteira renderia em 1 ano inteiro no ritmo atual, levando em conta a data de cada compra e venda. Com menos de 1 ano de carteira, esse número exagera: olhe mais a simples.')+'</span><span class="num '+(T.xirr==null?'muted':cls(T.xirr))+'">'+(T.xirr==null?'—':pct(T.xirr))+'</span></div></div>')+/* 1.158.11: menos de 1 ano = No período em destaque */
    '<details><summary>Como a conta é feita</summary><ul class="calc small" style="margin-top:12px">'+
    '<li><span>Valor atual dos ativos</span><span class="num">'+brl.format(T.value)+'</span></li>'+
    '<li><span>+ Saldo parado (vendas e proventos não reinvestidos)</span><span class="num">'+brl.format(T.cash)+'</span></li>'+
    '<li><span>− Aplicado do seu bolso</span><span class="num">'+brl.format(T.contrib)+'</span></li>'+
    '<li class="tot"><span>= Resultado</span><span class="num '+cls(T.gain)+'">'+sgn(T.check)+'</span></li></ul>'+
    '<p class="note"><b>Aplicado do seu bolso</b> é o dinheiro novo que você colocou. Se você vende uma ação e compra outra com o dinheiro da venda, isso não conta como aporte novo.<br><b>Simples</b> é o resultado dividido pelo aplicado do seu bolso. Não considera quando cada aporte entrou.<br><b>XIRR</b> considera a data de cada compra e venda e mostra o ritmo anual equivalente'+(T.days<365?'. Com menos de 1 ano de carteira ('+T.days+' dias) esse número exagera, então olhe mais a simples.':'.')+'</p>'+
    (Math.abs(T.check-T.gain)>0.01?'<p class="warn">A conta não fecha em '+brl.format(Math.abs(T.check-T.gain))+'. Revise os lançamentos.</p>':'')+
    '</details></div>';

  P.A=h;h='';
  /* só o que o que você tem hoje rendeu: preço, dólar e renda fixa, sem vendas e proventos (que você já reinvestiu e estão dentro dos ativos) */
  var so=T.uA+T.uF+T.rfU,soF=so-T.fees,bs=T.cost||0;
  if(bs>0)h+='<div class="panel"><h2>Só o que você tem hoje rendeu '+bal('Tira do lucro total as vendas e os proventos, porque esse dinheiro você já reinvestiu e ele está dentro dos ativos de hoje. Sobra só quanto o que você tem na carteira está acima (ou abaixo) do que você pagou: preço das ações, dólar sobre o VT e rendimento da renda fixa. A porcentagem é sobre o que você pagou nesses ativos. O lucro total acima continua valendo: esse número só mostra a parte que a carteira de hoje fez sozinha.')+'</h2><ul class="calc">'+
    '<li><span>Sem as taxas da B3</span><span class="num '+cls(so)+'">'+sgn(so)+' <span class="muted small">('+pct(so/bs)+')</span></span></li>'+
    '<li class="tot"><span>Com as taxas da B3 pagas</span><span class="num '+cls(soF)+'">'+sgn(soF)+' <span class="muted small">('+pct(soF/bs)+')</span></span></li></ul>'+
    '<p class="note exp">Preço das ações + dólar + renda fixa, sem o resultado das vendas e sem os proventos.</p></div>';
  P.B=h;h='';h+=vendaHtml(R);P.C=h;h='';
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
  P.D=h;h='';P.F=hojeHtml(R);P.G=investHtml(R);
  PERFP=P;PERFW=wfi;return P.A+P.B+P.C+P.D+P.F+P.G;
}
function renderPerf(R){var el=$('perftab');if(!el)return;var h=S.trades.length?(typeof lucroHtml==='function'?lucroHtml(R):perfHtml(R)+(typeof vendasPanel==='function'?vendasPanel(R):'')):'';/* 1.143.0: painel em abas (lucro-painel.js) *//* resultado das vendas mora no Lucro desde a 1.131.0 */setHtml(el,h||'<div class="panel"><p class="muted">Lance suas compras para comparar a carteira com o mercado e com o CDI.</p></div>')}
