/* Aporte · js/mercado-novo.js — Mercado novo (1.136.0, esboço aprovado em 09/12). Tela principal (MKV 'home'): busca, Destaques
   (lista própria DSTQ, o 1º grande com o gráfico de 30 dias, os outros deslizando; "Subindo/Caindo mais na sua lista"), "O que acompanho"
   (uma tabela com grupos coloridos: ações, fundos e ETFs, EUA, índices, moedas, cripto, commodities, juros; filtros; "na carteira")
   e "Mais do mercado" (6 atalhos para as telas que eram as abas Análise, Índices e Banco Central, que abrem com "‹ Mercado" = #mkvb). */
var DSTQDEF=['ibov','usd','SPY','btc'],DSED=false,MKF='all',MKG={},MKDL=0;/* MKDL 1 = tela de detalhe aberta por atalho de fora (sino): barra sem camada do Voltar */
try{MKG=JSON.parse(localStorage.getItem(LS+'-mkg')||'{}')||{}}catch(e){MKG={}}
try{var mf0=localStorage.getItem(LS+'-mkf');if(mf0)MKF=mf0}catch(e){}
function dstq(){var a=null;try{a=JSON.parse(localStorage.getItem(LS+'-dstq')||'null')}catch(e){}if(!Array.isArray(a))a=DSTQDEF;return a.filter(function(k){return !!idxDef(k)}).slice(0,8)}
function dstqSet(a){try{localStorage.setItem(LS+'-dstq',JSON.stringify(a))}catch(e){}}
var MKEM={ibov:'🇧🇷',ifix:'🏢',smll:'🇧🇷',idiv:'🇧🇷',SPY:'🇺🇸',QQQ:'🇺🇸',DIA:'🇺🇸',ACWI:'🌎',EEM:'🌏',GLD:'🥇',usd:'💵',eur:'💶',gbp:'💷',btc:'₿',eth:'◆',brent:'🛢️',wti:'🛢️',iron:'⛏️',silver:'🥈',copper:'🔶',soy:'🌱',corn:'🌽',coffee:'☕',natgas:'🔥',tnx:'🇺🇸',selic:'🏦',cdi:'🏦',ipca:'🛒','^FTSE':'🇬🇧','^FCHI':'🇫🇷','^GDAXI':'🇩🇪','^IBEX':'🇪🇸','FTSEMIB.MI':'🇮🇹'};
var MKGR=[['acao','Ações do Brasil','🇧🇷'],['fii','Fundos e ETFs','📦'],['eua','EUA','🇺🇸'],['idx','Índices','📊'],['moe','Moedas','💱'],['cri','Cripto','₿'],['cmd','Commodities','🛢️'],['jur','Juros e inflação','🏦']];
var MKFL=[['all','Todos'],['acao','Ações'],['fii','Fundos e ETFs'],['eua','Exterior'],['ixm','Índices e moedas'],['car','Na carteira']];
function mkGrpIdx(x){return x.src==='cmd'?(x.k==='tnx'?'jur':'cmd'):x.src==='usd'||x.src==='fx'?(x.k==='btc'||x.k==='eth'?'cri':'moe'):x.src==='selic'||x.src==='cdi'||x.src==='ipca'?'jur':'idx'}
function mkGrpTk(tk){return isBR(tk)?(fundOf(tk)?'acao':'fii'):'eua'}
/* mini gráfico (30 pregões) de uma série [[dia, valor]]; cor pelo sentido do período */
function mkSpk(d,w,h){if(!d||d.length<3)return '';return mkSpkV(d.slice(-30).map(function(r){return +r[1]}).filter(isFinite),w,h)}
/* desenha a linha com sombreamento embaixo; s = sentido (+1 verde, −1 vermelho; sem s, pelo começo × fim); base = fechamento anterior (linha pontilhada) */
function mkSpkV(p,w,h,s,base){if(!p||p.length<3)return '';var a=p.concat(base>0?[base]:[]),lo=Math.min.apply(null,a),hi=Math.max.apply(null,a),r=hi-lo||1,n=p.length,Y=function(v){return (h-2-(v-lo)/r*(h-4)).toFixed(1)};
  if(s==null)s=p[n-1]>p[0]?1:p[n-1]<p[0]?-1:0;var c=s>0?'var(--gain)':s<0?'var(--loss)':'var(--muted)',pts=p.map(function(v,i){return (i/(n-1)*w).toFixed(1)+' '+Y(v)}).join(' L');
  return '<svg class="mksp" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" aria-hidden="true"><path class="mka" d="M0 '+h+' L'+pts+' L'+w+' '+h+' Z" style="fill:'+c+'"/>'+(base>0?'<path class="mkb" d="M0 '+Y(base)+' L'+w+' '+Y(base)+'"/>':'')+'<path d="M'+pts+'" style="stroke:'+c+'"/></svg>'}
