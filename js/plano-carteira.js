/* Aporte · js/plano-carteira.js — Carteira › Ativos › botão "Alocação" ao lado do título (1.129.0; era o quadro "Meu plano" da 1.128.0), que abre a janela #alocsh: quanto você quer de cada tipo (Ações, Exterior, Renda fixa)
   e, dentro de cada tipo, de cada ativo; mostra o peso de hoje contra a meta, com folga de 5 pontos, e quanto vender ou aportar para voltar.
   S.plano = {t:{BR,US,RF: % da carteira}, a:{ticker: % da carteira}}; vai para a nuvem como cfg 'plano'. Mesmo escopo global dos outros js/*.js. */
var PLF=5,PLED=false,PLAP=1000,PLAB={},PLR=brl,PLP=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1});
var PLN={BR:'Ações',US:'Exterior',RF:'Renda fixa'},PLC={BR:'var(--c2)',US:'var(--c1)',RF:'var(--c6)'};
/* fotografia de hoje: os mesmos números da Distribuição do Início (dinheiro parado fica de fora) */
/* a divisão ideal do app é só a do botão Alocação (S.plano). A antiga "Sua divisão ideal" das Metas (S.alvos) saiu na 1.140.2 e é apagada do aparelho e da nuvem */
function alvoCls(){return S.plano&&S.plano.t?S.plano.t:null}
/* dentro do Brasil: o peso de cada ação na Alocação (S.plano.a, % da carteira), em % da parte do Brasil */
function alvoBr(){var a=S.plano&&S.plano.a||{},o={},s=0;Object.keys(a).forEach(function(k){var x=compute().held.filter(function(h){return h.p.ticker===k})[0];if((x&&x.p.market==='BR')||(!x&&!/^[A-Z]{1,5}$/.test(k))){o[k]=+a[k]||0;s+=o[k]}});if(!s)return null;Object.keys(o).forEach(function(k){o[k]=o[k]/s*100});return o}
if(S.alvos){S.alvos=null;try{save()}catch(e){}}
function plFoto(R){var g={BR:[],US:[],RF:[]};
  R.held.forEach(function(x){g[x.p.market==='US'?'US':'BR'].push({k:x.p.ticker,v:x.v})});
  /* 1.183.4: aplicações com o mesmo nome são uma linha só, como na Carteira */
  var rf={};(R.rfs||[]).filter(function(c){return !c.rs}).forEach(function(c){var n=rfKey(c.t.ticker),v=CDI.dates.length?c.liq:c.t.price;if(rf[n])rf[n].v+=v;else g.RF.push(rf[n]={k:c.t.ticker,v:v})});
  /* meta antiga por aplicação sobra (e, com um nome só, a meta é a do tipo) */
  var pa=S.plano&&S.plano.a||{};Object.keys(pa).forEach(function(k){var x=rf[rfKey(k)];if(x&&(k!==x.k||g.RF.length<2))delete pa[k]});
  /* 1.153.0: ação com meta que você ainda não tem (veio do Simular ações) entra no Brasil com valor zero, para aparecer na Alocação e no próximo aporte */
  var tem={};g.BR.concat(g.US,g.RF).forEach(function(x){tem[x.k]=1});Object.keys(S.plano&&S.plano.a||{}).forEach(function(k){if(!tem[k]&&/^[A-Z]{4}\d{1,2}$/.test(k))g.BR.push({k:k,v:0})});
  var T=0,o={T:0,t:{},a:{}};['BR','US','RF'].forEach(function(q){var s=0;g[q].forEach(function(x){s+=x.v;o.a[x.k]={q:q,v:x.v}});o.t[q]={v:s,it:g[q].sort(function(a,b){return b.v-a.v})};T+=s});o.T=T;return o}
