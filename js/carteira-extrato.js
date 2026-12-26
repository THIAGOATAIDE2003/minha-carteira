/* Aporte · js/carteira-extrato.js — continuação de carteira.js (mesmo escopo global): Extrato (lançamentos), aviso do topo, Câmbio, acertar renda fixa pelo saldo do banco e atalhos da carteira vazia. Separado em 12/2026 para cada arquivo ficar pequeno. */
var TRF='all',GOPEN={};
document.addEventListener('toggle',function(e){var d=e.target;if(d&&d.dataset&&d.dataset.g){GOPEN[d.dataset.g]=d.open;if(d.open&&d.querySelector('.trlz'))renderTrades()}},true);/* mês do Extrato aberto pela 1ª vez: monta as linhas agora */
function trKind(t){return t.side==='div'?'div':(t.side==='rf'||t.side==='rfout')?'rf':t.side==='buy'?'buy':t.side==='sell'?'sell':'out'}
/* 1.161.0: Extrato novo. Resumo do mês no topo (#exmes, setas ‹ › mudam o mês, EXM), filtros numa linha que rola, lançamentos agrupados por dia,
   cada um num cartão com ícone e cor do tipo; Editar/Excluir só aparecem ao tocar no lançamento (<details class="exr">, aberto guardado em EXOP). */
