/* Aporte · js/div-unico.js — dividendo repetido: um pagamento conta UMA vez no app todo (1.182.2).
   Quem conta está em S.trades (Carteira, Proventos, Extrato, Imposto... todos leem daí). O repetido sai de S.trades e fica guardado em S.dvx
   ({tr: o lançamento inteiro, of: id do que ficou, st: 'duvida' esperando resposta | 'mesmo'}). Nada é apagado e tudo volta se você disser que são diferentes.
   Regras: o automático ainda não confirmado é o que espera (o seu lançamento sempre fica); dois lançamentos seus parecidos contam os dois até você responder. */
function divDup(a,b){if(a.ticker!==b.ticker||a.market!==b.market||Math.abs(dayDiff(a.date,b.date))>7)return false;
  if(a.pr>0&&b.pr>0&&Math.abs(a.pr-b.pr)>0.02*Math.max(a.pr,b.pr))return false;/* valor por ação diferente = outro pagamento */
  var vs=function(t){return [t.price,t.bruto,t.price/(t.market==='US'?0.7:0.85)].filter(function(x){return x>0})},va=vs(a),vb=vs(b);/* líquido, bruto informado e bruto estimado (30% EUA, 15% JCP) */
  return va.some(function(x){return vb.some(function(y){return Math.abs(x-y)<=Math.max(0.02,0.15*Math.max(x,y))})})}
/* sem dúvida: mesmo dia, um deles é o automático sem confirmar e o valor bate (líquido ou bruto); retido diferente nos dois = dúvida */
function divIgual(a,b){var p=function(x,y){return x>0&&y>0&&Math.abs(x-y)<=0.02};if(a.irExt>0&&b.irExt>0&&!p(a.irExt,b.irExt))return false;
  return a.date===b.date&&(divEst(a)||divEst(b))&&(p(a.price,b.price)||p(a.bruto,b.bruto))}
function divKey(a,b){return [a.id,b.id].sort().join('+')}
function divLista(){return S.trades.filter(function(t){return t.side==='div'}).sort(function(a,b){var x=divEst(a)?1:0,y=divEst(b)?1:0;/* os seus e os confirmados primeiro */
  return x!==y?x-y:a.date!==b.date?(a.date<b.date?-1:1):String(a.id)<String(b.id)?-1:1})}
function divGuarda(t,of,st){var it={tr:t,of:of.id,st:st};S.trades=S.trades.filter(function(x){return x.id!==t.id});S.dvx=(S.dvx||[]).filter(function(x){return x.tr.id!==t.id}).concat([it]);
  S.pend.push({t:'del',id:t.id});S.pend.push({t:'dvx',id:t.id,v:it})}
function divVolta(it){S.dvx=S.dvx.filter(function(x){return x.tr.id!==it.tr.id});S.pend.push({t:'dvx',id:it.tr.id,v:null});
  if(!S.trades.some(function(x){return x.id===it.tr.id})){S.trades.push(it.tr);S.pend.push({t:'add',tr:it.tr})}}
/* põe tudo em ordem. Pode rodar quantas vezes quiser: sem novidade não mexe em nada. Devolve true se mudou (e já gravou no aparelho). */
function divRec(){var X=S.irx||{},dif=X.dif||[],mesmo=X.mesmo||[],n=S.pend.length;
  (S.dvx||[]).slice().forEach(function(it){var of=S.trades.filter(function(x){return x.id===it.of})[0],k=of&&divKey(of,it.tr);
    if(!of||of.ticker!==it.tr.ticker||dif.indexOf(k)>=0||(it.st!=='mesmo'&&!divDup(of,it.tr))){divVolta(it);return}/* o que ficou foi excluído ou mudou: o guardado volta a contar */
    if(S.trades.some(function(x){return x.id===it.tr.id})){S.trades=S.trades.filter(function(x){return x.id!==it.tr.id});S.pend.push({t:'del',id:it.tr.id})}});
  var kept=[];divLista().forEach(function(t){var of=null,igual=false;
    kept.forEach(function(k){var key=divKey(k,t);if(igual||dif.indexOf(key)>=0)return;
      if(mesmo.indexOf(key)>=0||(divDup(k,t)&&divIgual(k,t))){of=k;igual=true}else if(!of&&divEst(t)&&divDup(k,t))of=k});
    if(of)divGuarda(t,of,igual?'mesmo':'duvida');else kept.push(t)});
  if(S.pend.length===n)return false;save();return true}
