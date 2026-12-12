/* Aporte · js/sininho.js — gaveta de Notificações (sininho), 1.148.0. Faz parte do app dividido em vários arquivos (veja a ordem em index.html).
   Abas numa linha só (Tudo, Mercado, Suas ações, Grandes notícias, Dividendos, Ideias) com o número de novas; "Hoje, HH:MM · N novas" + Marcar como lidas;
   no Tudo, seções com título e ícone: Mexeu forte hoje (mvAlerts), Suas ações (manchetes ligadas a um ativo seu, com a etiqueta do código, + riscos da CVM),
   Grandes notícias (3+ jornais ou muito importantes; 2 no Tudo e "Ver mais"), Dividendos (dvAlerts) e Ideias (avisos + faixa confortável).
   Itens continuam com a classe .ndi (e .nw quando chegaram depois da última abertura): ndN conta as novas por aí. Contas e filtros são os de noticias.js. */
var NDTAB=[['all','Tudo'],['mov','Mercado'],['mine','Suas ações'],['big','Grandes notícias'],['div','Dividendos'],['ide','Ideias']];
var NDIC={sem:['📊','c1'],agd:['🗓️','c4'],mov:['📉','loss'],mine:['💼','accent'],big:['🌎','c2'],div:['💰','gain'],ide:['💡','c4']};
function ndSec(k,tit,sub){var c=NDIC[k];return '<div class="ndsec"><span class="ndsi" style="--k:var(--'+c[1]+')">'+c[0]+'</span><b>'+tit+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div>'}
function ndLogo(k){var d=null;try{d=idxDef(k)}catch(e){}if(d)return '<span class="ndlg">'+((typeof MKEM!=='undefined'&&MKEM[k])||'•')+'</span>';try{return tkLogo(k,!isBR(k))}catch(e){return '<span class="ndlg">'+esc(String(k).slice(0,2))+'</span>'}}
function ndNews(x,tk){return '<a class="ndi ndn'+(ntNova(x.id,x.d*1000)?' nw':'')+'" data-nid="'+esc(x.id)+'" href="'+esc(safeUrl(x.l))+'" target="_blank" rel="noopener noreferrer"><b>'+esc(x.t)+'</b><span class="ndm">'+(tk?'<span class="ndtk">'+esc(tk)+'</span>':x.n>=2?'<span class="ndhot">'+x.n+' jornais</span>':'')+'<span>'+esc(x.s)+' · '+ntAgo(x.d)+'</span></span></a>'}
var NDX='',NDJV=false;
function ndRender(){
  var b=$('nd-b');if(!b)return;var M=ntTermMap(),now=Date.now(),mine=[],big=[];
  ntItems().filter(function(x){return x.d*1000>now-36*3600000&&!ntAoVivo(x)}).sort(function(a,c){return c.d-a.d}).forEach(function(x){var tk=ntWho(x,M);if(tk)mine.push([x,tk]);else if(ntBig(x))big.push(x)});
  var wm=[],dv=[],en=[],rk=[],ah='';try{wm=mvAlerts()}catch(e){}try{dv=dvAlerts()}catch(e){}try{en=entAlerts()}catch(e){}try{rk=riAlerts()}catch(e){}try{ah=avHtml()}catch(e){}
  var alerta=function(a){return '<div class="ndi ndw ndal'+(ntNova(alId(a),a.ts)?' nw':'')+'" data-nid="'+esc(alId(a))+'" data-ndw="'+esc(a.tk)+'">'+ndLogo(a.tk)+'<div><b>'+esc(a.tx)+' · '+esc(a.tk)+'</b><span>'+esc(a.sub)+'</span></div></div>'};
  var mvH=function(m){var p=m.p;return '<div class="ndi ndw ndmv'+(ntNova(mvId(m),m.ts)?' nw':'')+'" data-nid="'+esc(mvId(m))+'" data-ndw="'+esc(m.k)+'">'+ndLogo(m.k)+'<b>'+esc(m.n)+'</b><span class="ndpc '+(p>0?'gain':'loss')+'">'+(p>0?'▲ ':'▼ ')+pf.format(Math.abs(p))+'%</span><p>'+(m.e?esc(m.e.t):(p>0?'Alta forte hoje.':'Queda forte hoje.')+' Toque para ver o gráfico.')+'</p><small class="ndmk">Mexeu forte hoje</small></div>'};
  var H={
    mov:wm.map(mvH).join(''),
    mine:rk.map(alerta).join('')+mine.map(function(a){return ndNews(a[0],a[1])}).join(''),
    big:big.map(function(x){return ndNews(x,'')}).join(''),
    div:dv.map(alerta).join(''),
    ide:ah+en.map(alerta).join('')};
  var N={},tot=0;Object.keys(H).forEach(function(k){N[k]=ndN(H[k]);tot+=N[k]});
  var tab=ND.tab==='not'?'mine':ND.tab;if(!NDTAB.some(function(t){return t[0]===tab}))tab='all';
  var tabs='<div class="ntch ndt">'+NDTAB.map(function(t){var n=t[0]==='all'?0:N[t[0]];return '<button type="button" data-ndt="'+t[0]+'" aria-pressed="'+(tab===t[0])+'">'+t[1]+(n?'<i>'+n+'</i>':'')+'</button>'}).join('')+'</div>';
  var top='<div class="ndtop"><span>'+ndAt()+(tot?' · <b class="ndnl">'+tot+(tot>1?' não lidas':' não lida')+'</b>':'')+'</span>'+(tot?'<button type="button" class="link" data-ndlido>Marcar lidas</button>':'')+'</div>';
  var SEC={mov:['Mexeu forte hoje','toque para o gráfico'],mine:['Suas ações',N.mine?N.mine+(N.mine>1?' novas':' nova'):''],big:['Grandes notícias','vários jornais'],div:['Dividendos',''],ide:['Ideias','']},body='';
  if(tab==='all'){
    /* 1.163.0: uma lista só. Não lidas primeiro (tudo o que é novo, de todos os tipos), depois Já vistas (2 + "Ver mais") */
    var IT=[];wm.forEach(function(m){IT.push(mvH(m))});rk.forEach(function(a){IT.push(alerta(a))});mine.forEach(function(a){IT.push(ndNews(a[0],a[1]))});big.forEach(function(x){IT.push(ndNews(x,''))});
    dv.forEach(function(a){IT.push(alerta(a))});en.forEach(function(a){IT.push(alerta(a))});if(ah)IT.push(ah);
    var nv=IT.filter(function(h){return ndN(h)}),vs=IT.filter(function(h){return !ndN(h)});
    if(ntFds())body+=ndCards();
    body+=nv.length?'<div class="ndsub">Não lidas <span class="ndcnt">'+ndN(nv.join(''))+'</span></div>'+nv.join(''):(IT.length?'<p class="muted ndok">✓ Nada novo. Você já viu tudo.</p>':'');
    if(vs.length)body+='<div class="ndsub">Já vistas</div>'+vs.slice(0,NDJV?vs.length:2).join('')+(vs.length>2&&!NDJV?'<button type="button" class="ndmore" data-ndjv>Ver mais '+(vs.length-2)+' já vistas ›</button>':'');
  }
  else if(H[tab])body=ndSec(tab,SEC[tab][0],SEC[tab][1])+H[tab];
  setHtml(b,tabs+top+(body||(NT.d||ah||wm.length||dv.length?'<p class="muted ntmsg">'+(tab==='all'?'Nada importante novo por enquanto.':'Nada por aqui agora.')+'</p>':ntEmpty()))+
    '<p class="muted small ntn">'+bal('Aqui ficam o que mexeu forte no mercado hoje, as notícias das suas ações e as grandes (dadas por vários jornais ou com movimento forte, juros, guerra, petróleo...). As outras notícias estão no ícone de jornal, lá em cima. Uma notícia só sai de "Não lidas" quando você toca nela ou em "Marcar lidas": fechar a gaveta não apaga nada.','O que aparece aqui')+'</p>')}
/* sábado e domingo: Resumo e Agenda da semana em 2 cartões lado a lado; tocar abre o completo logo abaixo (NDX) */
function ndCards(){var D=MD&&MD.d,r='',ok=0;[['ibov','Ibovespa'],['SPY','S&P 500'],['btc','Bitcoin']].forEach(function(x){var p=ndWk(D&&D.idx&&D.idx[x[0]]&&D.idx[x[0]].w);if(p==null)return;ok=1;r+='<span class="ndcr"><span>'+x[1]+'</span><b class="num '+cls(p)+'">'+sg0(p)+pf.format(Math.abs(p))+'%</b></span>'});
  var E=ndAgdE(),nx=null,dd=function(d){return d.slice(8,10)+'/'+d.slice(5,7)},cur=function(t){return t.replace(/ decide.*| \(.*\)/,'')};try{nx=CENAG.filter(function(a){return a[0]>today()})[0]}catch(e){}
  var ag=E.length?'<span class="ndcw">'+E.length+(E.length>1?' compromissos':' compromisso')+' em 7 dias</span><span class="ndcw">'+esc(dd(E[0][0])+' · '+cur(E[0][2]))+'</span>':'<span class="ndcw">Nada nos próximos 7 dias</span>'+(nx?'<em>Próximo: '+esc(cur(nx[1])+' '+dd(nx[0]))+'</em>':'');
  var h='<div class="ndcards"><button type="button" class="ndcard" data-ndx="sem" style="--k:var(--c1)" aria-expanded="'+(NDX==='sem')+'"><small>📊 Semana</small>'+(ok?r:'<span class="ndcw">Sem dados ainda</span>')+'<em>'+(NDX==='sem'?'Fechar ‹':'Ver resumo ›')+'</em></button>'+
    '<button type="button" class="ndcard" data-ndx="agd" style="--k:var(--c4)" aria-expanded="'+(NDX==='agd')+'"><small>🗓️ Agenda</small>'+ag+'<em>'+(NDX==='agd'?'Fechar ‹':'Ver agenda ›')+'</em></button></div>';
  if(NDX==='sem'){var sm=ndSem();h+=ndSec('sem','Resumo da semana','como fechou')+(sm||'<p class="muted small">Sem dados da semana ainda.</p>')}
  if(NDX==='agd')h+=ndSec('agd','Agenda da semana','o que vem por aí')+ndAgd();
  return h}
document.addEventListener('click',function(e){var t=e.target&&e.target.closest&&e.target.closest('#nd [data-ndx],#nd [data-ndjv]');if(!t)return;if(t.dataset.ndx!=null)NDX=NDX===t.dataset.ndx?'':t.dataset.ndx;else NDJV=true;ndRender()});
/* tocar numa notícia ou aviso marca só ele como lido */
document.addEventListener('click',function(e){var t=e.target&&e.target.closest&&e.target.closest('#nd [data-nid]');if(!t)return;ntLer(t.getAttribute('data-nid'));t.classList.remove('nw');ntBadge();setTimeout(function(){if(!$('nd').hidden)ndRender()},400)},true);
document.addEventListener('click',function(e){var t=e.target&&e.target.closest&&e.target.closest('[data-ndlido]');if(!t)return;NT.seen=Date.now();try{localStorage.setItem(NTS,String(NT.seen))}catch(x){}NTR={};try{localStorage.setItem(NTRK,'{}')}catch(x){}NDJV=false;ntBadge();ndRender()});

/* 1.162.0: "Notícias de HH:MM" (hora em que o robô buscou; laranja se tem mais de 3 h), e no sábado e no domingo, no topo do Tudo:
   Resumo da semana (Ibovespa, S&P 500 e bitcoin pelo fechamento semanal do robô; o dólar ficou de fora porque o fechamento semanal do Yahoo (BRL=X) destoa do fechamento que os jornais dão, suas ações que mais mexeram e as notícias mais dadas)
   e Agenda da semana (Copom/Fed/IPCA da agenda oficial CENAG, feriado da B3, data-com e pagamento dos seus proventos nos próximos 7 dias). Nada disso conta como novo. */
function ndAt(){var a=NT.d&&NT.d.at;if(!a)return 'Hoje, '+new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});var d=new Date(a*1000),h=d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}),
  dia=d.toDateString()===new Date().toDateString()?'':['dom','seg','ter','qua','qui','sex','sáb'][d.getDay()]+' '+fmtDate(d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)).slice(0,5)+', ',
  velho=Date.now()-a*1000>3*36e5;return '<span'+(velho?' class="ndold"':'')+'>Notícias de '+dia+h+'</span>'}
