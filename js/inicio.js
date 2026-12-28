/* ao abrir com preços guardados velhos (mais de 10 min), o patrimônio espera a primeira atualização (até 5 s) em vez de mostrar um número que vai pular */
var BOOTW=0;
/* Aporte · js/inicio.js — aba Início: valorização, distribuição e cartões do topo.
   Faz parte do app dividido em vários arquivos (veja a ordem em index.html): todos compartilham as mesmas variáveis e funções. */
/* rótulo da variação do dia: fora do pregão mostra o último dia de negociação */
function dayLbl(){var b=brt();
  if(bDay(b.d)&&b.min>=600)return {t:'hoje',b:'Quanto suas ações e o VT subiram ou caíram hoje, comparando o preço de agora com o fechamento do pregão anterior.'};
  return {t:'hoje',d:'',b:'A bolsa ainda não abriu (ou está fechada hoje): a variação do dia fica zerada e volta a mexer quando o pregão abrir.'}}
/* valorização só pelo preço (VT pelo dólar de hoje, sem câmbio) + proventos recebidos */
function valoriz(R){var T=R.tot,fx=T.fxNow||1,pv=0,base=0;
  R.held.forEach(function(x){if(x.p.market==='US'){pv+=(x.p.qty*x.P1-x.p.cN)*fx;base+=x.p.cN*fx}else{pv+=x.v-x.p.cB;base+=x.p.cB}});
  pv+=T.rfV-T.rfC;base+=T.rfC;var g=pv+T.div;return {pv:pv,div:T.div,g:g,base:base,p:base?g/base:0}}
