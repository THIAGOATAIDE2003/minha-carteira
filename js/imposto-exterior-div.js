/* Aporte · js/imposto-exterior-div.js — Imposto › Exterior: dividendo estimado × confirmado e possível duplicidade.
   Nada é apagado dos lançamentos. Só conta uma vez sozinho quando é o MESMO pagamento: mesmo ativo, mesma data, mesmo valor e um deles é o automático ainda sem confirmar.
   Parecidos (até 7 dias e valor próximo) entram os dois e a tela pergunta. A sua resposta fica em S.irx.mesmo / S.irx.dif (vai para a nuvem). */
function divDup(a,b){if(a.ticker!==b.ticker||Math.abs(dayDiff(a.date,b.date))>7)return false;
  if(a.pr>0&&b.pr>0&&Math.abs(a.pr-b.pr)>0.02*Math.max(a.pr,b.pr))return false;/* valor por ação diferente = outro pagamento */
  var vs=function(t){return [t.price,t.bruto,t.price/0.7].filter(function(x){return x>0})},va=vs(a),vb=vs(b);
  return va.some(function(x){return vb.some(function(y){return Math.abs(x-y)<=Math.max(0.02,0.15*Math.max(x,y))})})}
/* dividendo automático (auto:1) é só uma ESTIMATIVA (valor por ação × suas cotas, 30% retido); vira comprovado quando você confirma (conf:1) com o informe do Inter */
function divEst(t){return !!t.auto&&!t.conf}
function divIgual(a,b){var p=function(x,y){return x>0&&y>0&&Math.abs(x-y)<=0.02};return a.date===b.date&&(divEst(a)||divEst(b))&&(p(a.price,b.price)||p(a.bruto,b.bruto))}
function divKey(a,b){return [a.id,b.id].sort().join('+')}
function divUnicos(list){var X=S.irx||{},dif=X.dif||[],mesmo=X.mesmo||[],kept=[],dups=[],poss=[];
  list.slice().sort(function(a,b){return a.date!==b.date?(a.date<b.date?-1:1):String(a.id)<String(b.id)?-1:1}).forEach(function(t){var j=-1,talvez=[];
    kept.forEach(function(k,i){if(j>=0||!divDup(k,t))return;var key=divKey(k,t);if(dif.indexOf(key)>=0)return;if(mesmo.indexOf(key)>=0||divIgual(k,t))j=i;else talvez.push({k:key,a:k,b:t})});
    if(j<0){kept.push(t);poss=poss.concat(talvez);return}var k=kept[j];dups.push({k:divKey(k,t),t:t.ticker+' '+fmtDate(t.date)+(k.date!==t.date?' ≈ '+fmtDate(k.date):''),m:mesmo.indexOf(divKey(k,t))>=0});if(divEst(k)&&!divEst(t))kept[j]=t});
  return {kept:kept,dups:dups,poss:poss}}
function divDupHtml(D){var h='',um=function(t){return fmtDate(t.date)+' · '+usd.format(t.price)+' líquido'+(divEst(t)?' (estimado)':'')},bt=function(a,k,l){return '<button type="button" class="link" data-ird="'+a+':'+esc(k)+'">'+l+'</button>'};
  D.poss.forEach(function(p){h+='<p class="warn">Possível dividendo repetido de '+esc(p.a.ticker)+': '+esc(um(p.a))+' e '+esc(um(p.b))+'. Os dois estão na conta até você responder. '+bt('mesmo',p.k,'É o mesmo: contar um')+' · '+bt('dif',p.k,'São dois diferentes')+'</p>'});
  if(D.dups.length)h+='<p class="note">Contado uma vez só: '+D.dups.map(function(d){return esc(d.t)+(d.m?' '+bt('desfaz',d.k,'desfazer'):'')}).join('; ')+'.</p>';
  return h}
function divResp(x){var i=x.indexOf(':'),a=x.slice(0,i),k=x.slice(i+1),X=irxS();X.dif=(X.dif||[]).filter(function(v){return v!==k});X.mesmo=(X.mesmo||[]).filter(function(v){return v!==k});
  if(a==='dif')X.dif.push(k);else if(a==='mesmo')X.mesmo.push(k);S.pend.push({t:'cfg',k:'irx',v:S.irx});save();ghSync();render()}
/* rascunho do formulário de confirmação (a tela é redesenhada de tempos em tempos, então o que você digita fica guardado aqui) */
var DVC={id:'',b:'',r:''};
function dvForm(x){if(DVC.id!==x.id)return '<br><button type="button" class="link" data-dvo="'+esc(x.id)+'">Conferir e confirmar</button>';
  return '<div class="dvc"><label class="small">Bruto (US$)<input data-dvf="b" inputmode="decimal" value="'+esc(DVC.b)+'"></label><label class="small">Retido nos EUA (US$)<input data-dvf="r" inputmode="decimal" value="'+esc(DVC.r)+'"></label><button type="button" class="ata1" data-dvc="'+esc(x.id)+'">Confirmar com o informe</button> <button type="button" class="link" data-dvo="">Cancelar</button></div>'}
/* confirmar: o lançamento é o MESMO (mesmo id, sem criar outro); passa a valer como comprovado (conf:1). Se os valores mudaram, o líquido do dividendo acompanha. */
function dvConfirm(id){var t=S.trades.filter(function(x){return x.id===id})[0],b=parseNum(DVC.b),r=parseNum(DVC.r);if(!t||!(b>0)||!(r>=0)||r>=b)return false;
  var liq=Math.round((b-r)*100)/100;t.conf=1;t.bruto=b;t.irExt=r;if(Math.abs(liq-t.price)>0.004)t.price=liq;S.pend.push({t:'del',id:id});S.pend.push({t:'add',tr:t});DVC.id='';save();ghSync();return true}