/* gráfico do dia (pontos de 5 min, como o 1D da tela do índice) para os destaques; se ainda não tiver, fica o de 30 dias. Ao chegar, redesenha o Mercado */
var MKIR={};
function mkIntra(k){var x=idxDef(k),D=MD.d&&MD.d.idx&&MD.d.idx[k],sym=D&&D.sym||(x&&x.s)||'';if(!x||!sym||/^(cdi|ipca|selic)$/.test(x.src))return null;
  var c=FIN['intra/'+sym];if(!c||(!c.p&&Date.now()-c.at>(c.err?60000:pxBase()?60000:240000))){var pr=finGet('intra',sym);if(pr&&pr.then&&!MKIR[sym]){MKIR[sym]=1;pr.then(function(){MKIR[sym]=0;if(CURT==='mercado'&&MKV==='home')try{renderMkt()}catch(e){}})}}
  var v=null;try{v=finView(sym,'1d')}catch(e){}return v&&v.st==='ok'&&v.hist.length>2?v:null}
function mkSer(k){var I=MD.d&&MD.d.idx&&MD.d.idx[k];return I&&I.d}
function mkSerTk(tk){var h=MD.d&&MD.d.hist&&MD.d.hist[tk];return h&&h.d}
function mkPct(p){return p!=null&&isFinite(p)?'<span class="mkpc '+cls(p)+'">'+sg0(p)+pf.format(Math.abs(p))+'%</span>':'<span class="mkpc">—</span>'}
/* uma linha da tabela (índice/moeda ou ação) */
function mkRowIdx(k,ed){var x=idxDef(k),o=null;try{o=idxVal(x)}catch(e){}
  return '<div class="mkr"'+(ed?'':' data-idxo="'+esc(k)+'" role="button" tabindex="0"')+'><span class="mkem">'+(MKEM[k]||'•')+'</span><span class="mkn"><b>'+esc(x.n)+'</b><small>'+esc(String(x.t).split(' (')[0])+'</small></span>'+mkSpk(mkSer(k),46,20)+
    '<span class="mkv"><b class="num">'+(o&&isFinite(o.v)?idxFmt(x,o.v):'—')+'</b>'+(o&&o.p!=null&&isFinite(o.p)?mkPct(o.p):'<span class="mkpc">'+esc(o&&o.sub||'sem dado')+'</span>')+'</span>'+
    (ed?'<button type="button" class="mkx" data-idxt="'+esc(k)+'" aria-label="Tirar '+esc(x.n)+'">✕</button>':'')+'</div>'}