/* conta para voltar à meta. Acima: vender (e pôr nos outros) v−m·T, ou aportar só nos outros v/m−T. Abaixo: dinheiro novo (m·T−v)/(1−m) */
/* folgas (1.130.0): uma para os tipos e outra, menor, para os ativos; você muda em Editar metas (S.plano.f={t,a}) */
function plFg(){var f=S.plano&&S.plano.f||{};return {t:f.t!=null&&isFinite(f.t)?+f.t:PLF,a:f.a!=null&&isFinite(f.a)?+f.a:2}}
function plConta(v,m,T,fl){if(fl==null)fl=PLF;var p=T?v/T*100:0,d=p-m,st=Math.abs(d)<=fl+1e-9?'ok':d>0?'acima':'abaixo',f=m/100,o={p:p,d:d,st:st};
  if(st==='acima'){o.vende=v-f*T;o.apo=f>0?v/f-T:0}else if(st==='abaixo'&&f<1)o.compra=(f*T-v)/(1-f);return o}
function plBarra(p,m,cor,fl){var w=Math.max(0,Math.min(100,p)),lo=Math.max(0,m-fl),hi=Math.min(100,m+fl);
  return '<div class="plbar" aria-hidden="true"><i class="plfx" style="left:'+lo+'%;width:'+(hi-lo)+'%"></i><i class="plfl" style="width:'+w+'%;background:'+cor+'"></i><i class="plmk" style="left:'+m+'%"></i></div>'}
var PLST={ok:['na meta','plok'],acima:['acima','plup'],abaixo:['abaixo','pldn']};
function plTxt(c,nome){if(c.st==='ok')return 'Dentro da folga';
  if(c.st==='acima')return 'Vender '+PLR.format(c.vende)+(c.apo>0?' ou aportar '+PLR.format(c.apo)+' nos outros':'');
  return 'Comprar '+PLR.format(c.compra||0)+' de '+esc(nome)}
function plLinha(nome,v,m,T,cor,sub){var fg=plFg(),fl=sub?fg.a:fg.t,c=plConta(v,m,T,fl),s=PLST[c.st];
  return '<div class="plrow'+(sub?' plsub':'')+'"><div class="pltp"><span class="plnm">'+esc(nome)+'</span><span class="plpc"><b>'+pf.format(c.p)+'%</b> · meta '+PLP.format(m)+'%</span></div>'+
    plBarra(c.p,m,c.st==='ok'?'var(--gain)':c.st==='acima'?'var(--plup)':'var(--pldn)',fl)+
    '<div class="plac"><span>'+plTxt(c,nome)+'</span><span class="plst '+s[1]+'">'+s[0]+'</span></div></div>'}
/* onde pôr o próximo aporte: enche primeiro o que está mais abaixo da meta (no nível de ativo quando houver meta de ativo) */
function plAporte(F,P,val){var alvo=[],T2=F.T+val;
  ['BR','US','RF'].forEach(function(q){var tq=+(P.t[q]||0),its=F.t[q].it.filter(function(x){return P.a[x.k]!=null}),ma=0;its.forEach(function(x){ma+=+P.a[x.k]});
    if(its.length&&Math.abs(ma-tq)<0.6)its.forEach(function(x){alvo.push({n:x.k,v:x.v,m:+P.a[x.k]})});else alvo.push({n:PLN[q],v:F.t[q].v,m:tq})});
  var fal=alvo.map(function(x){return {n:x.n,f:Math.max(0,x.m/100*T2-x.v)}}).filter(function(x){return x.f>0.5}),sf=0;fal.forEach(function(x){sf+=x.f});
  if(!sf)return [];return fal.map(function(x){return {n:x.n,v:val*x.f/sf}}).filter(function(x){return x.v>=1}).sort(function(a,b){return b.v-a.v})}