var EXM=null,EXOP={},EXK={buy:['buy','↓','Compra'],sell:['sell','↑','Venda'],div:['div','$','Provento'],rf:['rf','🏦','Aplicação'],rfout:['rfo','🏦','Resgate'],out:['out','↑','Retirada']};
function exVal(t){return t.qty*ePx(t)*(t.market==='US'?t.fx:1)}
function exMesNome(m){var s=MESL[+m.slice(5)-1];return s.charAt(0).toUpperCase()+s.slice(1)+' de '+m.slice(0,4)}
function exMesAdd(m,n){var y=+m.slice(0,4),k=+m.slice(5)-1+n;y+=Math.floor(k/12);k=((k%12)+12)%12;return y+'-'+(k<9?'0':'')+(k+1)}
function renderExMes(){
  var el=$('exmes');if(!el)return;if(!S.trades.length){el.hidden=true;return}
  var ms=S.trades.map(function(t){return t.date.slice(0,7)}).sort(),lo=ms[0],hi=today().slice(0,7);if(ms[ms.length-1]>hi)hi=ms[ms.length-1];
  if(!EXM||EXM>hi||EXM<lo)EXM=ms[ms.length-1];
  var mt=S.trades.filter(function(t){return t.date.slice(0,7)===EXM}),sm=function(ks){return mt.reduce(function(a,t){return a+(ks.indexOf(t.side)>-1?exVal(t):0)},0)};
  var tile=function(k,l,v,big){return '<div class="exti ext-'+k+(big?' exbig':'')+'"><small>'+l+'</small><b class="num">'+brl.format(v)+'</b></div>'};
  setHtml(el,'<div class="exhd"><span class="exic">📒</span><b>'+exMesNome(EXM)+'</b><span class="exnav"><button type="button" data-exm="-1" aria-label="Mês anterior"'+(EXM<=lo?' disabled':'')+'>‹</button><button type="button" data-exm="1" aria-label="Próximo mês"'+(EXM>=hi?' disabled':'')+'>›</button></span></div>'+
    '<div class="exts">'+tile('buy','Investiu',sm(['buy','rf']),1)+tile('sell','Vendeu',sm(['sell','rfout']))+tile('div','Proventos',sm(['div']))+'</div>'+
    '<small class="muted exqt">'+(mt.length?mt.length+(mt.length>1?' lançamentos no mês':' lançamento no mês'):'Nenhum lançamento no mês')+'</small>');
}
function renderTrades(){
  var el=$('trades');renderExMes();
  if(!S.trades.length){setHtml(el,'<p class="muted">Nada lançado ainda.</p>');return}
  var rep=provPendHtml()+divDupHtml();
  var fs=[['all','Tudo'],['buy','Compras'],['sell','Vendas'],['div','Proventos'],['rf','Renda fixa']];
  var h=rep+'<div class="yrs exch">'+fs.map(function(f){return '<button type="button" data-trf="'+f[0]+'" aria-pressed="'+(TRF===f[0])+'">'+f[1]+'</button>'}).join('')+'</div>';
  var q=($('tr-q').value||'').trim().toUpperCase();
  var ts=S.trades.filter(function(t){return (TRF==='all'||trKind(t)===TRF)&&(!q||String(t.ticker).toUpperCase().indexOf(q)>-1||String(t.note||'').toUpperCase().indexOf(q)>-1)}).sort(function(a,b){return a.date<b.date?1:a.date>b.date?-1:(a.id<b.id?1:-1)});
  if(!ts.length)h+='<p class="muted" style="margin-top:14px">'+(q?'Nada encontrado para "'+esc(q)+'".':'Nenhum lançamento desse tipo.')+'</p>';
  else if(q){var sb=0,ss=0,sd=0;ts.forEach(function(t){var v=exVal(t);if(t.side==='buy'||t.side==='rf')sb+=v;else if(t.side==='sell'||t.side==='rfout')ss+=v;else if(t.side==='div')sd+=v});
    h+='<p class="det" style="margin:12px 0 0">'+ts.length+(ts.length>1?' lançamentos':' lançamento')+(sb?' · comprou '+brl.format(sb):'')+(ss?' · vendeu '+brl.format(ss):'')+(sd?' · proventos '+brl.format(sd):'')+'</p>'}
  var cm='',cd='',CMO=true,nowm=today().slice(0,7),mcnt={},DW=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];ts.forEach(function(t){var m=t.date.slice(0,7);mcnt[m]=(mcnt[m]||0)+1});
  var first=ts.length?ts[0].date.slice(0,7):'';
  ts.forEach(function(t){
    var m=t.date.slice(0,7);if(m!==cm){if(cm)h+='</details>';cm=m;cd='';var gk='m'+m,op=q||(GOPEN[gk]!=null?GOPEN[gk]:(m===nowm||m===first));
      h+='<details class="mbox" data-g="'+gk+'"'+(op?' open':'')+'><summary>'+exMesNome(m)+'<span class="mc">'+mcnt[m]+(mcnt[m]>1?' lançamentos':' lançamento')+'</span></summary>'+(op?'':'<div class="trlz"></div>');CMO=op}
    if(!CMO)return;/* eficiência: mês fechado não monta as linhas (com anos de lançamentos eram milhares); monta ao abrir */
    if(t.date!==cd){cd=t.date;h+='<div class="exdia">'+fmtDate(t.date).slice(0,5)+' · '+DW[new Date(t.date+'T12:00:00').getDay()]+'</div>'}
    var us=t.market==='US',cur=us?usd:brl,tot=exVal(t),k=t.side,K=EXK[k]||EXK.buy;
    var sub=k==='rf'?num(t.pct,2)+'% do CDI'+(t.isento?', isento':''):k==='div'?[us?'':PROVN[provNat(t)],t.auto?'automático'+(t.ed?', editado':''):us?cur.format(t.price)+' a R$ '+num(t.fx,4):''].filter(Boolean).join(' · '):k==='out'||k==='rfout'?'':num(t.qty)+' × '+cur.format(t.price);
    var det=[(t.auto?'automático'+(t.ed?', editado':''):''),(k==='div'&&t.bruto>0?'bruto '+cur.format(t.bruto)+', retido '+cur.format(t.irExt||0):''),(k==='rf'?num(t.pct,2)+'% do CDI'+(t.isento?', isento':'')+(t.venc?', vence '+fmtDate(t.venc):''):k==='div'||k==='out'||k==='rfout'?(us?cur.format(t.price)+' a R$ '+num(t.fx,4):''):num(t.qty)+' × '+cur.format(t.price)+(us?' a R$ '+num(t.fx,4):'')+(t.taxa?(k==='sell'?' − ':' + ')+brl.format(t.taxa)+' de taxas':''))].filter(Boolean).join(', ');
    h+='<details class="exr ek-'+K[0]+'" data-exk="'+esc(t.id)+'"'+(EXOP[t.id]?' open':'')+'><summary><i class="exi">'+K[1]+'</i><span class="exn"><b>'+esc(k==='out'?(t.note||'Dinheiro retirado'):t.ticker)+'</b><small><span class="exl">'+K[2]+'</span>'+(sub?' · '+sub:'')+'</small></span><span class="num exv">'+(k==='div'?'+':'')+brl.format(tot)+'</span></summary>'+
      '<div class="exbd">'+(det?'<p class="num">'+fmtDate(t.date)+' · '+det+'</p>':'<p class="num">'+fmtDate(t.date)+'</p>')+'<div class="exbt">'+(k==='rfout'||k==='out'?'':'<button class="exed" type="button" data-edit="'+esc(t.id)+'">Editar</button>')+'<button class="exdl" type="button" data-del="'+esc(t.id)+'">Excluir</button></div></div></details>';
  });
  if(cm)h+='</details>';
  setHtml(el,h);
}
document.addEventListener('toggle',function(e){var d=e.target;if(d&&d.dataset&&d.dataset.exk)EXOP[d.dataset.exk]=d.open},true);
document.addEventListener('click',function(e){var sm=e.target.closest&&e.target.closest('.exr>summary');if(sm){var d=sm.parentNode;EXOP[d.dataset.exk]=!d.open}},true);/* o toggle chega depois; se a tela atualizar antes, o aberto não se perde */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-exm]');if(!b)return;EXM=exMesAdd(EXM,+b.dataset.exm);renderExMes()});

