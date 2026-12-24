/* Aporte · js/atualizacao-faixa.js — continuação de atualizacao.js (mesmo escopo global): faixa de cotações, variação zerada fora do pregão, saúde dos dados e a busca de preços (doRefresh). Separado em 12/2026 para cada arquivo ficar pequeno. */
/* faixa de cotações no topo: a lista vem do robô; os preços vêm do app (ações pelo livePx; índices, moedas, juros, commodities e bitcoin por tpLive, de 5 em 5 min
   com o app aberto, no mesmo servidor de cotações das ações). O valor do robô (de hora em hora no pregão) só fica quando é mais novo ou quando o app não conseguiu buscar.
   Minério só do robô: o Yahoo parou o TIO=F em 2021 e o robô usa o TradingView (scripts/minerio.py). */
var TPK='';
var TPSYM={IBOV:'^BVSP','S&P 500':'^GSPC',NASDAQ:'^IXIC',DOW:'^DJI','DÓLAR':'BRL=X',EURO:'EURBRL=X','JUROS EUA 10A':'^TNX','PETRÓLEO':'BZ=F',OURO:'GC=F',PRATA:'SI=F',SOJA:'ZS=F','CAFÉ':'KC=F',BITCOIN:'BTC-USD'};
var TPL={at:0,q:{}};
function tpLive(){var u=pxBase(),L=Object.keys(TPSYM);if(!u)return Promise.resolve(null);
  return getJSON(u+'/q?s='+L.map(function(l){return encodeURIComponent(TPSYM[l])}).join(',')).then(function(j){if(!j)return null;var q={};
    L.forEach(function(l){var x=j[TPSYM[l]];if(x&&x.p>0&&x.prev>0&&x.t>0)q[l]={p:x.p,prev:x.prev,t:x.t}});TPL={at:Date.now(),q:q};try{renderTape()}catch(e){}return q}).catch(function(){return null})}
var TPIX={IBOV:1,'S&P 500':1,NASDAQ:1,DOW:1};
function tpStk(x){return x[4]?x[4]==='s':/^[A-Z0-9]{2,6}$/.test(x[0])&&!TPIX[x[0]]}
function tapeItems(){
  var it=[],seen={},R=null,add=function(l,v,p,c,st,ik,fs){if(!(v>0)||(p!==null&&!(p>0))||seen[l])return;seen[l]=1;it.push({l:l,v:v,p:p===null?null:(v/p-1)*100,c:c,st:st,ik:ik||'',fs:fs||''})};
  var t=MD.d&&MD.d.tape&&MD.d.tape.it||[];
  t.forEach(function(x){var l=x[0],v=x[1],p=x[2],c=x[3],fs='';
    if(l==='DÓLAR'&&S.fx&&S.fx.src==='auto'&&S.fx.prev){v=S.fx.rate;p=S.fx.prev}
    var st=tpStk(x),tat=(x[6]>0?Math.min(x[6],MD.d.tape.ts||x[6]):(MD.d.tape.ts||0))*1000;/* x[6] = hora do último negócio de cada item (robô 2026-12): logo na abertura o Yahoo ainda dá o fechamento de ontem como último, e a variação de ontem aparecia como se fosse de hoje */if(st){var lv=livePx(l);fs=lv&&lv.fase||'';if(lv&&lv.pct!=null){v=lv.p;p=lv.p/(1+lv.pct/100)}else if(dzero(!isBR(l),tat))p=v}else{var lq=TPL.q[l];if(lq&&lq.t*1000>tat&&!(l==='DÓLAR'&&S.fx&&S.fx.src==='auto')){v=lq.p;p=lq.prev;tat=lq.t*1000}/* 12/2026: preço buscado pelo app, se for mais novo que o do robô */if(TPIX[l]&&dzero(l!=='IBOV',tat))p=v}
    var ik=l==='IBOV'?'ibov':l==='EURO'?'eur':'',pk=ik&&pxIdxPick(ik,l);if(pk&&pk.ap&&pk.p!=null&&pk.at>tat){v=pk.v;p=pk.v/(1+pk.p/100)}
    var dk=x[5]||(l==='DÓLAR'?'usd':l==='EURO'?'eur':''),dd=dk&&idxDef(dk);if(dd&&idxFechado(dd))p=v;
    if(cxK(l))p=cxTape(l,v);
    add(l,v,p,c,st,x[5],fs)});
  try{R=compute()}catch(e){}
  if(R)R.held.forEach(function(x){var tk=x.p.ticker,lv=livePx(tk);if(lv&&lv.pct!=null)add(tk,lv.p,lv.p/(1+lv.pct/100),x.p.market==='US'?'USD':'BRL',1,'',lv.fase)});
  wlist().forEach(function(tk){var lv=!seen[tk]&&livePx(tk);if(lv&&lv.p>0)add(tk,lv.p,lv.pct!=null?lv.p/(1+lv.pct/100):null,isBR(tk)?'BRL':'USD',1,'',lv.fase)});
  if(!seen['DÓLAR']&&S.fx&&S.fx.prev)add('DÓLAR',S.fx.rate,cxTape('DÓLAR',S.fx.rate),'BRL',0,'usd');
  return it}