/* distribuição: páginas de arrastar (tipo, todos, ações, exterior, renda fixa), toque na fatia mostra % e R$ */
var DCI=0;
function distHtml(R){
  var T=R.tot,cs=['var(--c1)','var(--c2)','var(--c6)','var(--c4)','var(--c5)','var(--c3)'];
  var br=R.held.filter(function(x){return x.p.market!=='US'}).map(function(x){return {n:x.p.ticker,v:x.v}}),us=R.held.filter(function(x){return x.p.market==='US'}).map(function(x){return {n:x.p.ticker,v:x.v}});
  var rf=(R.rfs||[]).filter(function(c){return !c.rs}).map(function(c){return {n:c.t.ticker,v:CDI.dates.length?c.liq:c.t.price}});
  var sm=function(a){return a.reduce(function(s,x){return s+x.v},0)};
  var pages=[{t:'Por tipo',it:[{n:'Ações',v:sm(br)},{n:'Exterior',v:sm(us)},{n:'Renda fixa',v:sm(rf)}].filter(function(x){return x.v>0})},{t:'Todos os ativos',it:br.concat(us,rf)}];
  if(br.length)pages.push({t:'Ações',it:br});if(us.length)pages.push({t:'Exterior',it:us});if(rf.length)pages.push({t:'Renda fixa',it:rf});
  if(DCI>=pages.length)DCI=0;
  var pg=[pages[DCI]].map(function(p){var it=p.it.slice().sort(function(a,b){return b.v-a.v}),tot=sm(it),top=it.slice(0,6),rest=sm(it.slice(6));if(rest>0)top.push({n:'Outros',v:rest});
    top.forEach(function(x,i){x.c=x.n==='Outros'?'var(--muted)':cs[i%cs.length]});
    var r=70,C=2*Math.PI*r,off=0,seg=top.map(function(i){var f=i.v/tot,l=Math.max(0,f*C-(top.length>1?2:0)),o='<circle class="dsl" data-n="'+esc(i.n)+'" data-p="'+pf.format(f*100)+'%" data-v="'+brl.format(i.v)+'" r="'+r+'" cx="100" cy="100" fill="none" stroke="'+i.c+'" stroke-width="44" stroke-dasharray="'+l.toFixed(2)+' '+(C-l).toFixed(2)+'" stroke-dashoffset="'+(-off).toFixed(2)+'" transform="rotate(-90 100 100)"/>';off+=f*C;return o}).join('');
    return '<div class="dpg"><div class="dttl">'+(pages.length>1?'Total':esc(p.t))+'<span class="pv">'+(BOOTW?'Atualizando…':brl.format(tot))+'</span></div><div class="dbody"><div class="dwr2"><svg viewBox="0 0 200 200" class="dnt2" role="img" aria-label="Distribuição '+esc(p.t)+'">'+seg+'</svg></div>'+
      '<ul class="leg2 leg3">'+top.map(function(i){return '<li><i style="background:'+i.c+'"></i><span><b>'+esc(i.n)+'</b><small class="pv">'+(BOOTW?'…':brl.format(i.v))+'</small></span><em class="num">'+pf.format(i.v/tot*100)+'%</em><s class="lbar" style="width:'+Math.max(1,i.v/tot*100).toFixed(1)+'%;background:'+i.c+'"></s></li>'}).join('')+'</ul></div></div>'}).join('');
  return '<div class="panel dpanel"><div class="grp"><h2 class="ih2 ip"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 4v4.5M19 15l-4-1.5"/></svg>Distribuição</h2></div>'+(pages.length>1?'<div class="dtabs" role="group" aria-label="O que mostrar">'+pages.map(function(p,i){return '<button type="button" data-dtab="'+i+'" aria-pressed="'+(i===DCI)+'">'+esc(p.t==='Todos os ativos'?'Ativos':p.t)+'</button>'}).join('')+'</div>':'')+'<div class="dcar dtab1">'+pg+'</div></div>';
}
document.addEventListener('scroll',function(e){var c=e.target;if(!c||c.id!=='dcar')return;var i=Math.round(c.scrollLeft/Math.max(1,c.clientWidth));if(i!==DCI){DCI=i;var dp=c.parentNode;[].forEach.call(dp.querySelectorAll('.hdots i'),function(d){d.classList.toggle('on',+d.getAttribute('data-dci')===i)})}dtipHide()},true);
function dtipHide(){var d=$('dtip');if(d)d.hidden=true;[].forEach.call(document.querySelectorAll('.dsl.dim'),function(c){c.classList.remove('dim')})}
document.addEventListener('pointerdown',function(e){var c=e.target.closest&&e.target.closest('.dsl');if(!c){if(!(e.target.closest&&e.target.closest('#dtip')))dtipHide();return}
  var d=$('dtip');if(!d){d=document.createElement('div');d.id='dtip';document.body.appendChild(d)}
  [].forEach.call(c.parentNode.querySelectorAll('.dsl'),function(x){x.classList.toggle('dim',x!==c)});
  setHtml(d,'<b>'+esc(c.getAttribute('data-n'))+'</b>: '+esc(c.getAttribute('data-p'))+'<br>'+esc(c.getAttribute('data-v')));d.hidden=false;
  var w=d.offsetWidth,h=d.offsetHeight,vw=document.documentElement.clientWidth;d.style.left=Math.min(Math.max(12,e.clientX-w/2),vw-w-12)+'px';d.style.top=(e.clientY+window.scrollY-h-14)+'px'});