function mkRowTk(tk,mine,ed){var lv=livePx(tk)||(S.quotes[tk]&&S.quotes[tk].price>0?{p:S.quotes[tk].price,pct:null}:null),F=isBR(tk)?brl:usd,p=lv&&lv.p>0?lv.p:null,nm='';try{nm=nomeEmp(tk)||''}catch(e){}nm=nm||(MKT.q[tk]&&MKT.q[tk].name)||'';
  return '<div class="mkr"'+(ed?'':' data-stk="'+esc(tk)+'" role="button" tabindex="0"')+'>'+tkLogo(tk,!isBR(tk))+'<span class="mkn"><b>'+esc(tk)+(mine?' <em class="mkcar">na carteira</em>':'')+'</b><small>'+esc(nm)+'</small></span>'+mkSpk(mkSerTk(tk),46,20)+
    '<span class="mkv"><b class="num">'+(p?F.format(p):'—')+'</b>'+mkPct(lv&&lv.pct)+'</span>'+(ed&&!mine?'<button type="button" class="mkx" data-wtog="'+esc(tk)+'" aria-label="Parar de acompanhar '+esc(tk)+'">✕</button>':'')+'</div>'}
/* destaques */
function mkDestaques(){var L=dstq(),st=mktState?mktState():[],b3=null;try{b3=st.filter(function(x){return x.m&&x.m.id==='br'})[0]}catch(e){}
  var h='<section class="mkd"><div class="mkh"><h2 class="ih2 mkhf"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c1 3 4 4.5 4 8.5a4 4 0 0 1-8 0c0-1.5.6-2.6 1.5-3.5.2 1.6 1 2.5 2 2.5-1-3 .5-5.5.5-7.5z"/><path d="M8 18.5a5.5 5.5 0 0 0 8 0"/></svg>Destaques</h2>'+
    (b3?'<span class="mkst'+(b3.on?' on':'')+'">B3 '+(b3.on?'aberta':'fechada')+'</span>':'')+'<button type="button" class="link" data-dsed="1">'+(DSED?'Pronto':'Editar')+'</button></div>';
  if(DSED){var S0=L.slice(),rest=IDX.filter(function(x){return S0.indexOf(x.k)<0});
    return h+'<div class="panel mkdse"><p class="muted small" style="margin:0 0 6px">O 1º fica grande. Use as setas para mudar a ordem (até 8).</p>'+S0.map(function(k,i){var x=idxDef(k);return '<div class="mkdl on"><button type="button" class="mkck" data-dsq="'+esc(k)+'" aria-pressed="true" aria-label="Tirar '+esc(x.n)+'">✓</button><span>'+(MKEM[k]||'')+' '+esc(x.n)+'</span>'+(i?'<button type="button" class="mkup" data-dsup="'+esc(k)+'" aria-label="Subir '+esc(x.n)+'">↑</button>':'')+'</div>'}).join('')+
      rest.map(function(x){return '<div class="mkdl"><button type="button" class="mkck" data-dsq="'+esc(x.k)+'" aria-pressed="false" aria-label="Pôr '+esc(x.n)+'"></button><span>'+(MKEM[x.k]||'')+' '+esc(x.n)+'</span></div>'}).join('')+'</div></section>'}
  if(!L.length)return h+'<p class="muted small">Nenhum destaque. Toque em Editar para escolher.</p></section>';
  var card=function(k,big){var x=idxDef(k),o=null;try{o=idxVal(x)}catch(e){}var p=o&&o.p!=null&&isFinite(o.p)?o.p:null,c=p==null?'':cls(p),d=mkSer(k),d30=d&&d.length>2?d.slice(-30):null,v30=d30&&d30[0][1]>0&&o&&isFinite(o.v)?(o.v/d30[0][1]-1)*100:null,iv=mkIntra(k);
    return '<div class="mkc '+(big?'big ':'')+c+'" data-idxo="'+esc(k)+'" role="button" tabindex="0"><small>'+(MKEM[k]||'')+' '+esc(x.n)+(big?' · hoje':'')+'</small><b class="num">'+(o&&isFinite(o.v)?idxFmt(x,o.v):'—')+'</b>'+(p!=null?mkPct(p):'<span class="mkpc">'+esc(o&&o.sub||'sem dado')+'</span>')+
      (iv?mkSpkV(iv.hist.map(function(q){return q.c}),big?300:110,big?54:24,p==null?null:p>0?1:p<0?-1:0,iv.o&&iv.o.prev):mkSpk(d,big?300:110,big?54:24))+(big&&v30!=null?'<span class="mk30">30 dias: <b class="'+cls(v30)+'">'+sg0(v30)+pf.format(Math.abs(v30))+'%</b></span>':'')+'</div>'};
  h+=card(L[0],1)+(L.length>1?'<div class="mkcs">'+L.slice(1).map(function(k){return card(k,0)}).join('')+'</div>':'');
  /* o que mais se mexe na sua lista hoje */
  var w=wlist().filter(function(t){return typeof t==='string'&&t}).map(function(tk){var lv=livePx(tk);return lv&&lv.pct!=null&&isFinite(lv.pct)?{tk:tk,p:lv.pct}:null}).filter(Boolean).sort(function(a,b){return b.p-a.p});
  if(w.length){var hi=w[0],lo=w[w.length-1],mv=[];if(hi.p>=0.005)mv.push(['up','Subindo mais na sua lista',hi]);if(lo.p<=-0.005&&lo!==hi)mv.push(['dn','Caindo mais',lo]);
    if(mv.length)h+='<div class="mkmv">'+mv.map(function(m){return '<button type="button" class="mkm '+m[0]+'" data-stk="'+esc(m[2].tk)+'"><small>'+m[1]+'</small><b>'+esc(m[2].tk)+' '+sg0(m[2].p)+pf.format(Math.abs(m[2].p))+'%</b></button>'}).join('')+'</div>'}
  return h+'</section>'}