function renderBanner(){var h='';try{h=evBanner()}catch(e){}setHtml($('banner'),h)}

/* 1.159.0: Câmbio novo (esboço 3): Dólar hoje (variação do dia; digitar outro valor fica atrás de "Usar outro valor"), Seus dólares (média paga e ganho com o dólar),
   Quanto custou trocar (barra referência/spread/IOF) e Suas compras (toque abre detalhe e Excluir; "+ Nova" abre o formulário #cx-box) */
var CXOV=false,CXOP={};
function renderFx(){
  var el=$('fxtab');if(!el)return;
  var T={usd:0,tot:0,nac:0,ref:0,iof:0,spread:0,okUsd:0},rows=(S.cambio||[]).map(function(c){
    var f=fxOn(c[0]),ref=f?f.rate:null,r={d:c[0],usd:c[1],taxa:c[2],nac:c[3],iof:c[4],tot:c[5],est:!!c[6],ref:ref};if(r.est)T.estTot=(T.estTot||0)+r.tot;
    T.usd+=r.usd;T.tot+=r.tot;T.nac+=r.nac;T.iof+=r.iof;
    if(ref){r.refBrl=r.usd*ref;r.spread=r.nac-r.refBrl;T.ref+=r.refBrl;T.spread+=r.spread;T.okUsd+=r.usd}
    return r});
  var ft=fxToday(),man=!!(S.fx&&S.fx.rate&&S.fx.src!=='auto'),dv=null;try{var uv=idxVal(idxDef('usd'));if(uv&&isFinite(uv.p))dv=uv.p}catch(e){}
  var col=el.closest&&el.closest('.col');if(col)col.classList.toggle('cxov',CXOV||man);
  var ic=function(k,e){return '<span class="cxic cx'+k+'">'+e+'</span>'},hd=function(k,e,t,r){return '<div class="cxhd">'+ic(k,e)+'<b>'+t+'</b>'+(r||'')+'</div>'};
  var h='<div class="panel cxc cxa">'+hd('a','💵','Dólar hoje','<button type="button" class="cxob" data-cxov="1">'+(CXOV||man?'Fechar':'Usar outro valor')+'</button>')+
    '<div class="cxbig"><span class="num">'+(ft?'R$ '+num(ft.rate,4):'—')+'</span>'+(dv!=null&&!man?'<span class="cxpl '+(Math.abs(dv)<0.005?'z':dv>0?'g':'l')+' num">'+(Math.abs(dv)<0.005?'0,00%':(dv>0?'+':'−')+pf.format(Math.abs(dv))+'% '+(dv>0?'▲':'▼'))+'</span>':'')+'</div>'+
    '<small class="muted">'+(man?'digitado por você (apague para usar o automático)':ft&&ft.at?'automático · atualizado '+new Date(ft.at).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'automático')+'</small></div>';
  if(!rows.length){setHtml(el,h+'<div class="panel"><p class="muted" style="margin:0">Nenhuma compra de dólar registrada.</p><button type="button" class="cxnova" data-cxnova="1" style="margin-top:12px">+ Nova compra de dólar</button></div>');return}
  var hoje=ft?ft.rate:null,med=T.tot/T.usd,vale=hoje?T.usd*hoje:null,gan=hoje?vale-T.tot:null,cost=T.spread+T.iof;
  h+='<div class="panel cxc cxb">'+hd('b','🌎','Seus dólares')+'<div class="cxusd"><b class="num">'+usd.format(T.usd)+'</b>'+(vale!=null?'<span class="muted">= '+brl.format(vale)+' hoje</span>':'')+'</div>'+
    '<div class="cxkp"><div><small class="muted">Média que você pagou</small><b class="num">R$ '+num(med,4)+'</b><small class="muted">com spread e IOF</small></div>'+
    (gan!=null?'<div class="'+(gan>=0?'g':'l')+'"><small class="muted">Ganho com o dólar '+bal('Quanto os dólares que você comprou valem hoje a mais (ou a menos) do que você pagou por eles, já contando spread e IOF: dólares × dólar de hoje − o que saiu do bolso. É só o efeito do dólar, sem a variação das ações.')+'</small><b class="num '+cls(gan)+'">'+sgn(gan)+'</b><small class="'+cls(gan)+'">'+pct(hoje/med-1)+' sobre a média</small></div>':'')+'</div></div>';
  var w=function(v){return (T.tot?v/T.tot*100:0).toFixed(2)+'%'};
  h+='<div class="panel cxc cxd">'+hd('d','🧾','Quanto custou trocar','<b class="num cxct">'+brl.format(cost)+'</b>')+'<small class="muted">'+pf.format(T.ref?cost/T.ref*100:0)+'% a mais que o dólar de referência '+bal('Quanto você pagou a mais do que o dólar de referência custaria, somando todas as compras: spread do Inter (estimado) + IOF (exato, do comprovante).')+'</small>'+
    '<div class="cxbar"><i class="r" style="width:'+w(T.ref)+'"></i><i class="s" style="width:'+w(T.spread)+'"></i><i class="o" style="width:'+w(T.iof)+'"></i></div>'+
    '<div class="cxlin"><div><span><i class="r"></i>Dólar de referência</span><b class="num r">'+brl.format(T.ref)+'</b></div><div><span><i class="s"></i>Spread do Inter <small class="muted">estimado</small></span><b class="num s">'+brl.format(T.spread)+'</b></div>'+
    '<div><span><i class="o"></i>IOF 1,1% <small class="muted">exato</small></span><b class="num o">'+brl.format(T.iof)+'</b></div><div class="t"><span>Saiu do seu bolso</span><b class="num">'+brl.format(T.tot)+'</b></div></div></div>';
  var buys=0,dvu=0;S.trades.forEach(function(t){if(t.market==='US'){if(t.side==='div'){dvu+=t.price;return}var c=t.qty*t.price;buys+=t.side==='buy'?c:-c}});
  if(T.estTot)h+='<p class="note cxsec">Duas compras de dólar de 05/06 ('+usd.format(461)+') estão no extrato do Inter Global, mas sem comprovante. Usei a taxa do comprovante de US$ 1 do mesmo dia, então esses '+brl.format(T.estTot)+' são estimados. Se mandar o comprovante, eu troco pelo valor exato.</p>';
  if(buys-T.usd-dvu>5)h+='<p class="note cxsec">Suas compras nos EUA somam '+usd.format(buys)+(dvu>0.005?' ('+usd.format(dvu)+' vieram de dividendos)':'')+', mas os comprovantes somam '+usd.format(T.usd)+'. Faltam cerca de '+usd.format(buys-T.usd-dvu)+' sem comprovante (esses dólares usam o dólar de mercado do dia).</p>';
  var cores=['c1','c4','c6','c2','c3'];
  h+='<div class="panel cxc cxe">'+hd('e','🧾','Suas compras de dólar','<button type="button" class="cxnova" data-cxnova="1">+ Nova</button>');
  rows.slice().reverse().forEach(function(r,i){var sp=r.ref?r.taxa/r.ref-1:null;
    var ck=r.d+'|'+r.usd;h+='<details class="cxr" data-cxk="'+esc(ck)+'"'+(CXOP[ck]?' open':'')+(i>=5&&!CXALL?' hidden':'')+' style="--k:var(--'+cores[i%cores.length]+')"><summary><span class="cxdt"><b>'+r.d.slice(8,10)+'/'+r.d.slice(5,7)+'</b><small>'+r.d.slice(0,4)+'</small></span>'+
      '<span class="cxmd"><b class="num">'+usd.format(r.usd)+'</b><small class="muted">a R$ '+num(r.taxa,4)+(r.est?' · estimado':'')+'</small>'+(sp!=null?'<small class="cxsp num">'+pct(sp)+' acima</small>':'')+'</span>'+
      '<span class="cxvl num"><b>'+brl.format(r.tot)+'</b><small class="muted">custo '+brl.format((r.spread||0)+r.iof)+'</small></span></summary>'+
      '<div class="cxdet small"><span>Inter cobrou '+num(r.taxa,4)+(r.ref?' · referência '+num(r.ref,4):'')+'</span><span>'+(r.ref?'Spread <b class="num loss">'+brl.format(r.spread)+'</b> · ':'')+'IOF <b class="num loss">'+brl.format(r.iof)+'</b></span><button class="link" type="button" data-camdel="'+esc(r.d+'|'+r.usd)+'">Excluir</button></div></details>'});
  if(rows.length>5)h+='<button type="button" class="cxall" data-cxall="1">'+(CXALL?'Mostrar só as 5 últimas':'Ver todas ('+rows.length+') ›')+'</button>';
  h+='</div>';
  h+='<details class="panel" style="margin-top:16px"><summary>Como esses números são calculados</summary><div class="small" style="margin-top:10px;display:flex;flex-direction:column;gap:8px">'+
    '<p>Cada comprovante do Inter traz o valor em dólar, a taxa cambial cobrada, o valor em reais e o IOF.</p>'+
    '<p><b>IOF</b> é exato, vem direto do comprovante.</p>'+
    '<p><b>Spread</b> = (taxa cobrada pelo Inter − dólar de referência do dia) × dólares comprados. O dólar de referência é o fechamento diário do mercado. Como o Inter cota durante o dia, o spread é uma estimativa, pode variar um pouco para mais ou para menos.</p>'+
    '<p><b>Total</b> = dólar de referência + spread + IOF, e bate com o valor debitado na sua conta.</p>'+
    '<p><b>Ganho com o dólar</b> = dólares comprados × dólar de hoje − total que saiu do bolso.</p></div></details>';
  setHtml(el,h);
}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-cxov],[data-cxnova]');if(!b)return;
  if(b.hasAttribute('data-cxov')){CXOV=!CXOV;renderFx();if(CXOV){var i=$('c-fx');if(i)i.focus()}return}
  var x=$('cx-box');if(!x)return;var c=x.closest('.col');if(c)c.classList.add('cxnv');x.open=true;try{x.scrollIntoView({block:'start',behavior:'smooth'})}catch(y){}var d=$('cx-date');if(d)setTimeout(function(){try{d.focus()}catch(z){}},250)});