function divTem(id){return S.trades.some(function(t){return t.id===id})||(S.dvx||[]).some(function(x){return x.tr.id===id})}
/* proventos achados pela busca automática */
function divEntra(add,fm){add.forEach(function(t){S.trades.push(t);S.pend.push({t:'add',tr:t})});divRec();save();ghSync();
  var ok=add.filter(function(t){return S.trades.some(function(x){return x.id===t.id})}),duv=add.filter(function(t){return (S.dvx||[]).some(function(x){return x.tr.id===t.id&&x.st==='duvida'})});
  if(!ok.length&&!duv.length)return;$('status').className='msg muted';
  $('status').textContent=(ok.length?'Caiu provento: '+ok.map(function(t){return t.ticker+' '+fm.format(t.price)}).join(', ')+'. Já lancei na carteira. ':'')+(duv.length?'Há provento parecido com um lançamento seu: confira no Extrato.':'')}
/* dois que contam hoje e parecem o mesmo (só acontece entre lançamentos seus ou confirmados) */
function divPoss(){var X=S.irx||{},dif=X.dif||[],kept=[],poss=[];divLista().forEach(function(t){kept.forEach(function(k){var key=divKey(k,t);if(dif.indexOf(key)<0&&divDup(k,t))poss.push({k:key,a:k,b:t})});kept.push(t)});return poss}
function divDupHtml(){var h='',m=function(t,v){return (t.market==='US'?usd:brl).format(v)},um=function(t){return fmtDate(t.date)+' · '+m(t,t.price)+(divEst(t)?' (automático, estimado)':'')},
    bt=function(a,k,l){return '<button type="button" class="link" data-ird="'+a+':'+esc(k)+'">'+l+'</button>'},ok=[];
  (S.dvx||[]).forEach(function(it){var of=S.trades.filter(function(x){return x.id===it.of})[0];if(!of)return;var k=divKey(of,it.tr);
    if(it.st==='mesmo'){ok.push(esc(it.tr.ticker+' '+fmtDate(it.tr.date))+' '+bt('dif',k,'desfazer'));return}
    h+='<p class="warn">Possível dividendo repetido de '+esc(of.ticker)+': '+esc(um(it.tr))+' parece o mesmo que '+esc(um(of))+'. Só o de '+esc(m(of,of.price))+' está na conta. '+bt('mesmo',k,'É o mesmo')+' · '+bt('dif',k,'São dois diferentes')+'</p>'});
  divPoss().forEach(function(p){h+='<p class="warn">Possível dividendo repetido de '+esc(p.a.ticker)+': '+esc(um(p.a))+' e '+esc(um(p.b))+'. Os dois estão na conta até você responder. '+bt('mesmo',p.k,'É o mesmo: contar um')+' · '+bt('dif',p.k,'São dois diferentes')+'</p>'});
  if(ok.length)h+='<p class="note">Repetido contado uma vez só: '+ok.join('; ')+'.</p>';
  return h}
function divResp(x){var i=x.indexOf(':'),a=x.slice(0,i),k=x.slice(i+1),X=irxS();X.dif=(X.dif||[]).filter(function(v){return v!==k});X.mesmo=(X.mesmo||[]).filter(function(v){return v!==k});
  if(a==='dif')X.dif.push(k);
  else{var it=(S.dvx||[]).filter(function(v){var of=S.trades.filter(function(t){return t.id===v.of})[0];return of&&divKey(of,v.tr)===k})[0];
    if(it){it.st='mesmo';S.pend.push({t:'dvx',id:it.tr.id,v:it})}
    else{var par=divLista().filter(function(t){return k.split('+').indexOf(t.id)>=0});if(par.length===2)divGuarda(par[1],par[0],'mesmo')}}
  S.pend.push({t:'cfg',k:'irx',v:S.irx});divRec();save();ghSync();render()}
