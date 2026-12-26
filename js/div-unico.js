/* Aporte · js/div-unico.js — dividendo repetido: um pagamento conta UMA vez no app todo (1.182.5).
   Quem conta está em S.trades (Carteira, Proventos, Extrato, Imposto... todos leem daí). O repetido sai de S.trades e fica guardado em S.dvx
   ({tr: o lançamento inteiro, of: id do que ficou, st: 'duvida' | 'mesmo'}). Nada é apagado. A sua resposta fica em S.irx.resp[par] = {r, at, fp}
   (a mais nova vale, também entre aparelhos); o resto é recalculado a partir dela, então pode ser refeito a qualquer momento. */
/* natureza do provento, só para leitura (nada é regravado): 'us', 'jcp', 'div', 'rend' (rendimento de FII), 'dev' (devolução de capital) ou 'pend' (sem classificação).
   Rendimento de FII não vira dividendo: ticker de FII que chegou como "Dividendo" conta como rendimento, a menos que você tenha escolhido Dividendo no formulário (tpu). */
function provNat(t){if(t.market==='US')return 'us';if(t.nc)return 'pend';var s=t.tipo||'',n=t.note||'',fii=function(){return typeof isFII==='function'&&isFII(t.ticker)};
  if(/JCP|juros|JRS/i.test(s))return 'jcp';
  if(/devolu|restitui|amortiza|REST CAP/i.test(s))return 'dev';
  if(/rendimento/i.test(s))return 'rend';
  if(s)return !t.tpu&&fii()?'rend':'div';
  if(/JCP|juros/i.test(n))return 'jcp';
  if(/devolu|restitui|amortiza/i.test(n))return 'dev';
  if(/rendimento/i.test(n))return 'rend';
  return t.auto||/divid/i.test(n)?fii()?'rend':'div':'pend'}
var PROVN={us:'Dividendo',jcp:'JCP',div:'Dividendo',rend:'Rendimento de FII',dev:'Devolução de capital',pend:'A classificar'};
/* natureza para comparar dois lançamentos: 'J' JCP, 'D' dividendo ou rendimento, 'R' devolução de capital, '' sem classificação */
function divTipo(t){var k=provNat(t);return k==='jcp'?'J':k==='dev'?'R':k==='pend'?'':'D'}
/* automático ainda solto: ninguém confirmou nem editou */
function divSolto(t){return divEst(t)&&!t.ed}
/* o que a fonte disse (o que você editou fica em t.orig): é com isso que a próxima importação compara */
function divOrig(t){if(!t.ed||!t.orig)return t;var o={},k;for(k in t)o[k]=t[k];for(k in t.orig)o[k]=t.orig[k];o.ed=0;o.nc=0;o.tpu=0;return o}
/* proventos sem classificação: aviso com o botão para classificar */
function provPendHtml(){var av=typeof avisosHtml==='function'?avisosHtml():'',l=S.trades.filter(function(t){return t.side==='div'&&provNat(t)==='pend'});if(!l.length)return av;
  return av+'<div class="warn"><b>'+l.length+(l.length>1?' proventos sem classificação':' provento sem classificação')+'.</b> '+(l.length>1?'Entram':'Entra')+' no total recebido, mas não como dividendo nem como JCP.'+l.map(function(t){return '<br>'+esc(t.ticker)+' · '+fmtDate(t.date)+' · '+brl.format(t.price)+' · <button type="button" class="link" data-edit="'+esc(t.id)+'">Classificar</button>'}).join('')+'</div>'}
