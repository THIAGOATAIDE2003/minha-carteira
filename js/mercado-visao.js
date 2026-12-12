/* Aporte · js/mercado-visao.js — Mercado: resumo do mercado, futuros, resultados trimestrais e relatório (parte 3 de 4). Faz parte do antigo mercado.js (mesmo escopo global, ordem de carga importa). */
/* Futuros dos EUA e bolsas da Europa (Worker /q): aparecem dentro da página do próprio índice, sem perfil separado */
var FUT={d:{},x:{},at:0,busy:false,ok:false};
var FUTL=[['ES=F','S&P 500'],['NQ=F','Nasdaq'],['YM=F','Dow Jones'],['RTY=F','Russell 2000']],EURL=[['^FTSE','Inglaterra'],['^FCHI','França'],['^GDAXI','Alemanha'],['^IBEX','Espanha'],['FTSEMIB.MI','Itália']];
/* Medo e Ganância (CNN): o robô grava MD.d.fg; cartão com velocímetro no topo de Mercado → Índices */
function fgZ(v){return v<25?['Medo extremo','var(--loss)']:v<45?['Medo','#e8a05a']:v<56?['Neutro','var(--muted)']:v<76?['Ganância','#8fd08a']:['Ganância extrema','var(--gain)']}
function fgArc(a,b,col){var R=100,r=70,c=function(t,q){var x=Math.PI*(1-t/100);return [120+q*Math.cos(x),115-q*Math.sin(x)]},p1=c(a,R),p2=c(b,R),p3=c(b,r),p4=c(a,r),f=function(n){return n.toFixed(1)};
  return '<path d="M'+f(p1[0])+' '+f(p1[1])+' A'+R+' '+R+' 0 0 1 '+f(p2[0])+' '+f(p2[1])+' L'+f(p3[0])+' '+f(p3[1])+' A'+r+' '+r+' 0 0 0 '+f(p4[0])+' '+f(p4[1])+' Z" fill="'+col+'" opacity=".85"/>'}
/* preço de entrada na Minha lista: preço justo da faixa (o mesmo do cartão) menos 20% de margem; cache curto por ação */
var ENTR={};
function entradaTxt(tk){var c=ENTR[tk],lv=livePx(tk),P=lv&&lv.p;if(!(P>0)||!isBR(tk))return '';
  var ck=(typeof OPC!=='undefined'&&OPC&&OPC.k)||'';/* 1.152.1: o cache segue a chave das ideias (muda quando chegam o robô e os balanços da CVM); antes guardava 10 min o preço justo calculado sem os balanços (VALE3: entrada R$ 11,55 com a faixa em R$ 63–140) */
  if(!c||c.k!==ck||Date.now()-c.at>10*60000){var al=null;try{var o=opEval(tk),fx=null;try{fx=fxFor(o)}catch(x){}var j=fx&&fx.ok&&fx.esp>0?fx.esp:(o&&o.V&&o.V.med>0?o.V.med:0);/* 1.152.1: mesmo preço justo da faixa do cartão (cenários conservador/central/otimista); antes usava os múltiplos do último ano e dava o contrário da faixa (VALE3) */if(j>0)al=Math.round(j*0.8*100)/100}catch(e){}c=ENTR[tk]={al:al,at:Date.now(),k:ck}}
  if(!(c.al>0))return '';var f=P/c.al-1;
  return '<small class="ent" style="display:block;margin-top:2px;color:'+(f<=0?'var(--gain)':'var(--muted)')+'">Entrada '+brl.format(c.al)+' · '+(f<=0?'chegou no ponto':f<=1?'falta cair '+pf.format(f*100)+'%':'bem acima do preço justo')+'</small>'}
