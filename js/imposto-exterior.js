/* Aporte · js/imposto-exterior.js — Imposto › Exterior (1.180.0): apuração anual das aplicações no exterior (VT e outros dos EUA) pela Lei 14.754/2023 e IN RFB 2.180/2024.
   Faz parte do app dividido em vários arquivos (veja a ordem em index.html): todos compartilham as mesmas variáveis e funções.
   Regras usadas (tudo em reais, uma conta por ano, 15%):
   - custo de aquisição médio por cota, cada compra convertida pelo dólar PTAX de VENDA do Banco Central do dia da compra;
   - venda convertida pelo PTAX de venda do dia da venda; ganho = venda em reais − custo médio em reais (o efeito do dólar já está dentro, não soma de novo);
   - dividendo bruto convertido pelo PTAX de venda do dia do recebimento (uma vez só, não entra no custo nem no ganho da venda);
   - imposto retido nos EUA convertido pelo PTAX de COMPRA do dia, vira crédito até o limite de 15% dos dividendos e do imposto do ano;
   - perdas do ano e dos anos anteriores abatem ganhos e dividendos; o que sobra de perda passa para o ano seguinte.
   O dólar que o usuário lançou (câmbio do banco) NÃO entra aqui: sem a série oficial do Banco Central o app não mostra imposto, só avisa. O cálculo do Brasil (metas-aporte-imposto.js) não é tocado. */
var IRS='br',PT={v:{},c:{},kv:[],kc:[],at:0,tried:0,busy:false,err:''};
try{var pt0=JSON.parse(localStorage.getItem(LS+'-ptax')||'null');if(pt0&&pt0.v){PT.v=pt0.v;PT.c=pt0.c||{};PT.at=pt0.at||0;PT.kv=Object.keys(PT.v).sort();PT.kc=Object.keys(PT.c).sort()}}catch(e){}
/* cotação do dia ou a última anterior (até 10 dias: fim de semana e feriado) */
function ptOn(m,ks,d){var lo=0,hi=ks.length-1;if(!ks.length||d<ks[0])return null;while(lo<hi){var mid=(lo+hi+1)>>1;if(ks[mid]<=d)lo=mid;else hi=mid-1}
  var k=ks[lo];if(Math.abs(dayDiff(k,d))>10)return null;return {r:m[k],d:k}}
function ptFrom(){var f='';S.trades.forEach(function(t){if(t.market==='US'&&(!f||t.date<f))f=t.date});return f}
function ptSet(v,c,src){PT.v=v;PT.c=c;PT.at=Date.now();PT.src=src;PT.kv=Object.keys(PT.v).sort();PT.kc=Object.keys(PT.c).sort();PT.err='';
  try{localStorage.setItem(LS+'-ptax',JSON.stringify({at:PT.at,v:PT.v,c:PT.c,src:src}))}catch(e){}}
/* 2ª fonte oficial do Banco Central (API Olinda, boletim de Fechamento da PTAX): só entra se a série SGS falhar; compra e venda vêm juntas. Devolve {v,c} ou null */
function ptOlinda(d0){var mm=function(d){return ('0'+(d.getUTCMonth()+1)).slice(-2)+'-'+('0'+d.getUTCDate()).slice(-2)+'-'+d.getUTCFullYear()},u='https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/CotacaoDolarPeriodo(dataInicial=@dataInicial,dataFinalCotacao=@dataFinalCotacao)?@dataInicial=%27'+mm(d0)+'%27&@dataFinalCotacao=%27'+mm(new Date(Date.now()+864e5))+'%27&$filter=tipoBoletim%20eq%20%27Fechamento%27&$orderby=dataHoraCotacao&$top=10000&$format=json&$select=cotacaoCompra,cotacaoVenda,dataHoraCotacao';
  return getJSON(u).then(function(j){var v={},c={};((j&&j.value)||[]).forEach(function(x){var a=parseFloat(x&&x.cotacaoVenda),b=parseFloat(x&&x.cotacaoCompra),d=String(x&&x.dataHoraCotacao||'').slice(0,10);if(a>1&&a<20&&b>1&&b<20&&/^\d{4}-\d{2}-\d{2}$/.test(d)){v[d]=a;c[d]=b}});
    return Object.keys(v).length>5?{v:v,c:c}:null}).catch(function(){return null})}