function renderSummary(R){
  var T=R.tot,el=$('summary');
  if(!S.trades.length){
    setHtml(el,'<div class="panel empty"><h2>Sua carteira está vazia</h2><p>Conecte seus dados da nuvem em Mais, ou lance sua primeira compra no Extrato.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="goimp" type="button">Conectar meus dados</button><button class="btn ghost" data-novo="1" type="button">Lançar uma compra</button></div></div>');
    return;
  }
  var times=Object.keys(S.quotes).map(function(k){return S.quotes[k].at}).filter(Boolean);times.sort();
  var dn=0,dp=0,dok=0,dB=0,dU=0,pB=0,pU=0;R.held.forEach(function(x){var q=S.quotes[x.p.ticker];if(!q||!q.prev||q.src!=='auto')return;var us=x.p.market==='US',F=us?T.fxNow:1,a=x.p.qty*q.price*F,c=dzero(us,q.at)?a:x.p.qty*q.prev*F;dn+=a;dp+=c;if(us){dU+=a-c;pU+=c}else{dB+=a-c;pB+=c}dok++});
  /* renda fixa: o rendimento creditado hoje (o do último dia útil, que entra depois da meia-noite) também conta na variação de hoje */
  var RFD=iniRF(R),dRF=RFD.d,vRF=RFD.v;
  if(vRF>0&&dRF!==0){dn+=vRF;dp+=vRF-dRF;dok++}
  var VZ=valoriz(R),dl=dayLbl(),ctp=custoAtivos(R),vtp=0;R.held.forEach(function(x){vtp+=x.p.market==='US'?x.p.qty*x.P1*T.fxNow:x.v});vtp+=T.rfV;
  var pv=vtp-ctp,arrow=function(v){return '<span class="arw '+cls(v)+'">'+(Math.abs(v)<0.005?'':v>0?'▲':'▼')+'</span>'};
  var ICP='<svg viewBox="0 0 24 24"><path d="M4 11a7 6 0 0 1 13-2h2v4l-2 1-1 3h-3v-2H9v2H6l-1-3a5 5 0 0 1-1-3z"/><circle cx="15" cy="11" r="1"/></svg>';
  /* Início novo (1.135.0, js/inicio-novo.js): Patrimônio com 👁 + 6 atalhos no lugar do carrossel; mesmos números de antes */
  var nUSh=R.held.some(function(x){return x.p.market==='US'&&x.p.qty>0}),dcx=null,fxr=0,fp=0;
  if(nUSh){fxr=(fxToday()||{}).rate;var cc=fxr&&cxVar('usd',fxr),vUh=0;R.held.forEach(function(x){if(x.p.market==='US')vUh+=x.p.qty*x.P1});fp=cc&&S.fx&&S.fx.src==='auto'?(cc.pct===0?fxr:cc.pct==null?0:cc.base):0;dcx=fp&&fxr?vUh*(fxr-fp):null}
  var W=function(v){return BOOTW?'<span class="atv0">…</span>':v},AR=function(v){return Math.abs(v)<0.005?'':v>0?' ▲':' ▼'};
  var h='<section class="ipat"><div class="ipt"><span class="hci">'+ICP+'</span><span>Patrimônio total</span>'+bal('Quanto vale tudo o que você tem hoje: os ativos mais o saldo parado, que é o dinheiro de vendas e proventos que ainda não foi reaplicado. A porcentagem mede só os ativos, só pelo preço: compara o valor de hoje com o que você pagou por eles. Ela não conta o saldo parado, as vendas já feitas, os proventos, nem o que o dólar mexeu no VT desde a compra. Tudo isso entra no Lucro total. Para ver as vendas e o saldo parado: Carteira → Desempenho.')+
'<button type="button" class="ieye" data-hidev></button></div>'+
    '<div class="ipv" data-hero="pat" role="button" tabindex="0"><b class="num pv">'+(BOOTW?'Atualizando…':brl.format(T.value+T.cash))+'</b></div>'+
    '<div class="ipx">'+(ctp&&!BOOTW?'<div class="ipx1"><div class="ipils">'+iniPill(pv,(T.cash>0.005?'<span class="hcq">ativos</span> ':'')+pct(pv/ctp))+'</div><div class="ipr '+cls(pv)+'"><b class="num pv">'+sgn(pv)+'</b> <span>'+(Math.abs(pv)<0.005?'igual ao':pv>
0?'acima do':'abaixo do')+' que você pagou'+(T.cash>0.005?' nos ativos':'')+'</span></div></div>':'')+'<div class="ipils">'+(T.cash>0.005?'<span class="ipil ig"><small>Ativos</small> <span class="num pv">'+brl.format(T.value)+'</span></span><span class="ipil ig"><small>Saldo parado</small> <span class="num pv">'+
brl.format(T.cash)+'</span></span>':'')+'<button type="button" class="ipil ig" data-hero="inv"><small>Custo dos ativos ›</small> <span class="num pv">'+brl.format(ctp)+'</span></button></div></div></section>'+mtTopo(R)+mtAjuste(R);/* 1.146.0: meta do ano grudada embaixo do Patrimônio; 1.146.1: o Ajustar abre logo embaixo dela */
  /* 1.158.0: 4 atalhos em 2 colunas: Valorização e Lucro total em cima; Hoje e Câmbio maiores embaixo (Proventos 12m e Evolução saíram) */
  var tl=[iniTile('val','Valorização',W('<b class="'+cls(VZ.g)+'">'+pct(VZ.p)+AR(VZ.g)+'</b>'),'data-hero="val"',BOOTW?'':sgn(VZ.g)),
    iniTile('luc',T.gain>=0?'Lucro total':'Prejuízo total',W('<b class="pv '+cls(T.gain)+'">'+iniK(T.gain)+'</b>'),'data-igo="desempenho"',BOOTW||T.simple==null?'':pct(T.simple)),
    iniTile('dia',dl.t==='hoje'?'Hoje':'Último pregão',W(dok&&dp>0?'<b class="'+cls(dn-dp)+'">'+pct((dn-dp)/dp)+AR(dn-dp)+'</b>':'<span class="atv0">—</span>'),'data-hero="dia"',dok&&dp>0&&!BOOTW?sgn(dn-dp):'')];
  if(nUSh)tl.push(iniTile('cam','Câmbio',W(dcx!=null?'<b class="'+cls(dcx)+'">'+pct(fxr/fp-1)+AR(dcx)+'</b>':'<span class="atv0">—</span>'),'data-hero="cam"',dcx!=null&&!BOOTW?sgn(dcx):''));
  h+='<nav class="iat iat4'+(nUSh?'':' iat3')+'" aria-label="Resumo da carteira">'+tl.join('')+'</nav>';
  if(R.warns.length)h+=R.warns.map(function(w){return '<p class="warn">'+esc(w)+'</p>'}).join('');
  if(T.missing.length)h+='<p class="warn">Sem preço atual para '+esc(T.missing.join(', '))+'. Usei o preço médio até a cotação chegar.</p>';


  /* divisão do dia (o que o cartão antigo mostrava): Brasil, VT, renda fixa e a hora dos preços */
  var sl=times.length?times[times.length-1]:0,atr=mktOpen()&&sl&&Date.now()-sl>30*60000,sp=[(pB?'Brasil <b class="num '+cls(dB)+'">'+pct(dB/pB)+'</b>':''),(pU?'VT <b class="num '+cls(dU)+'">'+pct(dU/pU)+'</b>':''),(dRF?'Renda fixa <b class="num pv '+cls(dRF)+'">'+sgn(dRF)+'</b>':''),(sl&&dl.t==='hoje'?'<span'+(atr?' class="loss"':'')+'>Preços de '+hm(sl)+(atr?' (atrasados)':'')+'</span>':'')].filter(Boolean).join(' · ');
  h+=iniHoje(R,dl,BOOTW?'':sp);/* 1.145.1: Próximos proventos saiu do Início (fica na aba Proventos) */
  if(T.value>0)h+=distHtml(R);
  /* 1.146.1: o quadro de Metas do fim do Início saiu; a edição abre embaixo da meta de cima (mtAjuste em inicio-meta.js) */
  setHtml(el,h);iniEye();
  var hc=$('hcards');if(hc&&HCI){hc.scrollLeft=HCI*hc.clientWidth}mtCenter();var dc=$('dcar');if(dc&&DCI){dc.scrollLeft=DCI*dc.clientWidth}
}
var HCI=0;
document.addEventListener('scroll',function(e){var hc=e.target;if(!hc||hc.id!=='hcards')return;var i=Math.round(hc.scrollLeft/Math.max(1,hc.clientWidth));if(i!==HCI){HCI=i;[].forEach.call(document.querySelectorAll('.hdots i[data-hci]'),function(d){d.classList.toggle('on',+d.getAttribute('data-hci')===i)})}},true);