/* o que acompanho: tabela única com grupos */
function mkLista(){var W=wlist(),mine={},R=null;try{R=compute();R.held.forEach(function(x){var tk=x&&x.p&&x.p.ticker;if(typeof tk==='string'&&tk&&x.p.market!=='RF'&&!x.p.rf&&x.p.qty>0)mine[tk]=1})}catch(e){}
  W=W.filter(function(t){return typeof t==='string'&&t});var tks=MKF==='car'?Object.keys(mine):W,ix=MKF==='car'?[]:idxSel(),g={};
  tks.forEach(function(tk){var k=mkGrpTk(tk);(g[k]=g[k]||[]).push(['t',tk])});ix.forEach(function(k){var x=idxDef(k);if(x){var gg=mkGrpIdx(x);(g[gg]=g[gg]||[]).push(['i',k])}});
  var ok=function(gk){return MKF==='all'||MKF==='car'||MKF===gk||(MKF==='ixm'&&/^(idx|moe|cri|cmd|jur)$/.test(gk))};
  var h='<div class="mkl"><div class="mkh"><h2 class="ih2 mkhs"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/></svg>Minha lista</h2><button type="button" class="link" data-mked="1">'+(MKED?'Pronto':'Editar')+'</button></div>'+
    '<div class="mkfl" role="group" aria-label="Mostrar">'+MKFL.map(function(f){return '<button type="button" data-mkf="'+f[0]+'" aria-pressed="'+(MKF===f[0])+'">'+f[1]+'</button>'}).join('')+'</div>';
  h+='</div>';/* 1.149.0: cabeçalho e filtros (.mkl) ficam embaixo das colunas, e a busca por último, tudo no mesmo bloco .mkbox */
  if(!MKED){var pn=mkPaineis(g,mine,ok);return '<section class="panel mkbox">'+(pn||'<p class="muted small mkvz">'+(MKF==='car'?'Nenhuma ação na carteira.':'Nada aqui ainda. Use a busca abaixo para acompanhar ações, ETFs, índices e moedas.')+'</p>')+h+mkBusca()+'</section>'}
  h='<section class="panel mkbox mked">'+h;
  var any=0;MKGR.forEach(function(gr){var it=g[gr[0]];if(!it||!it.length||!ok(gr[0]))return;any=1;var fe=!!MKG[gr[0]];
    h+='<div class="mkg mkg-'+gr[0]+'"><button type="button" class="mkgl" data-mkg="'+gr[0]+'" aria-expanded="'+!fe+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M'+(fe?'9 6l6 6-6 6':'6 9l6 6 6-6')+'"/></svg>'+gr[2]+' '+gr[1]+' <span>'+it.length+'</span></button>'+
      (fe?'':it.map(function(r){return r[0]==='t'?mkRowTk(r[1],!!mine[r[1]],MKED):mkRowIdx(r[1],MKED)}).join(''))+'</div>'});
  if(!any)h+='<p class="muted small" style="margin:6px 0">'+(MKF==='car'?'Nenhuma ação na carteira.':'Nada aqui ainda. Use a busca abaixo para acompanhar ações, ETFs, índices e moedas.')+'</p>';
  return h+'<p class="note">Toque no ✕ para tirar. Para pôr outro, use a busca abaixo.</p>'+mkBusca()+'</section>'}