/* quanto do bruto sobra: EUA retém 30%; JCP, 17,5% a partir de 2026 (15% antes); dividendo do Brasil, nada */
function divSobra(t,k){return t.market==='US'?0.7:k==='D'||k==='R'?1:t.date>='2026-01-01'?0.825:0.85}
function divDup(a,b){if(a.ticker!==b.ticker||a.market!==b.market||Math.abs(dayDiff(a.date,b.date))>7)return false;
  var ka=divTipo(a),kb=divTipo(b);if(ka&&kb&&ka!==kb)return false;
  if(a.pr>0&&b.pr>0&&Math.abs(a.pr-b.pr)>0.02*Math.max(a.pr,b.pr))return false;/* valor por ação diferente = outro pagamento */
  if(a.dc&&b.dc&&Math.abs(dayDiff(a.dc,b.dc))>3)return false;/* datas-com diferentes = anúncios diferentes */
  var vs=function(t){return [t.price,t.bruto,t.price/divSobra(t,ka||kb)].filter(function(x){return x>0})},va=vs(a),vb=vs(b);
  return va.some(function(x){return vb.some(function(y){return Math.abs(x-y)<=Math.max(0.02,0.15*Math.max(x,y))})})}
/* sem dúvida: mesmo tipo informado nos dois, mesmo dia, um deles é o automático sem confirmar e o valor bate (líquido ou bruto);
   tipo não informado ou retido diferente nos dois = dúvida */
function divIgual(a,b){var p=function(x,y){return x>0&&y>0&&Math.abs(x-y)<=0.02};if(!divTipo(a)||divTipo(a)!==divTipo(b))return false;if(a.irExt>0&&b.irExt>0&&!p(a.irExt,b.irExt))return false;
  return a.date===b.date&&(divSolto(a)||divSolto(b))&&(p(a.price,b.price)||p(a.bruto,b.bruto))}
function divKey(a,b){return [a.id,b.id].sort().join('+')}
function divFp(t){return [t.ticker,t.market,t.date,t.price,divTipo(t)].join('|')}
function divR(k){return ((S.irx||{}).resp||{})[k]}
function divDif(k){var r=divR(k);return !!r&&r.r==='dif'}
/* o seu "é o mesmo" vale enquanto o lançamento que ficou não mudou, ou enquanto os dois ainda se parecem */
function divVale(of,t){var r=divR(divKey(of,t));return !!r&&r.r==='mesmo'&&(r.fp===divFp(of)||divDup(of,t))}
function divLista(){return S.trades.filter(function(t){return t.side==='div'}).sort(function(a,b){var x=divSolto(a)?1:0,y=divSolto(b)?1:0;/* os seus e os confirmados primeiro */
  return x!==y?x-y:a.date!==b.date?(a.date<b.date?-1:1):String(a.id)<String(b.id)?-1:1})}
function divPoe(it){S.dvx=(S.dvx||[]).filter(function(x){return x.tr.id!==it.tr.id}).concat([it]);S.pend.push({t:'dvx',id:it.tr.id,v:it})}
function divGuarda(t,of,st,extra){var it={tr:t,of:of.id,st:st},k;for(k in extra||{})it[k]=extra[k];S.trades=S.trades.filter(function(x){return x.id!==t.id});S.pend.push(opDel(t));divPoe(it)}
function divVolta(it){S.dvx=S.dvx.filter(function(x){return x.tr.id!==it.tr.id});S.pend.push({t:'dvx',id:it.tr.id,v:null});
  if(!S.trades.some(function(x){return x.id===it.tr.id})){S.trades.push(it.tr);S.pend.push({t:'add',tr:it.tr})}}
