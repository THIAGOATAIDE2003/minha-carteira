/* Aporte · js/simular-tipos.js — Alocação › Editar metas › "Simular Exterior" e "Simular Renda fixa" (1.177.0).
   Igual ao Simular ações, mas para o tipo inteiro. Dois jeitos:
   · Por %: "quero ter X% em Exterior" → quanto vender ou comprar (trocando com os outros tipos) ou quanto aportar só de dinheiro novo; no Exterior, cotas do VT e custos para trazer o dinheiro.
   · Por valor: "coloco (ou tiro) R$ X" → como fica o % de cada tipo da carteira.
   Nada aqui muda a Carteira nem as metas; "Usar X% como meta" só preenche o campo do editor (vale ao tocar em Salvar metas). Rascunho só neste aparelho (minha-carteira-v1-simt). */
var STSAVE='minha-carteira-v1-simt',ST={BR:{o:false,m:'r',p:'',v:'',s:1},US:{o:false,m:'p',p:'',v:'',s:1},RF:{o:false,m:'p',p:'',v:'',s:1}};
try{var st0=JSON.parse(localStorage.getItem(STSAVE)||'null');if(st0)['BR','US','RF'].forEach(function(q){var o=st0[q];if(o)ST[q]={o:false,m:o.m==='v'?'v':o.m==='r'&&q==='BR'?'r':q==='BR'?'r':'p',p:String(o.p||''),v:String(o.v||''),s:o.s===-1?-1:1}})}catch(e){}
function stSave(){try{localStorage.setItem(STSAVE,JSON.stringify(ST))}catch(e){}}
function stN(v,rs){v=String(v==null?'':v).trim();if(rs&&/,/.test(v))v=v.replace(/\./g,'');else if(rs&&/^\d{1,3}(\.\d{3})+$/.test(v))v=v.replace(/\./g,'');v=v.replace(',','.');if(!v)return null;var n=parseFloat(v);return isFinite(n)?n:null}
function stMeta(q){var i=document.querySelector('#pled [data-plt="'+q+'"]');if(i&&i.value!=='')return +String(i.value).replace(',','.')||0;return +(S.plano&&S.plano.t&&S.plano.t[q]||0)}
/* no Exterior: cotas (quando é um ativo só) e custos para trazer o dinheiro (mesma regra do Vender hoje: spread, IOF e IR proporcional ao lucro) */
function stUS(val){var R=compute(),uh=R.held.filter(function(x){return x.p.market==='US'}),o={};if(!uh.length||!(val>0))return o;
  if(uh.length===1&&uh[0].P1>0&&uh[0].F1>0){o.tk=uh[0].p.ticker;o.n=val/(uh[0].P1*uh[0].F1)}
  try{var V=vendaCalc(R),u=V&&V.segs.filter(function(x){return x.k==='us'})[0];if(u&&u.v>0){var f=Math.min(1,val/u.v);o.spr=u.spr*f;o.iof=u.iof*f;o.ir=u.ir*f;o.c=o.spr+o.iof+o.ir}}catch(e){}return o}
function stCusto(q,val){if(q!=='US')return '';var u=stUS(val);
  return (u.n?'<p class="small stln">≈ '+num(u.n,2)+' cotas de '+esc(u.tk)+' no preço de agora.</p>':'')+(u.c>0.5?'<p class="small stln muted">Para trazer para o Brasil sai uns <b>'+PLR.format(u.c)+'</b> de custos (spread '+PLR.format(u.spr)+' + IOF '+PLR.format(u.iof)+(u.ir>0.5?' + IR '+PLR.format(u.ir):' + IR zero, sem lucro')+'). Chegam uns <b>'+PLR.format(val-u.c)+'</b>. Se ficar em dólar para comprar outra coisa lá fora, não tem esse custo.</p>':'')}
/* tabela hoje → depois dos 3 tipos */
function stTab(F,nv,T2,q){return '<div class="sttb"><div class="sttr sttrh"><span>Tipo</span><span>Hoje</span><span>Depois</span></div>'+['BR','US','RF'].filter(function(k){return F.t[k].v>0||nv[k]>0||k===q}).map(function(k){var a=F.T?F.t[k].v/F.T*100:0,b=T2>0?nv[k]/T2*100:0;
  return '<div class="sttr'+(k===q?' on':'')+'"><span><i class="pldot" style="background:'+PLC[k]+'"></i>'+PLN[k]+'</span><span class="num">'+pf.format(a)+'%</span><span class="num"><b>'+pf.format(b)+'%</b> <small class="muted">'+PLR.format(nv[k])+'</small></span></div>'}).join('')+'</div>'}
