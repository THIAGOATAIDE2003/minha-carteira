/* Aporte · js/analise.js — Mercado › Análise (1.174.0): tela inicial com atalhos (Maiores do Brasil, Altas e baixas, Maiores do mundo, Filtrar, Comparar, Para estudar)
   e os setores da B3 em 14 grupos com nomes simples; setor aberto com mediana, dica e colunas certas para o setor; Para estudar = a lista do ☆ Acompanhar.
   As telas antigas (ranking, mundo, altas e baixas, classificação, comparar) continuam iguais: ANV = 'rank' | 'scr' | 'cmp'. */
/* grupos: [chave, nome, setores do Fundamentus que entram, tipo de colunas]. Setor que não estiver aqui cai em Outros. */
var ANEM={ban:'🏦',ene:'⚡',pet:'🛢️',min:'⛏️',san:'💧',seg:'🛡️',var:'🛒',con:'🏗️',agr:'🌾',ind:'🏭',sau:'🏥',tec:'📡',tra:'🚚',out:'📦'};
var ANG=[['ban','Bancos e financeiras',['Intermediários Financeiros','Serviços Financeiros Diversos'],'fin'],
  ['ene','Energia elétrica',['Energia Elétrica'],'reg'],
  ['pet','Petróleo e gás',['Petróleo, Gás e Biocombustíveis','Gás'],'cic'],
  ['min','Mineração e siderurgia',['Mineração','Siderurgia e Metalurgia'],'cic'],
  ['san','Saneamento',['Água e Saneamento'],'reg'],
  ['seg','Seguros',['Previdência e Seguros'],'fin'],
  ['var','Varejo e consumo',['Comércio','Comércio e Distribuição','Bebidas','Produtos de Uso Pessoal e de Limpeza','Tecidos, Vestuário e Calçados'],'std'],
  ['con','Construção e imóveis',['Construção Civil','Construção e Engenharia','Exploração de Imóveis'],'std'],
  ['agr','Agro e alimentos',['Agropecuária','Alimentos Processados'],'std'],
  ['ind','Indústria',['Máquinas e Equipamentos','Material de Transporte','Químicos','Madeira e Papel'],'std'],
  ['sau','Saúde',['Serv.Méd.Hospit. Análises e Diagnósticos','Medicamentos e Outros Produtos'],'std'],
  ['tec','Tecnologia e telecom',['Programas e Serviços','Computadores e Equipamentos','Telecomunicações'],'std'],
  ['tra','Transporte e logística',['Transporte','Automóveis e Motocicletas','Viagens e Lazer'],'std'],
  ['out','Outros',[],'std']];
var ANCOL={fin:[['pvp','P/VP',1],['dy','DY',-1],['roe','ROE',-1]],reg:[['pl','P/L',1],['dy','DY',-1],['roe','ROE',-1]],cic:[['pl','P/L',1],['dy','DY',-1],['roe','ROE',-1]],std:[['pl','P/L',1],['dy','DY',-1],['roe','ROE',-1]]};
var ANDICA={fin:'Para banco e seguradora, olhe mais ROE e P/VP do que margem.',reg:'Setor regulado: o lucro costuma ser mais previsível e os dividendos altos, mas a dívida também costuma ser grande.',cic:'O lucro sobe e desce com o preço do petróleo e do minério: P/L baixo pode ser só o pico do ciclo.',std:''};
var ANSET='',ANSO='liq',ANSUB='';
function anNorm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'')}
function anGrupos(){var S0=catSetores(CATALL),ix={},G=ANG.map(function(g){var o={k:g[0],n:g[1],tp:g[3],t:[]};g[2].forEach(function(s){ix[anNorm(s)]=o});return o}),out=G[G.length-1];
  S0.forEach(function(s){if(s.id==='0')return;(ix[anNorm(s.n)]||out).t=(ix[anNorm(s.n)]||out).t.concat(s.t)});
  G.forEach(function(o){o.t.sort(function(a,b){return catLiq(b)-catLiq(a)||(a<b?-1:1)});o.st=setStats(o.t)});
  return G.filter(function(o){return o.t.length})}
