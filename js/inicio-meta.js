/* Aporte · js/inicio-meta.js — meta do ano colada embaixo do Patrimônio total no Início (1.146.0).
   Faz parte do app dividido em vários arquivos (veja a ordem em index.html): todos compartilham as mesmas variáveis e funções.
   As contas são as mesmas do quadro Metas (metasHtml em metas-aporte-imposto.js): o progresso usa o Custo dos ativos (custoAtivos, 1.183.2), aporte médio dos últimos 6 meses, carteira rendendo como o CDI.
   1.146.1: o quadro de Metas do fim do Início saiu. Tocar em "Ajustar" (MTOPEN) abre logo embaixo da meta o #metasbox só com o que não se repete: anos, renda passiva e a edição (metasHtml sem o cabeçalho e os números de cima). */
var MTOPEN=0;
function mtNums(R){var G=mtG(),pat=custoAtivos(R),ci=mtAtual(G),ya=+today().slice(0,4);
  var ev=evoData(),k=ev.length,ap=0,nm=0;if(k>1){var i0=Math.max(0,k-7);ap=(ev[k-1].apl-ev[i0].apl);nm=(k-1)-i0}var apm=nm?ap/nm:0;
  var cdiM=CDI.dates.length?Math.pow(1+CDI.s[CDI.dates[CDI.dates.length-1]]/100,21)-1:0.008;
  var etaDe=function(V){if(pat>=V)return 0;if(apm<=0)return -1;var v=pat,mm=0;while(v<V&&mm<600){v=v*(1+cdiM)+apm;mm++}return mm>=600?-1:mm};
  var o={G:G,ci:ci,ya:ya,pat:pat,apm:apm,cdiM:cdiM};if(ci<0)return o;
  var g=G[ci],V=g.v,n=mesesAte(g.a+'-12');o.g=g;o.V=V;o.done=pat>=V;o.pc=Math.min(1,pat/V);o.fal=Math.max(0,V-pat);o.n=n;o.e=etaDe(V);
  o.pmt=null;if(!o.done&&n>0){var gg=Math.pow(1+cdiM,n);o.pmt=Math.max(0,(V-pat*gg)*cdiM/(gg-1))}else if(!o.done&&g.a>=ya)o.pmt=o.fal;
  return o}
/* 1.179.4: o porquê do "N meses de atraso": o prazo é dezembro do ano da meta; o ritmo é o aporte médio dos últimos meses com a carteira rendendo como o CDI */
function mtAtrasoTx(pat,V,fal,n,e,apm,ano){var at=e-n,pl=function(k){return k+(k>1?' meses':' mês')};
  return 'A meta é juntar '+brl.format(V)+' até dezembro de '+ano+'. Seu custo dos ativos é '+brl.format(pat)+', então faltam '+brl.format(fal)+'. '+(n>0?'Restam '+pl(n)+' até o prazo.':'Este é o último mês do prazo.')+
    ' No seu ritmo (aportando '+brl.format(apm)+' por mês, a média dos últimos meses, e a carteira rendendo como o CDI) você chega lá em '+mtMes(e)+', daqui a '+pl(e)+'. Isso é '+pl(at)+' depois do prazo. Para chegar a tempo, aumente o aporte mensal (veja "Por mês") ou ajuste a meta em "Ajustar".'}
function mtTopo(R){if(!S.trades.length)return '';var m;try{m=mtNums(R)}catch(e){return ''}
  var IC='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/></svg>',bt='<button type="button" class="imaj" data-mtopen>'+(MTOPEN?'Fechar':'Ajustar')+'</button>';
  if(m.ci<0){var yd=+today().slice(5,7)>=11?m.ya+1:m.ya;return '<section class="imeta" aria-label="Meta"><div class="imh"><b>'+IC+'Meta de '+yd+'</b>'+bt+'</div><p class="imv0">Defina quanto quer juntar até dezembro de '+yd+'.</p></section>'}
  var g=m.g,st='';
  if(m.done)st='<span class="imst ok">meta batida ✓</span>';else if(g.a<m.ya)st='<span class="imst bad">ano encerrado</span>';
  else if(m.e>0)st=m.e<=m.n?'<span class="imst ok">no prazo</span>':bal(mtAtrasoTx(m.pat,m.V,m.fal,m.n,m.e,m.apm,g.a),'<span class="imst bad">'+(m.e-m.n)+(m.e-m.n>1?' meses':' mês')+' de atraso <span class="bi">i</span></span>','Por que a meta está atrasada');
  var mk=function(lb,v,tx){return bal(tx,'<small>'+lb+'</small><b>'+v+'</b>').replace('class="bal"','class="bal imk"')};
  return '<section class="imeta" aria-label="Meta de '+g.a+'"><div class="imh"><b>'+IC+'Meta '+g.a+'</b>'+st+bt+'</div>'+
    '<div class="imr"><span><b class="num pv">'+mtR(m.pat)+'</b> <span class="det">de '+mtR(m.V)+'</span></span><span class="imp">'+pf.format(m.pc*100)+'%</span></div>'+
    '<div class="meta-bar"><i style="width:'+(m.pc*100)+'%"></i></div>'+
    '<div class="imks">'+mk('Faltam',m.done?'—':mtR(m.fal),m.done?'Você já passou da meta de '+brl.format(m.V)+'.':'Seu custo dos ativos é '+brl.format(m.pat)+'. Faltam '+brl.format(m.fal)+' para chegar a '+brl.format(m.V)+'.')+
    mk('Por mês',m.done?'—':m.pmt==null?'—':mtR(m.pmt),m.done?'Meta já batida.':m.pmt==null?'Esse ano já acabou. Defina a meta do ano atual em Ajustar.':'Quanto aportar por mês até dezembro de '+g.a+' para chegar lá, com a carteira rendendo como o CDI ('+pf.format(m.cdiM*100)+'% ao mês).')+
    mk('No ritmo',m.done?'✓':m.apm>0&&m.e>0?mtMes(m.e,1):'—',m.done?'Meta batida.':m.apm>0?(m.e>0?'Aportando '+brl.format(m.apm)+' por mês, como nos últimos meses, e rendendo como o CDI, você chega lá em '+mtMes(m.e)+'.':'Nesse ritmo levaria mais de 50 anos.'):'Ainda não há aportes recentes para estimar.')+'</div></section>'}
function mtAjuste(R){if(!MTOPEN||!S.trades.length)return '';return metasHtml(R).replace('<div class="panel" id="metasbox">','<div class="panel mtaj" id="metasbox">').replace(/<details( open)?>/,'<details open>')}
/* Ajustar: abre a edição logo embaixo da meta de cima; Fechar esconde */
function mtAbrir(){MTOPEN=1;if(CURT!=='resumo'){try{vlHash('resumo')}catch(e){}showTab('resumo')}render();
  var b=document.querySelector('#summary .imeta');if(b)try{b.scrollIntoView({behavior:'smooth',block:'start'})}catch(e){b.scrollIntoView()}}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-mtopen]');if(!t)return;e.preventDefault();if(MTOPEN){MTOPEN=0;render()}else{MTOPEN=1;render()}});