function stHtml(F,q){var o=ST[q],nm=PLN[q],ou2=q==='BR'?'Exterior ou Renda fixa':q==='US'?'Ações ou Renda fixa':'Ações ou Exterior';if(q!=='BR'&&!o.o)return '<button type="button" class="btn ghost small smabre" data-stopen="'+q+'">🧪 Simular '+nm+'</button>';
  var T=F.T,v=F.t[q].v,ph=T?v/T*100:0,h='<div class="smbox"><div class="smhd"><b>🧪 Simular '+(q==='BR'?'ações':nm)+'</b><span class="muted small">só simulação</span></div>'+
    '<p class="muted small smtx">Hoje '+nm+' tem <b>'+PLR.format(v)+'</b>, que é <b>'+pf.format(ph)+'%</b> da carteira ('+PLR.format(T)+', sem o saldo parado). Nada aqui muda a Carteira nem as metas.</p>'+
    '<div class="chips smch"><button type="button" class="chip" data-stm="'+q+':p" aria-pressed="'+(o.m==='p')+'">Por %</button><button type="button" class="chip" data-stm="'+q+':v" aria-pressed="'+(o.m==='v')+'">Por valor (R$)</button>'+(q==='BR'?'<button type="button" class="chip" data-stm="BR:r" aria-pressed="false">Ranking</button>':'')+'</div>';
  if(o.m==='p'){var p=stN(o.p);if(p==null)p=stMeta(q);p=Math.max(0,Math.min(100,p));var m=p/100,d=m*T-v,nv={BR:F.t.BR.v,US:F.t.US.v,RF:F.t.RF.v};
    h+='<label class="stin"><span>Quero ter em '+nm+'</span><input type="text" inputmode="decimal" id="st-p-'+q+'" data-stp="'+q+'" value="'+esc(o.p!==''?o.p:String(p).replace('.',','))+'" autocomplete="off" aria-label="% de '+nm+' na simulação"><em>%</em></label>';
    if(Math.abs(d)<1)h+='<p class="small stln">'+nm+' já está em '+pf.format(ph)+'%: nada a fazer.</p>';
    else if(d<0){var x=-d;h+='<div class="smtot"><div><small class="muted">Vender de '+nm+'</small><b class="loss">'+PLR.format(x)+'</b></div><div><small class="muted">Fica com</small><b>'+PLR.format(v-x)+'</b></div></div>'+
      '<p class="small stln">Vendendo <b>'+PLR.format(x)+'</b>, '+nm+' cai de '+pf.format(ph)+'% para <b>'+PLP.format(p)+'%</b>. Esse dinheiro vai para os outros tipos ('+ou2+').</p>'+stCusto(q,x)+
      (m>0?'<p class="small stln muted">Sem vender nada: aportando <b>'+PLR.format(v/m-T)+'</b> só nos outros tipos, '+nm+' também chega a '+PLP.format(p)+'%.</p>':'');
      var ou=T-v,nv2={};['BR','US','RF'].forEach(function(k){nv2[k]=k===q?v-x:nv[k]+(ou>0?x*nv[k]/ou:0)});h+='<p class="small stsub">Como ficaria, se o dinheiro for para os outros tipos na proporção de hoje:</p>'+stTab(F,nv2,T,q)}
    else{var aj=m<1?d/(1-m):null;h+='<div class="smtot"><div><small class="muted">Comprar de '+nm+'</small><b class="gain">'+PLR.format(d)+'</b></div><div><small class="muted">Fica com</small><b>'+PLR.format(v+d)+'</b></div></div>'+
      '<p class="small stln">Trocando: vendendo <b>'+PLR.format(d)+'</b> dos outros tipos e pondo em '+nm+', ele sobe de '+pf.format(ph)+'% para <b>'+PLP.format(p)+'%</b>.</p>'+
      (aj!=null?'<p class="small stln">Só com dinheiro novo (sem vender nada): precisa aportar <b>'+PLR.format(aj)+'</b> em '+nm+'.</p>':'');
      var nv3={};['BR','US','RF'].forEach(function(k){nv3[k]=k===q?v+(aj||0):nv[k]});if(aj!=null)h+='<p class="small stsub">Como ficaria com o aporte de '+PLR.format(aj)+':</p>'+stTab(F,nv3,T+aj,q)}
    if(Math.abs(p-stMeta(q))>=0.05)h+='<div class="smbt"><button type="button" class="btn ghost small" data-stuse="'+q+'">Usar '+PLP.format(p)+'% como meta de '+nm+'</button></div>'}
  else{var a=stN(o.v,1),sg=o.s,va=a!=null&&a>0?a*sg:0;if(sg<0&&va<-v)va=-v;
    h+='<div class="chips smch"><button type="button" class="chip" data-sts="'+q+':1" aria-pressed="'+(sg>0)+'">Colocar</button><button type="button" class="chip" data-sts="'+q+':-1" aria-pressed="'+(sg<0)+'">Tirar</button></div>'+
      '<label class="stin rs"><span>'+(sg>0?'Colocar em ':'Tirar de ')+nm+' (R$)</span><input type="text" inputmode="decimal" id="st-v-'+q+'" data-stv="'+q+'" value="'+esc(o.v)+'" placeholder="0" autocomplete="off" aria-label="Valor em reais"><em></em></label>';
    if(!va)h+='<p class="small stln muted">Digite um valor para ver como fica o % de cada tipo.</p>';
    else{var T2=T+va,nv4={BR:F.t.BR.v,US:F.t.US.v,RF:F.t.RF.v};nv4[q]=v+va;
      h+='<p class="small stln">'+(va>0?'Colocando <b>'+PLR.format(va)+'</b> de dinheiro novo':'Tirando <b>'+PLR.format(-va)+'</b> (o dinheiro sai da carteira)')+', '+nm+' vai de '+pf.format(ph)+'% para <b>'+pf.format(T2>0?nv4[q]/T2*100:0)+'%</b> e a carteira de '+PLR.format(T)+' para '+PLR.format(T2)+'. Os outros tipos não mudam em reais, só em %.</p>'+
        stTab(F,nv4,T2,q)+(va<0?stCusto(q,-va):'')+(q==='BR'&&va>0&&typeof smDivide==='function'?smDivide(F,va):'');
      var pm=T2>0?nv4[q]/T2*100:0;if(Math.abs(pm-stMeta(q))>=0.05)h+='<div class="smbt"><button type="button" class="btn ghost small" data-stuse="'+q+'" data-stval="'+(Math.round(pm*10)/10)+'">Usar '+PLP.format(pm)+'% como meta de '+nm+'</button></div>'}}
  return h+'<div class="smbt"><button type="button" class="btn ghost small" data-stlimpa="'+q+'">Limpar</button><button type="button" class="btn ghost small" '+(q==='BR'?'data-smopen="0"':'data-stopen="'+q+':0"')+'>Fechar</button></div></div>'}