function ptLoad(){var f=ptFrom();if(PT.busy||!f)return Promise.resolve();PT.busy=true;PT.err='';
  var d0=new Date(Date.parse(f)-12*864e5),ds=('0'+d0.getUTCDate()).slice(-2)+'/'+('0'+(d0.getUTCMonth()+1)).slice(-2)+'/'+d0.getUTCFullYear();
  var get=function(n){return getJSON('https://api.bcb.gov.br/dados/serie/bcdata.sgs.'+n+'/dados?formato=json&dataInicial='+ds).then(function(a){var o={};
    (a||[]).forEach(function(x){var v=parseFloat(x&&x.valor),p=String(x&&x.data||'').split('/');if(v>1&&v<20&&p.length===3)o[p[2]+'-'+p[1]+'-'+p[0]]=v});return o})};
  return Promise.all([get(1).catch(function(){return {}}),get(10813).catch(function(){return {}})]).then(function(r){
    if(Object.keys(r[0]).length>5&&Object.keys(r[1]).length>5){ptSet(r[0],r[1],'sgs');return}
    return ptOlinda(d0).then(function(o){if(o)ptSet(o.v,o.c,'olinda');else PT.err=Object.keys(r[0]).length>5?'compra':Object.keys(r[0]).length||Object.keys(r[1]).length?'vazio':'falhou'})
  }).catch(function(){PT.err='falhou'}).then(function(){PT.busy=false;PT.tried=Date.now()})}
/* chamada pelas telas: busca de novo só se estiver velha (12 h) e no máximo a cada 30 min, então desenhar a tela não vira laço */
function ptAuto(){if(PT.busy||!ptFrom())return;if((!PT.at||Date.now()-PT.at>12*36e5)&&Date.now()-PT.tried>30*6e4)ptLoad().then(function(){if(typeof render==='function')render()})}
/* mesmo dividendo lançado duas vezes (automático e manual, ou dois manuais): mesmo ticker, até 7 dias de diferença e valor parecido (líquido ou bruto, tolerância de 15%) */
function divDup(a,b){if(a.ticker!==b.ticker||Math.abs(dayDiff(a.date,b.date))>7)return false;
  var vs=function(t){return [t.price,t.bruto,t.price/0.7].filter(function(x){return x>0})},va=vs(a),vb=vs(b);
  return va.some(function(x){return vb.some(function(y){return Math.abs(x-y)<=Math.max(0.02,0.15*Math.max(x,y))})})}
/* dividendo automático (auto:1) é só uma ESTIMATIVA (valor por ação × suas cotas, 30% retido); vira comprovado quando você confirma (conf:1) com o informe do Inter */
function divEst(t){return !!t.auto&&!t.conf}
/* ordem no mesmo dia: evento corporativo primeiro (a venda do dia já é na quantidade nova), Abex depois de tudo que foi feito até 31/12/2023 */
function irOrd(a,b){if(a.date!==b.date)return a.date<b.date?-1:1;var r=function(t){return t.side==='corp'?0:t.side==='abex'?3:1},x=r(a),y=r(b);return x!==y?x-y:trOrd(a,b)}
var IR_NOVO='2024-01-01';/* a Lei 14.754/2023 vale para rendimentos e ganhos a partir de 2024; antes, regime anterior */
/* a apuração. extra = vendas de mentira (para o "se vendesse tudo"). Devolve ganhos, dividendos, créditos e imposto de cada ano a partir de 2024.
   Compras de antes de 2024 entram só no custo fiscal (cotação de COMPRA do dia); vendas e dividendos de antes de 2024 não entram no imposto novo. */