var FGT=0,IXV='lista';try{IXV=localStorage.getItem(LS+'-ixv')==='fg'?'fg':'lista'}catch(e){}
function fgQuando(d){var h=d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}),n=new Date(),dia=function(x){return x.getFullYear()*400+x.getMonth()*32+x.getDate()},y=new Date(n.getTime()-864e5);
  return (dia(d)===dia(n)?'hoje':dia(d)===dia(y)?'ontem':d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'}))+' às '+h}
function fgHtml(){var g=MD.d&&MD.d.fg;if(!g||!(g.score>=0)){if(Date.now()-FGT>120000&&!MD.busy){FGT=Date.now();loadMD(true).then(function(){try{if(MD.d&&MD.d.fg&&MKV==='idx')renderMkt()}catch(e){}})}return ''}var z=fgZ(g.score),x=Math.PI*(1-g.score/100),nx=120+78*Math.cos(x),ny=115-78*Math.sin(x),
  zs=[[0,24.5],[25.5,44.5],[45.5,55.5],[56.5,75.5],[76.5,100]],cols=['var(--loss)','#e8a05a','var(--muted)','#8fd08a','var(--gain)'],
  rows=[['Fechamento anterior',g.prev],['1 semana atrás',g.w1],['1 mês atrás',g.m1],['1 ano atrás',g.y1]].filter(function(r){return r[1]!=null}),
  dt=g.ts?new Date(g.ts):null,ok=dt&&!isNaN(dt),ck=g.at?new Date(g.at*1000):null;
  return '<div class="panel"><div class="grp"><h2>Medo e Ganância '+bal('Índice da CNN de 0 a 100 que resume o humor do mercado dos Estados Unidos, só dos EUA (não mede Brasil nem o mundo). Usa 7 sinais americanos: volatilidade (VIX), momento do S&P 500, força e amplitude da bolsa de Nova York, opções, títulos do governo e procura por ações de risco. Perto de 0 o mercado está com medo e vendendo; perto de 100, ganancioso e comprando. Serve só para dar contexto, não diz quando comprar ou vender. Fonte: CNN. A CNN atualiza durante o pregão dos EUA e não informa o intervalo; o robô confere a cada 15 minutos.')+
'</h2><span class="det">'+(ok?'Atualizado '+fgQuando(dt):'')+'</span></div>'+
  '<div class="fgw"><svg viewBox="0 0 240 130" role="img" aria-label="Medo e Ganância: '+g.score+', '+z[0]+'" style="width:100%;max-width:300px;display:block;margin:0 auto">'+zs.map(function(a,i){return fgArc(a[0],a[1],cols[i])}).join('')+
  '<line x1="120" y1="115" x2="'+nx.toFixed(1)+'" y2="'+ny.toFixed(1)+'" stroke="var(--fg)" stroke-width="3.5" stroke-linecap="round"/><circle cx="120" cy="115" r="7" fill="var(--fg)"/>'+
  '<text x="22" y="128" font-size="9" fill="var(--muted)" text-anchor="middle">0</text><text x="218" y="128" font-size="9" fill="var(--muted)" text-anchor="middle">100</text></svg>'+
  '<div style="text-align:center;margin-top:2px"><b class="num" style="font-size:2.2rem;line-height:1">'+g.score+'</b><div style="font-weight:700;color:'+z[1]+'">'+z[0]+'</div></div></div>'+
  (rows.length?'<ul class="calc" style="margin-top:12px">'+rows.map(function(r){var q=fgZ(r[1]);return '<li><span>'+r[0]+'<small class="muted" style="display:block;color:'+q[1]+'">'+q[0]+'</small></span><span class="num" style="min-width:2.2em;text-align:center;padding:3px 8px;border-radius:999px;background:'+
q[1]+';color:#0a1017;font-weight:700">'+r[1]+'</span></li>'}).join('')+'</ul>':'')+'<p class="small muted" style="margin:12px 0 0">'+(ck&&!isNaN(ck)?'Conferido pelo app '+(function(q){return (/^\d/.test(q)?'em ':'')+q})(fgQuando(ck))+'. ':'')+'Índice só do mercado dos EUA (fonte: CNN). Atualiza durante o pregão deles; o robô confere a cada 15 minutos nos dias úteis.</p></div>'}
var CMDL=['GC=F','BZ=F','CL=F','TIO=F','SI=F','HG=F','ZS=F','ZC=F','KC=F','NG=F'];/* commodities: preço ao vivo do servidor de cotações (os cards usam, a faixa do robô fica de reserva) */
/* Brent: o BZ=F do Yahoo às vezes pula um vencimento (30/11/2026: foi do jan/27 direto para o mar/27, 88,03, enquanto o mercado mostrava o fev/27, 90,6). O app pede o contrato da frente pelo nome (BZG27.NYM) e guarda como BZ=F; sem ele, fica o BZ=F. Regra da ICE: o contrato do mês M vence no último dia útil do 2º mês antes (sem os feriados ingleses do fim de maio e de agosto); no dia do vencimento já vale o próximo. Mesma regra do robô (scripts/contratos.py). */
function venceBrent(y,m){var mm=m-2,yy=y;if(mm<1){mm+=12;yy--}var ul=new Date(Date.UTC(yy,mm,0)).getUTCDate(),d=Date.UTC(yy,mm-1,ul);for(;;){var q=new Date(d),wd=q.getUTCDay(),uk=(mm===5||mm===8)&&wd===1&&q.getUTCDate()>ul-7;if(wd>0&&wd<6&&!uk)return d;d-=864e5}}
function frente(sym,ms){if(sym!=='BZ=F')return sym;var t=new Date((ms||Date.now())+(typeof brOff==='function'?brOff(ms||Date.now()):-10800000)),y=t.getUTCFullYear(),m=t.getUTCMonth()+1,hoje=Date.UTC(y,m-1,t.getUTCDate());for(var k=0;k<4;k++){m++;if(m>12){m=1;y++}if(venceBrent(y,m)>hoje)return 'BZ'+'FGHJKMNQUVXZ'.charAt(m-1)+('0'+y%100).slice(-2)+'.NYM'}return sym}
function futLoad(){var u=pxBase();if(!u||FUT.busy||Date.now()-FUT.at<60000)return;FUT.busy=true;FUT.at=Date.now();
  var bz=frente('BZ=F'),syms=FUTL.concat(EURL).map(function(f){return f[0]}).concat(CMDL).concat(['BTC-USD']).concat(bz!=='BZ=F'?[bz]:[]).join(',');
  getJSON(u+'/q?s='+encodeURIComponent(syms)).catch(function(){return null}).then(function(r){
    FUT.busy=false;if(r){if(r[bz]&&r[bz].p>0)r['BZ=F']=r[bz];FUT.d=r;FUT.ok=true}FUT.at=Date.now();
    try{if(STK&&STK.idx&&$('stk')&&!$('stk').hidden)idxRender()}catch(e){}
    try{if(r&&!document.hidden&&$('mkttab')&&$('mkttab').offsetParent)renderMkt()}catch(e){}})}
/* "ao vivo" se a última negociação é recente; senão mostra de quando é (fim de semana, feriado, pausa) */
/* o futuro vive dentro do índice (como no Google): S&P 500, Nasdaq e Dow mostram o contrato futuro na própria página */
var FUTX={SPY:['ES=F','Futuro do S&P 500'],QQQ:['NQ=F','Futuro do Nasdaq 100'],DIA:['YM=F','Futuro do Dow Jones']},FUTX2={'ES=F':'SPY','NQ=F':'QQQ','YM=F':'DIA'};
function futStrip(k){var f=FUTX[k],q=f&&FUT.d&&FUT.d[f[0]];if(!f)return '';if(!(q&&q.p>0))return '<div class="mkoy"><span>'+esc(f[1])+'</span><span class="small muted">'+(FUT.busy?'carregando...':'sem dado agora')+'</span></div>';
  var pc=q.prev>0?(q.p/q.prev-1)*100:null,es=futEstado(q);return '<div class="mkoy"><span>'+esc(f[1])+(es?' <small class="muted">· '+esc(es)+'</small>':'')+'</span><b class="num '+(pc==null?'':cls(pc))+'">'+num(q.p,2)+(pc!=null?' <small>('+sg0(pc)+pf.format(Math.abs(pc))+'%)</small>':'')+'</b></div>'}
function futEstado(q){if(!q||!(q.t>0))return '';var m=(Date.now()/1000-q.t)/60;if(m<=20)return 'ao vivo';var d=new Date(q.t*1000),h=d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}),hoje=d.toDateString()===new Date().toDateString();return 'fechado · último negócio '+(hoje?'hoje '+h:d.toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'2-digit'})+' '+h)}
/* ===== Resultados trimestrais (CVM) na página da ação ===== */
function cvmQ(tk){var c=MD.d&&MD.d.cvm&&MD.d.cvm.q,q=c&&c[tk];return Array.isArray(q)?q.map(function(x){var y=x.slice();y[2]=x[2]?x[2]:null;return y}):null}
function qfmt(v){if(v==null)return '—';var a=Math.abs(v),s=v<0?'−':'';return s+'R$ '+(a>=1e9?num(a/1e9,a>=1e10?1:2)+' bi':num(a/1e6,0)+' mi')}
function qTtm(q){if(!q||q.length<8)return null;var s=function(a,i){var t=0;for(var k=0;k<4;k++){var v=a[a.length-1-i-k][3];if(v==null)return null;t+=v}return t},a=s(q,0),b=s(q,4);return a==null||b==null?null:{a:a,b:b,g:b>0?a/b-1:null}}
function qChart(q,ix,tit){var vs=q.map(function(x){return x[ix]}),ok=vs.filter(function(v){return v!=null});if(ok.length<2)return '';
  var mx=Math.max.apply(null,ok.concat([0])),mn=Math.min.apply(null,ok.concat([0])),rg=mx-mn||1,H=120,n=q.length,W=300,bw=W/n,y0=H*(mx/rg);
  var bars=q.map(function(x,i){var v=x[ix];if(v==null)return '';var hh=Math.abs(v)/rg*H,yy=v>=0?y0-hh:y0;return '<g data-slot="'+i+'"><rect x="'+(i*bw+bw*.18).toFixed(1)+'" y="'+yy.toFixed(1)+'" width="'+(bw*.64).toFixed(1)+'" height="'+Math.max(1,hh).toFixed(1)+'" rx="3" fill="'+(v<0?'var(--loss)':ix===2?'var(--c1)':'var(--c6)')+'"/></g>'}).join('');
  var tip={n:n,pts:q.map(function(x,i){var p=null;for(var j=0;j<i;j++)if(q[j][0]===x[0]-1&&q[j][1]===x[1])p=q[j];var g=p&&p[ix]&&x[ix]!=null&&p[ix]>0?x[ix]/p[ix]-1:null;return {i:i,t:x[1]+'º tri de '+x[0],r:[['',tit,qfmt(x[ix])]].concat(g!=null?[['','vs mesmo tri do ano antes',(g>=0?'+':'−')+pf.format(Math.abs(g*100))+'%',g>=0?'gain':'loss']]:[])}})};
  return '<h3 class="rkh3">'+tit+' por trimestre</h3><div class="tipc evpl qch"'+tipAttr(tip)+'><svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" width="100%" height="'+H+'" role="img" aria-label="'+tit+' por trimestre"><line x1="0" x2="'+W+'" y1="'+y0.toFixed(1)+'" y2="'+y0.toFixed(1)+'" stroke="var(--line)"/>'+bars+'</svg></div>'+
    '<div class="qlb">'+q.map(function(x,i){var st=q.length>12?3:q.length>8?2:1;/* muitos trimestres: rótulo de 2 em 2 (ou 3 em 3), sempre com o último, para não encavalar */return '<span>'+((q.length-1-i)%st===0?x[1]+'T'+String(x[0]).slice(2):'')+'</span>'}).join('')+'</div>'}
