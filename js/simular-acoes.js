/* Aporte · js/simular-acoes.js — Alocação › Editar metas › "Simular ações" (1.153.0).
   Um simulador só para ter noção: você monta um ranking de ações (1º, 2º, 3º...) dentro do % de Ações, digita o peso de cada uma
   ou deixa o app dividir pelo ranking, e vê quanto vender e comprar de cada uma (em R$ e em ações) para chegar lá.
   Nada aqui muda a Carteira nem as metas, a não ser que você toque em "Usar como metas" (aí grava em S.plano, como o Salvar metas).
   O rascunho fica só neste aparelho (localStorage minha-carteira-v1-sima). Mesmo escopo global dos outros js/*.js. */
var SMA=null,SMOPEN=false,SMPX={},SMB={},SMK='minha-carteira-v1-sima';
function smLoad(){if(SMA)return SMA;try{var o=JSON.parse(localStorage.getItem(SMK)||'null');if(o&&o.l&&o.l.length!=null)SMA={modo:o.modo==='rank'?'rank':'eu',l:o.l.filter(function(x){return x&&x.tk}).map(function(x){return {tk:String(x.tk),p:+x.p||0}})}}catch(e){}return SMA}
function smSave(){try{localStorage.setItem(SMK,JSON.stringify(SMA))}catch(e){}}
/* começa pelas ações que você tem (e as que já têm meta), na ordem da meta ou do valor, com a meta de hoje ou o peso de hoje */
function smIni(F){if(smLoad())return SMA;var P=S.plano&&S.plano.a||{},T=F.T||1,l=F.t.BR.it.map(function(x){return {tk:x.k,p:P[x.k]!=null?+P[x.k]:Math.round(x.v/T*200)/2,v:x.v}});
  l.sort(function(a,b){return b.p-a.p||b.v-a.v});SMA={modo:'eu',l:l.map(function(x){return {tk:x.tk,p:x.p}})};return SMA}
function smTeto(){var i=document.querySelector('#pled [data-plt="BR"]');if(i)return Math.max(0,+String(i.value).replace(',','.')||0);return +(S.plano&&S.plano.t&&S.plano.t.BR||0)}
function smPx(tk){var v=SMPX[tk];if(v>0)return v;try{v=livePx(tk)}catch(e){v=null}if(v&&typeof v==='object')v=v.p;if(v>0)return v;var q=S.quotes[tk];return q&&q.price>0?q.price:null}
/* ranking: o 1º leva mais. Peso n, n−1, ..., 1, arredondado de 0,5 em 0,5 e com a sobra no 1º, para somar o teto certinho */
function smRank(n,teto){var s=n*(n+1)/2,o=[],t=0,i;for(i=0;i<n;i++){o.push(Math.round(teto*(n-i)/s*2)/2);t+=o[i]}if(n)o[0]=Math.round((o[0]+teto-t)*2)/2;return o}
function smPesos(teto){var l=SMA.l;if(SMA.modo==='rank'){var r=smRank(l.length,teto);l.forEach(function(x,i){x.p=r[i]})}return l.map(function(x){return x.p})}
function smBusca(tk){if(SMPX[tk]||SMB[tk]||smPx(tk))return;SMB[tk]=1;var p;try{p=brQuote(tk)}catch(e){p=null}if(!p||!p.then){SMB[tk]=2;return}
  p.then(function(q){SMPX[tk]=q&&q.price>0?q.price:0;SMB[tk]=q&&q.price>0?0:2;smRedraw()},function(){SMB[tk]=2;smRedraw()})}
/* vendas de ações do Brasil já feitas neste mês (para o aviso dos R$ 20 mil) */
function smVendasMes(){var m=today().slice(0,7),s=0;(S.trades||[]).forEach(function(t){if(t.side==='sell'&&t.market==='BR'&&String(t.date).slice(0,7)===m)s+=(+t.qty||0)*(+t.price||0)});return s}
function smConta(F){var teto=smTeto(),T=F.T,ps=smPesos(teto),ven=0,com=0,soma=0;
  var it=SMA.l.map(function(x,i){var h=F.a[x.tk]?F.a[x.tk].v:0,al=T*ps[i]/100,d=al-h,px=smPx(x.tk);soma+=ps[i];if(d<0)ven-=d;else com+=d;
    return {tk:x.tk,p:ps[i],h:h,d:d,px:px,n:px?Math.round(Math.abs(d)/px):null,nova:!h}});
  return {teto:teto,T:T,it:it,ven:ven,com:com,soma:soma}}
