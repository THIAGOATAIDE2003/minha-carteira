/* 1.160.0: Novo lançamento com botões. Os campos de verdade continuam (f-side, f-market, f-date, f-taxa...) e o envio é o mesmo de tela.js;
   estes botões só preenchem esses campos. nlSync() roda no fim de syncForm(). Tipo (Compra/Venda/Provento/Renda fixa), Onde (Brasil/Exterior ou
   Aplicação/Resgate), atalhos dos seus ativos, Hoje/Ontem/Outro dia, taxas recolhidas e um resumo (total, preço médio antes → depois, resultado da venda). */
var NLTX=false,NLOD=false,NLAP='';
function nlDia(n){var d=new Date(today()+'T12:00:00');d.setDate(d.getDate()-n);var p=function(x){return (x<10?'0':'')+x};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
function nlPx(tk){if(!tk)return null;var v=null;try{v=livePx(tk)}catch(e){}if(v&&typeof v==='object')v=v.p;if(!(v>0)){var q=S.quotes[tk];v=q&&q.price}return typeof v==='number'&&v>0?v:null}
function nlHeld(mk){try{return compute().held.map(function(x){return x.p}).filter(function(p){return p.market===mk&&p.qty>0})}catch(e){return []}}
function nlPos(tk,mk){return nlHeld(mk).filter(function(p){return p.ticker===tk})[0]||null}
/* preço de hoje no campo, só para compra/venda com data de hoje, e só se o campo está vazio ou foi o app que preencheu */
function nlAuto(){
  var mk=$('f-market').value,sd=$('f-side').value,f=$('f-price');if(mk==='RF'||(sd!=='buy'&&sd!=='sell'))return;
  if(f.value&&f.value!==NLAP)return;
  var px=$('f-date').value===today()?nlPx($('f-ticker').value.trim().toUpperCase()):null;
  if(px){NLAP=String(Math.round(px*100)/100).replace('.',',');f.value=NLAP}else if(NLAP&&f.value===NLAP){f.value='';NLAP=''}
}
function nlRes(){
  var el=$('nl-res');if(!el)return;
  var mk=$('f-market').value,sd=$('f-side').value,rf=mk==='RF',us=mk==='US',cur=us?usd:brl,L=[];
  var q=parseNum($('f-qty').value),pr=parseNum($('f-price').value),tx=us?0:(parseNum($('f-taxa').value)||0),fx=parseNum($('f-fx').value),tk=$('f-ticker').value.trim().toUpperCase();
  var un=function(n){return '<b>'+num(n)+'</b> '+(!us&&isFII(tk)?(n===1?'cota':'cotas'):(n===1?'ação':'ações'))};
  if(rf){if(sd==='buy'&&pr>0){L.push(['Valor aplicado',brl.format(pr),1]);var pc=parseNum($('f-pct').value);if(pc>0)L.push(['Rende',num(pc,2)+'% do CDI'])}}
  else if(sd==='div'){if(pr>0){L.push(['Você recebe',cur.format(pr),1]);if(us&&fx>0)L.push(['Em reais',brl.format(pr*fx)])}}
  else if((sd==='buy'||sd==='sell')&&q>0&&pr>0){
    var tot=q*pr,P=EDIT?null:nlPos(tk,mk);
    if(sd==='buy'){L.push(['Total da compra',cur.format(tot+tx),1]);if(us&&fx>0)L.push(['Em reais',brl.format(tot*fx)]);
      if(P)L.push(['Preço médio',cur.format(P.cN/P.qty)+' → <b>'+cur.format((P.cN+tot)/(P.qty+q))+'</b>']);
      if(!EDIT)L.push(['Você fica com',un((P?P.qty:0)+q)])}
    else{L.push(['Total da venda',cur.format(tot-tx),1]);
      if(P){var r=q*(pr-P.cN/P.qty)-tx;L.push(['Resultado da venda','<b class="'+cls(r)+'">'+sg0(r)+cur.format(Math.abs(r))+'</b>']);
        L.push(P.qty-q<0?['Atenção','você só tem '+un(P.qty)]:['Você fica com',un(P.qty-q)])}
      else if(!EDIT&&tk)L.push(['Atenção','você não tem '+esc(tk)+' na carteira'])}
  }
  el.hidden=!L.length;
  setHtml(el,L.map(function(l){return '<div class="nlrr'+(l[2]?' nlr1':'')+'"><span>'+l[0]+'</span><span class="num">'+(l[2]?'<b>'+l[1]+'</b>':l[1])+'</span></div>'}).join(''));
}
function nlSync(){
  var bx=$('newbox');if(!bx||!$('nl-onde'))return;
  var mk=$('f-market').value,sd=$('f-side').value,rf=mk==='RF',ty=rf?'rf':sd,dv=sd==='div'||sd==='out'||rf,us=!rf&&mk==='US';
  ['buy','sell','div','rf','out'].forEach(function(k){bx.classList.toggle('nl-'+k,ty===k)});
  [].forEach.call(bx.querySelectorAll('[data-nlt]'),function(b){b.setAttribute('aria-pressed',String(b.dataset.nlt===ty))});
  $('nl-ondeq').textContent=rf?'Aplicar ou resgatar':'Onde';
  var og=rf?[['buy','Aplicação'],['sell','Resgate']]:[['BR','🇧🇷 Brasil'],['US','🌎 Exterior']],oc=rf?sd:mk;
  setHtml($('nl-onde'),og.map(function(o){return '<button type="button" data-nlo="'+o[0]+'" aria-pressed="'+(o[0]===oc)+'">'+o[1]+'</button>'}).join(''));
  /* data */
  var d=$('f-date').value,w=NLOD?'x':d===today()?'h':d===nlDia(1)?'o':'x';
  [].forEach.call(bx.querySelectorAll('[data-nld]'),function(b){b.setAttribute('aria-pressed',String(b.dataset.nld===w))});
  $('w-date').hidden=w!=='x';
  /* taxas recolhidas */
  var tv=!!$('f-taxa').value;$('nl-tx').hidden=dv||us||NLTX||tv;if(!(dv||us))$('w-taxa').hidden=!(NLTX||tv);
  /* atalhos dos seus ativos */
  var ch=$('nl-ch'),tk=$('f-ticker').value.trim().toUpperCase(),H=(rf||sd==='out')?[]:nlHeld(mk),px=rf?null:nlPx(tk);
  ch.hidden=!H.length&&!px;
  setHtml(ch,(px&&(sd==='buy'||sd==='sell')?'<small class="nlpx">Hoje '+(us?usd:brl).format(px)+'</small>':'')+H.slice(0,12).map(function(p){return '<button type="button" data-nlk="'+esc(p.ticker)+'" aria-pressed="'+(p.ticker===tk)+'">'+esc(p.ticker)+'</button>'}).join(''));
  if(!EDIT)$('f-submit').textContent='Lançar '+({buy:'compra',sell:'venda',div:'provento',out:'retirada',rf:sd==='sell'?'resgate':'aplicação'}[ty]||'');
  nlRes();
}
$('addform').addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('button');if(!b)return;var D=b.dataset;
  if(D.nlt){if((D.nlt==='rf')!==($('f-market').value==='RF'))$('f-ticker').value='';if(D.nlt==='rf'){$('f-market').value='RF';$('f-side').value='buy';$('f-price').value=''}else{if($('f-market').value==='RF')$('f-market').value='BR';$('f-side').value=D.nlt}if(NLAP&&$('f-price').value===NLAP)$('f-price').value='';NLAP='';nlAuto();syncForm();return}
  if(D.nlo){if($('f-market').value==='RF'){$('f-side').value=D.nlo;$('f-price').value=''}else{if($('f-market').value!==D.nlo)$('f-ticker').value='';$('f-market').value=D.nlo;if(NLAP&&$('f-price').value===NLAP)$('f-price').value='';NLAP='';nlAuto()}syncForm();return}
  if(D.nld){NLOD=D.nld==='x';if(D.nld==='h')$('f-date').value=today();else if(D.nld==='o')$('f-date').value=nlDia(1);nlAuto();syncForm();if(NLOD)$('f-date').focus();return}
  if(D.nlk){$('f-ticker').value=D.nlk;nlAuto();syncForm();return}
  if(b.id==='nl-tx'){NLTX=true;syncForm();$('f-taxa').focus()}
});
$('addform').addEventListener('input',function(e){var i=e.target.id;if(i==='f-ticker'||i==='f-date')nlAuto();nlSync()});
$('addform').addEventListener('submit',function(){NLTX=false;NLAP='';nlSync()});