function irExtData(extra){
  var all=S.trades.filter(function(t){return t.market==='US'&&(t.side==='buy'||t.side==='sell'||t.side==='div')}),ts=[],kept=[],dups=[];
  all.filter(function(t){return t.side==='div'}).sort(trOrd).forEach(function(t){var j=-1;kept.forEach(function(k,i){if(j<0&&divDup(k,t))j=i});
    if(j<0){kept.push(t);return}var k=kept[j];dups.push(t.ticker+' '+fmtDate(t.date)+(k.date!==t.date?' ≈ '+fmtDate(k.date):''));if(divEst(k)&&!divEst(t))kept[j]=t});
  ts=all.filter(function(t){return t.side!=='div'}).concat(kept).concat(irxEv());(extra||[]).forEach(function(x){ts.push(x)});ts.sort(irOrd);
  var miss={},pos={},Y={},warn=[],sem={},pre=0,inc=[],nota=[],ptv=function(d){var o=ptOn(PT.v,PT.kv,d);if(!o){miss['venda '+d]=1;return 0}return o.r},
    ptc=function(d){var o=ptOn(PT.c,PT.kc,d);if(!o){miss['compra '+d]=1;return 0}return o.r};
  var yr=function(y){return Y[y]||(Y[y]={y:y,ops:[],divs:[]})};
  var cx={pos:pos,ptv:ptv,ptc:ptc,yr:yr,warn:warn,inc:inc,nota:nota};
  ts.forEach(function(t){
    if(t.side==='corp'||t.side==='abex'){irxApply(t,cx);return}
    var p=pos[t.ticker]||(pos[t.ticker]={tk:t.ticker,q:0,cU:0,cB:0}),novo=t.date>=IR_NOVO;
    var a22=t.date<='2022-12-31',em23=!a22&&t.date<='2023-12-31';
    if(t.side==='buy'){var u=t.qty*ePx(t);p.q+=t.qty;p.cU+=u;p.cB+=u*ptc(t.date);if(a22){p.q22=p.q;p.cB22=p.cB}else if(em23)p.b23=1;return}
    if(t.side==='div'){if(!novo){pre++;return}
      var irx=t.irExt||0,bu=t.bruto>0?t.bruto:t.price+irx;
      if(!(t.bruto>0)&&t.irExt==null)sem[t.ticker+' '+fmtDate(t.date)]=1;
      yr(t.date.slice(0,4)).divs.push({id:t.id,est:divEst(t),tk:t.ticker,d:t.date,bu:bu,liq:t.price,iu:irx,b:bu*ptv(t.date),i:irx>0&&!divEst(t)?irx*ptc(t.date):0});return}
    var q=Math.min(t.qty,p.q);if(q<=0){warn.push('Venda de '+t.ticker+' em '+fmtDate(t.date)+' sem cotas em carteira: não entrou na conta.');return}
    var k=q/p.q,cU=p.cU*k,cB=p.cB*k;
    if(novo){var pr=q*ePx(t),pv=ptv(t.date),g=pr*pv-cB,ge=(pr-cU)*pv;
      yr(t.date.slice(0,4)).ops.push({tk:t.ticker,d:t.date,q:q,pr:pr,cU:cU,cB:cB,pv:pv,v:pr*pv,g:g,gp:ge,gc:g-ge,sim:t.id==='~sim'})}else pre++;
    p.cU-=cU;p.cB-=cB;p.q-=q;if(p.q<1e-9){p.q=0;p.cU=0;p.cB=0}if(a22){p.q22=p.q;p.cB22=p.cB}else if(em23)p.s23=1});
  var ys=Object.keys(Y).sort(),carry=0,lots=[];
  ys.forEach(function(y){var o=Y[y];o.ga=0;o.pe=0;o.gp=0;o.gc=0;o.dv=0;o.dvU=0;o.ir=0;o.irU=0;var dT={},iT={};
    o.nest=0;o.ops.forEach(function(x){if(x.g>0)o.ga+=x.g;else o.pe-=x.g;o.gp+=x.gp;o.gc+=x.gc});
    o.divs.forEach(function(x){if(x.est)o.nest++;o.dv+=x.b;o.dvU+=x.bu;o.ir+=x.i;o.irU+=x.iu;dT[x.tk]=(dT[x.tk]||0)+x.b;iT[x.tk]=(iT[x.tk]||0)+x.i});
    o.net=o.ga-o.pe+o.dv;o.cin=carry;o.uso=[];
    /* prejuízos em lotes por ano de origem, o mais antigo abate primeiro, cada um só uma vez pelo valor nominal (Lei 14.754 art. 9º, § 3º) */
    if(o.net<0){lots.push({y:y,v:-o.net});carry-=o.net;o.used=0;o.base=0}else{var nd=Math.min(carry,o.net);o.used=nd;o.base=o.net-nd;carry-=nd;lots.forEach(function(l){var u=Math.min(l.v,nd);if(u>0){o.uso.push({y:l.y,v:u});l.v-=u;nd-=u}});lots=lots.filter(function(l){return l.v>1e-9})}
    o.cout=carry;o.lots=lots.map(function(l){return {y:l.y,v:l.v}});o.ib=o.base*0.15;
    /* crédito do imposto pago nos EUA, ativo por ativo e sem depender da ordem: o limite de cada ativo é o IR do Brasil com e sem o dividendo DELE (já com perdas e prejuízos antigos),
       e o crédito dele é o menor entre o retido e esse limite. Se a soma passar do limite do ano (IR com e sem todos os dividendos do exterior), cada crédito encolhe na mesma proporção.
       Nada passa de um ativo para outro e a soma nunca passa do imposto do ano. */
    var f=function(n){return 0.15*Math.max(0,n-o.cin)},tks=Object.keys(dT),sm=0;o.cr=[];o.cred=0;
    tks.forEach(function(tk){var m=Math.max(0,f(o.net)-f(o.net-dT[tk])),c=Math.min(iT[tk]||0,m);sm+=c;o.cr.push({tk:tk,ir:iT[tk]||0,lim:m,cred:c})});
    o.glim=Math.min(o.ib,Math.max(0,f(o.net)-f(o.net-o.dv)));var kf=sm>o.glim&&sm>0?o.glim/sm:1;
    o.cr.sort(function(a,b){return a.tk<b.tk?-1:1});o.cr.forEach(function(c){c.cred*=kf;o.cred+=c.cred});
    o.sobra=o.ir-o.cred;o.final=o.ib-o.cred});
  return {Y:Y,ys:ys,pos:pos,miss:Object.keys(miss),warn:warn,sem:Object.keys(sem),dups:dups,pre:pre,ok:!Object.keys(miss).length&&!inc.length,carry:carry,lots:lots,inc:inc,nota:nota}}