/* 1.144.0: a lista em painéis: Brasil, Exterior e Índices em 3 colunas; Commodities e Moedas embaixo. Poucos itens por painel e "Ver mais" (MKPX) abre o resto ali mesmo. Editar volta para a lista de linhas (com ✕) */
/* 1.166.0: sem limite por painel (o que manda é o limite da coluna, MKCOL em mercado-colunas.js) */
var MKPX={},MKPN=[['br','🇧🇷','Brasil',['acao','fii'],99],['ex','🌎','Exterior',['eua'],99],['ix','📊','Índices',['idx','jur'],99],['cm','🛢️','Commodities',['cmd'],99],['mo','💱','Moedas',['moe','cri'],99]];
var MKPNM={brent:'Brent',wti:'Petróleo WTI',iron:'Minério',GLD:'Ouro',DIA:'Dow Jones',silver:'Prata',copper:'Cobre'};
function mkPnItem(r,mine){var tk=r[1],o,nm,sp,val,pc,at;
  var pre=null;if(r[0]==='t'){var lv=livePx(tk),F=isBR(tk)?brl:usd,q0=S.quotes[tk];if(!lv&&q0&&q0.price>0)lv={p:q0.price,pct:null};try{pre=mkPre(tk)}catch(e){}if(pre)lv={p:pre.p,pct:pre.pct};nm=tk;sp=mkSpk(mkSerTk(tk),42,18);val=lv&&lv.p>0?F.format(lv.p).replace(/US\$\s*/,'$'):'—';pc=lv&&lv.pct;o=tkLogo(tk,!isBR(tk));at=' data-stk="'+esc(tk)+'"'}
  else{var x=idxDef(tk),v=null;try{v=idxVal(x)}catch(e){}nm=MKPNM[tk]||x.n;sp=mkSpk(mkSer(tk),42,18);
    val=v&&isFinite(v.v)?idxFmt(x,v.v).replace(' pts','').replace(/US\$\s*/,'$'):'—';pc=v&&v.p;o='<span class="pe">'+(MKEM[tk]||'•')+'</span>';at=' data-idxo="'+esc(tk)+'"'}
  var pl='<span class="pnpc '+(pc==null||!isFinite(pc)?'':pre?'pnpre':cls(pc))+'"'+(pre?' title="Pré-mercado"':'')+'>'+(pc==null||!isFinite(pc)?(r[0]==='i'&&v&&v.sub?esc(String(v.sub).slice(0,10)):'—'):sg0(pc)+pf.format(Math.abs(pc))+'%')+'</span>';
  return '<div class="pni'+(String(nm).length>5?' pnln':'')+'"'+at+' role="button" tabindex="0">'+o+'<b>'+esc(nm)+(mine&&mine[tk]?'<i class="pncar" title="na carteira" aria-label="na carteira"></i>':'')+'</b><span class="pnv num'+(String(val).length>11?' pnlg':'')+'">'+String(val).replace(/^(R\$|US\$|\$)(\s|\u00a0)?/,'<span class="pncur">$1$2</span>')+'</span><span class="pnr">'+sp+pl+'</span></div>'}
