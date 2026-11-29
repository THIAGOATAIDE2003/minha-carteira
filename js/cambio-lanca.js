/* Aporte · js/cambio-lanca.js — lançar e excluir compra de dólar direto no app (Mais > Câmbio).
   Linha de S.cambio = [data, US$, taxa cobrada, R$ do dólar (sem IOF), IOF, total debitado]. Sincroniza por ops {t:'cam'} / {t:'camdel'}. */
function camKey(c){return c[0]+'|'+c[1]}
function applyCam(list,ops){
  var out=(list||[]).slice();
  (ops||[]).forEach(function(o){
    if(o.t==='cam'&&o.c&&!out.some(function(x){return camKey(x)===camKey(o.c)}))out.push(o.c);
    else if(o.t==='camdel')out=out.filter(function(x){return camKey(x)!==o.k});
  });
  out.sort(function(a,b){return a[0]<b[0]?-1:a[0]>b[0]?1:0});
  return out;
}
function camAdd(date,usdv,tot,iof){
  var m=function(t,k){return {ok:false,msg:t,k:k}};
  if(!date)return m('Escolha a data da compra.');
  if(date>today())return m('A data não pode ser no futuro.');
  if(!(usdv>0))return m('Digite quantos dólares você comprou.');
  if(!(tot>0))return m('Digite quantos reais saíram da conta.');
  if(isNaN(iof))iof=tot-tot/1.011;
  if(iof<0||iof>=tot)return m('O IOF está estranho. Deixe em branco para o app calcular (1,1%).');
  var nac=Math.round((tot-iof)*100)/100,row=[date,usdv,nac/usdv,nac,Math.round(iof*100)/100,tot];
  if((S.cambio||[]).some(function(x){return camKey(x)===camKey(row)}))return m('Essa compra já está na lista.');
  S.cambio=applyCam(S.cambio,[{t:'cam',c:row}]);S.pend.push({t:'cam',c:row});save();render();ghSync();
  return {ok:true,row:row};
}
function camDel(k){S.cambio=applyCam(S.cambio,[{t:'camdel',k:k}]);S.pend.push({t:'camdel',k:k});save();render();ghSync()}
function camPrev(){
  var el=$('cx-prev'),f=$('cx-form');if(!el||!f)return;
  var u=parseNum($('cx-usd').value),t=parseNum($('cx-tot').value),i=parseNum($('cx-iof').value);
  if(!(u>0)||!(t>0)){el.textContent='';return}
  if(isNaN(i))i=t-t/1.011;
  if(i<0||i>=t){el.textContent='';return}
  el.textContent='Taxa cobrada: R$ '+num((t-i)/u,4)+' por dólar · IOF R$ '+num(i,2);
}
document.addEventListener('input',function(e){if(e.target&&/^cx-/.test(e.target.id||''))camPrev()});
document.addEventListener('submit',function(e){
  if(!e.target||e.target.id!=='cx-form')return;
  e.preventDefault();
  var r=camAdd($('cx-date').value,parseNum($('cx-usd').value),parseNum($('cx-tot').value),parseNum($('cx-iof').value)),m=$('cx-msg');
  if(!r.ok){m.className='msg loss';m.textContent=r.msg;return}
  e.target.reset();$('cx-date').value=today();camPrev();m.className='msg gain';m.textContent='Compra lançada.';
});
document.addEventListener('click',function(e){
  var t=e.target&&e.target.closest?e.target.closest('[data-camdel]'):null;if(!t)return;
  if(t.dataset.arm){camDel(t.dataset.camdel)}
  else{t.dataset.arm='1';t.textContent='Confirmar exclusão?';setTimeout(function(){if(t.isConnected){delete t.dataset.arm;t.textContent='Excluir'}},3000)}
});
if($('cx-date'))$('cx-date').value=today();