function divAcha(id){return S.trades.filter(function(x){return x.id===id})[0]}
/* põe tudo em ordem. Pode rodar quantas vezes quiser: sem novidade não mexe em nada. Devolve true se mudou (e já gravou no aparelho). */
function divRec(){var n=S.pend.length,ids={},rep=[];
  /* o mesmo lançamento (mesmo id) duas vezes é cópia, não outro pagamento: fica um */
  S.trades=S.trades.filter(function(t){if(t.side!=='div')return true;if(ids[t.id]){rep.push(ids[t.id]);return false}ids[t.id]=t;return true});
  rep.forEach(function(t){S.pend.push(opDel(t));S.pend.push({t:'add',tr:t})});
  (S.dvx||[]).slice().forEach(function(it){var of=divAcha(it.of);
    if(it.of===it.tr.id||!of){divVolta(it);return}/* o que ficou foi excluído: o guardado volta a contar */
    var k=divKey(of,it.tr),vale=divVale(of,it.tr),st=it.st;
    if(divDif(k)){divVolta(it);return}
    if(vale)st='mesmo';
    else if(it.rev){if(it.fp!==divFp(of)&&!divDup(of,it.tr)){divVolta(it);return}}
    else{if(!divDup(of,it.tr)){divVolta(it);return}st=divIgual(of,it.tr)?'mesmo':'duvida'}
    var atual=divAcha(it.tr.id);if(atual){S.trades=S.trades.filter(function(x){return x.id!==it.tr.id});S.pend.push(opDel(atual))}
    if(st!==it.st||!!it.u!==vale){it.st=st;if(vale)it.u=1;else delete it.u;divPoe(it)}});
  var usado={},kept=[],resta=[];(S.dvx||[]).forEach(function(x){usado[x.of]=1});
  divLista().forEach(function(t){var meu=kept.filter(function(k){return divVale(k,t)})[0];
    if(meu){divGuarda(t,meu,'mesmo',{u:1});usado[meu.id]=1}else if(divSolto(t))resta.push(t);else kept.push(t)});
  /* automáticos: cada lançamento que fica absorve no máximo um; primeiro os idênticos, depois os parecidos (o de valor mais próximo) */
  var livre=function(t){return kept.filter(function(k){return !usado[k.id]&&!divDif(divKey(k,t))&&divDup(k,t)})};
  resta=resta.filter(function(t){var of=livre(t).filter(function(k){return divIgual(k,t)})[0];if(!of)return true;divGuarda(t,of,'mesmo');usado[of.id]=1;return false});
  resta.forEach(function(t){var of=livre(t).sort(function(a,b){return (divTipo(a)?0:1)-(divTipo(b)?0:1)||Math.abs(a.price-t.price)-Math.abs(b.price-t.price)})[0];/* primeiro quem tem o tipo informado */
    if(of){divGuarda(t,of,divIgual(of,t)?'mesmo':'duvida');usado[of.id]=1}else kept.push(t)});
  if(S.pend.length===n)return false;save();return true}
/* dois que contam hoje e parecem o mesmo */
function divPoss(){var kept=[],poss=[];divLista().forEach(function(t){kept.forEach(function(k){var key=divKey(k,t);if(!divDif(key)&&divDup(k,t))poss.push({k:key,a:k,b:t})});kept.push(t)});return poss}
/* ----- busca automática ----- */
/* mesmo anúncio visto de novo (a fonte pode revisar o valor por ação ou a data do pagamento) */
function divMesmoEvento(e,c){if(e.ticker!==c.ticker||e.market!==c.market||divTipo(e)!==divTipo(c))return false;var d=Math.abs(dayDiff(e.date,c.date)),mesma=e.pr>0&&c.pr>0&&Math.abs(e.pr-c.pr)<1e-9;
  if(e.dc&&c.dc)return Math.abs(dayDiff(e.dc,c.dc))<=3&&d<=15;/* parcelas do mesmo anúncio caem com um mês ou mais de diferença: não são revisão */
  return d===0||(mesma&&d<=15)}
function divRevisa(e,c){var antes=divFp(e),muda=e.date!==c.date;
  e.price=c.price;e.pr=c.pr;e.pq=c.pq;e.date=c.date;if(c.dc)e.dc=c.dc;if(c.bruto!=null){e.bruto=c.bruto;e.irExt=c.irExt}if(muda)e.fx=c.fx;
  var R=(S.irx||{}).resp||{};Object.keys(R).forEach(function(k){if(R[k].r==='mesmo'&&R[k].fp===antes){R[k].fp=divFp(e);S.pend.push({t:'irx',l:'resp',k:k,v:R[k]})}});
  (S.dvx||[]).forEach(function(it){if(it.rev&&it.of===e.id&&it.fp===antes){it.fp=divFp(e);divPoe(it)}})}