function mkPaineis(g,mine,ok){var P=MKPN.map(function(p){var l=[];p[3].forEach(function(k){if(g[k]&&ok(k))l=l.concat(g[k])});return {p:p,l:l}}).filter(function(x){return x.l.length});if(!P.length)return '';
  var pnl=function(x){var p=x.p,ab=!!MKPX[p[0]],n=ab?x.l.length:p[4];return '<section class="pnl pn-'+p[0]+'"><button type="button" class="pnh" data-mkpx="'+p[0]+'" aria-expanded="'+ab+'"><span class="fl">'+p[1]+'</span><b>'+p[2]+'</b><i aria-hidden="true">'+(x.l.length>p[4]?(ab?'⌃':'›'):'')+'</i></button><div class="pnb">'+x.l.slice(0,n).map(function(r){return mkPnItem(r,mine)}).join('')+'</div>'+(x.l.length>p[4]?'<button type="button" class="pnm" data-mkpx="'+p[0]+'">'+(ab?'Ver menos':'Ver mais ('+(x.l.length-p[4])+')')+' '+(ab?'⌃':'›')+'</button>':'')+'</section>'};
  /* 1.149.0: 3 colunas: Brasil | Exterior, Commodities e Moedas empilhados, cada um no seu espaço | Índices. A do meio é um pouco mais larga para os nomes caberem */
  /* 1.167.0: Brasil | Exterior, Commodities e Moedas | Índices. Cada coluna é um .pncol (mkFit ajusta o tamanho das linhas para caber na tela) */
  var by=function(re){return P.filter(function(x){return re.test(x.p[0])})},C=[],c1=by(/^br$/),c2=by(/^ex$/).concat(by(/^(cm|mo)$/)),c3=by(/^ix$/);
  if(c1.length)C.push(['c1',c1.map(pnl).join(''),'1fr']);if(c2.length)C.push(['c2',c2.map(pnl).join(''),'1.1fr']);if(c3.length)C.push(['c3',c3.map(pnl).join(''),'1fr']);
  return '<div class="pn3" style="grid-template-columns:'+C.map(function(c){return 'minmax(0,'+c[2]+')'}).join(' ')+'">'+C.map(function(c){return '<div class="pncol pnc-'+c[0]+'" data-pnc="'+c[0]+'">'+c[1]+'</div>'}).join('')+'</div>'}
/* mais do mercado: as telas que eram as abas Análise, Índices e Banco Central */
/* 1.150.0: o Analisar tem 5 áreas, cada uma com tela própria (antes 4 dos 6 atalhos abriam a mesma tela com a mesma barra em cima) */
var MKMAIS=[['rank','Análise','🏆','c4'],['cen','Cenário','🌎','c1']];/* 1.172.0: o Radar saiu (com o Crivo, a nota única e os avisos de ideias) *//* 1.156.0: Comprar agora + Descobrir viraram Ideias (abas Sua lista | Sua carteira | Novas); Comparar saiu */
var MKTIT={ana:'Análise',fg:'Medo e ganância',bc:'Banco Central',opp:'Ideias',gar:'Ideias',rank:'Análise',ini:'Análise',cen:'Cenário econômico'};
function mkMais(){var g=MD.d&&MD.d.fg,sv=null,r=null;try{sv=idxVal(idxDef('selic'))}catch(e){}try{r=opData()}catch(e){}
  var v={opp:r&&r.W&&r.W.length?r.W.length+' na lista':'da sua lista',gar:'garimpo',cmp:'duas ações',rank:'por setor',fg:g&&g.score>=0?Math.round(g.score)+' · '+fgZ(g.score)[0]:'—',bc:sv&&isFinite(sv.v)?'Selic '+pf.format(sv.v).replace(/,00$/,'')+'%':'Selic, IPCA'};
  return '<h2 class="ih2 mkhm" style="margin:4px 4px 8px"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg>Mais do mercado</h2>'+
    '<nav class="mkmais" aria-label="Mais do mercado">'+MKMAIS.map(function(m){return '<button type="button" class="iti mki-'+m[0]+'" data-mkgo="'+m[0]+'"><svg class="atic" viewBox="0 0 24 24" aria-hidden="true">'+m[2]+'</svg><span class="atn">'+m[1]+'</span><span class="atvv"><b>'+esc(v[m[0]])+'</b></span></button>'}).join('')+'</nav>'}