/* quanto a venda de tudo hoje acrescenta ao imposto do ano (conta do exterior pelo dólar oficial); null se não houver dólar oficial.
   pd = dia da cotação de venda usada (a última publicada até hoje); velha = mais de 4 dias antes de hoje (fim de semana e feriado cabem) */
function irExtSim(R){
  var us=R.held.filter(function(x){return x.p.market==='US'&&x.p.qty>0});if(!us.length||!PT.kv.length)return null;
  var cy=today().slice(0,4),ex=us.map(function(x){return {id:'~sim',side:'sell',market:'US',ticker:x.p.ticker,qty:x.p.qty,price:x.P1,date:today(),taxa:0}});
  var A=irExtData(),B=irExtData(ex);if(!A.ok||!B.ok)return null;
  var a=A.Y[cy],b=B.Y[cy],pd=ptOn(PT.v,PT.kv,today());return {ok:1,inc:Math.max(0,(b?b.final:0)-(a?a.final:0)),cy:cy,pd:pd?pd.d:'',velha:!pd||dayDiff(pd.d,today())>4,B:B}}
/* dividendos de um ano pelo dólar oficial, para os painéis antigos da declaração (null se não houver cotação oficial ou se for antes de 2024) */
function irExtFiscal(y){if(String(y)<'2024'||!PT.kv.length)return null;var D=irExtData();if(!D.ok)return null;var o=D.Y[y],r={};
  (o?o.divs:[]).forEach(function(x){var q=r[x.tk]||(r[x.tk]={b:0,ir:0});q.b+=x.b;q.ir+=x.i});return r}