function plEditor(F,P){try{ST.US.o=false;ST.RF.o=false}catch(e){}/* sem plano: começa pela divisão de hoje, arredondada de um jeito que soma 100 (maiores restos) */
  var hj={};if(!P&&F.T){var r=['BR','US','RF'].map(function(q){var x=F.t[q].v/F.T*100;return {q:q,f:Math.floor(x),r:x-Math.floor(x)}}),falta=100;r.forEach(function(x){falta-=x.f});r.sort(function(a,b){return b.r-a.r}).forEach(function(x,i){hj[x.q]=x.f+(i<falta?1:0)})}
  var ini=function(q){return P?+(P.t[q]||0):(hj[q]||0)};
  var h='<div class="pled" id="pled"><p class="muted small" style="margin:0 0 10px">Quanto você quer de cada tipo, em % da carteira. Dentro de cada tipo, a meta de cada ativo é opcional.</p>';
  ['BR','US','RF'].forEach(function(q){if(!F.t[q].it.length&&!(P&&P.t[q]))return;
    h+='<div class="pledt"><label><span><i class="pldot" style="background:'+PLC[q]+'"></i>'+PLN[q]+'</span><input type="number" inputmode="decimal" min="0" max="100" step="1" data-plt="'+q+'" value="'+ini(q)+'" aria-label="Meta de '+PLN[q]+' em %"><em>%</em></label>';
    if(F.t[q].it.length>1){h+='<div class="pleda">';F.t[q].it.forEach(function(x){var va=P&&P.a[x.k]!=null?P.a[x.k]:'';
      h+='<label><span>'+esc(x.k)+'</span><input type="number" inputmode="decimal" min="0" max="100" step="0.5" data-pla="'+esc(x.k)+'" data-plq="'+q+'" value="'+va+'" placeholder="'+pf.format(F.T?x.v/F.T*100:0)+'" aria-label="Meta de '+esc(x.k)+' em %"><em>%</em></label>'});h+='</div>'}
    h+='</div>';if(q==='BR'&&typeof smHtml==='function')h+='<div id="smbox">'+smHtml(F)+'</div>';if(q!=='BR'&&typeof stHtml==='function')h+='<div id="st-'+q+'" class="stbox">'+stHtml(F,q)+'</div>'});
  var fg=plFg();h+='<div class="pledf"><b>Folga '+bal('Quanto o peso pode se afastar da meta, para cima ou para baixo, e ainda contar como na meta. Ex.: meta 50% com folga 5 aceita de 45% a 55%. Para ativos pequenos, use uma folga menor.')+'</b>'+
    '<label><span>Tipos (Ações, Exterior, Renda fixa)</span><input type="number" inputmode="decimal" min="0" max="50" step="0.5" data-plf="t" value="'+fg.t+'" aria-label="Folga dos tipos em pontos"><em>pts</em></label>'+
    '<label><span>Ativos (ITUB4, VT…)</span><input type="number" inputmode="decimal" min="0" max="50" step="0.5" data-plf="a" value="'+fg.a+'" aria-label="Folga dos ativos em pontos"><em>pts</em></label></div>';
  return h+'<p class="plsum" id="plsum"></p><div class="pledb"><button type="button" class="btn" data-plsave="1">Salvar metas</button>'+(P?'<button type="button" class="btn ghost" data-pled="0">Cancelar</button>':'')+''+(P?'<button type="button" class="btn ghost" data-plapaga="1">Apagar metas</button>':'')+'</div><p class="msg" id="plmsg" hidden></p></div>'}