function qHtml(tk){var q=cvmQ(tk);if(!q||q.length<2)return '';var l=q[q.length-1],t=qTtm(q),p=null;q.forEach(function(x){if(x[0]===l[0]-1&&x[1]===l[1])p=x});
  var gl=p&&p[3]>0&&l[3]!=null?l[3]/p[3]-1:null,gr=p&&p[2]>0&&l[2]!=null?l[2]/p[2]-1:null,sg=function(g){return '<b class="'+(g>=0?'gain':'loss')+'">'+(g>=0?'+':'−')+pf.format(Math.abs(g*100))+'%</b>'};
  return '<div class="panel"><h2>Resultados trimestrais '+bal('Receita e lucro de cada trimestre, tirados dos balanços oficiais que a empresa entrega à CVM. Mostra se ela está crescendo ou piorando.')+'</h2><p class="anv" style="margin:4px 0 0">No '+l[1]+'º tri de '+l[0]+': '+(l[2]!=null?'receita de <b>'+qfmt(l[2])+'</b>'+(gr!=null?' ('+sg(gr)+' no ano)':'')+' e ':'')+'lucro de <b>'+qfmt(l[3])+'</b>'+(gl!=null?' ('+sg(gl)+' no ano)':'')+'.'+(t?' Lucro dos últimos 12 meses: <b>'+qfmt(t.a)+'</b>'+(t.g!=null?' ('+sg(t.g)+' contra os 12 meses anteriores)':'')+'.':'')+'</p>'+
    qChart(q,2,'Receita')+qChart(q,3,'Lucro')+'<p class="note">Balanços entregues à CVM (consolidado). O 4º trimestre é o ano inteiro menos os 9 primeiros meses. Toque nas barras para ver cada trimestre.</p></div>'}