function stRedraw(q,foco){var b=$(q==='BR'?'smbox':'st-'+q);if(!b||!$('pled'))return;var ae=document.activeElement,id=foco||(ae&&b.contains(ae)&&ae.id),pos=null;try{if(ae&&ae.id===id)pos=ae.selectionStart}catch(e){}
  setHtml(b,q==='BR'?smHtml(plFoto(compute())):stHtml(plFoto(compute()),q));if(id){var n=$(id);if(n){n.focus();try{if(pos!=null)n.setSelectionRange(pos,pos)}catch(e){}}}}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-stopen],[data-stm],[data-sts],[data-stuse],[data-stlimpa]');if(!b)return;var a,q;
  if(b.hasAttribute('data-stopen')){a=b.getAttribute('data-stopen').split(':');q=a[0];ST[q].o=a[1]!=='0';stRedraw(q);if(ST[q].o){var x=$('st-'+q);if(x&&x.scrollIntoView)x.scrollIntoView({block:'nearest'})}return}
  if(b.hasAttribute('data-stm')){a=b.getAttribute('data-stm').split(':');ST[a[0]].m=a[1];stSave();stRedraw(a[0]);return}
  if(b.hasAttribute('data-sts')){a=b.getAttribute('data-sts').split(':');ST[a[0]].s=+a[1];stSave();stRedraw(a[0]);return}
  if(b.hasAttribute('data-stlimpa')){q=b.getAttribute('data-stlimpa');ST[q]={o:true,m:ST[q].m,p:'',v:'',s:1};stSave();stRedraw(q);return}
  q=b.getAttribute('data-stuse');var i=document.querySelector('#pled [data-plt="'+q+'"]');if(!i)return;var p=b.hasAttribute('data-stval')?+b.getAttribute('data-stval'):stN(ST[q].p);if(p==null)return;
  i.value=String(Math.round(p*10)/10);i.dispatchEvent(new Event('input',{bubbles:true}));stRedraw(q)});
document.addEventListener('input',function(e){var t=e.target;if(!t||!t.getAttribute)return;var q=t.getAttribute('data-stp')||t.getAttribute('data-stv');
  if(q){ST[q][t.hasAttribute('data-stp')?'p':'v']=t.value;stSave();clearTimeout(ST.t);ST.t=setTimeout(function(){stRedraw(q,t.id)},450);return}
  var k=t.getAttribute('data-plt');if(k&&$('pled'))['BR','US','RF'].forEach(function(x){if((x==='BR'?SMOPEN&&ST.BR.m==='p':ST[x].o)&&ST[x].m==='p'&&ST[x].p===''){clearTimeout(ST['t'+x]);ST['t'+x]=setTimeout(function(){stRedraw(x)},450)}})});
