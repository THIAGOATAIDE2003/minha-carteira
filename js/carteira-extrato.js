/* Aporte · js/carteira-extrato.js — continuação de carteira.js (mesmo escopo global): Extrato (lançamentos), aviso do topo, Câmbio, acertar renda fixa pelo saldo do banco e atalhos da carteira vazia. Separado em 12/2026 para cada arquivo ficar pequeno. */
var TRF='all',GOPEN={};
document.addEventListener('toggle',function(e){var d=e.target;if(d&&d.dataset&&d.dataset.g){GOPEN[d.dataset.g]=d.open;if(d.open&&d.querySelector('.trlz'))renderTrades()}},true);/* mês do Extrato aberto pela 1ª vez: monta as linhas agora */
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
  var cm='',CMO=true,nowm=today().slice(0,7),mcnt={};ts.forEach(function(t){var m=t.date.slice(0,7);mcnt[m]=(mcnt[m]||0)+1});
  var first=ts.length?ts[0].date.slice(0,7):'';
  ts.forEach(function(t){
    var m=t.date.slice(0,7);if(m!==cm){if(cm)h+='</details>';cm=m;var mn=MESL[+m.slice(5)-1],gk='m'+m,op=q||(GOPEN[gk]!=null?GOPEN[gk]:(m===nowm||m===first));
      h+='<details class="mbox" data-g="'+gk+'"'+(op?' open':'')+'><summary>'+mn.charAt(0).toUpperCase()+mn.slice(1)+' de '+m.slice(0,4)+'<span class="mc">'+mcnt[m]+(mcnt[m]>1?' lançamentos':' lançamento')+'</span></summary>'+(op?'':'<div class="trlz"></div>');CMO=op}
    if(!CMO)return;/* eficiência: mês fechado não monta as linhas (com anos de lançamentos eram milhares); monta ao abrir */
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
  h+='<div class="panel hero"><h2>Custo do câmbio</h2><div class="big loss">'+brl.format(cost)+'</div><div class="sub"><span class="num">'+pf.format(T.ref?cost/T.ref*100:0)+'%</span><span class="muted small">a mais do que o dólar de referência custaria</span></div>';/* um quadro só: total, a conta e as médias (antes eram 3 quadros e um aviso solto) */
  h+='<ul class="calc cxsec" style="font-size:15px">'+
    '<li><span>Dólar de referência (sem spread)</span><span class="num">'+brl.format(T.ref)+'</span></li>'+
    '<li><span>+ Spread do Inter (estimado)</span><span class="num loss">'+brl.format(T.spread)+'</span></li>'+
    '<li><span>+ IOF (1,1%, exato)</span><span class="num loss">'+brl.format(T.iof)+'</span></li>'+
    '<li class="tot"><span>= Total que saiu do bolso</span><span class="num">'+brl.format(T.tot)+'</span></li></ul>';
  var avgPaid=T.tot/T.usd,avgRef=T.okUsd?T.ref/T.okUsd:null,ft=fxToday();
  h+='<div class="split cxsec">'+
    '<div><span class="lbl">Dólares comprados</span><span class="num">'+usd.format(T.usd)+'</span></div>'+
    '<div><span class="lbl">Média paga (com custos)</span><span class="num">'+brl.format(avgPaid)+'</span></div>'+
    '<div><span class="lbl">Média de referência</span><span class="num">'+(avgRef?brl.format(avgRef):'—')+'</span></div>'+
    '<div><span class="lbl">Dólar de hoje</span><span class="num">'+(ft?'R$ '+num(ft.rate,4):'—')+'</span></div></div>';
  if(!(S.cambio||[]).length){setHtml(el,'<div class="panel"><p class="muted" style="margin:0">Nenhuma compra de dólar registrada. Use "Nova compra de dólar" acima.</p></div>');return}
  var buys=0,dvu=0;S.trades.forEach(function(t){if(t.market==='US'){if(t.side==='div'){dvu+=t.price;return}var c=t.qty*t.price;buys+=t.side==='buy'?c:-c}});
  if(T.estTot)h+='<p class="note cxsec">Duas compras de dólar de 05/06 ('+usd.format(461)+') estão no extrato do Inter Global, mas sem comprovante. Usei a taxa do comprovante de US$ 1 do mesmo dia, então esses '+brl.format(T.estTot)+' são estimados. Se mandar o comprovante, eu troco pelo valor exato.</p>';
  if(buys-T.usd-dvu>5)h+='<p class="note cxsec">Suas compras nos EUA somam '+usd.format(buys)+(dvu>0.005?' ('+usd.format(dvu)+' vieram de dividendos)':'')+', mas os comprovantes somam '+usd.format(T.usd)+'. Faltam cerca de '+usd.format(buys-T.usd-dvu)+' sem comprovante (esses dólares usam o dólar de mercado do dia).</p>';
  h+='</div><div class="panel" style="margin-top:16px"><h2 style="margin-bottom:12px">Cada compra de dólar</h2>';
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