var RFAOK=null;
/* Acertar pelo saldo do banco: acha o % do CDI que faz o líquido de hoje bater com o saldo que o banco mostra (busca binária de 1% a 300%) e grava como edição da aplicação */
function rfAcerta(id){var t=S.trades.filter(function(x){return x.id===id})[0],inp=$('rfa-'+id),m=$('rfam-'+id);if(!t||!inp)return;var v=parseNum(inp.value);
  var liq=function(p){var u={},k;for(k in t)u[k]=t[k];u.pct=p;return rfCalc(u,null).liq};
  if(!(v>0)){RFAOK={id:id,err:1,msg:'Digite o saldo, por exemplo 10.009,33.'};m.className='small err';m.textContent=RFAOK.msg;return}
  if(v<=t.price){RFAOK={id:id,err:1,msg:'O saldo precisa ser maior que o valor aplicado ('+brl.format(t.price)+').'};m.className='small err';m.textContent=RFAOK.msg;return}
  var lo=1,hi=300;if(liq(hi)<v||liq(lo)>v){RFAOK={id:id,err:1,msg:'Esse saldo não bate com nenhuma taxa entre 1% e 300% do CDI. Confira o valor.'};m.className='small err';m.textContent=RFAOK.msg;return}
  for(var i=0;i<60;i++){var md=(lo+hi)/2;if(liq(md)<v)lo=md;else hi=md}
  var p=Math.round((lo+hi)/2*100)/100,nt={},k;for(k in t)nt[k]=t[k];nt.id=Date.now().toString(36)+Math.random().toString(36).slice(2,5);nt.pct=p;
  S.trades=S.trades.filter(function(x){return x.id!==id});nt.mt=Date.now();S.pend.push(opDel(t));S.trades.push(nt);S.pend.push({t:'add',tr:nt});RFAOK={id:nt.id,msg:'Pronto: a taxa passou de '+num(t.pct,2)+'% para '+num(p,2)+'% do CDI. O líquido de hoje agora bate com o banco.'};save();render();ghSync();
}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-rfacerta]');if(b)rfAcerta(b.getAttribute('data-rfacerta'))});
/* saldo único do lugar: um só % do CDI para as aplicações abertas de mesmo nome, até o líquido somado bater com o banco */
function rfAcertaGrupo(id){var t0=S.trades.filter(function(x){return x.id===id})[0],inp=$('rfg-'+id),m=$('rfgm-'+id);if(!t0||!inp)return;
  var k=rfKey(t0.ticker),v=parseNum(inp.value),l=S.trades.filter(function(x){return x.side==='rf'&&rfKey(x.ticker)===k&&!S.trades.some(function(y){return y.side==='rfout'&&y.ref===x.id})}),ap=0;
  l.forEach(function(t){ap+=t.price});
  var liq=function(p){return l.reduce(function(s,t){var u={},q;for(q in t)u[q]=t[q];u.pct=p;return s+rfCalc(u,null).liq},0)};
  var erro=function(msg){RFAOK={g:k,err:1,msg:msg};m.className='small err';m.textContent=msg};
  if(!(v>0))return erro('Digite o saldo, por exemplo 14.076,28.');
  if(v<=ap)return erro('O saldo precisa ser maior que o total aplicado ('+brl.format(ap)+').');
  var lo=1,hi=300;if(liq(hi)<v||liq(lo)>v)return erro('Esse saldo não bate com nenhuma taxa entre 1% e 300% do CDI. Confira o valor.');
  for(var i=0;i<60;i++){var md=(lo+hi)/2;if(liq(md)<v)lo=md;else hi=md}
  var p=Math.round((lo+hi)/2*100)/100;
  l.forEach(function(t,i){var nt={},q;for(q in t)nt[q]=t[q];nt.id=Date.now().toString(36)+i+Math.random().toString(36).slice(2,5);nt.pct=p;
    S.trades=S.trades.filter(function(x){return x.id!==t.id});nt.mt=Date.now();S.pend.push(opDel(t));S.trades.push(nt);S.pend.push({t:'add',tr:nt})});
  RFAOK={g:k,msg:'Pronto: agora tudo rende '+num(p,2)+'% do CDI e o líquido somado bate com o banco.'};save();render();ghSync();
}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-rfgrupo]');if(b)rfAcertaGrupo(b.getAttribute('data-rfgrupo'))});
document.addEventListener('toggle',function(e){var d=e.target,k=d&&d.getAttribute&&d.getAttribute('data-rfver');if(k!=null){if(d.open)RFVER[k]=1;else delete RFVER[k]}},true);

document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-cxall]');if(!b)return;CXALL=!CXALL;render()});
/* carteira vazia: "Lançar uma compra" leva ao Extrato com o formulário já aberto */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-novo]');if(!b)return;CARV='ext';try{vlHash('extrato')}catch(x){}showTab('extrato');
  var nb=$('newbox');if(nb){nb.open=true;setTimeout(function(){try{nb.scrollIntoView({block:'start'});var i=nb.querySelector('input,select');if(i)i.focus({preventScroll:true})}catch(x){}},60)}});

document.addEventListener('toggle',function(e){var d=e.target;if(!d||!d.getAttribute)return;var k=d.getAttribute('data-cxk');if(k!=null){if(d.open)CXOP[k]=1;else delete CXOP[k];return}if(d.id==='cx-box'&&!d.open){var c=d.closest('.col');if(c)c.classList.remove('cxnv')}},true);
