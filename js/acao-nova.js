/* Aporte · js/acao-nova.js — página da ação nova (1.132.0, etapa 1 do redesenho). Topo com logo, nome, setor, "N classes ⓘ" e estrela;
   classes coloridas (ON roxo, PN amarelo, Unit azul); preço com pílula; períodos 1D 5D 1M 6M YTD + "Mais" (1A 5A Máx), como no Google (1.141.2);
   faixa "Hoje variou entre / Topo do ano / Fundo do ano"; 6 atalhos que abrem a tela de detalhe com a barra "‹ TICKER" (#stkvb, conta como camada no Voltar).
   Índices (^...) continuam na página antiga (stkRender decide). */
var STKD=0,STKM=0,STKT='';/* STKD 1 = tela de detalhe aberta (qual = STV); STKM = linha "Mais" aberta; STKT = ticker da última vez (troca de ação volta à principal) */
var SKV={res:'Nota',val:'Preço justo',div:'Dividendos',ind:'Indicadores',tri:'Resultados',news:'Notícias'};
var SKIC={res:'<path d="M4 16a8 8 0 1 1 16 0"/><path d="M12 16l4-5"/>',val:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".9"/>',
  div:'<circle cx="12" cy="12" r="8"/><path d="M14.5 9.5c-.4-.9-1.3-1.4-2.5-1.4-1.5 0-2.5.7-2.5 1.8 0 2.6 5.2 1.1 5.2 3.7 0 1.1-1.1 1.9-2.7 1.9-1.2 0-2.2-.5-2.6-1.4M12 6.6v1.5m0 7.8v1.5"/>',
  ind:'<path d="M5 20v-8M10 20V5M15 20v-6M20 20V9"/>',tri:'<path d="M6 3h9l4 4v14H6z"/><path d="M9 13l2.5 2.5L16 11"/>',news:'<path d="M4 5h13v14H6a2 2 0 0 1-2-2z"/><path d="M17 9h3v8a2 2 0 0 1-2 2"/><path d="M7 9h7M7 13h7M7 16h4"/>'};
var SKSTAR='<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>';
function skTipo(t){var n=parseInt(t.slice(4))||0;return n===3?'on':n===11?'un':n>=4&&n<=8?'pn':''}
/* texto do ⓘ das classes (texto simples: o balão escapa) */
function skClsTxt(l){var f=function(t){return (fundOf(t)||{}).liq2m||0},top=l.slice().sort(function(a,b){return f(b)-f(a)})[0],o=[],un='';
  l.some(function(t){var e=null;try{e=sobOf(t)}catch(x){}if(e&&e.un)un=String(e.un).toLowerCase().replace(/\be\b/,'+').replace(/\bon\b/g,'ON').replace(/\bpn(a|b)?\b/g,function(m){return m.toUpperCase()});return !!un});
  l.forEach(function(t){var k=skTipo(t),ty=SIBT[parseInt(t.slice(4))]||'';
    o.push(t+(ty?' ('+ty+')':'')+': '+(k==='on'?'vota nas decisões da empresa.':k==='pn'?'não vota, mas recebe os dividendos primeiro.':k==='un'?(un?'um pacote: '+un+', por isso custa mais que cada uma sozinha.':'um pacote com ações ON e PN juntas, por isso costuma custar mais.'):'outra classe da mesma empresa.'))});
  if(top&&f(top)>0)o.push('A mais negociada é a '+top+'.');return o.join(' ')}
function skSibs(tk,l){if(l.length<2)return '';sibLoad(l,tk);var q=(SIBC[tk]&&SIBC[tk].d)||{};l=sibVivas(l,tk,q);if(l.length<2)return '';
  return '<div class="sksb" style="grid-template-columns:repeat('+Math.min(l.length,4)+',minmax(0,1fr))">'+l.map(function(t){var f=fundOf(t)||{},s=q[ySym(t)],lv=livePx(t),p=s&&s.p>0?s.p:lv?lv.p:f.cot,pc=null;
    if(t===tk&&lv&&lv.pct!=null)pc=lv.pct;else if(s&&s.p>0&&s.prev>0)pc=dzero(false,(s.t||0)*1000)?0:(s.p/s.prev-1)*100;
    var ty=SIBT[parseInt(t.slice(4))]||'';
    return '<button type="button" class="sksi sk'+(skTipo(t)||'x')+(t===tk?' on':'')+'" data-stk="'+esc(t)+'"'+(t===tk?' aria-current="true"':'')+'><b>'+esc(t)+'</b><small>'+(ty?ty+' · ':'')+(p>0?pf.format(p):'—')+'</small>'+
      (pc!=null?'<em class="num '+cls(pc)+'">'+sg0(pc)+pf.format(Math.abs(pc))+'%</em>':'<em>&nbsp;</em>')+'</button>'}).join('')+'</div>'}