function planoHtml(R){var F=plFoto(R),P=S.plano&&S.plano.t?S.plano:null;if(!F.T)return '';
  var h='<div class="plano" id="plano"><div class="plhd"><span class="muted small">Tudo em % da carteira '+bal('Você diz quanto quer de cada tipo (e, se quiser, de cada ativo), em % da carteira. A barra é o peso de hoje, o risquinho é a sua meta e a faixa cinza é a folga: dentro dela conta como na meta. Há uma folga para os tipos e outra para os ativos, e você muda as duas em Editar metas. Quando sai, o app mostra quanto vender ou quanto aportar nos outros para voltar. Dinheiro parado fica de fora, como na Distribuição do Início. Não é recomendação.')+'</span>'+
    (P&&!PLED?'<button type="button" class="btn small" data-pled="1">Editar metas</button>':'')+'</div>';
  if(PLED)return h+plEditor(F,P)+'</div>';
  if(!P)return h+'<p class="muted" style="margin:4px 0 12px">Diga quanto você quer de Ações, Exterior e Renda fixa, e o app mostra o que está fora da meta.</p><button type="button" class="btn" data-pled="1">Montar alocação</button></div>';
  var n={ok:0,acima:0,abaixo:0},rows='';
  ['BR','US','RF'].forEach(function(q){var tq=+(P.t[q]||0),tv=F.t[q].v;if(!tq&&!tv)return;var c=plConta(tv,tq,F.T,plFg().t);n[c.st]++;
    var its=F.t[q].it,temA=its.some(function(x){return P.a[x.k]!=null}),sub='';
    if(its.length>1||temA)its.forEach(function(x){sub+=P.a[x.k]!=null?plLinha(x.k,x.v,+P.a[x.k],F.T,'',1):'<div class="plrow plsub"><div class="pltp"><span class="plnm">'+esc(x.k)+'</span><span class="plpc"><b>'+pf.format(x.v/F.T*100)+'%</b> · sem meta</span></div></div>'});
    var lin=plLinha(PLN[q],tv,tq,F.T,PLC[q]);
    rows+=sub?'<details class="pltipo" data-g="pl-'+q+'"'+(GOPEN['pl-'+q]?' open':'')+'><summary>'+lin+'</summary>'+sub+'</details>':lin});
  h+='<div class="plch">'+(n.ok?'<span class="plok">'+n.ok+' na meta</span>':'')+(n.acima?'<span class="plup">'+n.acima+' acima</span>':'')+(n.abaixo?'<span class="pldn">'+n.abaixo+' abaixo</span>':'')+'<span class="plfg">folga ±'+PLP.format(plFg().t)+(Object.keys(P.a||{}).length?' tipos · ±'+PLP.format(plFg().a)+' ativos':' pontos')+'</span></div>'+rows;
  var ap=plAporte(F,P,PLAP);
  h+='<div class="plap"><label><span>Próximo aporte de</span><input type="number" inputmode="decimal" min="0" step="100" id="plapv" value="'+PLAP+'" aria-label="Valor do próximo aporte em reais"></label>'+
    (ap.length?'<ul>'+ap.map(function(x){return '<li><span>'+esc(x.n)+'</span><b>'+PLR.format(x.v)+'</b></li>'}).join('')+'</ul>':'<p class="muted small" style="margin:6px 0 0">Nada abaixo da meta: divida o aporte como preferir.</p>')+'</div>';
  return h+'</div>'}
/* soma ao vivo no editor */
function plSoma(){var b=$('plsum');if(!b)return;var st=0,ok=true,m=[];document.querySelectorAll('#pled [data-plt]').forEach(function(i){st+=+i.value||0});
  m.push('Tipos: '+pf.format(st)+'% de 100%');if(Math.abs(st-100)>0.5)ok=false;
  ['BR','US','RF'].forEach(function(q){var it=document.querySelector('#pled [data-plt="'+q+'"]'),sa=0,tem=0;document.querySelectorAll('#pled [data-plq="'+q+'"]').forEach(function(i){if(i.value!==''){tem=1;sa+=+i.value||0}});
    if(tem&&it){var tq=+it.value||0;m.push(PLN[q]+': '+pf.format(sa)+'% de '+pf.format(tq)+'%');if(Math.abs(sa-tq)>0.6)ok=false}});
  b.textContent=m.join(' · ');b.className='plsum '+(ok?'gain':'loss')}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-pled],[data-plsave],[data-plapaga]');if(!b)return;
  if(b.hasAttribute('data-pled')){PLED=b.getAttribute('data-pled')==='1';alocRender();return}
  var msg=$('plmsg');
  if(b.hasAttribute('data-plapaga')){S.plano=null;S.pend.push({t:'cfg',k:'plano',v:null});save();ghSync();PLED=true;alocRender();try{renderPositions(compute())}catch(x){}return}
  var t={},a={},st=0,erro='';document.querySelectorAll('#pled [data-plt]').forEach(function(i){var v=+i.value||0;if(v<0||v>100)erro='Use valores de 0 a 100.';t[i.getAttribute('data-plt')]=v;st+=v});
  if(!erro&&Math.abs(st-100)>0.5)erro='A soma dos tipos está em '+pf.format(st)+'%. Ajuste para 100%.';
  ['BR','US','RF'].forEach(function(q){var sa=0,tem=0;document.querySelectorAll('#pled [data-plq="'+q+'"]').forEach(function(i){if(i.value!==''){tem=1;var v=+i.value||0;sa+=v;a[i.getAttribute('data-pla')]=v}});
    if(!erro&&tem&&Math.abs(sa-(t[q]||0))>0.6)erro='Em '+PLN[q]+' os ativos somam '+pf.format(sa)+'%, mas o tipo está em '+pf.format(t[q]||0)+'%. Ajuste para bater (ou deixe os ativos em branco).'});
  if(erro){if(msg){msg.hidden=false;msg.className='msg loss';msg.textContent=erro}return}
  var fo={};document.querySelectorAll('#pled [data-plf]').forEach(function(i){var v=+String(i.value).replace(',','.');fo[i.getAttribute('data-plf')]=isFinite(v)&&v>=0&&v<=50?v:(i.getAttribute('data-plf')==='t'?PLF:2)});
  S.plano={t:t,a:a,f:fo};S.pend.push({t:'cfg',k:'plano',v:S.plano});save();ghSync();PLED=false;alocRender();try{renderPositions(compute())}catch(x){}});