/* toque nos números do Início: gráfico com períodos (evolução mensal) */
/* "Custo dos ativos" (pílula do Início e base das Metas): uma conta só. custoEvo = o mesmo custo no fim de um mês passado (linha do evoData) */
function custoAtivos(R){var c=0,fx=R.tot.fxNow;R.held.forEach(function(x){c+=x.p.market==='US'?x.p.cN*fx:x.p.cB});return c+R.tot.rfC}
function custoEvo(r){return r.seg.BR.c+r.seg.US.c+r.seg.RF.c}
var HERON={luc:'Lucro total',inv:'Custo dos ativos',cam:'Câmbio',pat:'Patrimônio total',val:'Valorização (ganho de capital)',dia:'Variação de hoje'};
function heroOpen(k){STK={tk:'',hero:k,rng:'1d',d:null,cv:'luc'};$('stk').hidden=false;document.body.style.overflow='hidden';$('stk-h').textContent=HERON[k]||'';heroRender()}
/* o acumulado (o modo Por dia e a chave ficam em inicio-dia.js, que define heroRender) */
function heroRender0(){
  var b=$('stk-b'),k=STK.hero;if(!b)return;
  if(k==='cam'){heroCam(b);return}
  if(k==='inv'&&(STK.rng==='1d'||STK.rng==='5d')){heroInv(b);return}
  if(k==='dia'&&STK.rng!=='1d'&&STK.rng!=='5d'){heroDiaLong(b);return}
  if(k!=='inv'&&(STK.rng==='1d'||STK.rng==='5d')){heroIntra(b,k);return}
  var rows=evoData(),T=compute().tot,rg=STK.rng,days={'1mo':31,'3mo':93,'6mo':183,'1y':366,'ytd':366,'2y':731}[rg],t0=days?Date.now()-days*864e5:0;
  var all=rows.map(function(r){var g=0;['BR','US','RF'].forEach(function(s){var q=r.seg&&r.seg[s];if(q)g+=q.v-q.c});return {t:Date.parse(monthEnd(r.m)),c:k==='pat'?r.pat:k==='luc'?r.lucro:k==='inv'?r.seg.BR.c+r.seg.US.c+r.seg.RF.c:g}});
  var Rn=compute(),ctn=0;Rn.held.forEach(function(x){ctn+=x.p.market==='US'?x.p.cN*T.fxNow:x.p.cB});ctn+=T.rfC;var now=k==='pat'?T.value+T.cash:k==='inv'?ctn:k==='luc'?T.gain:all.length?all[all.length-1].c:0;if(all.length)all[all.length-1]={t:Date.now(),c:k==='pat'||k==='inv'||k==='luc'?now:all[all.length-1].c};
  var hist=rgCut(all.filter(function(p){return p.t>=t0}),rg);if(hist.length<2&&all.length>1)hist=all.slice(-2);
  var ch=hist.length>1?hist[hist.length-1].c-hist[0].c:null,base=hist.length>1?hist[0].c:0,pc=ch!=null&&base>0&&(k==='pat'||k==='inv')?ch/base*100:null,last=hist.length?hist[hist.length-1].c:0;
  setHtml(b,gHead(HERON[k],'',brl.format(last),ch,pc,rg,ch!=null?(ch>=0?'+':'−')+brl.format(Math.abs(ch)):'','')+rngBar(rg,['yr'])+pdNota()+lineChart(hist,'BRL',null)+
    (k==='luc'?'<p class="note">Quanto você ganhou ou perdeu no total, em fim de mês (o último é hoje): patrimônio menos tudo que você colocou, juntando preço, dólar, vendas e proventos. Se ele cai, veja o que mudou: toque em Preço ou em Dólar na lista.</p>':k===
'inv'?'<p class="note">Quanto você pagou pelo que ainda tem, em fim de mês (o último ponto é hoje, com o VT pelo dólar de hoje). O que você já vendeu não entra. Sobe quando você aporta e também quando o dólar sobe, porque o custo do VT é contado pelo dólar. Não é o dinheiro que saiu do seu bolso: isso está em Carteira → Ativos, em "Quanto você investiu".</p>':'<p class="note">Pontos de fim de mês (o último é hoje), pela mesma conta da Evolução. Só preço: sem câmbio de vendas e sem proventos.</p>'));
}

