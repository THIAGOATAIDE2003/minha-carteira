/* Aporte · js/sininho.js — gaveta de Notificações (sininho). 1.164.0: só uma lista curta, sem abas de assunto, sem resumo/agenda da semana.
   - Até 10 itens das últimas 24 h, as não lidas primeiro (barrinha colorida e título forte), depois as já vistas; nunca fica comprida.
   - Entram notícias importantes (ntBell: suas ações, 3+ jornais, importância alta, troca de CEO...), sem repetir o mesmo assunto (ndDup),
     e os avisos do app como se fossem notícia, com etiqueta: Mexeu forte hoje (mvAlerts), Provento (dvAlerts), Ideia (avAlertas/entAlerts), CVM (riAlerts).
   - Dois botões: Todas | Das suas ações (ND.tab 'all'/'mine'). Lido por item (ntNova/ntLer em noticias.js); fechar a gaveta não marca nada.
   ndItems() é a fonte única: a gaveta e o número do sininho (ntUnread) contam igual. */
var NDMAX=10,NDTOP=[['ibov',/(ibovespa|ibov | b3 )/],['dolar',/(dolar|cambio)/],['petro',/(petroleo|brent|opep|wti)/],['cripto',/(bitcoin|cripto|altcoin|ether)/],['fed',/( fed |federal reserve|powell|treasur|juros nos eua|juros dos eua)/],
  ['wall',/(wall street|nasdaq|s&p|dow jones|bolsas americanas|bolsas de nova york)/],['europa',/(bolsas europeias|europa fecha|stoxx)/],['asia',/(bolsas da asia|asia|nikkei|hang seng)/],['china',/(china|chines|pequim)/],['selic',/(selic|copom|banco central do brasil)/],['fiscal',/(fiscal|arcabouco|haddad)/]];
function ndLogo(k){var d=null;try{d=idxDef(k)}catch(e){}if(d)return '<span class="ndlg">'+((typeof MKEM!=='undefined'&&MKEM[k])||'•')+'</span>';try{return tkLogo(k,!isBR(k))}catch(e){return '<span class="ndlg">'+esc(String(k).slice(0,2))+'</span>'}}
function ndTok(t){var o={};ntNorm(t).replace(/[^a-z0-9 ]/g,' ').split(/\s+/).forEach(function(w){if(w.length>3&&!/^(sobre|para|como|apos|ainda|mais|semana|hoje|entre|depois|pelo|pela|com|veja)$/.test(w))o[w]=1});return o}
/* mesma notícia em outro jornal: metade ou mais das palavras do título menor em comum (e pelo menos 3) */
function ndDup(a,b){var n=0,ka=Object.keys(a),kb=Object.keys(b);ka.forEach(function(w){if(b[w])n++});return n>=3&&n>=Math.min(ka.length,kb.length)*0.5}
function ndItems(){
  var M=ntTermMap(),now=Date.now(),cut=now-24*36e5,o=[],held={},T=[];try{compute().held.forEach(function(x){held[x.p.ticker]=1})}catch(e){}
  /* sem repetir: título parecido (ndDup), 1 notícia por assunto do mercado (NDTOP: Ibovespa, dólar, petróleo...) e no máximo 2 por ação sua; a mais dada pelos jornais fica */
  var TP={},TK={};ntItems().filter(function(x){return x.d*1000>cut&&ntBell(x,M)}).sort(function(a,c){return (c.n-a.n)||(c.sc-a.sc)||(c.d-a.d)}).forEach(function(x){var tk=ndTok(x.t),w=ntWho(x,M),nt=' '+ntNorm(x.t)+' ',tp='';
    if(T.some(function(u){return ndDup(tk,u)}))return;NDTOP.some(function(r){if(r[1].test(nt)){tp=r[0];return true}});
    if(w){if((TK[w]||0)>=2)return;TK[w]=(TK[w]||0)+1}else if(tp){if(TP[tp])return;TP[tp]=1}T.push(tk);
    o.push({id:x.id,ts:x.d*1000,t:x.t,tag:w||(x.n>=2?x.n+' jornais':''),tc:w?'ndtk':'ndhot',sub:x.s+' · '+ntAgo(x.d),href:x.l,mine:!!w,imp:x.n*3+x.sc+(w?6:0)+(NTCEO.test(nt)?15:0)})});
  var al=function(a,tag,tc,mine,at){var id=alId(a);if(a.ts<cut||o.some(function(z){return z.id===id||(z.t===a.tx+(a.tk?' · '+a.tk:'')&&z.sub.indexOf(a.sub||'')===0)}))return;
    o.push({id:id,imp:35,ts:a.ts,t:a.tx+(a.tk?' · '+a.tk:''),tag:tag,tc:tc,sub:(a.sub||'')+(a.sub?' · ':'')+ntAgo(a.ts/1000),at:at||(a.tk?' data-ndw="'+esc(a.tk)+'"':''),mine:mine,lg:a.tk})};
  try{mvAlerts().forEach(function(m){var p=m.p;o.push({id:mvId(m),imp:40,ts:m.ts,t:m.n+(p>0?' sobe ':' cai ')+pf.format(Math.abs(p))+'%',tag:'Mexeu forte hoje',tc:p>0?'ndtg ndtg-up':'ndtg ndtg-dn',sub:(m.e?m.e.t:(p>0?'Alta forte hoje.':'Queda forte hoje.'))+' · '+ntAgo(m.ts/1000),at:' data-ndw="'+esc(m.k)+'"',mine:!!held[m.k],lg:m.k})})}catch(e){}
  try{riAlerts().forEach(function(a){al(a,'CVM','ndtg ndtg-cvm',true)})}catch(e){}
  try{crAlertas().forEach(function(a){al(a,'Crivo','ndtg ndtg-cvm',true)})}catch(e){}/* 1.170.0: ação sua que piorou no Crivo */
  try{dvAlerts().forEach(function(a){al(a,'Provento','ndtg ndtg-prov',true)})}catch(e){}
  try{avAlertas().forEach(function(a){if(a.ty==='ini')return;al(a,'Ideia','ndtg ndtg-ide',!!held[a.tk],a.tk?'':' data-ndi="1"')})}catch(e){}
  try{entAlerts().forEach(function(a){al(a,'Ideia','ndtg ndtg-ide',!!held[a.tk])})}catch(e){}
  o.forEach(function(z){z.nw=ntNova(z.id,z.ts)});return o}