function ndWk(w){if(!w||w.length<2)return null;var d=new Date(),dw=d.getDay(),mon=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)-((dw+6)%7),ref=null,last=w[w.length-1][1];
  for(var i=w.length-1;i>=0;i--)if(w[i][0]<=mon-7){ref=w[i][1];break}return ref>0&&last>0?(last/ref-1)*100:null}
function ndSem(){var D=MD&&MD.d;if(!D)return '';var row=function(ic,nm,p){return '<div class="ndwk"><span>'+ic+' '+esc(nm)+'</span><b class="num '+cls(p)+'">'+sg0(p)+pf.format(Math.abs(p))+'%</b></div>'},h='';
  [['ibov','Ibovespa'],['SPY','S&P 500'],['btc','Bitcoin']].forEach(function(x){var p=ndWk(D.idx&&D.idx[x[0]]&&D.idx[x[0]].w);if(p!=null)h+=row(MKEM[x[0]]||'•',x[1],p)});
  var mv=[];try{compute().held.forEach(function(x){var t=x.p.ticker,hs=(D.hist&&D.hist[t])||(D.histx&&D.histx[t]),p=ndWk(hs&&hs.w);if(p!=null)mv.push([t,p])})}catch(e){}
  mv.sort(function(a,b){return Math.abs(b[1])-Math.abs(a[1])});if(mv.length)h+='<div class="ndwkh">Suas ações que mais mexeram</div>'+mv.slice(0,3).map(function(m){return row('💼',m[0],m[1])}).join('');
  var nt=ntItems().filter(function(x){return !ntAoVivo(x)&&x.n>=2}).sort(function(a,b){return b.n-a.n||b.sc-a.sc}).slice(0,3);if(nt.length)h+='<div class="ndwkh">Mais dadas pelos jornais</div>'+nt.map(function(x){return ndNews(x,'')}).join('');
  return h?'<div class="ndwkb">'+h+'</div>':''}