/* carteira ao longo do dia/5 dias: soma de quantidade × pontos de 5 minutos (EUA pelo dólar de hoje, como no cartão de hoje) */
/* Valor investido no 1D/5D: o que você pagou em reais fica parado; só o custo em dólar do VT se mexe com o dólar de 5 minutos */
function heroInv(b){
  var rg=STK.rng,R=compute(),T=R.tot,U=0,ctn=T.rfC;R.held.forEach(function(x){if(x.p.market==='US'){U+=x.p.cN;ctn+=x.p.cN*T.fxNow}else ctn+=x.p.cB});
  var fixo=ctn-U*T.fxNow,v=finView('BRL=X',rg);
  if(v&&v.st==='none'&&pdAutoH('inv'))return heroRender();
  if(!v||v.st!=='ok'){setHtml(b,rngBar(rg,['yr'])+'<p class="muted small" style="margin:12px 0">'+esc((v&&v.st==='load')?'Carregando os pontos do dia...':(v&&v.msg)||'Ainda não há pontos de 5 minutos do dólar. O robô os grava durante o pregão; volte depois da abertura.')+'</p>');return}
  var hist=v.hist.map(function(p){return {t:p.t,c:fixo+U*p.c}}),prev=rg==='1d'&&v.o&&v.o.prev?fixo+U*v.o.prev:hist[0].c,last=hist[hist.length-1].c,ch=last-prev;
  setHtml(b,gHead(HERON.inv,'',brl.format(last),ch,prev>0?ch/prev*100:null,pdRg(rg,v,rg),(ch>=0?'+':'−')+brl.format(Math.abs(ch)),gWhen(Date.now()))+rngBar(rg,['yr'])+
    lineChart(hist,'BRL',null,null,{intra:1,d1:rg==='1d',prev:rg==='1d'?prev:null})+
    '<p class="note">Custo dos ativos: quanto você pagou pelo que ainda tem. No dia, só o custo do VT se mexe, porque ele é contado pelo dólar. O que você pagou em reais nas ações do Brasil e na renda fixa fica parado. Pontos de 5 minutos do dólar.</p>')}
