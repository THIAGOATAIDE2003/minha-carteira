/* Aporte · js/carteira-atalhos.js — nova Carteira (1.131.0): atalhos no lugar das sub-abas (Evolução, Lucro, Risco, Câmbio, Extrato, Imposto),
   barra "‹ Ativos" nas telas de detalhe, janela da renda fixa (#rfsh) e os toques da tabela (grupos, dólar/real). Mesmo escopo global de js/*.js. */
var ATLC={k:'',v:null};
/* números dos atalhos: guardados enquanto não muda nada que entra na conta (lançamentos, histórico, CDI, valor de hoje, dia) */
function atNums(R){var T=R.tot,k=[S.trades.length,JSON.stringify(S.trades).length,(S.cambio||[]).length,typeof HI!=='undefined'?HI.at:0,MD.at,CDI.dates.length,Math.round(T.value),Math.round(T.gain),today(),JSON.stringify(S.classe||{}),JSON.stringify(S.dtc||{})].join('|');
  if(ATLC.k===k)return ATLC.v;var o={};
  try{var ev=evoData()||[],pts=ev.map(function(r){var v=0,c=0;['BR','US','RF'].forEach(function(q){var g=r.seg&&r.seg[q];if(g){v+=g.v;c+=g.c}});return [v,c]});o.ev=pts.length>1?pts:null}catch(e){o.ev=null}
  o.luc=T.gain;
  try{var rd=riskData(R),vol=rd&&rd.P?rd.P.vol:null;o.rk=vol==null?null:ckData(rd,rd.P,R).nota}catch(e){o.rk=null}/* 1.140.0: o atalho mostra a nota da Saúde da carteira */
  try{var cs=0,rf=0;(S.cambio||[]).forEach(function(c){var f=fxOn(c[0]);if(f&&f.rate){var ref=c[1]*f.rate;rf+=ref;cs+=(c[3]-ref)+c[4]}});o.cx=rf>0?cs/rf:null}catch(e){o.cx=null}
  var ud='';S.trades.forEach(function(t){if(t.date>ud)ud=t.date});o.ex=ud;
  try{var D=irData(),hj=today(),due=0;D.rows.forEach(function(r){if(r.imp>0.005&&(!r.venc||r.venc>=hj))due+=r.imp});o.ir=due}catch(e){o.ir=null}
  ATLC={k:k,v:o};return o}
function atSpark(p){if(!p)return '<span class="atv0">—</span>';var a=[];p.forEach(function(x){a.push(x[0],x[1])});var mn=Math.min.apply(null,a),mx=Math.max.apply(null,a),n=p.length;if(mx-mn<1e-9){mx+=1;mn-=1}
  var up=p[n-1][0]>=p[n-1][1],pts=p.map(function(x,i){return (i/(n-1)*40).toFixed(1)+','+(9-(x[0]-mn)/(mx-mn)*8).toFixed(1)}).join(' ');
  return '<svg class="atsp" viewBox="0 0 40 10" preserveAspectRatio="none" aria-hidden="true"><polyline points="'+pts+'" fill="none" stroke="var('+(up?'--gain':'--loss')+')" stroke-width="1.6" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>'}