var ANV='opp';try{var av0=localStorage.getItem(LS+'-anv');if(av0==='rank')ANV=av0}catch(e){}
function anSeg(){var r=null;try{r=opData()}catch(e){}/* o cálculo e o registro diário das ideias continuam como antes */
  /* 1.150.0: cada área do Analisar tem só as opções dela: Comprar agora = Sua lista | Sua carteira; Rankings = Maiores do Brasil | Altas e baixas; Descobrir e Comparar sem barra */
  var b=function(L){return '<div class="seg anseg" id="anseg">'+L.map(function(v){return '<button type="button" '+v[0]+' aria-pressed="'+v[2]+'">'+v[1]+'</button>'}).join('')+'</div>'};
  /* 1.156.0: Ideias = Sua lista | Sua carteira | Novas (o antigo Descobrir) */
  if(ANV==='opp')return b([['data-anv="opp:lst"','Sua lista'+(r&&r.W?' ('+r.W.length+')':''),OPV!=='car'&&OPV!=='gar'],['data-anv="opp:car"','Sua carteira',OPV==='car'],['data-anv="opp:gar"','Novas',OPV==='gar']]);
  if(ANV==='rank')return b([['data-rkt="br"','Maiores do Brasil',RKS!=='dia'&&RKS!=='mundo'],['data-rkt="mundo"','Maiores do mundo',RKS==='mundo'],['data-rkt="dia"','Altas e baixas',RKS==='dia']]);
  return ''}