/* topo: logo, nome, setor · classes ⓘ, estrela; depois as classes e o preço com a pílula */
function skTopo(tk,d,o){var us=d.cur==='USD',l=us?[]:sibList(tk),nm='';if(l.length>1){sibLoad(l,tk);l=sibVivas(l,tk,(SIBC[tk]&&SIBC[tk].d)||{})}try{nm=nomeEmp(tk)}catch(e){}nm=nm||d.name||tk;
  var sec=d.sector||'';if(!sec)try{sec=sobSetor(tk)}catch(e){}
  var cl=l.length>1?bal(skClsTxt(l),'<span class="skcl">'+l.length+' classes <span class="bi">i</span></span>','O que são as classes'):'';
  var star=o.star?'<button type="button" class="skst'+(o.inW?' on':'')+'" data-wtog="'+esc(tk)+'" aria-pressed="'+o.inW+'" aria-label="'+(o.inW?'Parar de acompanhar':'Acompanhar')+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+SKSTAR+'</svg></button>':'';
  var pc=o.pct,ab=o.abs,c=pc==null?(ab?(ab>0?'gain':'loss'):''):cls(pc),sg=function(v){return v<0?'−':v>0?'+':''},
    pil=pc==null&&ab==null?'':'<span class="skpl '+c+'">'+(ab!=null?sg(ab)+pf.format(Math.abs(ab)):'')+(ab!=null&&pc!=null?' · ':'')+(pc!=null?(ab==null?sg(pc):'')+pf.format(Math.abs(pc))+'%':'')+(gRg(o.rg)?' '+esc(gRg(o.rg)):'')+'</span>';
  return '<div class="skt">'+tkLogo(tk,us)+'<div class="skn"><b>'+esc(nm)+'</b><small>'+esc(sec||(us?'Exterior':''))+(sec&&cl?' · ':'')+cl+'</small></div>'+star+'</div>'+skSibs(tk,l)+
    vdPon(o.vd,'<div class="skp"><b class="num">'+o.px+'</b>'+pil+'</div>')+(o.when?'<p class="small gwh '+(/atrasado/i.test(o.when)?'stale':'muted')+'">'+gwTxt(o.when,o.whenX)+'</p>':'')}
/* períodos igual ao Google (1.141.2): 1D 5D 1M 6M YTD à mostra + "Mais" com 1A 5A Máx (abre sozinho quando o período escolhido está lá). Vale em todos os gráficos (rngBar chama esta). "Anual" saiu */
function skRng(cur,skip){var ni=skip.indexOf('nointra')>=0,ok=function(r){return !(ni&&(r[0]==='1d'||r[0]==='5d'))&&(skip.indexOf(r[0])<0||r[0]==='1d'||r[0]==='5d')};
  var a=[['1d','1D'],['5d','5D'],['1mo','1M'],['6mo','6M'],['ytd','YTD']].filter(ok),m=[['1y','1A'],['5y','5A'],['max','Máx']].filter(ok),
    inM=m.some(function(r){return r[0]===cur}),op=STKM||inM,bt=function(r){return '<button type="button" data-rng="'+r[0]+'" aria-pressed="'+(cur===r[0])+'">'+r[1]+'</button>'};
  return '<div class="rng skrg">'+a.map(bt).join('')+(m.length?'<button type="button" class="skmb'+(inM?' on':'')+'" data-skm="1" aria-expanded="'+op+'">Mais <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M'+(op?'6 15l6-6 6 6':'6 9l6 6 6-6')+'"/></svg></button>':'')+'</div>'+
    (m.length&&op?'<div class="rng skrg2">'+m.map(bt).join('')+'</div>':'')}