function irSeg(){return '<div class="yrs irseg" style="margin:0 0 12px"><button type="button" data-irs="br" aria-pressed="'+(IRS==='br')+'">Brasil</button><button type="button" data-irs="ex" aria-pressed="'+(IRS==='ex')+'">Exterior</button></div>'}
function irMaio(y){var d=new Date(Date.UTC(y,5,0));while(d.getUTCDay()===0||d.getUTCDay()===6||(typeof b3Hol==='function'&&b3Hol(d.toISOString().slice(0,10))))d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10)}
/* rascunho do formulário de confirmação (a tela é redesenhada de tempos em tempos, então o que você digita fica guardado aqui) */
var DVC={id:'',b:'',r:''};
function dvForm(x){if(DVC.id!==x.id)return '<br><button type="button" class="link" data-dvo="'+esc(x.id)+'">Conferir e confirmar</button>';
  return '<div class="dvc"><label class="small">Bruto (US$)<input data-dvf="b" inputmode="decimal" value="'+esc(DVC.b)+'"></label><label class="small">Retido nos EUA (US$)<input data-dvf="r" inputmode="decimal" value="'+esc(DVC.r)+'"></label><button type="button" class="ata1" data-dvc="'+esc(x.id)+'">Confirmar com o informe</button> <button type="button" class="link" data-dvo="">Cancelar</button></div>'}
/* confirmar: o lançamento é o MESMO (mesmo id, sem criar outro); passa a valer como comprovado (conf:1). Se os valores mudaram, o líquido do dividendo acompanha. */
function dvConfirm(id){var t=S.trades.filter(function(x){return x.id===id})[0],b=parseNum(DVC.b),r=parseNum(DVC.r);if(!t||!(b>0)||!(r>=0)||r>=b)return false;
  var liq=Math.round((b-r)*100)/100;t.conf=1;t.bruto=b;t.irExt=r;if(Math.abs(liq-t.price)>0.004)t.price=liq;S.pend.push({t:'del',id:id});S.pend.push({t:'add',tr:t});DVC.id='';save();ghSync();return true}