/* Relatório da carteira (IA): aba própria, sempre aberta, com a data de quando foi escrito logo no topo; o texto de economia (macro) não aparece mais */
function rsRel(){var c=MD.d&&MD.d.res&&MD.d.res.cart;if(!c||!c.ai)return '<div class="panel"><h2>Relatório da IA</h2><p class="muted">O relatório chega com o robô, uma vez por dia. Volte em alguns minutos.</p></div>';var a=c.ai;
  var lst=function(t,arr,cl){return arr&&arr.length?'<h3 class="rkh3">'+t+'</h3><ul class="rkl">'+arr.map(function(x){return '<li>'+rkLvl(cl)+'<div><p style="margin:0;color:var(--fg)">'+esc(x)+'</p></div></li>'}).join('')+'</ul>':''};
  return '<div class="panel rscart"><div class="grp"><h2>Relatório da IA '+bal('Uma vez por dia a IA junta as notícias das suas empresas e os números e escreve o que importa para a sua carteira: destaques, riscos e o que acompanhar.')+'</h2><span class="det">'+rsWhen(c.at)+'</span></div>'+
    '<p class="small muted" style="margin:2px 0 8px">Escrito pela IA ('+esc(c.mod||'Gemini')+') em '+rsWhen(c.at)+'. Pode errar e não é recomendação.</p>'+
    (a.titulo?'<b class="rstit">'+esc(a.titulo)+'</b>':'')+lst('Destaques',a.destaques,'ok')+lst('Riscos',a.riscos,'al')+lst('Para acompanhar',a.atencao,'at')+'</div>'}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-anv]');if(!b)return;ANV=b.getAttribute('data-anv');if(ANV.indexOf('opp:')===0){OPV=ANV.slice(4);ANV='opp';try{localStorage.setItem(LS+'-opv',OPV)}catch(x){}}try{localStorage.setItem(LS+'-anv',ANV)}catch(x){}renderMkt()});