function smHtml(F){if(!SMOPEN)return '<button type="button" class="btn ghost small smabre" data-smopen="1">🧪 Simular ações</button>';
  if(ST.BR.m==='p'||ST.BR.m==='v')return stHtml(F,'BR');smIni(F);var C=smConta(F),mo=SMA.modo;C.it.forEach(function(x){if(!x.px)smBusca(x.tk)});
  var h='<div class="smbox"><div class="smhd"><b>🧪 Simular ações</b><span class="muted small">só simulação</span></div>'+
    '<p class="muted small smtx">Monte seu ranking de ações dentro dos '+PLP.format(C.teto)+'% de Ações. Nada aqui muda a Carteira nem as metas.</p>'+
    '<div class="chips smch"><button type="button" class="chip" data-stm="BR:p" aria-pressed="false">Por %</button><button type="button" class="chip" data-stm="BR:v" aria-pressed="false">Por valor (R$)</button><button type="button" class="chip" data-stm="BR:r" aria-pressed="true">Ranking</button></div>'+
    '<div class="chips smch"><button type="button" class="chip" data-smm="eu" aria-pressed="'+(mo==='eu')+'">Eu digito os %</button><button type="button" class="chip" data-smm="rank" aria-pressed="'+(mo==='rank')+'">Dividir pelo ranking</button></div>';
  C.it.forEach(function(x,i){var ac;
    if(Math.abs(x.d)<1)ac='<span class="muted">já está nesse peso</span>';
    else ac='<span class="'+(x.d<0?'loss':'gain')+'">'+(x.d<0?'Vender ':'Comprar ')+PLR.format(Math.abs(x.d))+(x.px?' · '+(x.n?'~'+x.n+(x.n===1?' ação':' ações'):'menos de 1 ação'):SMB[x.tk]===1?' · buscando preço…':'')+'</span>';
    h+='<div class="smrow"><span class="smrk"><button type="button" data-smup="'+i+'" aria-label="Subir '+esc(x.tk)+' no ranking"'+(i?'':' disabled')+'>▲</button><b>'+(i+1)+'º</b><button type="button" data-smdn="'+i+'" aria-label="Descer '+esc(x.tk)+' no ranking"'+(i<C.it.length-1?'':' disabled')+'>▼</button></span>'+
      '<span class="smnm">'+tkLogo(x.tk,false)+'<span><b>'+esc(x.tk)+(x.nova?' <small class="smnova">nova</small>':'')+'</b><small class="muted">hoje '+(x.h?PLR.format(x.h)+' · '+pf.format(C.T?x.h/C.T*100:0)+'%':'R$ 0')+'</small><small class="smac">'+ac+'</small></span></span>'+
      '<span class="smin"><input type="number" inputmode="decimal" min="0" max="100" step="0.5" data-smp="'+i+'" value="'+x.p+'"'+(mo==='rank'?' readonly':'')+' aria-label="Peso de '+esc(x.tk)+' em %"><em>%</em><button type="button" class="smrm" data-smrm="'+i+'" aria-label="Tirar '+esc(x.tk)+' da simulação">×</button></span></div>'});
  h+='<div class="smadd"><input type="text" id="smq" placeholder="Adicionar ação, ex.: WEGE3" autocomplete="off" autocapitalize="characters" maxlength="7" aria-label="Sigla da ação para adicionar"><button type="button" class="btn small" data-smadd="1">Adicionar</button></div><p class="msg small" id="smmsg" hidden></p>';
  var ok=Math.abs(C.soma-C.teto)<=0.5,dif=C.com-C.ven,vm=smVendasMes()+C.ven;
  h+='<p class="small smsoma '+(ok?'gain':'loss')+'">Soma: '+PLP.format(C.soma)+'% de '+PLP.format(C.teto)+'%'+(ok?' ✓':C.soma>C.teto?' · passou '+PLP.format(C.soma-C.teto)+' pontos':' · faltam '+PLP.format(C.teto-C.soma)+' pontos')+'</p>'+
    '<div class="smtot"><div><small class="muted">Vender</small><b class="loss">'+PLR.format(C.ven)+'</b></div><div><small class="muted">Comprar</small><b class="gain">'+PLR.format(C.com)+'</b></div></div>'+
    '<p class="small smdif">'+(Math.abs(dif)<1?'O que vender paga o que comprar.':dif>0?'Falta <b>'+PLR.format(dif)+'</b> de aporte (ou use o saldo parado).':'Sobra <b>'+PLR.format(-dif)+'</b> para pôr em Exterior ou Renda fixa.')+'</p>'+
    (C.ven>=1?'<p class="muted small smir">'+(vm<=20000?'Vendas de ações no mês: '+PLR.format(vm)+' · isentas de IR (até R$ 20 mil) '+bal('Venda de ações na B3 até R$ 20 mil no mês (somando todas as vendas do mês) não paga imposto sobre o lucro. Vale para ações, não para FIIs e ETFs. Venda com prejuízo também não paga, e o prejuízo pode abater lucros futuros.'):'Vendas de ações no mês: '+
PLR.format(vm)+' · passa de R$ 20 mil: paga 15% de IR sobre o lucro '+bal('Acima de R$ 20 mil de vendas de ações no mês, o lucro de todas as vendas do mês paga 15% de IR (DARF até o fim do mês seguinte). Dividir as vendas em meses diferentes mantém a isenção.'))+'</p>':'')+
    '<div class="smbt"><button type="button" class="btn ghost small" data-smlimpa="1">Limpar</button><button type="button" class="btn ghost small" data-smusa="1">Usar como metas</button><button type="button" class="btn ghost small" data-smopen="0">Fechar</button></div></div>';
  return h}
