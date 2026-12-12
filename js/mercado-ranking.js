/* Mercado → Análise → Ranking (1.60.0): as 100 maiores empresas da bolsa por valor de mercado, com receita e margem líquida. Dados: `rank` do robô (scripts/ranking.py). */
var RKS='mc';try{var rk0=localStorage.getItem(LS+'-rks');if(rk0==='rec'||rk0==='ml'||rk0==='dia'||rk0==='mundo')RKS=rk0}catch(e){}
function rkNome(r){var n=nomeEmp(r[0]);if(n)return n;return String(r[1]||'').replace(/\s+S\.?\s?\/?\s?A\.?.*$/i,'').toLowerCase().replace(/(^|[\s.])(\S)/g,function(m,a,b){return a+b.toUpperCase()})}
/* preço e variação do dia: o preço do app (livePx, já zerado fora do pregão) quando existe; senão o do robô (r[5] preço, r[6] variação) */
function rkPx(r){var l=null;try{l=livePx(r[0])}catch(e){}return {p:l&&l.p>0?l.p:r[5],c:l&&l.p>0&&l.pct!=null&&isFinite(l.pct)?l.pct:(r[6]!=null&&isFinite(r[6])?r[6]:null)}}
function rkDia(r,x){x=x||rkPx(r);var p=x.p,c=x.c;
  var v=c==null?'':'<span class="rkv2 num '+(Math.abs(c)<0.005?'muted':cls(c))+'">'+sg0(c)+pf.format(Math.abs(c))+'%'+(Math.abs(c)<0.005?'':' <i class="rka">'+(c>0?'▲':'▼')+'</i>')+'</span>';
  return p>0||v?'<small>'+(p>0?'<span class="num">'+brl.format(p)+'</span>':'')+(p>0&&v?' · ':'')+v+'</small>':''}
/* preços ao vivo das 100: o app só buscava as da carteira/faixa, então o resto ficava com a variação velha do robô (0,00%). Worker /q, 40 por chamada, no máximo a cada 3 min */
var RKQ=0;
function rkLoad(K){var px=pxBase();if(!px||Date.now()-RKQ<3*60000)return;RKQ=Date.now();
  var t=K.d.map(function(r){return r[0]}),ps=[];for(var i=0;i<t.length;i+=40)ps.push(pxQuotes(t.slice(i,i+40)));
  Promise.all(ps).then(function(){try{if(ANV==='rank'&&document.querySelector('.rkl2'))renderMkt()}catch(e){}})}