function tapeVal(x){if(/^JUROS/.test(x.l))return pf.format(x.v)+'%';if(TPIX[x.l])return num(x.v,x.v>=1000?0:2);if(x.l==='DÓLAR'||x.l==='EURO')return 'R$ '+num(x.v,4);if(x.c==='USD')return usd.format(x.v);return brl.format(x.v)}
function tapeIn(x){if(x.st){var pr=null;try{pr=mkPre(x.l)}catch(e){}if(pr)return [usd.format(pr.p),'o',(Math.abs(pr.pct)<0.005?'':pr.pct>0?'▲ ':'▼ ')+pf.format(Math.abs(pr.pct))+'%']}/* 1.166.0: pré-mercado dos EUA em laranja */if(x.p===null)return [tapeVal(x),'z',''];var c=Math.abs(x.p)<0.005?'z':x.p>0?'g':'l';return [tapeVal(x),c,(c==='z'?'':x.p>0?'▲ ':'▼ ')+pf.format(Math.abs(x.p))+'%']}
/* Faixa personalizável: o usuário escolhe o que aparece (guardado no aparelho); por padrão fora as commodities menores (prata, soja, café) */
var TPOFFK=LS+'-tapeoff',TPOFF=['PRATA','SOJA','CAFÉ'];
try{var tf0=JSON.parse(localStorage.getItem(TPOFFK)||'null');if(Array.isArray(tf0))TPOFF=tf0}catch(e){}
function tpSave(){try{localStorage.setItem(TPOFFK,JSON.stringify(TPOFF))}catch(e){}}
var TPCM=['PETRÓLEO','MINÉRIO','OURO','PRATA','SOJA','CAFÉ'];
function tpGrupo(x){return TPCM.indexOf(x.l)>=0?'Commodities':x.st?(isBR(x.l)?'Ações do Brasil':'Ações e ETFs dos EUA'):'Índices, moedas e juros'}
var TPOP=false;
function tpSheet(){var b=$('tp-b');if(!b)return;var it=tapeItems(),gs={},ord=['Índices, moedas e juros','Commodities','Ações do Brasil','Ações e ETFs dos EUA'],off=[];
  it.forEach(function(x){if(TPOFF.indexOf(x.l)>=0){off.push(x);return}var g=tpGrupo(x);(gs[g]=gs[g]||[]).push(x)});
  var bt=function(x){return '<button type="button" data-tpt="'+esc(x.l)+'" aria-pressed="'+(TPOFF.indexOf(x.l)<0)+'">'+(TPOFF.indexOf(x.l)<0?'✓ ':'')+esc(x.l)+'</button>'};
  setHtml(b,'<p class="muted small" style="margin:0 0 10px">Estas aparecem na faixa preta do topo. Toque para tirar.</p>'+
    ord.filter(function(g){return gs[g]}).map(function(g){return '<p class="muted small" style="margin:12px 0 6px">'+g+'</p><div class="tpg">'+gs[g].map(bt).join('')+'</div>'}).join('')+
    (off.length?'<details class="tpoff" style="margin-top:16px"'+(TPOP?' open':'')+'><summary class="muted small">Fora da faixa ('+off.length+')</summary><div class="tpg" style="margin-top:8px">'+off.map(bt).join('')+'</div></details>':'')+
    '<button type="button" class="btn ghost" style="margin-top:16px" data-tpr="1">Voltar ao padrão</button>')}
