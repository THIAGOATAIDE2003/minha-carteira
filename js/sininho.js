/* Aporte · js/sininho.js — gaveta de Notificações (sininho), 1.148.0. Faz parte do app dividido em vários arquivos (veja a ordem em index.html).
   Abas numa linha só (Tudo, Mercado, Suas ações, Grandes notícias, Dividendos, Ideias) com o número de novas; "Hoje, HH:MM · N novas" + Marcar como lidas;
   no Tudo, seções com título e ícone: Mexeu forte hoje (mvAlerts), Suas ações (manchetes ligadas a um ativo seu, com a etiqueta do código, + riscos da CVM),
   Grandes notícias (3+ jornais ou muito importantes; 2 no Tudo e "Ver mais"), Dividendos (dvAlerts) e Ideias (avisos + faixa confortável).
   Itens continuam com a classe .ndi (e .nw quando chegaram depois da última abertura): ndN conta as novas por aí. Contas e filtros são os de noticias.js. */
var NDTAB=[['all','Tudo'],['mov','Mercado'],['mine','Suas ações'],['big','Grandes notícias'],['div','Dividendos'],['ide','Ideias']];
var NDIC={mov:['📉','loss'],mine:['💼','accent'],big:['🌎','c2'],div:['💰','gain'],ide:['💡','c4']};
function ndSec(k,tit,sub){var c=NDIC[k];return '<div class="ndsec"><span class="ndsi" style="--k:var(--'+c[1]+')">'+c[0]+'</span><b>'+tit+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div>'}
function ndLogo(k){var d=null;try{d=idxDef(k)}catch(e){}if(d)return '<span class="ndlg">'+((typeof MKEM!=='undefined'&&MKEM[k])||'•')+'</span>';try{return tkLogo(k,!isBR(k))}catch(e){return '<span class="ndlg">'+esc(String(k).slice(0,2))+'</span>'}}
function ndNews(x,tk){return '<a class="ndi ndn'+(x.d*1000>NT.seen?' nw':'')+'" href="'+esc(safeUrl(x.l))+'" target="_blank" rel="noopener noreferrer"><b>'+esc(x.t)+'</b><span class="ndm">'+(tk?'<span class="ndtk">'+esc(tk)+'</span>':x.n>=2?'<span class="ndhot">'+x.n+' jornais</span>':'')+'<span>'+esc(x.s)+' · '+ntAgo(x.d)+'</span></span></a>'}
function ndRender(){
  var b=$('nd-b');if(!b)return;var M=ntTermMap(),now=Date.now(),mine=[],big=[];
  ntItems().filter(function(x){return x.d*1000>now-36*3600000}).sort(function(a,c){return c.d-a.d}).forEach(function(x){var tk=ntWho(x,M);if(tk)mine.push([x,tk]);else if(x.n>=3||x.sc>=13)big.push(x)});
  var wm=[],dv=[],en=[],rk=[],ah='';try{wm=mvAlerts()}catch(e){}try{dv=dvAlerts()}catch(e){}try{en=entAlerts()}catch(e){}try{rk=riAlerts()}catch(e){}try{ah=avHtml()}catch(e){}
  var alerta=function(a){return '<div class="ndi ndw ndal'+(a.ts>NT.seen?' nw':'')+'" data-ndw="'+esc(a.tk)+'">'+ndLogo(a.tk)+'<div><b>'+esc(a.tx)+' · '+esc(a.tk)+'</b><span>'+esc(a.sub)+'</span></div></div>'};
  var H={
    mov:wm.map(function(m){var p=m.p;return '<div class="ndi ndw ndmv'+(m.ts>NT.seen?' nw':'')+'" data-ndw="'+esc(m.k)+'">'+ndLogo(m.k)+'<b>'+esc(m.n)+'</b><span class="ndpc '+(p>0?'gain':'loss')+'">'+(p>0?'▲ ':'▼ ')+pf.format(Math.abs(p))+'%</span><p>'+(m.e?esc(m.e.t):(p>0?'Alta forte hoje.':'Queda forte hoje.')+' Toque para ver o gráfico.')+'</p></div>'}).join(''),
    mine:rk.map(alerta).join('')+mine.map(function(a){return ndNews(a[0],a[1])}).join(''),
    big:big.map(function(x){return ndNews(x,'')}).join(''),
    div:dv.map(alerta).join(''),
    ide:ah+en.map(alerta).join('')};
  var N={},tot=0;Object.keys(H).forEach(function(k){N[k]=ndN(H[k]);tot+=N[k]});
  var tab=ND.tab==='not'?'mine':ND.tab;if(!NDTAB.some(function(t){return t[0]===tab}))tab='all';
  var tabs='<div class="ntch ndt">'+NDTAB.map(function(t){var n=t[0]==='all'?0:N[t[0]];return '<button type="button" data-ndt="'+t[0]+'" aria-pressed="'+(tab===t[0])+'">'+t[1]+(n?'<i>'+n+'</i>':'')+'</button>'}).join('')+'</div>';
  var top='<div class="ndtop"><span>Hoje, '+new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+(tot?' · '+tot+(tot>1?' novas':' nova'):'')+'</span>'+(tot?'<button type="button" class="link" data-ndlido>Marcar como lidas</button>':'')+'</div>';
  var SEC={mov:['Mexeu forte hoje','toque para o gráfico'],mine:['Suas ações',N.mine?N.mine+(N.mine>1?' novas':' nova'):''],big:['Grandes notícias','vários jornais'],div:['Dividendos',''],ide:['Ideias','']},body='';
  if(tab==='all')['mov','mine','big','div','ide'].forEach(function(k){if(!H[k])return;var h=H[k];
      if(k==='big'&&big.length>2)h=big.slice(0,2).map(function(x){return ndNews(x,'')}).join('')+'<button type="button" class="ndmore" data-ndt="big">Ver mais '+(big.length-2)+' ›</button>';
      if(k==='mine'&&rk.length+mine.length>3){var ms=rk.slice(0,3).map(alerta).join('')+mine.slice(0,Math.max(0,3-rk.length)).map(function(a){return ndNews(a[0],a[1])}).join('');h=ms+'<button type="button" class="ndmore" data-ndt="mine">Ver mais '+(rk.length+mine.length-3)+' ›</button>'}
      body+=ndSec(k,SEC[k][0],SEC[k][1])+h});
  else if(H[tab])body=ndSec(tab,SEC[tab][0],SEC[tab][1])+H[tab];
  setHtml(b,tabs+top+(body||(NT.d||ah||wm.length||dv.length?'<p class="muted ntmsg">'+(tab==='all'?'Nada importante novo por enquanto.':'Nada por aqui agora.')+'</p>':ntEmpty()))+
    '<p class="muted small ntn">'+bal('Aqui ficam o que mexeu forte no mercado hoje, as notícias das suas ações e as grandes (dadas por vários jornais ou com movimento forte, juros, guerra, petróleo...). As outras notícias estão no ícone de jornal, lá em cima. A barrinha do lado marca o que chegou desde a última vez que você abriu.','O que aparece aqui')+'</p>')}
document.addEventListener('click',function(e){var t=e.target&&e.target.closest&&e.target.closest('[data-ndlido]');if(!t)return;NT.seen=Date.now();try{localStorage.setItem(NTS,String(NT.seen))}catch(x){}ntBadge();ndRender()});