function anMine(){var m={};try{compute().held.forEach(function(x){m[x.p.ticker]=1})}catch(e){}return m}
function anSub(tk){var c=MD.d&&MD.d.cat,p=c&&c.a&&c.a[tk];return p&&p[2]||'Outros'}
function anFmt(k,v){if(v==null||!isFinite(v))return '—';return k==='dy'||k==='roe'?pf.format(v)+'%':num(v,k==='pvp'?2:1)}
/* 0 no Fundamentus quase sempre é "sem dado"; o fundOf já tira, menos o DY (0% de dividendos existe). Ação com tudo vazio mostra — também no DY. */
function anxV(F,k){if(!F)return null;var v=F[k];if(k==='dy'&&v===0&&F.pl==null&&F.roe==null&&F.pvp==null)return null;if((k==='pl'||k==='pvp')&&v!=null&&v<=0)return null;return v}
var ANAT=[['br','🏆','Maiores do Brasil'],['dia','📈','Altas e baixas'],['mundo','🌎','Maiores do mundo'],['scr','🔎','Filtrar'],['cmp','⚖️','Comparar'],['est','⭐','Para estudar']];
function anIni(){
  var h='<p class="antx">Escolha um setor ou um atalho. Tocou numa ação, abre a análise dela.</p><nav class="anat" aria-label="Atalhos da Análise">'+
    ANAT.map(function(a){return '<button type="button" data-ango="'+a[0]+'"><i aria-hidden="true">'+a[1]+'</i><b>'+esc(a[2])+'</b></button>'}).join('')+'</nav>';
  if(!catOk())return h+'<div class="panel"><h2>Setores da B3</h2><p class="muted">O catálogo de ações e setores chega com o robô, que preenche aos poucos. Volte mais tarde.</p></div>';
  var MINE=anMine(),G=anGrupos(),n=G.reduce(function(a,g){return a+g.t.length},0);
  h+='<div class="grp anhd"><h2>Setores da B3 '+bal('As ações da bolsa agrupadas por setor (classificação do Fundamentus, juntada em grupos com nomes simples). DY e P/L são a mediana do setor: metade das empresas está acima e metade abaixo. Por padrão ficam de fora as ações com pouco dinheiro negociado por dia.')+'</h2><span class="det">'+n+' ações</span></div><div class="anst">'+
    G.map(function(g){var m=g.t.filter(function(tk){return MINE[tk]}).length;return '<button type="button" data-anset="'+g.k+'"><span class="anse"><i aria-hidden="true">'+(ANEM[g.k]||'•')+'</i><small>'+g.t.length+' '+(g.t.length>1?'ações':'ação')+'</small></span><b>'+esc(g.n)+'</b><span class="anmd"><span>DY <b class="num">'+anFmt('dy',g.st.dy)+'</b></span><span>P/L <b class="num">'+anFmt('pl',g.st.pl)+'</b></span></span><span class="antk">'+esc(g.t.slice(0,3).join(' · '))+'</span>'+(m?'<span class="anmi">'+m+' na carteira</span>':'')+'</button>'}).join('')+'</div>'+
    '<div style="margin-top:12px"><button type="button" class="chk'+(CATALL?' on':'')+'" data-catall="1" aria-pressed="'+CATALL+'"><i></i>Mostrar também as de pouca liquidez</button></div>';
  return h}