/* renda fixa no dia: o rendimento creditado hoje (do último dia útil) e o valor aplicado; o mesmo no atalho Hoje e no gráfico "Variação de hoje" (1.138.2) */
function iniRF(R){var dRF=0,vRF=0,ud=rfDiaUtil()?rfUltUtil():'';/* sábado, domingo e feriado: nada rende no dia */
  (R.rfs||[]).forEach(function(c){if(c.rs)return;vRF+=c.liq;if(c.n&&c.last===ud){var r=c.gain>0?(c.liq-c.t.price)/c.gain:1;dRF+=c.lastGain*r}});return {d:dRF,v:vRF}}
function heroIntra(b,k){
  var R=compute(),T=R.tot,rg=STK.rng,hs=R.held.filter(function(x){return x.p.qty>0}),lista=[],falta=0,sem=0,nb=0,C=rg==='1d'?vdCart(hs,T.fxNow):null,vr=null;
  hs.forEach(function(x){var tk=x.p.ticker,c=FIN['intra/'+ySym(tk)],v=finView(ySym(tk),rg==='5d'?'5d':'1d'),ci=C&&C[tk],f=x.p.market==='US'?T.fxNow:1;if(v&&v.st==='load')falta++;else if(!v||v.st!=='ok')sem++;else if(C&&!ci)nb++;
    else{lista.push({q:x.p.qty,f:f,h:v.hist,prev:ci?ci.c/(x.p.qty*f):(v.o&&v.o.prev)||v.hist[0].c,pz:ci&&ci.pz,at:ci&&ci.at});if(!vr||v.hist[v.hist.length-1].t>vr.hist[vr.hist.length-1].t)vr=v}});
  var head=function(){return rngBar(rg,['yr'])};
  if(falta&&!lista.length){setHtml(b,head()+'<p class="muted small" style="margin:12px 0">Carregando os pontos do dia...</p>');return}
  if(!lista.length){if(pdAutoH(k))return heroRender();setHtml(b,head()+'<p class="muted small" style="margin:12px 0">'+(nb&&!sem&&!falta?'Falta o fechamento de ontem das suas ações para mostrar a variação de hoje.':'Ainda não há pontos de 5 minutos das suas ações. O robô os grava durante o pregão (de hora em hora); volte depois da abertura.')+'</p>');return}
  var ts={};lista.forEach(function(a){a.h.forEach(function(p){ts[p.t]=1})});var tt=Object.keys(ts).map(Number).sort(function(a,c){return a-c}),idx=lista.map(function(){return 0}),px=lista.map(function(a){return a.prev}),pts=[],base=0;
  lista.forEach(function(a){base+=a.q*a.f*a.prev});
  tt.forEach(function(t){var v=0;lista.forEach(function(a,i){while(idx[i]<a.h.length&&a.h[idx[i]].t<=t){px[i]=a.h[idx[i]].c;idx[i]++}v+=a.q*a.f*px[i]});pts.push({t:t,c:v})});
  if(C){var te=tt[tt.length-1],v2=0;lista.forEach(function(a){if(a.at>te)te=a.at;v2+=a.q*a.f*a.pz});if(te===tt[tt.length-1])pts[pts.length-1].c=v2;else pts.push({t:te,c:v2})}
  var ref=rg==='1d'?base:pts[0].c,vl=pts[pts.length-1].c,d=vl-ref,lv=k==='pat'?T.value+T.cash:k==='val'?valoriz(R).g:k==='luc'?T.gain:null,out=pts;
  if(lv!=null)out=pts.map(function(p){return {t:p.t,c:lv+(p.c-vl)}});
  /* "Variação de hoje": soma o rendimento do dia da renda fixa e usa a mesma base do atalho Hoje (ações + renda fixa), para os dois números baterem */
  var rf=k==='dia'&&rg==='1d'?iniRF(R):{d:0,v:0},rb=ref;if(rf.v>0&&rf.d!==0){d+=rf.d;rb=ref+rf.v-rf.d}else rf.d=0;
  setHtml(b,gHead(HERON[k],'',brl.format(k==='dia'?d:out[out.length-1].c),d,rb>0?d/rb*100:null,pdRg(rg,vr,rg),(d>=0?'+':'−')+brl.format(Math.abs(d)),gWhen(Date.now()))+head()+
    lineChart(k==='dia'?out.map(function(p,i){return {t:p.t,c:pts[i].c-ref+rf.d}}):out,'BRL',null,null,{intra:1,d1:rg==='1d',prev:k==='dia'&&rg==='1d'?0:null})+
    '<p class="note">Soma, ponto a ponto, quantidade × preço de cada ação (pontos de 5 minutos do robô). '+(rf.d?'A renda fixa entra com o rendimento do dia ('+sgn(rf.d)+'); o caixa fica parado':'Renda fixa e caixa ficam parados')+'; o VT entra pelo dólar de hoje.'+(rg==='1d'?' A variação de hoje é a mesma do cartão "Variação de hoje" do Início.':'')+(falta||sem?' Ações sem pontos hoje: '+(falta+sem)+'.':'')+(nb?' Ações sem fechamento de ontem: '+nb+'.':'')+'</p>');
}

