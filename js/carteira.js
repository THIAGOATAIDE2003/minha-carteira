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
/* 1.183.0: taxa da B3 numa venda futura, pela média do que você já pagou (taxas ÷ volume das operações com taxa); sem histórico, 0,03% (negociação + liquidação à vista) */
function taxaB3Pct(){var tx=0,vol=0;(S.trades||[]).forEach(function(t){if(t.market==='BR'&&brTipo(t.ticker)!=='td'&&(t.side==='buy'||t.side==='sell')&&t.taxa>0){tx+=t.taxa;vol+=t.qty*t.price}});return vol>0?tx/vol:0.0003}
/* dólar efetivo (VET: total debitado ÷ dólares, com spread e IOF) das compras de câmbio de um dia: o menor e o da última */
function vetDoDia(d){var o=null;(S.cambio||[]).forEach(function(c){if(c[0]!==d||!(c[1]>0)||!(c[5]>0))return;var v=c[5]/c[1];if(!o)o={min:v,ult:v};else{o.min=Math.min(o.min,v);o.ult=v}});return o}
/* custos já pagos (só informativo: já estão no que saiu do bolso) e compras lançadas com um dólar menor do que o pago no câmbio do mesmo dia */
function custosPagos(R){var o={b3:R.tot.fees||0,iof:0,spread:0,sem:0,baixas:[]};
  (S.cambio||[]).forEach(function(c){o.iof+=c[4]||0;var f=fxOn(c[0]);if(f&&f.rate&&f.date===c[0])o.spread+=c[3]-c[1]*f.rate;else o.sem++});
  (S.trades||[]).forEach(function(t){if(t.market!=='US'||t.side!=='buy')return;var v=vetDoDia(t.date);if(v&&t.fx<v.min*0.999)o.baixas.push({d:t.date,tk:t.ticker,fx:t.fx,vet:v.min,falta:t.qty*t.price*(v.min-t.fx)})});
  return o}