function anSetor(){var g=anGrupos().filter(function(x){return x.k===ANSET})[0];if(!g){ANV='ini';return anIni()}
  var C=ANCOL[g.tp],mine={},W=wlist();try{compute().held.forEach(function(x){mine[x.p.ticker]=1})}catch(e){}
  var subs={};g.t.forEach(function(tk){var u=anSub(tk);subs[u]=(subs[u]||0)+1});var SL=Object.keys(subs).sort(function(a,b){return subs[b]-subs[a]||(a<b?-1:1)});if(SL.indexOf(ANSUB)<0)ANSUB='';
  var so=C.filter(function(c){return c[0]===ANSO})[0],t=g.t.filter(function(tk){return !ANSUB||anSub(tk)===ANSUB}),F={};t.forEach(function(tk){F[tk]=fundOf(tk)});
  if(so)t.sort(function(a,b){var x=anxV(F[a],so[0]),y=anxV(F[b],so[0]);if(x==null&&y==null)return 0;if(x==null)return 1;if(y==null)return -1;return so[2]>0?x-y:y-x});
  var pv=medOf(g.t.map(function(tk){return anxV(F[tk],'pvp')}).filter(function(v){return v!=null&&v<50}));
  var h='<div class="grp anhd"><h2>'+esc(g.n)+'</h2><span class="det">'+t.length+' '+(t.length>1?'ações':'ação')+'</span></div>'+
    '<p class="antx">No meio do setor: dividendos de '+anFmt('dy',g.st.dy)+' ao ano e P/L '+anFmt('pl',g.st.pl)+(g.tp==='fin'?' e P/VP '+anFmt('pvp',pv):'')+'.'+(ANDICA[g.tp]?' '+ANDICA[g.tp]:'')+'</p>'+
    (function(){var m=g.t.filter(function(tk){return mine[tk]});return m.length?'<p class="anmi2">Você tem '+m.length+' deste setor: <b>'+esc(m.join(', '))+'</b></p>':''})()+
    (SL.length>1?'<div class="cchips ansb">'+[['','Todas ('+g.t.length+')']].concat(SL.map(function(u){return [u,u+' ('+subs[u]+')']})).map(function(o){return '<button type="button" data-ansub="'+esc(o[0])+'" aria-pressed="'+(ANSUB===o[0])+'">'+esc(o[1])+'</button>'}).join('')+'</div>':'')+
    '<div class="anso">'+[['liq','Mais negociadas']].concat(C.map(function(c){return [c[0],c[0]==='dy'?'Dividendos':c[1]]})).map(function(o){return '<button type="button" data-anso="'+o[0]+'" aria-pressed="'+(ANSO===o[0]||(!so&&o[0]==='liq'))+'">'+o[1]+'</button>'}).join('')+'</div>'+
    '<div class="panel antb"><div class="anr anrh"><span>Empresa</span>'+C.map(function(c){return '<span>'+c[1]+'</span>'}).join('')+'</div>'+
    t.map(function(tk){var f=F[tk];return '<button type="button" class="anr" data-stk="'+esc(tk)+'"><span class="anrn">'+tkLogo(tk,false)+'<span class="cct"><b>'+esc(tk)+(mine[tk]?' <span class="tag">sua</span>':W.indexOf(tk)>=0?' <span class="tag">★</span>':'')+'</b><small>'+esc(nomeEmp(tk))+'</small></span></span>'+
      C.map(function(c){return '<span class="num">'+anFmt(c[0],anxV(f,c[0]))+'</span>'}).join('')+'</button>'}).join('')+'</div>'+
    (t.length>=2?'<button type="button" class="btn ghost" style="width:100%;margin-top:10px" data-ancmp="'+esc(t[0]+','+t[1])+'">⚖️ Comparar '+esc(t[0])+' e '+esc(t[1])+'</button>':'')+
    '<p class="note" style="margin-top:10px">Indicadores do Fundamentus, atualizados pelo robô diário'+'. — = sem dado. É ponto de partida para estudar, não recomendação.</p>';
  return h}
function anEst(){var W=wlist(),mine={};try{compute().held.forEach(function(x){mine[x.p.ticker]=1})}catch(e){}
  if(!W.length)return '<div class="panel"><h2>Para estudar</h2><p class="muted" style="margin:0">Ainda vazia. Na página de uma ação, toque em ☆ Acompanhar e ela aparece aqui.</p></div>';
  return '<p class="antx">As empresas que você marcou com ☆ Acompanhar, estando ou não na carteira. Para tirar uma, abra a ação e toque de novo na estrela.</p><div class="panel mkl">'+W.map(function(tk){return mkRowTk(tk,!!mine[tk],false)}).join('')+'</div>'}
