/* Aporte · js/analise.js — Mercado › Análise (1.174.0): tela inicial com atalhos (Maiores do Brasil, Altas e baixas, Maiores do mundo, Filtrar, Comparar, Para estudar)
   e os setores da B3 em 14 grupos com nomes simples; setor aberto com mediana, dica e colunas certas para o setor; Para estudar = a lista do ☆ Acompanhar.
   As telas antigas (ranking, mundo, altas e baixas, classificação, comparar) continuam iguais: ANV = 'rank' | 'scr' | 'cmp'. */
/* grupos: [chave, nome, setores do Fundamentus que entram, tipo de colunas]. Setor que não estiver aqui cai em Outros. */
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
var ANSET='',ANSO='liq';
function anNorm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'')}
function anGrupos(){var S0=catSetores(CATALL),ix={},G=ANG.map(function(g){var o={k:g[0],n:g[1],tp:g[3],t:[]};g[2].forEach(function(s){ix[anNorm(s)]=o});return o}),out=G[G.length-1];
  S0.forEach(function(s){if(s.id==='0')return;(ix[anNorm(s.n)]||out).t=(ix[anNorm(s.n)]||out).t.concat(s.t)});
  G.forEach(function(o){o.t.sort(function(a,b){return catLiq(b)-catLiq(a)||(a<b?-1:1)});o.st=setStats(o.t)});
  return G.filter(function(o){return o.t.length})}
function anFmt(k,v){if(v==null||!isFinite(v))return '—';return k==='dy'||k==='roe'?pf.format(v)+'%':num(v,k==='pvp'?2:1)}
/* 0 no Fundamentus quase sempre é "sem dado"; o fundOf já tira, menos o DY (0% de dividendos existe). Ação com tudo vazio mostra — também no DY. */
function anxV(F,k){if(!F)return null;var v=F[k];if(k==='dy'&&v===0&&F.pl==null&&F.roe==null&&F.pvp==null)return null;if((k==='pl'||k==='pvp')&&v!=null&&v<=0)return null;return v}
var ANAT=[['br','🏆','Maiores do Brasil'],['dia','📈','Altas e baixas'],['mundo','🌎','Maiores do mundo'],['scr','🔎','Filtrar'],['cmp','⚖️','Comparar'],['est','⭐','Para estudar']];
function anIni(){
  var h='<p class="antx">Escolha um setor ou um atalho. Tocou numa ação, abre a análise dela.</p><nav class="anat" aria-label="Atalhos da Análise">'+
    ANAT.map(function(a){return '<button type="button" data-ango="'+a[0]+'"><i aria-hidden="true">'+a[1]+'</i><b>'+esc(a[2])+'</b></button>'}).join('')+'</nav>';
  if(!catOk())return h+'<div class="panel"><h2>Setores da B3</h2><p class="muted">O catálogo de ações e setores chega com o robô, que preenche aos poucos. Volte mais tarde.</p></div>';
  var G=anGrupos(),n=G.reduce(function(a,g){return a+g.t.length},0);
  h+='<div class="grp anhd"><h2>Setores da B3 '+bal('As ações da bolsa agrupadas por setor (classificação do Fundamentus, juntada em grupos com nomes simples). DY e P/L são a mediana do setor: metade das empresas está acima e metade abaixo. Por padrão ficam de fora as ações com pouco dinheiro negociado por dia.')+'</h2><span class="det">'+n+' ações</span></div><div class="anst">'+
    G.map(function(g){return '<button type="button" data-anset="'+g.k+'"><b>'+esc(g.n)+'</b><small>'+g.t.length+' '+(g.t.length>1?'ações':'ação')+' · DY '+anFmt('dy',g.st.dy)+' · P/L '+anFmt('pl',g.st.pl)+'</small><span class="antk">'+esc(g.t.slice(0,3).join(' · '))+'</span></button>'}).join('')+'</div>'+
    '<div style="margin-top:12px"><button type="button" class="chk'+(CATALL?' on':'')+'" data-catall="1" aria-pressed="'+CATALL+'"><i></i>Mostrar também as de pouca liquidez</button></div>';
  return h}
function anSetor(){var g=anGrupos().filter(function(x){return x.k===ANSET})[0];if(!g){ANV='ini';return anIni()}
  var C=ANCOL[g.tp],mine={},W=wlist();try{compute().held.forEach(function(x){mine[x.p.ticker]=1})}catch(e){}
  var so=C.filter(function(c){return c[0]===ANSO})[0],t=g.t.slice(),F={};t.forEach(function(tk){F[tk]=fundOf(tk)});
  if(so)t.sort(function(a,b){var x=anxV(F[a],so[0]),y=anxV(F[b],so[0]);if(x==null&&y==null)return 0;if(x==null)return 1;if(y==null)return -1;return so[2]>0?x-y:y-x});
  var pv=medOf(g.t.map(function(tk){return anxV(F[tk],'pvp')}).filter(function(v){return v!=null&&v<50}));
  var h='<div class="grp anhd"><h2>'+esc(g.n)+'</h2><span class="det">'+t.length+' '+(t.length>1?'ações':'ação')+'</span></div>'+
    '<p class="antx">No meio do setor: dividendos de '+anFmt('dy',g.st.dy)+' ao ano e P/L '+anFmt('pl',g.st.pl)+(g.tp==='fin'?' e P/VP '+anFmt('pvp',pv):'')+'.'+(ANDICA[g.tp]?' '+ANDICA[g.tp]:'')+'</p>'+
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
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-ango],[data-anset],[data-anso],[data-ancmp]');if(!t)return;
  if(t.hasAttribute('data-ango')){var k=t.getAttribute('data-ango');if(k==='br'||k==='dia'||k==='mundo'){ANV='rank';RKS=k==='br'?(RKS==='dia'||RKS==='mundo'?'mc':RKS):k;try{localStorage.setItem(LS+'-rks',RKS)}catch(x){}}else ANV=k}
  else if(t.hasAttribute('data-anset')){ANV='set';ANSET=t.getAttribute('data-anset');ANSO='liq'}
  else if(t.hasAttribute('data-anso')){ANSO=t.getAttribute('data-anso');renderMkt();return}
  else{CMP=t.getAttribute('data-ancmp').split(',');ANV='cmp'}
  try{$('mk-q').value=''}catch(x){}renderMkt();try{window.scrollTo(0,0)}catch(x){}});