/* valor de mercado ao vivo: o do robô × (preço de agora ÷ preço do robô); o de ontem tira a variação do dia (só existe com o pregão aberto: fora dele a variação é 0 e a posição não muda) */
function rkMc(r,x){var m=r[2];if(m==null)return {n:null,o:null};var n=x.p>0&&r[5]>0?m*x.p/r[5]:m,o=x.c!=null&&x.c>-99?n/(1+x.c/100):n;return {n:n,o:o}}
/* toque no placar: só as que subiram (da maior alta), só as que caíram (da maior queda) ou só as iguais; tocar de novo mostra todas */
var RKD='';document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-rkd]');if(!b)return;var k=b.getAttribute('data-rkd');RKD=RKD===k?'':k;renderMkt()});
/* Altas e baixas do dia entre as 100 maiores: placar (quantas subiram, caíram, ficaram iguais) e a lista da maior alta à maior baixa */
function rkDiaHtml(top,X,mine,ch,K){
  var L=top.filter(function(r){return X[r[0]].px.c!=null}).sort(function(a,b){return X[b[0]].px.c-X[a[0]].px.c}),up=0,dn=0,eq=0;
  L.forEach(function(r){var c=X[r[0]].px.c;if(Math.abs(c)<0.005)eq++;else if(c>0)up++;else dn++});
  var row=function(r){var x=X[r[0]],c=x.px.c,z=Math.abs(c)<0.005;
    return '<li><button type="button" class="str rkrow" data-stk="'+esc(r[0])+'">'+tkLogo(r[0],false)+'<span class="cct"><b>'+esc(r[0])+(mine[r[0]]?' <span class="tag">sua</span>':'')+'</b><small>'+esc(rkNome(r))+'</small></span>'+
      '<span class="rkv"><b class="num '+(z?'muted':cls(c))+'">'+sg0(c)+pf.format(Math.abs(c))+'%'+(z?'':' <i class="rka">'+(c>0?'▲':'▼')+'</i>')+'</b>'+(x.px.p>0?'<small class="num">'+brl.format(x.px.p)+'</small>':'')+'</span></button></li>'};
  var al=L.filter(function(r){return X[r[0]].px.c>=0.005}),bx=L.filter(function(r){return X[r[0]].px.c<=-0.005}).reverse(),iq=L.filter(function(r){return Math.abs(X[r[0]].px.c)<0.005});
  var cd=function(k,n,c,t){return '<button type="button" data-rkd="'+k+'" aria-pressed="'+(RKD===k)+'"><b class="num '+c+'">'+n+'</b><small>'+t+'</small></button>'};
  var pl='<div class="rkplc">'+cd('up',up,'gain','em alta')+cd('dn',dn,'loss','em queda')+cd('eq',eq,'muted','sem mudar')+'</div>';
  if(RKD==='up'){bx=[];iq=[]}else if(RKD==='dn'){al=[];iq=[]}else if(RKD==='eq'){al=[];bx=[]}
  var bar=L.length?'<div class="rkbar" aria-hidden="true"><i class="g" style="width:'+(up/L.length*100).toFixed(1)+'%"></i><i class="z" style="width:'+(eq/L.length*100).toFixed(1)+'%"></i><i class="l" style="width:'+(dn/L.length*100).toFixed(1)+'%"></i></div>':'';
  return '<div class="panel rkdia"><div class="grp"><h2>Altas e baixas do dia '+bal('Como fecharam ou estão hoje as 100 maiores empresas da bolsa: quantas subiram, quantas caíram e a lista da maior alta para a maior baixa. A variação é a do dia, pelo mesmo preço que o app usa em todo lugar; antes de o pregão abrir ela fica zerada.')+'</h2><span class="det">'+rsWhen(K.at)+'</span></div>'+ch+
    (L.length?pl+bar+
      (al.length?'<h3 class="rkh3">Maiores altas</h3><ul class="rkl2">'+al.map(row).join('')+'</ul>':'')+
      (bx.length?'<h3 class="rkh3">Maiores baixas</h3><ul class="rkl2">'+bx.map(row).join('')+'</ul>':'')+
      (RKD==='eq'&&iq.length?'<h3 class="rkh3">Sem mudar</h3><ul class="rkl2">'+iq.map(row).join('')+'</ul>':iq.length&&(al.length||bx.length)?'<details><summary>Sem mudar ('+iq.length+')</summary><ul class="rkl2">'+iq.map(row).join('')+'</ul></details>':'')+
      (RKD?'<p class="note" style="margin-top:10px">Toque de novo no número para ver todas.</p>':'')+
      (!RKD&&!al.length&&!bx.length?'<p class="muted" style="margin-top:12px">A bolsa ainda não abriu hoje: as variações voltam quando o pregão começar.</p>':'')
    :'<p class="muted">Ainda sem os preços de hoje. Volte em alguns minutos.</p>')+'</div>'}