function irExtHtml(years){
  years=years.filter(function(y){return y>='2024'});var D=irExtData(),Y=+IRY,o=D.Y[IRY],R=compute(),us=R.held.filter(function(x){return x.p.market==='US'}),h='';
  var li=function(t,v,c,b){return '<li><span>'+t+(b?' '+bal(b):'')+'</span><span class="num'+(c?' '+c:'')+'">'+v+'</span></li>'};
  var yrs=years.length>1?'<div class="yrs" style="margin:0 0 12px">'+years.map(function(y){return '<button type="button" data-iry="'+y+'" aria-pressed="'+(y===IRY)+'">'+y+'</button>'}).join('')+'</div>':'';
  if(!ptFrom())return h+'<div class="panel"><h2>Exterior</h2><p class="muted small">Você ainda não tem ativos do exterior lançados. Quando tiver, a conta do imposto aparece aqui.</p></div>';
  if(IRY<'2024')return h+yrs+'<div class="panel"><h2>Antes de 2024</h2><p class="note">A tributação anual de 15% da Lei 14.754/2023 vale para rendimentos e ganhos a partir de 2024. Antes disso valia o regime anterior, que o app não calcula. As compras de antes de 2024 continuam valendo como custo fiscal nas vendas de 2024 em diante.</p></div>';
  if(D.inc.length&&!D.miss.length){h+=yrs+'<div class="panel irext-aviso"><h2>Faltam dados para calcular</h2>'+D.inc.map(function(w){return '<p class="warn">'+esc(w)+'</p>'}).join('')+'<p class="note">Sem isso o app não mostra imposto: não vou inventar valores.</p></div>'+irxHtml(D,us);return h}
  if(!D.ok){
    h+=yrs+'<div class="panel irext-aviso"><h2>Falta o dólar oficial do Banco Central</h2><p class="note" style="margin:6px 0 10px">O imposto do exterior usa o dólar PTAX do Banco Central de cada dia: cotação de compra para o custo e o imposto retido, e de venda para vendas e dividendos. '+(PT.busy?'Buscando agora…':PT.err?'Não consegui buscar ('+(PT.err==='vazio'?'sem dados':PT.err==='compra'?'faltou a cotação de compra':'sem conexão')+'). ':(D.miss.length?'Faltam '+D.miss.length+' cotações ('+esc(D.miss.slice(0,3).join(', '))+(D.miss.length>3?'…':'')+'). ':''))+'Sem ele, o app não mostra imposto: usar o dólar que você lançou daria um número errado.</p><button type="button" class="ata1" data-ptr="1">Buscar de novo</button></div>';
    h+='<div class="panel"><h2>Já registrado em dólar</h2><ul class="calc">'+li('Dividendos brutos',usd.format((o&&o.dvU)||0))+li('Retido nos EUA',usd.format((o&&o.irU)||0),'loss')+'</ul></div>';
    return h}
  if(!o)o={ops:[],divs:[],cr:[],uso:[],lots:D.lots,nest:0,ga:0,pe:0,gp:0,gc:0,dv:0,dvU:0,ir:0,irU:0,net:0,cin:D.ys.length?(D.Y[D.ys[D.ys.length-1]].cout):0,used:0,base:0,cout:D.carry,ib:0,cred:0,sobra:0,final:0};
  var prazo=irMaio(Y+1),dd=Y+1;
  h+=yrs+'<section class="ipat irtop ir-'+(o.final>0.005?'l':'g')+'"><div class="ipt"><span>Imposto do exterior, ano-base '+IRY+'</span>'+bal('Estimativa pela Lei 14.754/2023: 15% sobre ganhos de venda e dividendos, tudo em reais pelo dólar oficial do Banco Central, descontando perdas e o imposto já pago nos EUA (até o limite).')+'</div>'+
    '<div class="ipv"><b class="num">'+brl.format(o.final)+'</b></div><div class="ipils"><span class="ipil irst">'+(o.final>0.005?'a pagar':'nada a pagar')+'</span><span class="ipil ig">estimativa</span>'+(o.nest>0?'<span class="ipil irst">com dividendo estimado</span>':'')+'</div>'+
    '<p class="irtx">'+(o.final>0.005?'É o imposto dos rendimentos e ganhos de '+IRY+' (ano-base). Ele é acertado na declaração de ajuste anual entregue em '+dd+', e não em DARF mensal. Referência de pagamento: último dia útil de maio de '+dd+' ('+fmtDate(prazo)+'), ou em cotas quando a Receita permitir (nas últimas declarações, até 8 cotas). A data e as cotas valem as da norma da declaração de '+dd+'.':'Pela conta do ano-base '+IRY+', não sobra imposto do exterior para pagar.')+(IRY===today().slice(0,4)?' O ano ainda não acabou: muda até 31/12.':'')+'</p></section>';
  h+='<div class="panel"><div class="grp"><h2>Conta do ano-base '+IRY+'</h2></div><ul class="calc">'+
    li('Ganhos nas vendas',brl.format(o.ga),o.ga>0?'gain':'')+li('Perdas nas vendas','−'+brl.format(o.pe),o.pe>0?'loss':'')+
    li('Dividendos brutos',brl.format(o.dv),'','Valor antes dos 30% retidos nos EUA, em reais pelo dólar de venda do Banco Central no dia do recebimento. Entra uma vez só, não soma no custo nem no ganho da venda.')+
    (o.cin>0.005?li('Prejuízo de anos anteriores usado','−'+brl.format(o.used),'loss','Perdas realizadas em anos anteriores abatem o lucro de agora, o mais antigo primeiro, cada uma só uma vez. Prejuízo disponível: '+brl.format(o.cin)+'. Usado: '+o.uso.map(function(u){return 'de '+u.y+' '+brl.format(u.v)}).join('; ')+'.'):'')+
    li('Base de cálculo',brl.format(o.base),'','Ganhos + dividendos − perdas − prejuízos antigos. Se der negativa, vira prejuízo para o ano seguinte.')+
    li('Imposto de 15%',brl.format(o.ib))+
    li('Imposto pago nos EUA (crédito)','−'+brl.format(o.cred),o.cred>0?'gain':'','Os EUA retêm 30%. O crédito é calculado ativo por ativo, e cada um só abate o imposto brasileiro do próprio dividendo: no máximo a diferença entre o imposto com e sem ele (já com perdas e prejuízos antigos). Se a soma passar do limite do ano, todos diminuem na mesma proporção. O que passa disso não volta e não vai para outro ano. O resultado não depende da ordem nem do nome dos ativos.')+
    '<li class="tot"><span>Imposto estimado</span><span class="num">'+brl.format(o.final)+'</span></li></ul>'+
    (o.cr.length>1?'<ul class="calc small">'+o.cr.map(function(c){return '<li><span>'+esc(c.tk)+' <small class="muted">retido '+brl.format(c.ir)+' · limite '+brl.format(c.lim)+'</small></span><span class="num">−'+brl.format(c.cred)+'</span></li>'}).join('')+'</ul>':'')+(o.sobra>0.005?'<p class="note">Retido nos EUA que não vira crédito: '+brl.format(o.sobra)+'.</p>':'')+
    (o.cout>0.005?'<p class="note">Prejuízo que passa para o próximo ano: <b>'+brl.format(o.cout)+'</b> ('+o.lots.map(function(l){return 'perda de '+l.y+': '+brl.format(l.v)}).join('; ')+').</p>':'')+'</div>';
  if(o.ops.length)h+='<div class="panel"><h2>Vendas de '+IRY+'</h2><ul class="calc">'+o.ops.map(function(x){return '<li><span><b>'+esc(x.tk)+'</b> · '+fmtDate(x.d)+(x.ev?' · '+esc(x.ev)+' (provisório)':'')+'<br><small class="muted">'+(x.ev?'recebido '+brl.format(x.v)+' acima do custo':num(x.q,4)+' cotas · custo '+brl.format(x.cB)+' → venda '+brl.format(x.v)+'<br>do ativo '+sgn(x.gp)+' · do dólar '+sgn(x.gc))+'</small></span><span class="num '+cls(x.g)+'">'+sgn(x.g)+'</span></li>'}).join('')+
    '<li class="tot"><span>Resultado das vendas '+bal('O dólar já está dentro: custo e venda são convertidos em reais pelo dólar oficial de cada dia, então a variação cambial entra uma vez só. Pode dar lucro em dólar e prejuízo em reais, ou o contrário.')+'</span><span class="num '+cls(o.ga-o.pe)+'">'+sgn(o.ga-o.pe)+'</span></li></ul><p class="note">Do ativo: '+sgn(o.gp)+' · Do dólar: '+sgn(o.gc)+'.</p></div>';
  if(o.divs.length)h+='<div class="panel"><h2>Dividendos de '+IRY+'</h2><ul class="calc">'+o.divs.map(function(x){return '<li><span><b>'+esc(x.tk)+'</b> · '+fmtDate(x.d)+(x.est?' <b class="loss">ESTIMADO</b>':'')+'<br><small class="muted">'+usd.format(x.bu)+' bruto · '+usd.format(x.iu)+' retido nos EUA · '+usd.format(x.liq)+' líquido'+(x.est?'<br>Valor e retenção estimados: confirme pelo informe ou extrato do Banco Inter. Sem confirmar, o retido não vira crédito.':'')+'</small>'+(x.est?dvForm(x):'')+'</span><span class="num">'+brl.format(x.b)+'</span></li>'}).join('')+'</ul></div>';
  /* carteira de hoje: custo fiscal (dólar oficial) ao lado do que você pagou pelo seu câmbio e do valor de hoje */
  if(us.length){var cf=0,pg=0,vl=0;us.forEach(function(x){var p=D.pos[x.p.ticker];cf+=p?p.cB:0;pg+=x.p.cB;vl+=x.v});
    h+='<div class="panel"><div class="grp"><h2>Sua carteira no exterior hoje '+bal('Duas contas diferentes de propósito: o custo fiscal usa o dólar oficial do Banco Central (é o que a Receita olha); "Você pagou" usa o câmbio que o seu banco cobrou (é o que saiu do seu bolso). Um não substitui o outro.')+'</h2></div><ul class="calc">'+
      li('Custo fiscal (dólar oficial)',brl.format(cf))+li('Você pagou (câmbio do seu banco)',brl.format(pg))+li('Vale hoje',brl.format(vl))+
      '<li class="tot"><span>Ganho ainda não realizado</span><span class="num '+cls(vl-cf)+'">'+sgn(vl-cf)+'</span></li></ul><p class="note">A valorização que ainda não foi vendida não gera imposto: só quando vender.</p></div>'}
  if(o.nest>0)h+='<p class="warn">'+o.nest+' dividendo(s) de '+IRY+' ESTIMADO(S): vieram do lançamento automático (valor por ação × suas cotas, com 30% retido), não de um comprovante. O imposto acima é só uma estimativa até você confirmar cada um com o informe ou extrato do Banco Inter. A retenção de 30% não está comprovada, então ela ainda não abate o imposto.</p>';
  var dq=us.filter(function(x){var p=D.pos[x.p.ticker];return Math.abs((p?p.q:0)-x.p.qty)>1e-6});
  if(dq.length)h+='<p class="warn">Quantidade diferente entre a carteira e a conta do imposto: '+dq.map(function(x){var p=D.pos[x.p.ticker];return esc(x.p.ticker)+' ('+num(x.p.qty,4)+' na carteira, '+num(p?p.q:0,4)+' no imposto)'}).join('; ')+'. Isso acontece quando um evento foi registrado só aqui. Confira antes de usar o "se vendesse tudo".</p>';
  h+=irxHtml(D,us);
  if(D.dups.length)h+='<p class="warn">Dividendo lançado duas vezes: contei uma só ('+esc(D.dups.join('; '))+'). Se forem dividendos diferentes, mude a data ou o valor de um deles.</p>';
  if(D.pre)h+='<p class="note">Compras de antes de 2024 entram só como custo fiscal. Vendas e dividendos de antes de 2024 seguem o regime anterior e ficam fora desta conta.</p>';
  if(D.sem.length)h+='<p class="warn">Dividendo sem a retenção informada ('+esc(D.sem.join(', '))+'): contei como se nada tivesse sido retido. Use o valor do comprovante da corretora.</p>';
  D.warn.forEach(function(w){h+='<p class="warn">'+esc(w)+'</p>'});
  h+='<p class="note exp" style="margin:0 4px">Regras: Lei 14.754/2023 e IN RFB 2.180/2024. 15% por ano, ganhos e dividendos juntos, em reais pelo dólar PTAX do Banco Central ('+(PT.at?'baixado em '+new Date(PT.at).toLocaleDateString('pt-BR'):'')+'). Custo de aquisição pela cotação de compra do dia de cada compra (compras de antes de 2024 contam), venda e dividendos pela cotação de venda, imposto retido pela de compra. Perdas compensáveis e crédito do imposto pago fora por ativo, com limite. O dólar do seu banco não entra. É uma estimativa de apoio: confirme com seu contador e com o informe da corretora.</p>';
  return h}
/* tela Exterior: mesmo seletor de ano da declaração; busca o dólar oficial se faltar */
function renderIRex(el){
  var ys={};S.trades.forEach(function(t){ys[t.date.slice(0,4)]=1});var years=Object.keys(ys).sort();if(!IRY||!ys[IRY])IRY=years[years.length-1]||today().slice(0,4);
  if(!PT.kv.length||(PT.at&&Date.now()-PT.at>12*36e5))ptAuto();
  setHtml(el,irSeg()+irExtHtml(years))}