function vendaCalc(R){
  var T=R.tot,out={segs:[]},br=R.held.filter(function(x){return x.p.market==='BR'}),us=R.held.filter(function(x){return x.p.market==='US'});
  var sum=function(a,f){return a.reduce(function(s,x){return s+f(x)},0)};
  if(br.length){
    /* 1.183.0: o IR é o que a venda de tudo hoje acrescenta na própria conta da aba Imposto (preço médio com as taxas de compra, taxa da venda, isenção, day trade, prejuízos guardados) */
    var pc=taxaB3Pct(),tp=function(x){return brTipo(x.p.ticker)},bol=br.filter(function(x){return tp(x)!=='td'}),td=br.filter(function(x){return tp(x)==='td'});
    var tx=sum(bol,function(x){return x.v})*pc,extra=bol.map(function(x){return {id:'~'+x.p.ticker,date:today(),ticker:x.p.ticker,market:'BR',side:'sell',qty:x.p.qty,price:x.P1,fx:1,taxa:x.v*pc}});
    var tot=function(D,k){return D.rows.reduce(function(a,r){return a+r[k]},0)},D0=irData(),D1=irData(extra),m=today().slice(0,7),r1=D1.rows.filter(function(r){return r.m===m})[0];
    /* operação comum, FII e day trade separados: o que um reduz no mês não abate o imposto do outro */
    var irB=['bA','bF','bD'].reduce(function(a,k){return a+Math.max(0,tot(D1,k)-tot(D0,k))},0),T2=tdVenda(td),irT=T2.ir+T2.iof,ga=sum(br,function(x){return x.gain});
    out.segs.push({k:'br',n:'Ativos do Brasil',v:sum(br,function(x){return x.v}),luc:ga,custo:irB+irT+tx+T2.cust,tx:tx,pct:pc,ir:irB+irT,irB:irB,td:T2,temTd:td.length>0,
      isento:!r1||r1.isento,temAcao:bol.some(function(x){return tp(x)==='acao'}),rf:bol.filter(function(x){return tp(x)==='etfrf'}).map(function(x){return x.p.ticker}),
      dtPend:D1.warn,duv:bol.filter(function(x){return !brClasse(x.p.ticker).ok}).map(function(x){return x.p.ticker})})}
  if(us.length){
    var v=sum(us,function(x){return x.v}),c=sum(us,function(x){return x.p.cB});
    var spr=v*VND.spr/100,liq0=v-spr,iof=liq0*VND.iof/100,gan=v-c,ir=gan>0?gan*VND.ir/100:0,irF=0,irD='',irV=false;
    /* 1.180.0: com o dólar oficial do Banco Central carregado, o IR é o que a venda acrescenta ao imposto do ano na conta do exterior (15%, em reais pelo dólar oficial, com dividendos, perdas e imposto pago nos EUA); sem ele, a conta simples de antes */
    try{if(typeof ptAuto==='function')ptAuto();var fi=typeof irExtSim==='function'?irExtSim(R):null;if(fi&&fi.ok){ir=fi.inc;irF=1;irD=fi.pd;irV=fi.velha}}catch(e){}
    out.segs.push({k:'us',n:'Dólares (VT)',v:v,luc:gan,custo:spr+iof+ir,spr:spr,iof:iof,ir:ir,c:c,irF:irF,irD:irD,irV:irV})}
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
  var fm=function(n){return String(n).replace('.',',')},T=R.tot,X=function(n){return brl.format(Math.abs(n))};
  /* 1.176.0: cada valor na sua linha, com de onde vem e o que desconta (mesmo visual do Lucro › Resumo: .lur/.lubox) */
  var ln=function(rot,sub,v,cl,tot){return '<div class="lur'+(tot?' tot':'')+'"><span class="lurt"><span>'+rot+'</span>'+(sub||[]).map(function(x){return '<small>'+x+'</small>'}).join('')+'</span><b class="num pv '+(cl||'')+'">'+v+'</b></div>'};
  var box=function(t,inner,ex){return '<div class="panel lubox"><h2>'+t+(ex?' '+bal(ex):'')+'</h2>'+inner+'</div>'};
  var br=V.segs.filter(function(x){return x.k==='br'})[0],us=V.segs.filter(function(x){return x.k==='us'})[0],rf=V.segs.filter(function(x){return x.k==='rf'})[0];
  var uh=R.held.filter(function(x){return x.p.market==='US'}),cam=uh.reduce(function(a,x){return a+x.p.cN*x.F1-x.p.cB},0),ini=V.posLuc-cam;
  var pl=function(n){return n>=0.005?'lucro':n<=-0.005?'prejuízo':''},frase=Math.abs(V.hoje)<0.005?'Você sairia <b>no zero a zero</b>: as posições de hoje valem o que você pagou por elas, já contando custos e impostos.':
    'Você teria <b class="'+cls(V.hoje)+'">'+pl(V.hoje)+' de '+X(V.hoje)+'</b>: as posições de hoje valem '+(V.hoje>0?'mais':'menos')+' do que você pagou por elas, já descontando os custos e impostos da venda.';
  var h='<div class="panel luhero2"><small>Se vendesse tudo agora '+bal('Quanto você teria em reais se vendesse tudo agora e trouxesse o dinheiro para a conta brasileira, já descontando custos e impostos. A conta refaz sozinha a cada atualização de preço (ações do Brasil a cada 15 minutos, VT e dólar a cada 5). É uma estimativa: o spread muda a cada dia e o IR final é fechado na declaração anual.')+'</small><span class="muted small">Você ficaria com</span><b class="num pv">'+brl.format(V.valor)+'</b><p>'+frase+'</p></div>';
  /* 1.183.0: os quatro números lado a lado e o que já foi pago */
  var res=V.valor-V.contrib,CP=custosPagos(R);
  h+=box('Resumo',ln('Valor bruto da carteira',['Ativos pelo preço de agora, sem descontar nada.'],brl.format(V.pos))+
    ln('Líquido se vender tudo',['Bruto − custos para vender ('+brl.format(V.custo)+')'+(V.cash>0.005?' + saldo parado ('+brl.format(V.cash)+')':'')+'.'],brl.format(V.valor))+
    ln('Saiu do seu bolso',['Aportes, já com taxas e câmbio do jeito que você lançou, menos o que você retirou.'],brl.format(V.contrib))+
    ln('= '+(res<0?'Prejuízo':'Lucro')+' financeiro líquido',['Líquido − o que saiu do bolso. Proventos já contam (no saldo ou reinvestidos).'],sgn(res),cls(res),1),
    'É o resultado em dinheiro, não o lucro tributável: o imposto é calculado na aba Imposto.');
  var cp='';if(CP.b3>0.005)cp+=ln('Taxas da B3',null,brl.format(CP.b3));
  if(CP.iof>0.005)cp+=ln('IOF no câmbio',null,brl.format(CP.iof));
  if(CP.spread>0.005)cp+=ln('Spread do câmbio',['Aproximado: comparado com o dólar de fechamento do dia'+(CP.sem?' ('+CP.sem+' compra(s) sem essa cotação ficaram de fora)':'')+'.'],brl.format(CP.spread));
  CP.baixas.forEach(function(x){cp+=ln('⚠ Compra de '+esc(x.tk)+' em '+fmtDate(x.d),['Lançada com dólar R$ '+num(x.fx,4)+', abaixo do que você pagou no câmbio do dia (R$ '+num(x.vet,4)+'). Se os dólares vieram desse câmbio, edite o lançamento no Extrato.'],brl.format(x.falta),'loss')});
  if(cp)h+=box('Custos que você já pagou',cp,'Só para conferência: esses valores já estão dentro do que saiu do seu bolso, então não são descontados de novo. A linha com ⚠, se aparecer, é um custo que ficou de fora.');
  /* 1. o que você teria */
  var b1='';
  var nBr=br&&br.temTd?'Brasil (bolsa e Tesouro)':'Ações e FIIs do Brasil';
  if(br)b1+=ln(nBr,['Valem '+brl.format(br.v)+' hoje (quantidade × preço de agora).',
    br.tx>0.005?'− Taxas da B3 na venda (estimativa de '+num(br.pct*100,3)+'%, pela média do que você já pagou): −'+brl.format(br.tx):'',
    br.irB>0.005?'− IR na venda (DARF), pela mesma conta da aba Imposto, já descontando as taxas de compra e de venda: −'+brl.format(br.irB):
      'Sem IR a pagar na bolsa: '+(br.luc<0?'está no prejuízo.':br.temAcao&&br.isento?'ações até R$ 20 mil no mês são isentas e o resto não deixa lucro tributável.':'não sobra lucro tributável depois das taxas e prejuízos guardados.'),
    br.td.ir+br.td.iof>0.005?'− Tesouro: IR'+(br.td.iof>0.005?' e IOF':'')+' retidos no resgate: −'+brl.format(br.td.ir+br.td.iof):'',
    br.td.cust>0.005?'− Tesouro: custódia da B3 (0,20% ao ano, parte ainda não cobrada): −'+brl.format(br.td.cust):'',
    br.td.semCust?'Renda+ e Educa+ têm custódia própria, que não estimei.':'',
    br.rf.length?'ETF de renda fixa ('+esc(br.rf.join(', '))+'): IR retido na fonte, pelo prazo do fundo; não estimei.':'',
    br.dtPend.length?'⚠ Day trade não conferido ('+esc(br.dtPend.join(', '))+'): contei como operação comum. Se foi (ou for vender) na mesma corretora, é 20% sem isenção; marque na aba Imposto.':'',
    br.duv.length?'⚠ Confira o tipo de '+esc(br.duv.join(', '))+' na aba Imposto.':''].filter(Boolean),brl.format(br.v-br.custo));
  if(us){var u0=uh[0],un=uh.length===1?'VT':'Ações dos EUA';
    b1+=ln(un+' (em dólar)',[uh.length===1?num(u0.p.qty,4).replace(/,?0+$/,'')+' cotas × '+usd.format(u0.P1)+' × dólar de R$ '+num(u0.F1,4)+' = <b>'+brl.format(us.v)+'</b>':'Valem <b>'+brl.format(us.v)+'</b> hoje, no dólar de R$ '+num(T.fxNow,2)+'.',
      '− Spread do câmbio ('+fm(VND.spr)+'%, a diferença que a corretora cobra para trocar dólar por real): −'+brl.format(us.spr),
      '− IOF ('+fm(VND.iof)+'%, imposto da remessa de volta): −'+brl.format(us.iof),
      us.irF?(us.ir>0.005?'− IR do exterior (15% pela conta do ano, em reais pelo dólar oficial, com dividendos e perdas): −'+brl.format(us.ir):'− IR: zero pela conta do ano no exterior (sem lucro em reais pelo dólar oficial, ou prejuízos e imposto pago nos EUA cobrem)')+' · cotação oficial de venda do dia '+(us.irD?fmtDate(us.irD):'—')+(us.irV?' <b>(desatualizada: confira antes de decidir)</b>':'')+'. Dividendos ainda não lançados não entram. Estimativa pela Lei 14.754, não substitui a declaração.':us.ir>0.005?'− IR (estimativa sem dólar oficial, NÃO é cálculo fiscal: '+fm(VND.ir)+'% sobre o lucro de '+brl.format(us.luc)+' pelo seu dólar): −'+brl.format(us.ir):'− IR: zero, porque o '+un+' está no prejuízo (o IR só existe quando tem lucro)'],brl.format(us.v-us.custo))}
  if(rf)b1+=ln('Renda fixa',['Vale '+brl.format(rf.v)+' hoje. Já vem sem IR e IOF: o banco desconta na hora do resgate.'],brl.format(rf.v));
  if(V.cash>0.005)b1+=ln('Saldo parado na carteira',['Dinheiro de proventos e vendas que você ainda não reinvestiu.'],brl.format(V.cash));
  b1+=ln('= Total que você teria',null,brl.format(V.valor),'',1);
  h+=box('1. O que você teria',b1);
  /* 2. lucro ou prejuízo */
  var b2='',sgx=function(n){return '<span class="'+cls(n)+'">'+sgn(n)+'</span>'};
  if(br)b2+=ln(nBr,['Pagou '+brl.format(br.v-br.luc)+', valem '+brl.format(br.v)+'.'],sgn(br.luc),cls(br.luc));
  if(us)b2+=ln(uh.length===1?'VT':'Ações dos EUA',['Pagou '+brl.format(us.c)+' em reais (no dólar do dia da compra), vale '+brl.format(us.v)+'.','Preço em dólar: '+sgx(us.luc-cam)+' · efeito do dólar desde a compra: '+sgx(cam)],sgn(us.luc),cls(us.luc));
  if(rf)b2+=ln('Renda fixa',['Rendimento até hoje.'],sgn(rf.luc),cls(rf.luc));
  if(V.custo>0.005)b2+=ln('− Custos para vender',[[us&&us.spr>0.005?'spread '+brl.format(us.spr):'',us&&us.iof>0.005?'IOF '+brl.format(us.iof):'',us&&us.ir>0.005?'IR do exterior '+brl.format(us.ir):'',br&&br.tx>0.005?'taxas da B3 '+brl.format(br.tx):'',br&&br.ir>0.005?'IR no Brasil '+brl.format(br.ir):'',br&&br.td.cust>0.005?'custódia do Tesouro '+brl.format(br.td.cust):''].filter(Boolean).join(' + ')+'.'],'−'+brl.format(V.custo),'loss');
  b2+=ln('= '+(V.hoje<0?'Prejuízo':'Lucro')+' se vender agora',null,sgn(V.hoje),cls(V.hoje),1);
  h+=box('2. Lucro ou prejuízo se vender agora',b2,'Só o que você ainda tem. O que já ganhou antes com vendas e proventos está mais abaixo, porque esse dinheiro já está no seu bolso.');
  /* 3. por que o Início mostra outro número */
  if(us&&Math.abs(cam)>=1){
    h+=box('3. Por que no Início aparece outro número',
      ln('No Início (sem o dólar)',['O Início conta o VT pelo dólar de hoje, para mostrar só o sobe e desce dos preços.'],sgn(ini),cls(ini))+
      ln((cam>=0?'+ Ganho':'− Perda')+' com o dólar',[cam>=0?'Você comprou dólar mais barato do que ele está hoje. Na venda, esse ganho entra.':'Você comprou dólar mais caro do que ele está hoje. Na venda, essa perda entra.'],sgn(cam),cls(cam))+
      (V.custo>0.005?ln('− Custos para vender',['Spread, IOF, IR e taxas da B3, como na parte 1.'],'−'+brl.format(V.custo),'loss'):'')+
      ln('= '+(V.hoje<0?'Prejuízo':'Lucro')+' se vender agora',null,sgn(V.hoje),cls(V.hoje),1))}
  /* 4. lucro total e conferência */
  var b4=ln((V.hoje<0?'Prejuízo':'Lucro')+' se vender agora',['O resultado da parte 2.'],sgn(V.hoje),cls(V.hoje));
  if(Math.abs(V.bolso)>0.005)b4+=ln((V.bolso>=0?'+ ':'− ')+'Já ganho antes',['Proventos e vendas que você já fez, menos as taxas da B3 já pagas. Esse dinheiro já está no seu bolso (e foi reinvestido).'],sgn(V.bolso),cls(V.bolso));
  b4+=ln('= Lucro total, já sem os custos de venda',['Conferindo: você colocou '+brl.format(V.contrib)+' do seu bolso e ficaria com '+brl.format(V.valor)+'. A diferença é esse lucro.'],sgn(V.valor-V.contrib),cls(V.valor-V.contrib),1);
  h+=box(String(us&&Math.abs(cam)>=1?4:3)+'. Somando o que você já ganhou',b4);
  h+='<details class="panel"><summary>Ajustar spread, IOF e IR</summary>'+(us?'<div class="keys" style="margin-top:10px">'+
    '<label class="small muted" for="vn-spr">Spread do Inter (%), confira na tela de conversão</label><input id="vn-spr" data-vnd="spr" inputmode="decimal" value="'+fm(VND.spr)+'" autocomplete="off">'+
    '<label class="small muted" for="vn-iof">IOF dólar para real (%)</label><input id="vn-iof" data-vnd="iof" inputmode="decimal" value="'+fm(VND.iof)+'" autocomplete="off">'+
    '<label class="small muted" for="vn-ir">IR no exterior (%), só se faltar o dólar oficial</label><input id="vn-ir" data-vnd="ir" inputmode="decimal" value="'+fm(VND.ir)+'" autocomplete="off"></div>':'')+
    '<p class="note" style="margin:10px 0 0">Brasil: o IR segue a aba Imposto (ações isentas até R$ 20 mil de vendas no mês, contando as que você já fez e, por prudência, as de day trade; ETF e BDR 15% sem isenção; FII e day trade 20%; prejuízos guardados entram). Tesouro: IR e IOF retidos no resgate. Dólares: spread de 0,99% (o Inter mostra o seu na hora da conversão), IOF de 0,38% na volta. IR do exterior: 15% pela Lei 14.754/2023, calculado na aba Imposto › Exterior com o dólar oficial do Banco Central, somando dividendos e perdas do ano e descontando o imposto pago nos EUA; se a cotação oficial não carregou, uso 15% sobre o lucro em reais pelo seu dólar. Se vender tudo, o imposto do ano muda: ele cresce só pelo que a venda acrescenta. Renda fixa já está líquida de IR e IOF. Estimativa para estudo: confirme com seu contador.</p></details>';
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