/* Câmbio: seu lucro (custo em dólar × dólar do dia − reais que você pagou) dia a dia e, no 1D/5D, ponto a ponto com o dólar de 5 minutos */
function cambioSer(dates){
  var ts=S.trades.filter(function(t){return t.market==='US'&&(t.side==='buy'||t.side==='sell')}).sort(trOrd),i=0,pos={},out=[];
  dates.forEach(function(d){
    while(i<ts.length&&ts[i].date<=d){var t=ts[i++],p=pos[t.ticker]||(pos[t.ticker]={q:0,u:0,b:0});
      if(t.side==='buy'){p.q+=t.qty;p.u+=t.qty*t.price;p.b+=t.qty*t.price*(t.fx||1)}
      else{var q=Math.min(t.qty,p.q);if(q<=0)continue;var f=q/p.q;p.u-=p.u*f;p.b-=p.b*f;p.q-=q;if(p.q<1e-9){p.q=0;p.u=0;p.b=0}}}
    var u=0,b=0;Object.keys(pos).forEach(function(k){u+=pos[k].u;b+=pos[k].b});out.push({d:d,u:u,b:b})});
  return out}
function cambioPos(){return cambioSer([today()])[0]}
function cambioHist(){
  var R=compute(),T=R.tot,fxp=T.uA+T.rfU+T.uF-valoriz(R).pv,ds=(MK.fxDates||[]).slice(),st=Math.max(1,Math.ceil(ds.length/1200)),sel=[];
  for(var i=0;i<ds.length;i+=st)sel.push(ds[i]);
  var out=[];cambioSer(sel).forEach(function(r){if(r.u>0)out.push({t:Date.parse(r.d+'T12:00:00'),c:r.u*MK.fxSeries[r.d]-r.b})});
  if(out.length)out.push({t:Date.now(),c:fxp});return out}