document.addEventListener('input',function(e){var t=e.target;if(!t||!t.closest)return;
  if(t.closest('#pled'))plSoma();
  else if(t.id==='plapv'){PLAP=Math.max(0,+t.value||0);clearTimeout(PLAB.t);PLAB.t=setTimeout(function(){var ae=document.activeElement&&document.activeElement.id==='plapv',pos=ae?document.activeElement.selectionStart:null;alocRender();if(ae){var n=$('plapv');if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(x){}}}},450)}});
/* botão no cabeçalho de Ativos: a bolinha diz a situação sem abrir (amarelo = algo acima, azul = algo abaixo, verde = tudo na meta) */
function alocSt(R){var P=S.plano&&S.plano.t?S.plano:null;if(!P)return '';var F=plFoto(R);if(!F.T)return '';var up=0,dn=0;
  var fg=plFg(),ve=function(v,m,fl){var c=plConta(v,m,F.T,fl);if(c.st==='acima')up++;else if(c.st==='abaixo')dn++};
  ['BR','US','RF'].forEach(function(q){var tq=+(P.t[q]||0);if(tq||F.t[q].v)ve(F.t[q].v,tq,fg.t);F.t[q].it.forEach(function(x){if(P.a[x.k]!=null)ve(x.v,+P.a[x.k],fg.a)})});
  return up?'up':dn?'dn':'ok'}
function alocBtn(R,faixa){var st='';try{st=alocSt(R)}catch(e){}var P=S.plano&&S.plano.t;
  if(faixa)return '<button type="button" class="ata2 al'+(st||'no')+'" data-aloc="1" aria-label="'+(P?'Alocação: '+({up:'algo acima da meta',dn:'algo abaixo da meta',ok:'tudo na meta'}[st]||''):'Montar alocação')+'">'+ATSV.alvo+(P?'Alocação':'Montar alocação')+(st?'<i class="aldot al'+st+'" aria-hidden="true"></i>':'')+'</button>';
  return '<button type="button" class="alocbtn" data-aloc="1" aria-label="'+(P?'Alocação: '+({up:'algo acima da meta',dn:'algo abaixo da meta',ok:'tudo na meta'}[st]||''):'Montar alocação')+'">'+(st?'<i class="aldot al'+st+'" aria-hidden="true"></i>':'')+(P?'Alocação':'Montar alocação')+'</button>'}
function alocRender(){var b=$('alocbd');if(!b)return;try{setHtml(b,planoHtml(compute()))}catch(e){}if(PLED)plSoma()}
function alocOpen(){var s=$('alocsh');if(!s)return;if(!(S.plano&&S.plano.t))PLED=true;alocRender();s.hidden=false;document.body.style.overflow='hidden'}
function alocClose(){var s=$('alocsh');if(!s)return;s.hidden=true;document.body.style.overflow='';PLED=false}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-aloc]');if(b){b.getAttribute('data-aloc')==='1'?alocOpen():alocClose();return}
  if(e.target&&e.target.id==='alocsh')alocClose()});