function rankHtml(){
  var K=MD.d&&MD.d.rank,seg=anSeg();
  if(RKS==='mundo')return mundoHtml(seg);/* 1.152.0: Maiores do mundo (js/mundo.js) */
  if(!K||!K.d||!K.d.length)return seg+'<div class="panel"><p class="muted">O ranking chega com o robô. Volte em alguns minutos.</p></div>';
  var mine={};try{compute().held.forEach(function(x){mine[x.p.ticker]=1})}catch(e){}
  rkLoad(K);
  var ix={mc:2,rec:3,ml:4,dia:2}[RKS],X={},cmp=function(g){return function(a,b){var x=g(a),y=g(b);if(x==null&&y==null)return 0;if(x==null)return 1;if(y==null)return -1;return y-x}};
  K.d.forEach(function(r){var px=rkPx(r);X[r[0]]={px:px,mc:rkMc(r,px)}});
  /* o robô manda 130; só as 100 maiores AO VIVO aparecem (quem cai do 100 sai e a 101ª entra); as outras abas ordenam esses 100 */
  var mcN=function(r){return X[r[0]].mc.n},top=K.d.slice().sort(cmp(mcN)).slice(0,100),ant={};
  var L=RKS==='mc'?top:top.slice().sort(cmp(function(r){return r[ix]}));
  if(RKS==='mc')K.d.slice().sort(cmp(function(r){return X[r[0]].mc.o})).forEach(function(r,i){ant[r[0]]=i+1});
  var ch='<div class="chips rkch"><span class="rkol">Ordenar por</span>'+[['mc','Valor de mercado'],['rec','Receita'],['ml','Margem líquida']].map(function(c){return '<button type="button" data-rks="'+c[0]+'" aria-pressed="'+(RKS===c[0])+'">'+c[1]+'</button>'}).join('')+'</div>';
  if(RKS==='dia')return seg+rkDiaHtml(top,X,mine,'',K);
  var rows=L.map(function(r,i){var ml=r[4],x=X[r[0]],dl=RKS==='mc'&&ant[r[0]]?ant[r[0]]-(i+1):0,mc=RKS==='mc'?x.mc.n:r[2];
    return '<li><button type="button" class="str rkrow" data-stk="'+esc(r[0])+'"><span class="rkn">'+(i+1)+(dl?'<i class="rkm '+cls(dl)+'">'+(dl>0?'▲':'▼')+Math.abs(dl)+'</i>':'')+'</span>'+tkLogo(r[0],false)+'<span class="cct"><b>'+esc(r[0])+(mine[r[0]]?' <span class="tag">sua</span>':'')+'</b><small>'+esc(rkNome(r))+'</small>'+rkDia(r,x.px)+'</span>'+
      '<span class="rkv"><b class="num">'+qfmt(mc)+'</b><small>Receita <span class="num">'+qfmt(r[3])+'</span></small><small>Margem <span class="num '+(ml==null?'muted':cls(ml))+'">'+(ml==null?'—':pf.format(ml)+'%')+'</span></small></span></button></li>'}).join('');
  return seg+'<div class="panel"><div class="grp"><h2>Maiores empresas '+bal('As 100 maiores empresas da bolsa brasileira pelo valor de mercado (o que todas as ações dela valem juntas). Receita = o que a empresa vendeu nos últimos 12 meses. Margem líquida = quanto sobrou de lucro para cada R$ 100 vendidos. Bancos e seguradoras não têm esses dados no Fundamentus: usei os balanços da CVM (para banco, a receita inclui os juros que ele cobra). Holdings, que ganham mais com participações em outras empresas, ficam sem margem. Entra só a ação mais negociada de cada empresa. Os valores atualizam a cada 15 minutos com a bolsa aberta e duas vezes por dia fora dela; receita e margem só mudam quando sai balanço.')+
'</h2><span class="det">'+rsWhen(K.at)+'</span></div>'+ch+'<ul class="rkl2">'+rows+'</ul></div>'}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-rkt]');if(t){var v=t.getAttribute('data-rkt');RKS=v==='dia'||v==='mundo'?v:(RKS==='dia'||RKS==='mundo'?'mc':RKS);try{localStorage.setItem(LS+'-rks',RKS)}catch(x){}renderMkt();return}});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-rks]');if(!b)return;RKS=b.getAttribute('data-rks');try{localStorage.setItem(LS+'-rks',RKS)}catch(x){}renderMkt()});