document.addEventListener('toggle',function(e){if(e.target&&e.target.classList&&e.target.classList.contains('tpoff'))TPOP=e.target.open},true);
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-tpe],[data-tpt],[data-tpr]');if(!t)return;
  if(t.hasAttribute('data-tpe')){if(t.getAttribute('data-tpe')==='close'){$('tp').hidden=true;document.body.style.overflow=''}else{tpSheet();$('tp').hidden=false;document.body.style.overflow='hidden'}return}
  if(t.hasAttribute('data-tpt')){var l=t.getAttribute('data-tpt'),i=TPOFF.indexOf(l);if(i>=0)TPOFF.splice(i,1);else TPOFF.push(l)}else TPOFF=['PRATA','SOJA','CAFÉ'];
  tpSave();TPK='';renderTape();tpSheet()});
/* movimento da faixa: roda sozinha como antes; segurar/arrastar para (arrasta mais rápido, com embalo) e ela só volta a correr uns segundos depois de soltar */
var TPA={x:0,v:22,drag:0,last:0,resume:0,sx:0,x0:0,lx:0,lt:0,fv:0,moved:0};
function tpLoop(ts){if(TPA.off){TPA.raf=0;TPA.last=0;return}/* 1.145.0: faixa fora da tela (rolou para baixo) ou página por cima = para de animar e não gasta o celular */
  if(TPST&&!TPST.hidden){TPA.last=ts;TPA.raf=requestAnimationFrame(tpLoop);return}
/* eficiência: o elemento e a largura ficam guardados e só são medidos de novo a cada 2 s ou quando a faixa é refeita (antes: busca e medida em todo quadro, 60 vezes por segundo) */
  var el=TPA.el;if(!el||!el.isConnected||ts-(TPA.mt||0)>2000){el=TPA.el=document.querySelector('#tape .tptr');TPA.mt=ts;TPA.half=el?el.scrollWidth/2:0;TPA.n=el?el.children.length:0}
  if(el){var half=TPA.half,dt=Math.min(100,ts-(TPA.last||ts));
    if(half>0){TPA.v=half/Math.max(30,TPA.n/2*5);
      if(!TPA.drag){if(Math.abs(TPA.fv)>8){TPA.x+=TPA.fv*dt/1000;TPA.fv*=Math.pow(0.04,dt/1000);TPA.resume=ts+3500}else{TPA.fv=0;if(ts>=TPA.resume)TPA.x-=TPA.v*dt/1000}}
      TPA.x=((TPA.x%half)-half)%half;el.style.transform='translate3d('+TPA.x+'px,0,0)'}}
  TPA.last=ts;TPA.raf=requestAnimationFrame(tpLoop)}
function tapeStart(){var el=$('tape');if(!el||!window.requestAnimationFrame)return;
  try{if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return}catch(e){}
  el.addEventListener('pointerdown',function(e){if(e.target.closest&&e.target.closest('[data-tpe]'))return;TPA.drag=1;TPA.sx=e.clientX;TPA.x0=TPA.x;TPA.lx=e.clientX;TPA.lt=performance.now();TPA.fv=0;TPA.moved=0});
  el.addEventListener('pointermove',function(e){if(!TPA.drag)return;var dx=e.clientX-TPA.sx;TPA.moved=Math.max(TPA.moved,Math.abs(dx));TPA.x=TPA.x0+dx*1.8;var n=performance.now(),dtt=n-TPA.lt;if(dtt>0){TPA.fv=TPA.fv*0.5+((e.clientX-TPA.lx)*1.8/dtt*1000)*0.5}TPA.lx=e.clientX;TPA.lt=n});
  var fim=function(){if(!TPA.drag)return;TPA.drag=0;TPA.resume=performance.now()+4000;if(performance.now()-TPA.lt>120)TPA.fv=0};
  el.addEventListener('pointerup',fim);el.addEventListener('pointercancel',fim);el.addEventListener('pointerleave',fim);
  el.addEventListener('click',function(e){if(TPA.moved>8){e.stopPropagation();e.preventDefault();TPA.moved=0}},true);
  TPST=$('stk');try{if(window.IntersectionObserver)new IntersectionObserver(function(es){var v=es[es.length-1].isIntersecting;TPA.off=!v;if(v&&!TPA.raf)TPA.raf=requestAnimationFrame(tpLoop)}).observe(el)}catch(e){}
  TPA.raf=requestAnimationFrame(tpLoop)}