/* tudo o que a fonte listou agora (inclusive o que já está lançado) passa por aqui. Devolve quantos lançamentos são novos. */
function divImporta(lista,fm){var ini=S.pend.length,vistos={};
  /* linha repetida na resposta: conta uma */
  var C=lista.filter(function(c){var k=[c.id,c.market,c.ticker,divTipo(c),c.date,c.dc||'',c.pr].join('|');if(vistos[c.id]||vistos[k])return false;vistos[c.id]=vistos[k]=1;return true});
  var E=S.trades.filter(function(t){return t.side==='div'&&(t.auto||t.conf)}).concat((S.dvx||[]).map(function(x){return x.tr}).filter(function(t){return t.auto||t.conf}));
  var par={},usadoC={},ganhou=function(e,c){par[e.id]=c;usadoC[c.id]=1},novos=[],rev=[];
  /* 1) igual ao que já existe */
  E.forEach(function(e){var o=divOrig(e),c=C.filter(function(c){return !usadoC[c.id]&&divMesmoEvento(o,c)&&o.date===c.date&&(o.pr>0?Math.abs(o.pr-c.pr)<1e-9:e.id===c.id)})[0];if(c)ganhou(e,c)});
  /* 2) mesmo anúncio com outro valor ou outra data, e o antigo sumiu da fonte: é revisão, não um segundo pagamento */
  var pares=[];E.forEach(function(e){if(par[e.id])return;var o=divOrig(e);C.forEach(function(c){if(!usadoC[c.id]&&divMesmoEvento(o,c))pares.push([e,c,Math.abs((o.pr||0)-c.pr)])})});
  pares.sort(function(a,b){return a[2]-b[2]}).forEach(function(p){var e=p[0],c=p[1];if(par[e.id]||usadoC[c.id])return;ganhou(e,c);
    if(!e.auto||e.conf||e.ed)return;/* confirmado ou editado por você: vale mais que a fonte */
    divRevisa(e,c);rev.push(e);var it=(S.dvx||[]).filter(function(x){return x.tr.id===e.id})[0];if(it)divPoe(it);else{S.pend.push(opDel(e));S.pend.push({t:'add',tr:e})}});
  /* 2b) o antigo sumiu da fonte e surgiu outro do mesmo anúncio com a data mais de 15 dias diferente: pode ser a data revisada ou uma 2ª parcela. Fica guardado até você responder. */
  var perg=[];E.forEach(function(e){if(par[e.id])return;var o=divOrig(e),of=divAcha(e.id)||divAcha(((S.dvx||[]).filter(function(x){return x.tr.id===e.id})[0]||{}).of);if(!of)return;
    var c=C.filter(function(c){if(usadoC[c.id]||divTem(c.id)||c.ticker!==o.ticker||c.market!==o.market||divTipo(c)!==divTipo(o))return false;
      return o.dc&&c.dc?Math.abs(dayDiff(o.dc,c.dc))<=3:o.pr>0&&Math.abs(o.pr-c.pr)<1e-9&&Math.abs(dayDiff(o.date,c.date))<=120})[0];
    if(!c||divDif(divKey(of,c)))return;usadoC[c.id]=1;divGuarda(c,of,'duvida',{rev:1,dt:1,fp:divFp(of)});perg.push(c)});
  /* 3) o que sobrou é novo (um id que já existe foi editado por você: não volta) */
  C.forEach(function(c){if(!usadoC[c.id]&&!divTem(c.id)){S.trades.push(c);S.pend.push({t:'add',tr:c});novos.push(c)}});
  /* 4) sobra antiga de um anúncio que já está representado (ex.: outro aparelho lançou o valor anterior): guarda */
  E.forEach(function(e){if(par[e.id]||!e.auto||e.conf||e.ed||!divAcha(e.id))return;
    var irmao=E.filter(function(x){return x!==e&&par[x.id]&&divMesmoEvento(x,e)})[0];if(!irmao)return;
    var of=divAcha(irmao.id)||divAcha(((S.dvx||[]).filter(function(x){return x.tr.id===irmao.id})[0]||{}).of);
    if(of&&of.id!==e.id&&!divDif(divKey(of,e)))divGuarda(e,of,'mesmo',{rev:1,fp:divFp(of)})});
  divRec();if(S.pend.length===ini)return 0;save();ghSync();
  var ok=novos.filter(function(t){return divAcha(t.id)}),duv=perg.concat(novos).filter(function(t){return (S.dvx||[]).some(function(x){return x.tr.id===t.id&&x.st==='duvida'})}),
    nome=function(t){return t.ticker+' '+fm.format(t.price)},msg=(ok.length?'Caiu provento: '+ok.map(nome).join(', ')+'. Já lancei na carteira. ':'')+(rev.length?'A fonte corrigiu: '+rev.map(nome).join(', ')+'. ':'')+(duv.length?'Há provento parecido com um lançamento seu: confira no Extrato.':'');
  if(msg){$('status').className='msg muted';$('status').textContent=msg}
  return novos.length}