function ndRow(z){var tag=z.tag?'<span class="'+z.tc+'">'+esc(z.tag)+'</span>':'',lb=(z.nw?'Novo: ':'')+z.t,
  inner=(z.lg?ndLogo(z.lg):'')+'<div class="ndtx"><b>'+esc(z.t)+'</b><span class="ndm">'+tag+'<span class="ndsb">'+esc(z.sub)+'</span></span></div>';
  if(z.href)return '<a class="ndi ndn'+(z.nw?' nw':'')+'" data-nid="'+esc(z.id)+'" href="'+esc(safeUrl(z.href))+'" target="_blank" rel="noopener noreferrer" aria-label="'+esc(lb)+'">'+inner+'</a>';
  return '<div class="ndi ndw ndal'+(z.nw?' nw':'')+'" data-nid="'+esc(z.id)+'"'+z.at+' role="button" tabindex="0" aria-label="'+esc(lb)+'">'+inner+'</div>'}
function ndRender(){
  var b=$('nd-b');if(!b)return;var tab=ND.tab==='mine'?'mine':'all',all=[],L;try{all=ndItems()}catch(e){all=[]}
  L=all.filter(function(z){return tab==='all'||z.mine});
  var nv=L.filter(function(z){return z.nw}).sort(function(a,c){return c.ts-a.ts}),vs=L.filter(function(z){return !z.nw}).sort(function(a,c){return c.ts-a.ts});
  /* as 10 mais importantes (novas primeiro), mostradas da mais recente para a mais antiga */
  var byImp=function(a,c){return (c.imp-a.imp)||(c.ts-a.ts)},byTs=function(a,c){return c.ts-a.ts};
  var show=nv.slice().sort(byImp).slice(0,NDMAX).sort(byTs),rest=vs.slice().sort(byImp).slice(0,Math.max(0,NDMAX-show.length)).sort(byTs),nn=all.filter(function(z){return z.nw}).length;
  var h='<div class="ntch ndt ndf">'+[['all','Todas'],['mine','Suas ações']].map(function(t){var n=t[0]==='mine'?all.filter(function(z){return z.mine&&z.nw}).length:0;return '<button type="button" data-ndt="'+t[0]+'" aria-pressed="'+(tab===t[0])+'">'+t[1]+(n?'<i>'+n+'</i>':'')+'</button>'}).join('')+'</div>'+
    '<div class="ndtop"><span>'+ndAt()+(nn?' · <b class="ndnl">'+nn+(nn>1?' novas':' nova')+'</b>':'')+'</span>'+(nn?'<button type="button" class="link" data-ndlido>Marcar lidas</button>':'')+'</div>';
  if(show.length)h+='<div class="ndsub">Novas</div>'+show.map(ndRow).join('');
  if(rest.length)h+='<div class="ndsub">Últimas 24 horas</div>'+rest.map(ndRow).join('');
  if(!show.length&&!rest.length)h+=NT.d||all.length?'<p class="muted ntmsg">'+(tab==='mine'?'Nada das suas ações nas últimas 24 horas.':'Nada importante nas últimas 24 horas.')+'</p>':ntEmpty();
  setHtml(b,h+'<p class="muted small ntn">'+bal('Só o que importa para investir, das últimas 24 horas e no máximo 10: notícias das suas ações, as dadas por vários jornais e as que mexem no mercado (juros, guerra, petróleo, troca de CEO...), mais os avisos do app (movimento forte, proventos, ideias). Sábado e domingo o filtro fica mais rígido. Uma notícia só sai de "Novas" quando você toca nela ou em "Marcar lidas": fechar a gaveta não apaga nada.','O que aparece aqui')+'</p>')}
document.addEventListener('click',function(e){var t=e.target&&e.target.closest&&e.target.closest('#nd [data-nid]');if(!t)return;ntLer(t.getAttribute('data-nid'));t.classList.remove('nw');ntBadge();setTimeout(function(){if(!$('nd').hidden)ndRender()},400)},true);
document.addEventListener('click',function(e){var t=e.target&&e.target.closest&&e.target.closest('[data-ndlido]');if(!t)return;NT.seen=Date.now();try{localStorage.setItem(NTS,String(NT.seen))}catch(x){}NTR={};try{localStorage.setItem(NTRK,'{}')}catch(x){}ntBadge();ndRender()});
/* "Notícias de HH:MM": hora em que o robô buscou (laranja se tem mais de 3 h) */
function ndAt(){var a=NT.d&&NT.d.at;if(!a)return 'Hoje, '+new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});var d=new Date(a*1000),h=d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}),
  dia=d.toDateString()===new Date().toDateString()?'':['dom','seg','ter','qua','qui','sex','sáb'][d.getDay()]+' '+fmtDate(d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)).slice(0,5)+', ',
  velho=Date.now()-a*1000>3*36e5;return '<span'+(velho?' class="ndold"':'')+'>Notícias de '+dia+h+'</span>'}