/* número com centavos que não cabe: letra menor em vez de cortar (1.154.0) */
function atLg(t){t=String(t).replace(/\s/g,'');return t.length>10?' atxl':t.length>7?' atlg':''}
function atK(v){var a=Math.abs(v),s=v>0.005?'+':v<-0.005?'−':'';return s+pf.format(a)}/* 1.154.0: sempre com centavos */
var ATIC={evo:'<path d="M3 17l5-5 4 3 8-8"/><path d="M15 7h5v5"/>',perf:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
  risk:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',cx:'<path d="M12 3v18M16 7.5c0-1.9-1.8-3-4-3s-4 1.1-4 3 1.8 2.5 4 3 4 1.2 4 3.2-1.8 3.3-4 3.3-4-1.2-4-3"/>',
  ext:'<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r=".8"/><circle cx="4" cy="12" r=".8"/><circle cx="4" cy="18" r=".8"/>',ir:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 9l6 6M9.5 15h.01M14.5 9h.01"/>'};
function atAtalhos(R){if(!S.trades.length)return '';var o=atNums(R),it=[];
  it.push(['evolucao','evo','Evolução',atSpark(o.ev),'ate','']);
  var okL=o.luc!=null&&isFinite(o.luc);it.push(['desempenho','perf','Lucro',okL?'<b class="'+cls(o.luc)+atLg(atK(o.luc).replace('+',''))+'">'+atK(o.luc).replace('+','')+'</b>':'<span class="atv0">—</span>',okL&&o.luc<-0.005?'atl':'atg','']);
  var sdc=o.rk==null?'':o.rk<5?'l':o.rk<7?'m':'g';it.push(['risco','risk','Saúde',o.rk!=null?'<b class="atrk '+sdc+'">'+num(o.rk,1)+'<small> /10</small></b>':'<span class="atv0">—</span>',sdc==='l'?'atl':sdc==='m'?'atm':'atg',sdc==='g'?'':sdc]);
  it.push(['cambio','cx','Câmbio',o.cx!=null?'<b>'+pf.format(o.cx*100).replace(/,(\d)0$/,',$1')+'%</b>':'<span class="atv0">—</span>','atb','']);
  it.push(['extrato','ext','Extrato',o.ex?'<b>'+o.ex.slice(8,10)+'/'+o.ex.slice(5,7)+'</b>':'<span class="atv0">—</span>','atp','']);
  it.push(['imposto','ir','Imposto',o.ir!=null?'<b class="'+(o.ir>0.005?'loss':'gain')+atLg(brl.format(o.ir>0.005?o.ir:0))+'">'+brl.format(o.ir>0.005?o.ir:0)+'</b>':'<span class="atv0">—</span>',o.ir>0.005?'atl':'atg',o.ir>0.005?'l':'']);
  return '<nav class="atal" aria-label="Mais da carteira">'+it.map(function(x){return '<button type="button" class="ati '+x[4]+'" data-atl="'+x[0]+'">'+(x[5]?'<i class="atdot '+x[5]+'" aria-hidden="true"></i>':'')+
    '<svg class="atic" viewBox="0 0 24 24" aria-hidden="true">'+ATIC[x[1]]+'</svg><span class="atn">'+x[2]+'</span><span class="atvv">'+x[3]+'</span></button>'}).join('')+'</nav>'}
/* barra das telas de detalhe: "‹ Ativos" + o nome da tela; some na tela principal. Para o Voltar do Android ela conta como camada (voltar.js) */
var CVT={evo:'Evolução',perf:'Lucro',risk:'Saúde da carteira',cx:'Câmbio',ext:'Extrato',ir:'Imposto'};
function cvBar(){var b=$('cvbar');if(!b)return;var on=CURT==='ativos'&&CARV!=='pos'&&!!CVT[CARV];
  if(on){var t=$('cvtit');if(t)t.textContent=CVT[CARV]}if(b.hidden===on)b.hidden=!on;
  /* na tela principal da Carteira o botão do assistente (flutuante) cobriria o atalho Imposto: some só aqui; nas outras telas continua */
  document.body.classList.toggle('carmain',CURT==='ativos'&&CARV==='pos');try{ajBar()}catch(e){}try{pvBar()}catch(e){}}
/* resultado das vendas: agora mora no Lucro */
function vendasPanel(R){var rfc=(R.rfs||[]).filter(function(c){return c.rs}),VR=null;try{VR=vendasRes(R,rfc)}catch(e){}if(!VR)return '';
  return '<details class="panel gbox" data-g="enc"'+(GOPEN.enc?' open':'')+'><summary><div class="grp"><div><h2>Resultado das vendas</h2>'+(VR.sub?'<span class="det">'+VR.sub+'</span>':'')+'</div><div class="gr"><span class="num '+cls(VR.tot)+'" style="font-weight:700">'+sgn(VR.tot)+'</span></div></div></summary>'+VR.body+'</details>'}
function rfOpen(){var s=$('rfsh');if(!s||!RFSH)return;setHtml($('rfbd'),RFSH);s.hidden=false;document.body.style.overflow='hidden'}
function rfClose(){var s=$('rfsh');if(!s)return;s.hidden=true;document.body.style.overflow=''}
document.addEventListener('click',function(e){var t=e.target;if(!t||!t.closest)return;var b;
  if((b=t.closest('[data-atl]'))){var n=b.getAttribute('data-atl');try{vlHash(n)}catch(x){}showTab(n);return}
  if((b=t.closest('[data-cvback]'))){try{vlHash('ativos')}catch(x){}showTab('ativos');return}
  if((b=t.closest('[data-atg]'))){var g=b.getAttribute('data-atg');ATG[g]=!ATG[g];try{localStorage.setItem(LS+'-atg',JSON.stringify(ATG))}catch(x){}renderPositions(compute());return}
  if((b=t.closest('[data-atbrl]'))){ATBRL=!ATBRL;renderPositions(compute());return}
  if((b=t.closest('[data-rfsh]'))){if(b.getAttribute('data-rfsh')==='0')rfClose();else rfOpen();return}
  if(t.closest('#rfsh [data-edit]'))setTimeout(rfClose,0);/* Editar aplicação abre o formulário no Extrato: a janela sai da frente */
  if(t.id==='rfsh')rfClose()});