function ndAgdE(){var td=today(),fim=new Date(td+'T12:00:00');fim.setDate(fim.getDate()+7);var ate=fim.toISOString().slice(0,10),E=[],dd=function(d){return ['dom','seg','ter','qua','qui','sex','sáb'][new Date(d+'T12:00:00').getDay()]+' '+d.slice(8,10)+'/'+d.slice(5,7)};
  try{CENAG.forEach(function(a){if(a[0]>td&&a[0]<=ate)E.push([a[0],'🏛️',a[1]])})}catch(e){}
  for(var i=1;i<=7;i++){var x=new Date(td+'T12:00:00');x.setDate(x.getDate()+i);var y=x.toISOString().slice(0,10),w=x.getDay();if(w>0&&w<6&&b3Hol(y))E.push([y,'🔒','B3 fechada (feriado)'])}
  try{pvItems().forEach(function(p){if(!p.tk||p.st==='rec')return;if(p.dc&&p.dc>td&&p.dc<=ate)E.push([p.dc,'📌','Data-com de '+p.tk+' ('+p.tipo+'): quem tiver a ação até esse dia recebe']);
    if(p.pay&&p.pay>td&&p.pay<=ate)E.push([p.pay,'💰',p.tk+' paga '+(p.liq>0?'cerca de '+brl.format(p.liq):p.tipo)])})}catch(e){}
  E.sort(function(a,b){return a[0]<b[0]?-1:a[0]>b[0]?1:0});return E}
function ndAgd(){var E=ndAgdE(),dd=function(d){return ['dom','seg','ter','qua','qui','sex','sáb'][new Date(d+'T12:00:00').getDay()]+' '+d.slice(8,10)+'/'+d.slice(5,7)};
  return '<div class="ndwkb">'+(E.length?E.map(function(e){return '<div class="ndag"><small>'+dd(e[0])+'</small><span>'+e[1]+' '+esc(e[2])+'</span></div>'}).join(''):'<p class="muted small" style="margin:0">Nada marcado para os próximos 7 dias: sem Copom, Fed, feriado ou provento seu.</p>')+'</div>'}