function divTem(id){return S.trades.some(function(t){return t.id===id})||(S.dvx||[]).some(function(x){return x.tr.id===id})}
function divDupHtml(){var h='',m=function(t,v){return (t.market==='US'?usd:brl).format(v)},um=function(t){return fmtDate(t.date)+' · '+(t.market==='BR'?provNat(t)==='pend'?'(tipo não informado) ':PROVN[provNat(t)]+' ':'')+m(t,t.price)+(divEst(t)?' (automático, estimado)':'')},
    bt=function(a,k,l){return '<button type="button" class="link" data-ird="'+a+':'+esc(k)+'">'+l+'</button>'},ok=[];
  (S.dvx||[]).forEach(function(it){var of=divAcha(it.of);if(!of)return;var k=divKey(of,it.tr);
    if(it.st==='mesmo'){ok.push(esc(it.tr.ticker+' '+fmtDate(it.tr.date))+' '+bt('dif',k,'desfazer'));return}
    h+='<p class="warn">Possível dividendo repetido de '+esc(of.ticker)+': '+esc(um(it.tr))+' parece o mesmo que '+esc(um(of))+'. Só o de '+esc(m(of,of.price))+' está na conta. '+bt('mesmo',k,'É o mesmo')+' · '+bt('dif',k,'São dois diferentes')+(it.dt?'<br><span class="small">A fonte mudou a data. Se for o mesmo, conta só o que já estava (edite a data se quiser).</span>':'')+'</p>'});
  divPoss().forEach(function(p){h+='<p class="warn">Possível dividendo repetido de '+esc(p.a.ticker)+': '+esc(um(p.a))+' e '+esc(um(p.b))+'. Os dois estão na conta até você responder. '+bt('mesmo',p.k,'É o mesmo: contar um')+' · '+bt('dif',p.k,'São dois diferentes')+'</p>'});
  if(/tipo não informado/.test(h))h+='<p class="note">Se um for JCP e o outro dividendo, edite o lançamento e escolha o tipo.</p>';
  if(ok.length)h+='<p class="note">Repetido contado uma vez só: '+ok.join('; ')+'.</p>';
  return h}
function divResp(x){var i=x.indexOf(':'),a=x.slice(0,i),k=x.slice(i+1),X=irxS(),ids=k.split('+');
  var it=(S.dvx||[]).filter(function(v){var of=divAcha(v.of);return of&&divKey(of,v.tr)===k})[0],par=divLista().filter(function(t){return ids.indexOf(t.id)>=0}),of=it?divAcha(it.of):par[0];if(!of)return;
  var ant=X.resp[k],r={r:a==='dif'?'dif':'mesmo',at:Math.max(Date.now(),ant?ant.at+1:0),fp:divFp(of)};X.resp[k]=r;S.pend.push({t:'irx',l:'resp',k:k,v:r});
  divRec();save();ghSync();render()}