var TPST=null;
/* faixa (1.82.2): item apagado diz por quê, para leitor de tela e toque longo */
function tapePlain(r){return String(r[0])+', '+String(r[2]).replace(/<[^>]*>/g,'').replace(/&minus;/g,'−').replace(/&[a-z#0-9]+;/g,' ')}
function tapeAttr(x,r){var nt=x.fs==='atrasado'||x.fs==='velho'?pxNota(x.l):'';return nt?' aria-label="'+esc(x.l+' '+tapePlain(r)+', '+nt)+'" title="'+esc(nt)+'"':''}
function tapeNota(n,x,r){var nt=x.fs==='atrasado'||x.fs==='velho'?pxNota(x.l):'';if(nt){n.setAttribute('aria-label',x.l+' '+tapePlain(r)+', '+nt);n.setAttribute('title',nt)}else{n.removeAttribute('aria-label');n.removeAttribute('title')}}
function renderTape(){var el=$('tape');if(!el)return;cxPrefetch();var it=tapeItems().filter(function(x){return TPOFF.indexOf(x.l)<0});if(it.length<3){el.hidden=true;return}el.hidden=false;
  var key=it.map(function(x){return x.l}).join('|');
  if(key===TPK&&el.firstChild){it.forEach(function(x){var r=tapeIn(x);[].forEach.call(el.querySelectorAll('[data-tp="'+x.l.replace(/"/g,'')+'"]'),function(n){n.querySelector('span').textContent=r[0];var e=n.querySelector('em');e.className=r[1];e.textContent=r[2];n.classList.toggle('old',x.fs==='atrasado'||x.fs==='velho');tapeNota(n,x,r)})});return}
  TPK=key;var one=it.map(function(x){var r=tapeIn(x),at=x.st?' data-stk="'+esc(x.l)+'"':x.ik&&idxDef(x.ik)?' data-idxo="'+esc(x.ik)+'"':'';
    return '<'+(at?'button type="button"'+at:'span')+' class="tpi'+(x.fs==='atrasado'||x.fs==='velho'?' old':'')+'" data-tp="'+esc(x.l)+'"'+tapeAttr(x,r)+'><b>'+esc(x.l)+'</b><span>'+r[0]+'</span><em class="'+r[1]+'">'+r[2]+'</em></'+(at?'button':'span')+'>'}).join('');
  setHtml(el,'<div class="tptr">'+one+one+'</div>')}

/* variação do dia zerada fora do pregão (nos EUA também a partir da meia-noite de Brasília, como o usuário pediu): antes da abertura (ou fim de semana/feriado) até chegar a primeira cotação do dia */
function dzero(us,at){var now=Date.now(),open;
  if(us){var n=nyNow();if(!n)return false;if(!usBDay(n.d)||n.min<570)return true;if(brt().d.toISOString().slice(0,10)!==n.d.toISOString().slice(0,10))return true;open=now-(n.min-570)*60000}
  else{var b=brt();if(!bDay(b.d)||b.min<600)return true;open=now-(b.min-600)*60000}
  return !!at&&at<open-60000}
function mktOpen(){var b=brt();return bDay(b.d)&&b.min>=600&&b.min<1095}
function lastClose(){var b=brt(),d=new Date(b.d.getTime());
  if(!(bDay(b.d)&&b.min>=1095)){do{d.setUTCDate(d.getUTCDate()-1)}while(!bDay(d))}
  d.setUTCHours(18,15,0,0);return d.getTime()-brOff(d.getTime())}
function needQuote(tk){if(mktOpen())return true;var q=S.quotes[tk];return !q||q.src!=='auto'||!(q.at>=lastClose())}
/* Saúde dos dados (1.46.0): avisos de frescor. Usa a hora da última busca (RF.last, S.fx.at), não a hora do negócio, para não alarmar com ação pouco líquida. Só avisa com bolsa BR/EUA aberta e com internet. */
function saudeProblemas(){var p=[],now=Date.now(),on=false;
  try{if(navigator.onLine===false)return p;on=mktState().some(function(x){return (x.m.id==='br'||x.m.id==='us')&&x.on})}catch(e){}
  if(on&&RF.last&&now-RF.last>25*60000)p.push('Preços sem atualizar há '+dur(Math.round((now-RF.last)/60000)));
  if(on&&S.fx&&S.fx.src==='auto'&&S.fx.at&&now-S.fx.at>25*60000)p.push('Dólar atrasado ('+dur(Math.round((now-S.fx.at)/60000))+')');
  /* a chave do GitHub do app (Ajustes) venceu ou perdeu acesso: o GitHub responde 401/403 e o app fica sem robô, notícias e nuvem sem dizer por quê */
  if(S.keys.gh&&MD.err&&/\((401|403)\)/.test(MD.err))p.push('A chave do GitHub do app venceu ou perdeu a permissão: crie uma nova e cole em Ajustes');
  try{if(S.keys.gh&&MD.d&&MD.d.ts&&bDay(brt().d)&&now-MD.d.ts*1000>30*3600000)p.push('Robô diário parado há mais de 30 h')}catch(e){}
  /* fonte do robô falhando em todas as rodadas completas há uma semana ou mais (site grátis que mudou ou saiu do ar): avisa para pedir conserto */
  try{var FL=MD.d&&MD.d.falhas,ad=MD.d&&MD.d.at?String(MD.d.at).slice(0,10):'',FN={fundamentus:'indicadores (Fundamentus)',consenso:'consenso dos analistas (Yahoo)',notícias:'notícias',cvm:'balanços (CVM)',copom:'Copom',com:'comunicado do Copom',macro:'Banco Central (Focus)',anual:'resultados anuais (CVM)',prov:'proventos',intradia:'histórico de preços',pesquisa:'pesquisa de resultados',riscos:'riscos'};
    if(FL&&typeof FL==='object')Object.keys(FL).forEach(function(k){var v=FL[k];if(!Array.isArray(v)||!v[0]||!v[1])return;var n=Math.round((Date.parse(v[1])-Date.parse(v[0]))/864e5);
      if(n>=7&&(!ad||Math.abs(Date.parse(ad)-Date.parse(v[1]))<=2*864e5))p.push('Robô: '+(FN[k]||k)+' falhando há '+n+' dias (um site grátis pode ter mudado; peça para arrumar)')})}catch(e){}
  /* faixa do robô (a cada 15 min no pregão, disparada pelo servidor de cotações): parada há mais de 75 min com a B3 aberta quase sempre é a chave do GitHub que o servidor usa para disparar o robô, que venceu */
  try{var bOn=mktState().some(function(x){return x.m.id==='br'&&x.on}),tt=MD.d&&MD.d.tape&&MD.d.tape.ts;if(S.keys.gh&&bOn&&tt&&now-tt*1000>75*60000&&brt().min>=11*60)p.push('Faixa do robô parada desde '+new Date(tt*1000).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+' (se continuar, a chave do GitHub do servidor de cotações pode ter vencido)')}catch(e){}
  return p}
var USR={at:0};
/* tudo que é americano a cada 5 min: grandes da faixa, lista de acompanhamento e índices pelos ETFs (Finnhub, bem abaixo de 60 por minuto) */
function usRefresh(R){if(!S.keys.finnhub)return Promise.resolve();USR.at=Date.now();USR.tape=!!(MD.d&&MD.d.tape);R=R||compute();{var heldUS={};R.held.forEach(function(x){if(x.p.market==='US')heldUS[x.p.ticker]=1});
    var ex=[],seenU={};var addU=function(tk,ik){if(!tk||heldUS[tk]||seenU[tk+'|'+(ik||'')])return;seenU[tk+'|'+(ik||'')]=1;ex.push({tk:tk,ik:ik})};
    ((MD.d&&MD.d.tape&&MD.d.tape.it)||[]).forEach(function(x){if(x[3]==='USD'&&tpStk(x)&&/^[A-Z]{1,5}$/.test(x[0]))addU(x[0])});
    wlist().forEach(function(tk){if(!isBR(tk)&&tk.charAt(0)!=='^')addU(tk)});
    idxSel().map(idxDef).forEach(function(x){if(x&&x.src==='us')addU(x.s,x.k)});
    return ex.reduce(function(pr,o,i){return pr.then(function(){return i&&ex.length>40?new Promise(function(r){setTimeout(r,1100)}):null}).then(function(){
      return getJSON('https://finnhub.io/api/v1/quote?symbol='+encodeURIComponent(o.tk)+'&token='+encodeURIComponent(S.keys.finnhub)).then(function(d){if(!d||!(d.c>0))return;
        var pc=d.dp!=null?d.dp:(d.pc>0?(d.c/d.pc-1)*100:null),now=Date.now();
        if(o.ik){pxIdxPut(o.ik,d.c,pc,d.t>0?d.t*1000:now);return}
        var m0=MKT.q[o.tk];pxPut(o.tk,'M',{price:d.c,pct:pc,cur:'USD',name:m0&&m0.name||'',at:now},'finnhub',d.t>0&&d.t*1000<=now?d.t*1000:now,!(d.t>0))}).catch(function(){})})},Promise.resolve());
  }}
/* diagnóstico da abertura: o que a tela mostrava antes da primeira busca e depois dela (patrimônio, dólar e preço de cada ativo); vai no texto do medidor de tempos (Ajustes) */
var ABRE=null;function abreFoto(){var R=compute(),f=(fxToday()||{}).rate,o={v:Math.round((R.tot.value+R.tot.cash)*100)/100,fx:f,px:{}};R.held.forEach(function(x){var l=livePx(x.p.ticker);o.px[x.p.ticker]=l&&l.p||(S.quotes[x.p.ticker]||{}).price||null});return o}
function doRefresh(silent){
  var st=$('status'),R=compute();
  if(RF.busy)return;if(!ABRE)try{ABRE={a:abreFoto(),t:Date.now()}}catch(e){ABRE={}}
  if(!R.held.length){BOOTW=0;if(!silent)st.textContent='Lance uma compra primeiro.';return}
  RF.busy=true;if(!silent){st.className='msg muted';st.textContent='Buscando cotações...'}
  (S.keys.proxy?pxQuotes(R.held.map(function(x){return x.p.ticker})):Promise.resolve({})).then(function(got){
  var jobs=[],fails=[],okc=0;Object.keys(got).forEach(function(){okc++});if(okc)save();
  jobs.push(getJSON('https://economia.awesomeapi.com.br/json/last/USD-BRL').then(function(d){var r=parseFloat(d.USDBRL.bid),pc=parseFloat(d.USDBRL.pctChange);if(r>3&&r<10){S.fx={rate:r,at:Date.now(),src:'auto',prev:isFinite(pc)?r/(1+pc/100):null};okc++;save();if(BOOTW){BOOTW=0;render()}}else fails.push('dólar')}).catch(function(){fails.push('dólar')}));
  var br=[];
  R.held.forEach(function(x){
    var tk=x.p.ticker;if(got[tk])return;
    if(x.p.market==='US'){
      if(!S.keys.finnhub){fails.push(tk+' (falta a chave Finnhub)');return}
      jobs.push(getJSON('https://finnhub.io/api/v1/quote?symbol='+encodeURIComponent(tk)+'&token='+encodeURIComponent(S.keys.finnhub)).then(function(d){if(d&&d.c>0){pxPut(tk,'S',{price:d.c,prev:d.pc,at:Date.now()},'finnhub',d.t>0&&d.t*1000<=Date.now()?d.t*1000:Date.now(),!(d.t>0));okc++}else fails.push(tk)}).catch(function(){fails.push(tk)}));
    }else br.push(tk);
  });
  jobs.push(usRefresh(R));
  var skipped=0,brDue=!silent||!(Date.now()-(RF.lastBr||0)<15*60000-30000);br=brDue?br.filter(function(tk){if(needQuote(tk))return true;skipped++;return false}):[];if(br.length)RF.lastBr=Date.now();RF.closed=skipped>0&&!mktOpen();
  if(br.length&&!S.keys.brapi){br.forEach(function(tk){fails.push(tk+' (falta o token brapi)')});br=[]}
  var wait=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
  var one=function(tk,tries){
    return getJSON('https://brapi.dev/api/quote/'+encodeURIComponent(tk)+'?token='+encodeURIComponent(S.keys.brapi)).then(function(d){var q=d&&d.results&&d.results[0];if(q&&q.regularMarketPrice>0){var tb=Date.parse(q.regularMarketTime)||0;pxPut(tk,'S',{price:q.regularMarketPrice,prev:q.regularMarketPreviousClose,at:Date.now()},'brapi',tb>0&&tb<=Date.now()?tb:Date.now(),!(tb>0));okc++}else throw 0})
      .catch(function(){if(tries>0)return wait(1500).then(function(){return one(tk,tries-1)});fails.push(tk)});
  };
  jobs.push(br.reduce(function(p,tk,i){return p.then(function(){return i?wait(700):null}).then(function(){return one(tk,2)})},Promise.resolve()));
  Promise.all(jobs).then(function(){
    RF.fails=fails.slice();RF.okc=okc;
    RF.busy=false;RF.last=Date.now();
    var mo=today().slice(0,7),dd=today(),chg=0;S.mcDay=S.mcDay||{};for(var mk0 in S.mcDay)if(mk0.slice(-7)!==mo)delete S.mcDay[mk0];/* só o mês atual importa: sem isto a lista crescia um item por ativo por mês, para sempre */S.mclose=S.mclose||{};
    Object.keys(S.quotes).forEach(function(tk){var q=S.quotes[tk];if(!q||q.src!=='auto'||Date.now()-q.at>3600000||!R.held.some(function(x){return x.p.ticker===tk}))return;
      if(S.mcDay[tk+'|'+mo]===dd)return;S.mcDay[tk+'|'+mo]=dd;(S.mclose[tk]=S.mclose[tk]||{})[mo]=q.price;S.pend=S.pend.filter(function(o){return !(o&&o.t==='px'&&o.tk===tk&&o.m===mo)});S.pend.push({t:'px',tk:tk,m:mo,p:q.price});chg++});
    /* grava na carteira o mesmo preço que a tela usa (livePx): ao abrir de novo, antes de qualquer busca, o app mostra o mesmo número, sem pular */
    try{R.held.forEach(function(x){var tk=x.p.ticker,lv=livePx(tk),q=S.quotes[tk];if(!lv||!(lv.p>0)||(q&&q.src!=='auto'))return;if(q&&q.price===lv.p)return;
      pxPut(tk,'S',{price:lv.p,prev:lv.pct!=null&&isFinite(lv.pct)&&lv.pct>-100?lv.p/(1+lv.pct/100):(q&&q.prev)||null,at:lv.at||Date.now()},lv.via,lv.at,lv.est)})}catch(e){}
    try{if(ABRE&&ABRE.a&&!ABRE.b){ABRE.b=abreFoto();localStorage.setItem(LS+'-abre',JSON.stringify(ABRE))}}catch(e){}
    BOOTW=0;save();render();if(chg)ghSync();
    if(okc===0){RF.err='Não consegui buscar os preços agora. Confira a internet e as chaves em Ajustes.';if(!silent){st.className='msg err';st.textContent=RF.err}}
    else{RF.err=fails.length?'Sem atualização para: '+fails.join(', '):'';st.className='msg muted';st.textContent=fails.length?'Atualizado, menos: '+fails.join(', ')+'.':''}
  });
  });
}
/* servidor de cotações próprio (Cloudflare Worker, grátis): preço e prévio do Yahoo na hora, sem cota de chave */
function pxBase(){var u=(S.keys.proxy||'').replace(/\/+$/,'');return /^https:\/\/[a-z0-9.-]+\.workers\.dev$/i.test(u)?u:''}
/* pré-mercado / após o fechamento dos EUA (Worker /x), igual ao Google; cache de 60 s */
var EXT={};
function extOf(tk){var c=EXT[tk],px=pxBase();if(isBR(tk)||tk.charAt(0)==='^'||!px)return null;
  if(!c||Date.now()-c.at>60000){if(!c||!c.busy){EXT[tk]={d:c&&c.d,at:c?c.at:0,busy:1};getJSON(px+'/x?s='+encodeURIComponent(tk)).then(function(j){EXT[tk]={d:j&&j[tk]||null,at:Date.now()};try{if(STK.tk===tk)stkRender()}catch(e){}try{extDepois()}catch(e){}}).catch(function(){EXT[tk]={d:null,at:Date.now()}})}}
  var d=c&&c.d;return d&&Date.now()/1000-d.t<5*3600?d:null}
/* base do pré-mercado = último fechamento regular. O servidor às vezes manda o fechamento de DOIS pregões atrás (ex.: segunda cedo, depois de sexta com meio expediente); o último preço regular que o app já tem, mais antigo que o pré, é a base certa */
function extRef(tk,x){if(x.fase!=='pre')return x.ref;var r=null;try{r=livePx(tk)}catch(e){}return r&&r.p>0&&r.at&&r.at<x.t*1000&&r.fase!=='ao-vivo'?r.p:x.ref}
function extHtml(tk){var x=extOf(tk);if(!x||!(x.ref>0))return '';var rf=extRef(tk,x),pc=(x.p/rf-1)*100,ab=x.p-rf;
  return '<p class="small gext"><span class="muted">'+(x.fase==='pre'?'Pré-mercado':'Após o fechamento')+'</span> <b class="num">'+usd.format(x.p)+'</b> <span class="num '+cls(pc)+'">'+sg0(ab)+usd.format(Math.abs(ab)).replace('US$','').trim()+' ('+sg0(pc)+pf.format(Math.abs(pc))+'%)</span></p>'}
function pxQuotes(tks){var u=pxBase();if(!u||!tks.length)return Promise.resolve({});
  return getJSON(u+'/q?s='+encodeURIComponent(tks.map(ySym).join(','))).then(function(j){var got={};tks.forEach(function(tk){var q=j&&j[ySym(tk)];if(q&&q.p>0){var tw=Math.min(Date.now(),(q.t||0)*1000)||Date.now();pxPut(tk,'S',{price:q.p,prev:q.prev,at:tw},'worker',tw);got[tk]=1}});return got}).catch(function(){return {}})}
try{var fh=JSON.parse(localStorage.getItem(LS+'-fxh')||'null');if(fh&&fh.ser)ingestFx({series:fh.ser,source:'AwesomeAPI'});if(!fh||Date.now()-fh.at>6*3600000)loadFxHistory().then(function(){render()})}catch(e){loadFxHistory()}
/* 1.181.2: ao voltar para o app, busca preços com mais de 1 min e também a faixa (antes: preços só depois de 5 min e a faixa esperava o relógio, que o celular pausa em segundo plano) */
document.addEventListener('visibilitychange',function(){if(!document.hidden&&Date.now()-TPL.at>60000)try{tpLive()}catch(e){}if(!document.hidden&&Date.now()-RF.last>60000)doRefresh(true);if(!document.hidden&&Date.now()-MD.at>5*60000)loadMD(true)});