/* barra "‹ Mercado  título" das telas de detalhe (camada do Voltar) */
function mkBar(){var b=$('mkvb');if(!b)return;var on=MKV!=='home';if(!on)MKDL=0;b.hidden=!on||!!MKDL;var t0=$('mkvb2');if(t0)t0.hidden=!on||!MKDL;if(on){var sub=MKV==='ana'&&ANV!=='ini',t=MKV==='ana'?(sub?anTit():'Análise'):MKTIT[MKV]||'';$('mkvt').textContent=t;if($('mkvt2'))$('mkvt2').textContent=t;/* 1.174.0: dentro da Análise o voltar leva à tela inicial dela */[b,t0].forEach(function(x){var bk=x&&x.querySelector('.cvbk');if(bk){bk.querySelector('span').textContent=sub?'Análise':'Mercado';bk.setAttribute('aria-label',sub?'Voltar para a Análise':'Voltar para o Mercado')}})}}
function mkVolta(){if(MKV==='home')return;if(MKV==='ana'&&ANV!=='ini'){if(ANV==='cmp'&&ANBK==='set'){ANV='set';ANBK=''}else ANV='ini';try{$('mk-q').value=''}catch(e){}renderMkt();try{window.scrollTo(0,0)}catch(e){}return}MKV='home';MKDL=0;try{$('mk-q').value=''}catch(e){}renderMkt();try{window.scrollTo(0,0)}catch(e){}}
function mkHome(){return mkAnalisar()+mkLista()}/* 1.152.2: sem o título "Analisar"; os 5 botões ficam maiores *//* 1.149.0: sem Destaques; os 6 atalhos do Analisar em quadrinhos no topo e o bloco da lista embaixo */
function mkBusca(){var q0='';try{q0=$('mk-q')?$('mk-q').value:''}catch(e){}return '<div class="srch"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="mk-q" type="search" placeholder="Buscar ação, ETF, índice ou moeda" autocomplete="off" value="'+esc(q0)+'"></div><div id="mk-res" class="panel mkrp" hidden></div>'}
/* 1.142.0: duas telas no Mercado. Acompanhar = a tela de sempre (mkHome, sem nenhuma mudança). Analisar = os mesmos 6 atalhos do "Mais do mercado", grandes e em lista. Abre sempre no Acompanhar */
var MKAN=0;
/* chave (1.142.1): barra com ícones, destaque roxo que desliza (MKANV = de onde veio, para animar), pontinhos e a dica de arrastar nas 3 primeiras vezes */
var MKANV=-1,MKANH=0;try{MKANH=+localStorage.getItem(LS+'-mkanh')||0}catch(e){}
function mkAnBar(){var an=MKANV>=0&&MKANV!==MKAN?(MKAN?' anr':' anl'):'';MKANV=MKAN;
  return '<div class="mktg" role="group" aria-label="Tela do Mercado"><div class="mktg-in'+(MKAN?' r':'')+an+'" aria-hidden="true"></div>'+
    '<button type="button" data-mkan="0" aria-pressed="'+(!MKAN)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>Acompanhar</button>'+
    '<button type="button" data-mkan="1" aria-pressed="'+(!!MKAN)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19h16M6 16l4-5 3 3 5-7"/><circle cx="18" cy="7" r="1.5"/></svg>Analisar</button></div>'+
    '<div class="mkdots" aria-hidden="true"><i'+(MKAN?'':' class="on"')+'></i><i'+(MKAN?' class="on"':'')+'></i></div>'+(MKANH<3?'<p class="mkhint">arraste para o lado para trocar de tela</p>':'')}