/* faixa: só o que se entende de bate-pronto */
function skFaixa(ll,hh,hi,lo){var r=[],f=function(v){return pf.format(v)};
  if(ll!=null&&hh!=null)r.push(['ds','Hoje variou entre',f(ll)+' e '+f(hh),'']);
  if(hi!=null)r.push(['up','Topo do ano',f(hi),'gain']);if(lo!=null)r.push(['dn','Fundo do ano',f(lo),'loss']);
  if(!r.length)return '';var ic={ds:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',up:'<path d="M5 4h14M12 20V8M7 13l5-5 5 5"/>',dn:'<path d="M5 20h14M12 4v12M7 11l5 5 5-5"/>'};
  return '<div class="skfx">'+r.map(function(x){return '<div class="skfr sk'+x[0]+'"><span><svg viewBox="0 0 24 24" aria-hidden="true">'+ic[x[0]]+'</svg>'+x[1]+'</span><b class="num '+x[3]+'">'+x[2]+'</b></div>'}).join('')+'</div>'}
/* números dos atalhos (cada um protegido: um dado que falta vira "—", nunca NaN) */
function skNums(tk,d,K,dyC){var o={},us=d.cur==='USD',A=null;try{A=stkAna(tk,d)}catch(e){}
  var nn=null;try{nn=A&&!A.etf&&A.score!=null?notaNova(tk):null}catch(e){}/* 1.169.0: nota única */
  o.res=A&&A.etf?'ETF':nn?nn.n.toFixed(1).replace('.',','):A&&A.score!=null&&isFinite(A.score)?A.score.toFixed(1).replace('.',','):null;
  try{if(A&&!A.etf){var C=anValCalc(tk,d,A);if(C&&C.up!=null&&isFinite(C.up))o.val=C.up}}catch(e){}
  o.div=dyC!=null&&isFinite(dyC)?'DY '+pf.format(dyC*100).replace(/,0+$/,'').replace(/(,\d)0$/,'$1')+'%':null;
  o.ind=K.pl!=null&&isFinite(K.pl)?'P/L '+num(K.pl,1):K.pvp!=null&&isFinite(K.pvp)?'P/VP '+num(K.pvp,2):null;
  if(!us)try{var q=qTtm(cvmQ(tk));if(q&&q.g!=null&&isFinite(q.g))o.tri=q.g}catch(e){}
  try{var n=(rsOf(tk)||{}).news||[],hj=new Date(),ds=function(x){return x.getFullYear()+'-'+('0'+(x.getMonth()+1)).slice(-2)+'-'+('0'+x.getDate()).slice(-2)},h0=ds(hj),s7=ds(new Date(Date.now()-6*864e5)),c0=0,c7=0;
    n.forEach(function(x){if(x.d===h0)c0++;if(x.d>=s7)c7++});o.news=c0?c0+' hoje':c7?c7+' na semana':n.length?String(n.length):null}catch(e){}
  return o}
function skAtal(tk,d,K,dyC){var o=skNums(tk,d,K,dyC),us=d.cur==='USD',pct=function(v){return (v>0?'+':v<0?'−':'')+pf.format(Math.abs(v*100)).replace(/,\d+$/,'')+'%'},
    v={res:o.res,val:o.val!=null?'<b class="'+cls(o.val)+'">'+pct(o.val)+'</b>':null,div:o.div,ind:o.ind,tri:o.tri!=null?'<b class="'+cls(o.tri)+'">'+pct(o.tri)+'</b>':null,news:o.news};
  return '<nav class="skat" aria-label="Análise da ação">'+Object.keys(SKV).filter(function(k){return !(us&&k==='tri')}).map(function(k){var x=v[k];
    return '<button type="button" class="ski ski-'+k+'" data-skv="'+k+'"><svg class="atic" viewBox="0 0 24 24" aria-hidden="true">'+SKIC[k]+'</svg><span class="atn">'+SKV[k]+'</span><span class="atvv">'+(x==null?'<span class="atv0">—</span>':/^</.test(x)?x:'<b>'+esc(x)+'</b>')+'</span></button>'}).join('')+'</nav>'}
/* telas de detalhe (o mesmo conteúdo das abas antigas, agrupado: a Tese fica em Nota, a Receita em Resultados) */
function skDet(tk,d,mine,K,pm,dyC,pvp){var v=STV,F=d.cur==='USD'?usd:brl,h='';
  if(v==='val')return anVal(tk,d);if(v==='news')return rsNews(tk);if(v==='tri')return resHtml(tk,d)+(d.cur==='USD'?'':emRec(tk,d));
  if(v==='div'){h=emDiv(tk,d,mine,K,pm);
    if(d.divs&&d.divs.length)h+='<h3 style="margin:18px 0 6px">Últimos proventos'+(K.d12&&d.price?' <span class="muted small">('+F.format(K.d12)+' por ação em 12 meses)</span>':'')+'</h3><ul class="calc small">'+d.divs.slice(0,8).map(function(c){return '<li><span>'+esc(String(c.label||'').replace('JUROS SOBRE CAPITAL PRÓPRIO','JCP'))+' <span class="muted">'+(c.exDate?'data ex '+fmtDate(c.exDate):c.paymentDate?'pago em '+fmtDate(String(c.paymentDate).slice(0,10)):'a definir')+'</span></span><span class="num">'+(d.cur==='USD'?'US$ ':'R$ ')+num(+c.rate,4)+'</span></li>'}).join('')+'</ul>';
    return h}
  if(v==='ind')return skInd(tk,d,K,dyC,pvp);
  return anResumo(tk,d)+rsMini(tk)+thHtml(tk,d)}
function skInd(tk,d,K,dyC,pvp){var F=d.cur==='USD'?usd:brl,pc=function(v){return v==null?'—':pf.format(v*100)+'%'},nm=function(v,dd){return v==null?'—':num(v,dd==null?2:dd)},
    big=function(v){return v==null?'—':(d.cur==='USD'?'US$ ':'R$ ')+(v>=1e9?num(v/1e9,1)+' bi':num(v/1e6,0)+' mi')};
  var PE=d.cur==='USD'?null:anPeers(tk),sm=function(k,f){return PE&&PE[k]!=null?' <small class="ksec">setor '+f(PE[k])+'</small>':''},sp=function(v){return pf.format(v)+'%'},sn=function(v){return num(v,1)};
  return '<div class="kpis" style="margin-top:6px">'+
    [['P/L',nm(K.pl),sm('pl',sn)],['P/VP',nm(pvp),sm('pvp',function(v){return num(v,2)})],['Dividendos (DY)',pc(dyC),sm('dy',sp)],['ROE',pc(K.roe),sm('roe',sp)],['LPA',K.lpa==null?'—':F.format(K.lpa)],['Margem líquida',pc(K.ml),sm('ml',sp)],['Máx. 52 sem.',
K.hi==null?'—':F.format(K.hi)],['Mín. 52 sem.',K.lo==null?'—':F.format(K.lo)],['Valor de mercado',big(K.mc)],['EV/EBITDA',nm(K.evebitda),sm('evebitda',sn)],['Dívida/PL',K.div==null?'—':(K.div>5?num(K.div,0)+'%':nm(K.div)),sm('divpl',function(v){return num(v,
2)})],['ROIC',pc(K.roic),sm('roic',sp)],['Liquidez corrente',nm(K.lc)],['Receita 5 anos',pc(K.cr5)]].filter(function(r){return r[1]!=='—'||['P/L','P/VP','Dividendos (DY)','ROE'].indexOf(r[0])>=0})
      .map(function(r){return '<div><span>'+r[0]+'</span><b>'+r[1]+(r[2]||'')+'</b></div>'}).join('')+'</div>'+
    (PE&&PE.n?'<p class="note">"Setor" é a mediana de '+PE.n+' empresas do setor '+esc(String(PE.name).toLowerCase())+'.</p>':'')+
    (!d.mods?'<p class="note">Indicadores ainda não disponíveis para essa ação. Eles chegam com o robô diário (até a próxima atualização).</p>':'')}
/* barra "‹ TICKER  título" da tela de detalhe; fora dela some */
function skBar(tk){var b=$('stkvb');if(!b)return;var on=!!STKD&&!$('stk').hidden;b.hidden=!on;if(on){$('skvtk').textContent=tk;$('skvt').textContent=SKV[STV]||''}}
function skVolta(){if(!STKD)return;STKD=0;stkRender();try{$('stk-b').scrollTop=0}catch(e){}}
document.addEventListener('click',function(e){var t=e.target;if(!t||!t.closest)return;
  var v=t.closest('[data-skv]');if(v){var k=v.getAttribute('data-skv');if(k==='0'){skVolta();return}if(!SKV[k])return;STV=k;STKD=1;stkRender();try{$('stk-b').scrollTop=0}catch(x){}return}
  if(t.closest('[data-skm]')){STKM=STKM?0:1;if(STK.hero)heroRender();else if(STK.idx)idxRender();else stkRender()}});