function smRedraw(foco){var b=$('smbox');if(!b||!$('pled'))return;var F=plFoto(compute()),ae=document.activeElement,k=foco||(ae&&b.contains(ae)&&ae.getAttribute('data-smp')),pos=null;
  if(ae&&k&&ae.getAttribute('data-smp')===k){try{pos=ae.selectionStart}catch(e){}}
  setHtml(b,smHtml(F));if(k!=null&&k!==false){var n=b.querySelector('[data-smp="'+k+'"]');if(n&&!n.readOnly){n.focus();try{if(pos!=null)n.setSelectionRange(pos,pos)}catch(e){}}}}
function smMsg(t,cl){var m=$('smmsg');if(!m)return;m.hidden=!t;m.className='msg small '+(cl||'loss');m.textContent=t||''}
function smAdd(){var q=$('smq');if(!q)return;var tk=String(q.value||'').trim().toUpperCase().replace(/\.SA$/,'');
  if(!/^[A-Z]{4}\d{1,2}$/.test(tk)){smMsg('Digite a sigla de uma ação da B3, como WEGE3 ou TAEE11.');return}
  if(SMA.l.some(function(x){return x.tk===tk})){smMsg(tk+' já está na lista.');return}
  SMA.l.push({tk:tk,p:0});smSave();smRedraw();smBusca(tk);var n=$('smq');if(n)n.focus()}
