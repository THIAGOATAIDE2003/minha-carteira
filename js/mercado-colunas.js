/* Aporte · js/mercado-colunas.js (1.166.0). Faz parte do app dividido em vários arquivos (veja a ordem em index.html).
   Mercado, tela principal: as 3 colunas cabem na tela, sem rolar.
   - Colunas (1.167.0): Brasil (ações e fundos, até 12) | Exterior, Commodities e Moedas (até 8 juntos) | Índices (até 10). Ao chegar no limite, o app avisa
     na hora de pôr mais um (mkCabe) em vez de deixar passar.
   - mkFit(): mede o espaço entre o topo das colunas e a barra de baixo e divide pela quantidade de linhas de cada coluna. Linha de 72 px ou mais = como sempre
     (logo, nome, preço, tracinho, variação); de 52 a 71 px = .pnm3 (3 linhas: nome, preço, tracinho do tamanho normal e variação; sem o logo);
     menos de 52 = .pnm2 (2 linhas: nome e tracinho pequeno em cima, preço e variação embaixo, sem o logo e sem "R$").
     Mínimo de 34 px; se ainda não couber (lista antiga maior que o limite), só aquela coluna rola por dentro.
     1.166.1: cada coluna ocupa a altura toda (o último painel dela estica até embaixo), mesmo com poucas ações; e a conta roda também ao abrir a aba (showTab).
   - mkPre(tk): pré-mercado dos EUA (Worker /x, extOf) entre 4h e 9h30 de Nova York em dia útil, antes de abrir; a variação fica laranja (.pnpre, e na faixa em.o). */
var MKCOL={c1:{g:['acao','fii'],n:12,t:'Brasil'},c2:{g:['eua','cmd','moe','cri'],n:8,t:'Exterior, Commodities e Moedas'},c3:{g:['idx','jur'],n:10,t:'Índices'}};
function mkColDe(gk){for(var c in MKCOL)if(MKCOL[c].g.indexOf(gk)>=0)return c;return ''}
function mkColN(c){var n=0;try{wlist().forEach(function(tk){if(typeof tk==='string'&&tk&&mkColDe(mkGrpTk(tk))===c)n++});idxSel().forEach(function(k){var x=idxDef(k);if(x&&mkColDe(mkGrpIdx(x))===c)n++})}catch(e){}return n}
/* '' se cabe; senão a frase do aviso. tipo 't' = ação/ETF, 'i' = índice/moeda/commodity */
function mkCabe(tipo,k){var gk='';try{gk=tipo==='t'?mkGrpTk(k):mkGrpIdx(idxDef(k))}catch(e){return ''}var c=mkColDe(gk),L=MKCOL[c];if(!L)return '';
  return mkColN(c)>=L.n?'A coluna '+L.t+' já tem '+L.n+', o máximo para tudo caber na tela. Tire um para pôr outro.':''}
function mkAviso(m){try{var v=document.createElement('div');v.className='vtoast';v.textContent=m;document.body.appendChild(v);setTimeout(function(){v.classList.add('out')},2600);setTimeout(function(){if(v.parentNode)v.parentNode.removeChild(v)},3200)}catch(e){}}
function mkFit(){var g=document.querySelector('#mkttab .pn3');if(!g||!g.offsetParent)return;var nav=document.querySelector('nav.tabs'),bot=nav?nav.getBoundingClientRect().top:window.innerHeight,
  top=g.getBoundingClientRect().top+(window.scrollY||0),avail=bot-top-12;/* medido como se a tela estivesse no topo: rolar não muda a conta */if(avail<200)avail=200;
  [].forEach.call(g.querySelectorAll('.pncol'),function(c){var secs=c.querySelectorAll('.pnl'),n=c.querySelectorAll('.pni').length,hh=0;[].forEach.call(secs,function(s){var h=s.querySelector('.pnh');hh+=(h?h.getBoundingClientRect().height:36)+10});
    var rh=Math.floor((avail-hh-(secs.length-1)*8)/Math.max(1,n)),h=Math.max(34,Math.min(80,rh));c.classList.toggle('pnm3',h>=52&&h<72);c.classList.toggle('pnm2',h<52);c.classList.toggle('pnrola',rh<34);c.style.setProperty('--rh',h+'px');c.style.height=avail+'px'})}
function mkHoraPre(){try{var s=new Date().toLocaleString('en-US',{timeZone:'America/New_York',hour12:false,weekday:'short',hour:'2-digit',minute:'2-digit'}),m=s.match(/(\w+),?\s+(\d+):(\d+)/);if(!m)return false;
  var w=m[1],t=(+m[2]%24)*60+(+m[3]);return !/Sat|Sun/.test(w)&&t>=240&&t<570}catch(e){return false}}
function mkPre(tk){if(!tk||isBR(tk)||tk.charAt(0)==='^'||!mkHoraPre())return null;var lv=null;try{lv=livePx(tk)}catch(e){}if(lv&&lv.fase==='ao-vivo')return null;
  var x=extOf(tk);if(!x||x.fase!=='pre'||!(x.p>0)||!(x.ref>0))return null;var rf=extRef(tk,x);return rf>0?{p:x.p,pct:(x.p/rf-1)*100}:null}
/* chegou o pré-mercado do servidor: redesenha a faixa e a tela do Mercado (no máximo 1 vez a cada 2 s) */
var MKPRT=0;function extDepois(){var n=Date.now();if(n-MKPRT<2000)return;MKPRT=n;try{renderTape()}catch(e){}try{if(CURT==='mercado'&&MKV==='home')renderMkt()}catch(e){}}
window.addEventListener('resize',function(){try{mkFit()}catch(e){}});
/* 1.166.1: qualquer redesenho das colunas (cotações, tracinhos, logos chegando) refaz a conta no quadro seguinte */
var MKFR=0;try{new MutationObserver(function(){if(MKFR)return;MKFR=requestAnimationFrame(function(){MKFR=0;try{mkFit()}catch(e){}})}).observe($('mkttab'),{childList:true,subtree:true})}catch(e){}