function anTit(){if(ANV==='rank')return RKS==='dia'?'Altas e baixas':RKS==='mundo'?'Maiores do mundo':'Maiores do Brasil';
  if(ANV==='set'){var g=ANG.filter(function(x){return x[0]===ANSET})[0];return g?g[1]:'Setor'}return {scr:'Filtrar',cmp:'Comparar',est:'Para estudar'}[ANV]||'Análise'}
var ANBK='';/* 1.177.1: Comparar aberto de dentro de um setor volta para o setor */
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-ango],[data-anset],[data-anso],[data-ancmp],[data-ansub],[data-anfm]');if(!t)return;
  if(t.hasAttribute('data-ansub')){ANSUB=t.getAttribute('data-ansub');renderMkt();return}
  if(t.hasAttribute('data-anfm')){ANFM=t.getAttribute('data-anfm')==='1';try{localStorage.setItem(LS+'-anfm',ANFM?'1':'0')}catch(x){}renderMkt();return}
  if(t.hasAttribute('data-ango')){var k=t.getAttribute('data-ango');if(k==='br'||k==='dia'||k==='mundo'){ANV='rank';RKS=k==='br'?(RKS==='dia'||RKS==='mundo'?'mc':RKS):k;try{localStorage.setItem(LS+'-rks',RKS)}catch(x){}}else ANV=k}
  else if(t.hasAttribute('data-anset')){ANV='set';ANSET=t.getAttribute('data-anset');ANSO='liq';ANSUB=''}
  else if(t.hasAttribute('data-anso')){ANSO=t.getAttribute('data-anso');renderMkt();return}
  else{CMP=t.getAttribute('data-ancmp').split(',');ANBK=ANV==='set'?'set':'';ANV='cmp'}
  try{$('mk-q').value=''}catch(x){}renderMkt();try{window.scrollTo(0,0)}catch(x){}});