/* nomes e setores nas telas de classificação e setores */
function nomeEmp(tk){var n=(MD.d&&MD.d.cvm&&MD.d.cvm.nomes&&MD.d.cvm.nomes[tk])||(MD.d&&MD.d.hist&&MD.d.hist[tk]&&MD.d.hist[tk].name)||'';if(!n)return '';
  n=n.replace(/\s+S\.?\s?\/?\s?A\.?.*$/i,'').replace(/\s+-\s+.*$/,'');var l=n.toLowerCase().replace(/(^|[\s.])(\S)/g,function(m,a,b){return a+b.toUpperCase()});return l.replace(/\b(Do|Da|De|Dos|Das|E)\b/g,function(x){return x.toLowerCase()})}
function catSetorNome(tk){var c=MD.d&&MD.d.cat,p=c&&c.a&&c.a[tk];return p&&p[1]!=null&&c.n?(c.n[String(p[1])]||''):''}
var CLSN=20;
function cMini(l,v){return '<span>'+l+'<b>'+v+'</b></span>'}
function clsHtml(all,sc,W,mine,list){
  var pc=function(v){return v!=null?pf.format(v)+'%':'—'},n2=function(v){return v!=null?num(v,2):'—'},n1=function(v){return v!=null?num(v,1):'—'};
  var big={dy:['dy','DY',pc],qual:['dy','DY',pc],pl:['pl','P/L',n1],roe:['roe','ROE',pc],pvp:['pvp','P/VP',n2]}[sc.k]||['dy','DY',pc];
  var h='<div class="panel"><div class="grp"><h2>Classificação de ações '+bal('Lista as ações da bolsa pelo critério que você escolher (dividendos, mais baratas, mais rentáveis...). Toque numa para ver a análise.')+'</h2><span class="det">'+all.length+' ações</span></div>'+
    '<div class="cchips">'+SCRS.map(function(x){return '<button type="button" data-scr="'+x.k+'" aria-pressed="'+(x.k===sc.k)+'">'+x.n+'</button>'}).join('')+'</div>'+
    '<p class="small muted" style="margin:0 2px 12px">'+sc.d+' Só ações com mais de R$ 1 milhão negociados por dia.</p>';
  h+=list.map(function(F,i){var nm=nomeEmp(F.tk),st=catSetorNome(F.tk),bg=F[big[0]];
    return '<div class="ccd"><button type="button" class="ccm" data-stk="'+esc(F.tk)+'"><i class="ccn">'+(i+1)+'</i>'+tkLogo(F.tk,false)+'<span class="cct"><b>'+esc(F.tk)+(mine[F.tk]?' <span class="tag">sua</span>':W.indexOf(F.tk)>=0?' <span class="tag">★</span>':'')+(catNovo(F.tk)?' <span class="tag">novo</span>':'')+'</b><small>'+esc(nm)+'</small>'+(st?'<small class="sx">'+esc(st)+'</small>':'')+'</span></button>'+
      '<span class="ccv"><b>'+big[2](bg)+'</b><small>'+big[1]+'</small></span><div class="ccg">'+cMini('P/L',n1(F.pl))+cMini('P/VP',n2(F.pvp))+cMini('DY',pc(F.dy))+cMini('ROE',pc(F.roe))+'</div></div>'}).join('');
  if(!list.length)h+='<p class="muted">Nenhuma ação passou nesse critério agora.</p>';
  if(list.length>=CLSN)h+='<button type="button" class="btn ghost" data-clsm="1" style="width:100%">Mostrar mais '+CLSN+'</button>';
  return h+'<p class="note" style="margin-top:10px">Indicadores do Fundamentus, atualizados pelo robô diário. A classificação é ponto de partida para estudar, não recomendação.</p></div>'}