/* Usar como metas: o % de Ações vira a soma do ranking e cada ação ganha a sua meta; Exterior e Renda fixa ficam como estão no editor */
function smUsa(){var F=plFoto(compute()),C=smConta(F);if(!C.it.length){smMsg('Adicione pelo menos uma ação.');return}
  if(Math.abs(C.soma-C.teto)>0.5){smMsg('As ações somam '+PLP.format(C.soma)+'%, mas Ações está em '+PLP.format(C.teto)+'%. Ajuste para bater.');return}
  var t={},st=0;document.querySelectorAll('#pled [data-plt]').forEach(function(i){var v=+String(i.value).replace(',','.')||0;t[i.getAttribute('data-plt')]=v;st+=v});
  if(Math.abs(st-100)>0.5){smMsg('Os tipos somam '+PLP.format(st)+'%. Ajuste Ações, Exterior e Renda fixa para 100% antes.');return}
  var P=S.plano||{},a={};Object.keys(P.a||{}).forEach(function(k){var o=F.a[k];if(o&&o.q!=='BR')a[k]=P.a[k]});
  document.querySelectorAll('#pled [data-pla]').forEach(function(i){if(i.getAttribute('data-plq')!=='BR'&&i.value!=='')a[i.getAttribute('data-pla')]=+i.value||0});
  C.it.forEach(function(x){a[x.tk]=x.p});
  var fo={};document.querySelectorAll('#pled [data-plf]').forEach(function(i){var v=+String(i.value).replace(',','.');fo[i.getAttribute('data-plf')]=isFinite(v)&&v>=0&&v<=50?v:(i.getAttribute('data-plf')==='t'?PLF:2)});
  S.plano={t:t,a:a,f:fo};S.pend.push({t:'cfg',k:'plano',v:S.plano});save();try{ghSync()}catch(e){}SMOPEN=false;PLED=false;alocRender();try{renderPositions(compute())}catch(e){}}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-smopen],[data-smm],[data-smup],[data-smdn],[data-smrm],[data-smadd],[data-smlimpa],[data-smusa]');if(!b)return;
  if(b.hasAttribute('data-smopen')){SMOPEN=b.getAttribute('data-smopen')==='1';smRedraw();if(SMOPEN){var x=$('smbox');if(x&&x.scrollIntoView)x.scrollIntoView({block:'nearest'})}return}
  if(!SMA)return;var l=SMA.l,i;
  if(b.hasAttribute('data-smm')){SMA.modo=b.getAttribute('data-smm')==='rank'?'rank':'eu';if(SMA.modo==='eu')smPesos(smTeto());smSave();smRedraw();return}
  if(b.hasAttribute('data-smup')||b.hasAttribute('data-smdn')){i=+(b.getAttribute('data-smup')||b.getAttribute('data-smdn'));var j=b.hasAttribute('data-smup')?i-1:i+1;if(j<0||j>=l.length)return;var t=l[i];l[i]=l[j];l[j]=t;smSave();smRedraw();return}
  if(b.hasAttribute('data-smrm')){l.splice(+b.getAttribute('data-smrm'),1);smSave();smRedraw();return}
  if(b.hasAttribute('data-smadd')){smAdd();return}
  if(b.hasAttribute('data-smlimpa')){SMA=null;try{localStorage.removeItem(SMK)}catch(x){}smRedraw();return}
  if(b.hasAttribute('data-smusa'))smUsa()});
document.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target&&e.target.id==='smq'){e.preventDefault();smAdd()}});
document.addEventListener('input',function(e){var t=e.target;if(!t||!t.getAttribute)return;
  if(t.hasAttribute('data-smp')&&SMA){var i=+t.getAttribute('data-smp');if(SMA.l[i]){SMA.l[i].p=Math.max(0,Math.min(100,+String(t.value).replace(',','.')||0));smSave();clearTimeout(SMB.t);SMB.t=setTimeout(function(){smRedraw(String(i))},450)}return}
  if(t.getAttribute('data-plt')==='BR'&&SMOPEN){clearTimeout(SMB.t);SMB.t=setTimeout(function(){smRedraw()},450)}});

/* 1.179.5: Simular ações › Por valor: o dinheiro novo dividido pelo ranking (mesmos pesos do modo Ranking) */
function smDivide(F,va){try{smIni(F)}catch(e){return ''}var teto=smTeto(),ps=smPesos(teto),soma=0,h='';ps.forEach(function(p){soma+=p});if(!(soma>0)||!SMA.l.length)return '';
  SMA.l.forEach(function(x,i){var d=va*ps[i]/soma,px=smPx(x.tk),n=px?Math.round(d/px):null;if(d<1)return;h+='<div class="stdv"><span>'+esc(x.tk)+'</span><b>Comprar '+PLR.format(d)+(px?' · '+(n?'~'+n+(n===1?' ação':' ações'):'menos de 1 ação'):'')+'</b></div>'});
  return h?'<p class="small stsub">Dividindo os '+PLR.format(va)+' pelo seu ranking (pesos de “Ranking”):</p><div class="stdvs">'+h+'</div>':''}