function mkAnSet(v){v=0;/* 1.149.0: não há mais as duas telas */if(v===MKAN)return;MKAN=v;if(MKANH<3){MKANH++;try{localStorage.setItem(LS+'-mkanh',MKANH)}catch(e){}}renderMkt();var el=$('mkbody')||$('mkttab');if(el){el.classList.remove('mksl','mksr');void el.offsetWidth;el.classList.add(v?'mksl':'mksr')}}
/* arrastar de lado na tela principal do Mercado troca Acompanhar ⇄ Analisar; não atrapalha o que já rola de lado (destaques, filtros) nem a rolagem para cima e para baixo */
var MKSW=null;
document.addEventListener('touchstart',function(e){var t=e.target,m=$('mkttab');MKSW=null;if(!m||m.hidden||MKV!=='home'||!m.contains(t)||e.touches.length!==1)return;
  for(var n=t;n&&n!==m;n=n.parentElement){if(n.scrollWidth>n.clientWidth+4){var ox=getComputedStyle(n).overflowX;if(ox==='auto'||ox==='scroll')return}if(n.tagName==='INPUT')return}
  MKSW={x:e.touches[0].clientX,y:e.touches[0].clientY}},{passive:true});
document.addEventListener('touchend',function(){MKSW=null},{passive:true});/* 1.149.0: o arrastar de lado não troca mais de tela (Acompanhar e Analisar viraram uma tela só) */
var MKAND={opp:'Ações da sua lista com preço bom',gar:'Ações fora da sua lista para conhecer',cmp:'Lado a lado, número por número',rank:'Todas as ações, por setor',fg:'O humor do mercado agora',bc:'Selic, IPCA e o que o Copom decidiu'};
function mkAnalisar(){return '<nav class="mka5" aria-label="Analisar">'+MKMAIS.map(function(m){return '<button type="button" class="mkal mki-'+m[0]+'" data-mkgo="'+m[0]+'" style="--k:var(--'+m[3]+')"><i aria-hidden="true">'+m[2]+'</i><b>'+esc(m[1])+'</b></button>'}).join('')+'</nav>'}
document.addEventListener('click',function(e){var t=e.target;if(!t||!t.closest)return;
  var go=t.closest('[data-mkgo]');if(go){var k=go.getAttribute('data-mkgo');if(k==='comp'||k==='opp'||k==='gar'||k==='desc'||k==='rank')k='ini';MKDL=0;if(k==='fg'||k==='bc'||k==='cen')MKV=k;else{MKV='ana';ANV=k;try{localStorage.setItem(LS+'-anv',ANV)}catch(x){}}
    try{$('mk-q').value=''}catch(x){}renderMkt();try{window.scrollTo(0,0)}catch(x){}return}
  var px=t.closest('[data-mkpx]');if(px){var k=px.getAttribute('data-mkpx');MKPX[k]=MKPX[k]?0:1;renderMkt();return}
  var an=t.closest('[data-mkan]');if(an){mkAnSet(an.getAttribute('data-mkan')==='1');return}
  if(t.closest('[data-mkback]')){mkVolta();return}
  var f=t.closest('[data-mkf]');if(f){MKF=f.getAttribute('data-mkf');try{localStorage.setItem(LS+'-mkf',MKF)}catch(x){}renderMkt();return}
  var g=t.closest('[data-mkg]');if(g){var gk=g.getAttribute('data-mkg');MKG[gk]=!MKG[gk];try{localStorage.setItem(LS+'-mkg',JSON.stringify(MKG))}catch(x){}renderMkt();return}
  if(t.closest('[data-dsed]')){DSED=!DSED;renderMkt();return}
  var q=t.closest('[data-dsq]');if(q){var k2=q.getAttribute('data-dsq'),L=dstq();if(L.indexOf(k2)>=0)L=L.filter(function(x){return x!==k2});else if(L.length<8)L.push(k2);dstqSet(L);renderMkt();return}
  var u=t.closest('[data-dsup]');if(u){var k3=u.getAttribute('data-dsup'),L2=dstq(),i=L2.indexOf(k3);if(i>0){L2.splice(i,1);L2.splice(i-1,0,k3);dstqSet(L2)}renderMkt()}});