/* Filtrar › Monte o seu (1.175.0): junta critérios (DY mínimo, P/L máximo, ROE mínimo, P/VP máximo, setor); fica salvo no aparelho. Só ações com mais de R$ 1 milhão negociados por dia, uma por empresa. */
var ANFM=false,ANF={dy:'6',pl:'12',roe:'12',pvp:'',g:''};try{ANFM=localStorage.getItem(LS+'-anfm')==='1';var anf0=JSON.parse(localStorage.getItem(LS+'-anf')||'null');if(anf0)ANF=anf0}catch(e){}
var ANFC=[['dy','Dividendos mín.','%',1],['pl','P/L máx.','',-1],['roe','ROE mín.','%',1],['pvp','P/VP máx.','',-1]];
function anScrSeg(){return '<div class="seg anfs"><button type="button" data-anfm="0" aria-pressed="'+!ANFM+'">Filtros prontos</button><button type="button" data-anfm="1" aria-pressed="'+ANFM+'">Monte o seu</button></div>'}
function anN(v){v=String(v==null?'':v).trim().replace(',','.');if(!v)return null;var n=parseFloat(v);return isFinite(n)?n:null}
function anMonte(){var f=MD.d&&MD.d.fund;if(!f||!f.d)return '<div class="panel"><p class="muted" style="margin:0">Os indicadores chegam com o robô diário. Volte em alguns minutos.</p></div>';
  var mine=anMine(),W=wlist(),gk={},G=catOk()?anGrupos():[];G.forEach(function(g){g.t.forEach(function(tk){gk[tk]=g.k})});
  var lim={};ANFC.forEach(function(c){lim[c[0]]=anN(ANF[c[0]])});
  var seen={},all=Object.keys(f.d).map(function(tk){var F=fundOf(tk);F.tk=tk;return F}).filter(function(F){if(!(F.liq2m>=1e6))return false;if(F.dy>=30)return false;if(ANF.g&&gk[F.tk]!==ANF.g)return false;
    return ANFC.every(function(c){var L=lim[c[0]];if(L==null)return true;var v=anxV(F,c[0]);if(v==null)return false;if(c[0]==='pl'&&v<=0)return false;return c[3]>0?v>=L:v<=L})})
    .sort(function(a,b){return (b.dy||0)-(a.dy||0)}).filter(function(F){var r=F.tk.slice(0,4);if(seen[r])return false;seen[r]=1;return true});
  var h='<div class="panel"><h2>Monte o seu filtro '+bal('Preencha só o que importa para você; campo vazio não filtra. A lista mostra as ações que passam em tudo, com os maiores dividendos primeiro. Uma ação por empresa (a mais negociada) e só as com mais de R$ 1 milhão negociados por dia. Dividendos de 30% ou mais ficam de fora: quase sempre é um pagamento extraordinário que não se repete.')+'</h2>'+
    '<div class="anff">'+ANFC.map(function(c){return '<label><span>'+c[1]+'</span><span class="anfi"><input id="anf-'+c[0]+'" data-anf="'+c[0]+'" inputmode="decimal" autocomplete="off" placeholder="—" value="'+esc(ANF[c[0]]||'')+'">'+(c[2]?'<i>'+c[2]+'</i>':'')+'</span></label>'}).join('')+
    '<label class="anfg"><span>Setor</span><select id="anf-g" data-anf="g"><option value="">Todos</option>'+G.map(function(g){return '<option value="'+g.k+'"'+(ANF.g===g.k?' selected':'')+'>'+esc(g.n)+'</option>'}).join('')+'</select></label></div>'+
    '<div class="anfp">'+[['Bons pagadores',{dy:'6',pl:'',roe:'10',pvp:'',g:''}],['Baratas e rentáveis',{dy:'',pl:'10',roe:'15',pvp:'',g:''}],['Abaixo do patrimônio',{dy:'',pl:'',roe:'8',pvp:'1',g:''}],['Limpar',{dy:'',pl:'',roe:'',pvp:'',g:''}]].map(function(o){return '<button type="button" class="btn small ghost" data-anfp="'+esc(JSON.stringify(o[1]))+'">'+o[0]+'</button>'}).join('')+'</div></div>';
  h+='<div class="grp anhd"><h2>'+all.length+' '+(all.length===1?'ação passou':'ações passaram')+'</h2><span class="det">por dividendos</span></div>';
  if(!all.length)return h+'<div class="panel"><p class="muted" style="margin:0">Nenhuma ação passou em tudo. Afrouxe um critério (ou deixe um campo vazio).</p></div>';
  return h+'<div class="panel antb"><div class="anr anrh"><span>Empresa</span><span>P/L</span><span>DY</span><span>ROE</span></div>'+all.slice(0,40).map(function(F){var tk=F.tk;return '<button type="button" class="anr" data-stk="'+esc(tk)+'"><span class="anrn">'+tkLogo(tk,false)+'<span class="cct"><b>'+esc(tk)+(mine[tk]?' <span class="tag">sua</span>':W.indexOf(tk)>=0?' <span class="tag">★</span>':'')+'</b><small>'+esc(nomeEmp(tk))+'</small></span></span><span class="num">'+anFmt('pl',anxV(F,'pl'))+'</span><span class="num">'+anFmt('dy',anxV(F,'dy'))+'</span><span class="num">'+anFmt('roe',anxV(F,'roe'))+'</span></button>'}).join('')+'</div>'+
    (all.length>40?'<p class="note" style="margin-top:8px">Mostrando as 40 primeiras de '+all.length+'. Aperte um critério para ver menos.</p>':'')+'<p class="note" style="margin-top:8px">Indicadores do Fundamentus, atualizados pelo robô diário. Filtro é ponto de partida para estudar, não recomendação.</p>'}
var ANFT=0;function anfSalva(){try{localStorage.setItem(LS+'-anf',JSON.stringify(ANF))}catch(e){}}
document.addEventListener('input',function(e){var t=e.target;if(!t||!t.getAttribute||!t.hasAttribute('data-anf'))return;ANF[t.getAttribute('data-anf')]=t.value;anfSalva();clearTimeout(ANFT);ANFT=setTimeout(renderMkt,t.tagName==='SELECT'?0:450)});
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-anfp]');if(!t)return;try{ANF=JSON.parse(t.getAttribute('data-anfp'))}catch(x){}anfSalva();renderMkt()});