function fxDaily(){var ds=MK.fxDates||[],out=[],st=Math.max(1,Math.ceil(ds.length/1200));
  for(var i=0;i<ds.length;i+=st)out.push({t:Date.parse(ds[i]+'T12:00:00'),c:MK.fxSeries[ds[i]]});
  var fr=(fxToday()||{}).rate;if(fr&&(!out.length||Date.now()-out[out.length-1].t>36e5))out.push({t:Date.now(),c:fr});return out}
function heroCam(b){
  var rg=STK.rng,cv=STK.cv||'luc',R=compute(),T=R.tot,fxp=T.uA+T.rfU+T.uF-valoriz(R).pv,P=cambioPos(),fxn=(fxToday()||{}).rate||0,off=fxp-(P.u*fxn-P.b);
  var tg='<div class="rng">'+[['luc','Meu lucro'],['usd','Dólar']].map(function(r){return '<button type="button" data-hcv="'+r[0]+'" aria-pressed="'+(cv===r[0])+'">'+r[1]+'</button>'}).join('')+'</div>',
      fmt=cv==='usd'?function(v){return 'R$ '+num(v,4)}:null,nm=cv==='usd'?'Dólar (USD/BRL)':'Lucro do câmbio',tx=function(v){return cv==='usd'?'R$ '+num(v,4):brl.format(v)};
  var hist=[],ref=null,msg='',o={};
  if(rg==='1d'||rg==='5d'){
    var v=finView('BRL=X',rg);
    if(rg==='1d'&&!STK.auto&&(!v||(v.st!=='ok'&&v.st!=='load'))){STK.auto=1;STK.rng='1y';return heroRender()}
    if(!v||v.st!=='ok')msg=(v&&v.msg)||'';
    else{var prev=rg==='1d'?cxBase('BRL=X'):v.hist[0].c;
      hist=cv==='usd'?v.hist.slice():v.hist.map(function(p){return {t:p.t,c:P.u*p.c-P.b+off}});ref=!(prev>0)?null:cv==='usd'?prev:P.u*prev-P.b+off;o={intra:1,d1:rg==='1d',prev:rg==='1d'?ref:null}}
  }else{
    var days={'1mo':31,'3mo':93,'6mo':183,'1y':366,'ytd':366,'2y':731}[rg],t0=days?Date.now()-days*864e5:0,all=cv==='usd'?fxDaily():cambioHist();
    hist=rgCut(all.filter(function(p){return p.t>=t0}),rg);if(hist.length<2&&all.length>1)hist=all.slice(-2);ref=hist.length?hist[0].c:null}
  var last=hist.length?hist[hist.length-1].c:0,ch=hist.length>1&&ref!=null?last-ref:null,pc=cv==='usd'&&ch!=null&&ref>0?ch/ref*100:null;
  setHtml(b,tg+(hist.length?gHead(nm,'',tx(last),ch,pc!=null?pc:(ch!=null?0:null),rg,'',''):'')+rngBar(rg,['yr'])+
    (hist.length?lineChart(hist,'BRL',null,fmt,o):'<p class="muted small" style="margin:12px 0">'+esc(msg||'Sem histórico para esse período.')+'</p>')+
    (cv==='usd'?'<p class="note">Cotação do dólar (1D e 5D com pontos de 5 minutos; os demais períodos, dia a dia). O último ponto é agora.</p>':'<p class="note">Quanto o câmbio deu de lucro (ou prejuízo) no que você tem em dólar: o custo em dólar vezes o dólar do dia, menos o que você pagou em reais. 1D e 5D acompanham o dólar de 5 minutos; os demais, dia a dia. Não inclui a variação do preço do VT.</p>'))
}
