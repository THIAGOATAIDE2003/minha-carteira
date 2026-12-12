/* Notícias e notificações (sino no topo). Manchetes reais dos grandes jornais, buscadas pelo robô (noticias.json no repo de dados):
   sem IA e sem resumo; tocar abre a matéria direto no site do jornal. Notificação = notícia importante nova desde a última vez que você abriu. */
var NT={d:null,etag:'',at:0,busy:false,err:'',cat:'imp',pane:1,seen:0},NTK=LS+'-nt',NTS=LS+'-ntseen';
try{var nt0=JSON.parse(localStorage.getItem(NTK)||'null');if(nt0&&nt0.d){NT.d=nt0.d;NT.etag=nt0.etag||'';NT.at=nt0.at||0}NT.seen=+(localStorage.getItem(NTS)||0);if(!NT.seen){NT.seen=Date.now();localStorage.setItem(NTS,String(NT.seen))}}catch(e){}
function ntImp(x){return x.sc>=8||x.n>=2}
function ntAgo(d){var m=Math.round((Date.now()/1000-d)/60);if(m<1)return 'agora';if(m<60)return 'há '+m+' min';var h=Math.round(m/60);if(h<24)return 'há '+h+(h===1?' hora':' horas');var dd=Math.round(h/24);return dd===1?'ontem':'há '+dd+' dias'}
function ntNorm(s){return String(s||'').normalize('NFKD').replace(/[̀-ͯ]/g,'').toLowerCase()}
/* 1.147.0: nome popular da empresa pelo começo do código (a manchete diz "Itaú", não "Itau Unibanco Holding" nem "ITUB4") */
var NTAL={ITUB:'itau',ITSA:'itausa',BBDC:'bradesco',PETR:'petrobras',BBAS:'banco do brasil',ABEV:'ambev',WEGE:'weg ',SBSP:'sabesp',CMIG:'cemig',BBSE:'bb seguridade',EGIE:'engie',TAEE:'taesa',
  SANB:'santander',BPAC:'btg',ELET:'eletrobras',SUZB:'suzano',KLBN:'klabin',GGBR:'gerdau',CSNA:'csn',EMBR:'embraer',RENT:'localiza ',MGLU:'magazine luiza',LREN:'renner',PRIO:'prio ',VBBR:'vibra ',
  RADL:'raia drogasil',RDOR:'rede dor',HAPV:'hapvida',JBSS:'jbs',BRFS:'brf',BRKM:'braskem',CPLE:'copel',EQTL:'equatorial',CSMG:'copasa',SAPR:'sanepar',TIMS:'tim brasil',VIVT:'telefonica',JHSF:'jhsf',CXSE:'caixa seguridade'};
/* termos que ligam uma manchete a um ativo seu: o código, o nome popular (NTAL) e as 2 primeiras palavras do nome (só Brasil). 1.148.0: sem a 1ª palavra solta
   (o "Vanguard" do VT trazia "American Vanguard"; o "Petróleo" de Petróleo Brasileiro traria toda notícia de petróleo) */
function ntTermMap(){var o=[],GEN={companhia:1,cia:1,banco:1,grupo:1,holding:1,participacoes:1,brasileira:1,industrias:1,industria:1,sa:1},vis={},add=function(t,tk){if(t&&t.length>=3&&!vis[t]){vis[t]=1;o.push({t:t,tk:tk})}};
  try{var tks=[];compute().held.forEach(function(x){if(x.p.qty>0)tks.push([x.p.ticker,x.p.market==='US'])});(S.watch||[]).forEach(function(t){if(typeof t==='string')tks.push([t,!isBR(t)])});
    tks.forEach(function(a){var tk=a[0];add(ntNorm(tk),tk);var al=NTAL[String(tk).slice(0,4)];if(al)add(al,tk);if(a[1])return;
      var h=MD.d&&MD.d.hist&&MD.d.hist[tk],nm=h&&h.name?ntNorm(h.name).replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(function(w){return w.length>=4&&!GEN[w]}):[];if(nm.length>1)add(nm.slice(0,2).join(' '),tk)})}catch(e){}
  return o}
function ntTerms(){return ntTermMap().map(function(x){return x.t})}
function ntWho(x,M){var t=' '+ntNorm(x.t)+' ',r='';(M||ntTermMap()).some(function(m){if(t.indexOf(m.t)>=0){r=m.tk;return true}});return r}
function ntItems(){return (NT.d&&NT.d.itens)||[]}
/* Por que subiu/caiu hoje? (robô: manchetes de hoje e de ontem + IA; só entra quando o ativo mexeu forte e as manchetes explicam) */
function whyOf(key){var w=MD&&MD.d&&MD.d.why,e=w&&w.it&&w.it[key];if(!e)return null;var at=(e.at||0)*1000;if(Date.now()-at>20*36e5)return null;if(e.u!==2&&dzero(e.u===1,at))return null;return e}
function whyHtml(key,pct,nome){var e=whyOf(key);if(!e||pct==null||Math.abs(pct)<0.005)return '';var up=pct>0;
  return '<details class="why"><summary><span class="'+(up?'gain':'loss')+'">'+(up?'↗':'↘')+'</span> Por que '+esc(nome)+(up?' sobe':' cai')+' hoje?</summary><div class="whyb"><p>'+esc(e.t)+'</p>'+
    (e.ok&&e.n&&e.n.length?'<div class="whyn">'+e.n.map(function(x){return '<a href="'+esc(safeUrl(x.l))+'" target="_blank" rel="noopener noreferrer">'+esc(x.t)+'<span class="muted"> · '+esc(x.s||'')+'</span></a>'}).join('')+'</div>':'')+
    '<p class="muted small">Resumo feito por IA só com as manchetes de hoje e de ontem; pode errar. Não é recomendação de compra ou venda.</p></div></details>'}
function whyMine(){var w=MD&&MD.d&&MD.d.why,o=[];if(!w||!w.it)return o;var mine={};try{compute().held.forEach(function(x){if(x.p.qty>0)mine[x.p.ticker]=1})}catch(e){}
  (S.watch||[]).forEach(function(t){mine[t]=1});idxSel().forEach(function(k){mine[k]=1});
  Object.keys(w.it).forEach(function(k){if(mine[k]){var e=whyOf(k);if(e)o.push({k:k,e:e})}});o.sort(function(a,c){return Math.abs(c.e.p)-Math.abs(a.e.p)});return o}
function whyNome(k){var d=idxDef(k);return d?d.n:k}
/* 1.147.0: movimento forte no mercado direto da faixa do robô (de 15 em 15 min), sem depender do motivo da IA: índices, dólar, juros, petróleo, minério, ouro, bitcoin
   e as ações da faixa avisam mesmo fora da sua lista; o motivo entra quando existe. Mesmos limites do robô (scripts/porque.py). Avisa 1 vez por dia e por direção. */
var MVSK=LS+'-mvseen',MVIDX={ibov:1,SPY:1,QQQ:1,DIA:1},MVCMD={brent:1,wti:1,iron:1,GLD:1,silver:1,copper:1,soy:1,corn:1,coffee:1,natgas:1};
function mvLim(k,acao){return acao?3:MVIDX[k]?1.5:MVCMD[k]?2:(k==='usd'||k==='eur')?1:k==='btc'||k==='tnx'?4:99}
function mvAlerts(){var o=[],d=MD&&MD.d,tp=d&&d.tape,w=(d&&d.why&&d.why.it)||{},now=Date.now(),day=today(),st=null,ch=0,vis={};
  try{st=JSON.parse(localStorage.getItem(MVSK)||'null')}catch(e){}st=st&&typeof st==='object'?st:{};
  var add=function(k,nm,p,ts0){var sk=k+'|'+day+'|'+(p>0?'+':'-');if(!st[sk]){st[sk]=ts0||now;ch=1}var e=whyOf(k);vis[k]=1;o.push({k:k,n:nm,p:p,ts:st[sk],e:e&&e.ok?e:null})};
  if(tp&&tp.it)tp.it.forEach(function(r){if(!Array.isArray(r)||r.length<6)return;var lbl=r[0],last=+r[1],prev=+r[2],ac=r[4]==='s',k=ac?lbl:r[5],at=(+r[6]||+tp.ts||0)*1000;
    if(!k||!(last>0)||!(prev>0)||now-at>20*36e5)return;var p=(last/prev-1)*100;if(Math.abs(p)<mvLim(k,ac))return;
    var us=ac?!/^[A-Z0-9]{4}\d{1,2}$/.test(k):k==='SPY'||k==='QQQ'||k==='DIA';if((ac||MVIDX[k])&&dzero(us,at))return;/* bolsa fechada: a variação de ontem não volta como aviso de hoje */
    add(k,ac?k:whyNome(k),p)});
  try{whyMine().forEach(function(m){if(!vis[m.k])add(m.k,whyNome(m.k),m.e.p,m.e.at*1000)})}catch(e){}/* suas ações fora da faixa: o robô já filtra pelo limite */
  Object.keys(st).forEach(function(k){if(k.split('|')[1]!==day){delete st[k];ch=1}});if(ch)try{localStorage.setItem(MVSK,JSON.stringify(st))}catch(e){}
  o.sort(function(a,c){return Math.abs(c.p)-Math.abs(a.p)});return o}
/* sininho: só notícia das suas ações/da sua lista ou notícia grande (3+ jornais, ou muito importante: movimento forte, guerra, juros...); o resto fica no ícone de jornal */
/* 1.162.0: no sábado e no domingo (sem pregão) o sininho fica mais exigente: notícia grande = 3+ jornais, ou importância 9+ E um assunto que mexe no mercado (NTFDS);
   em dia útil continua 3+ jornais ou importância 13+. O "ao vivo" do dia (mesma página todo dia) nunca entra. */
var NTFDS=/(guerra|sancoes|militar|opep|china|chines|tarifa| fed |federal reserve|juros|selic|copom|petrobras|reajuste|combustive|gasolina|diesel|bitcoin|cripto|petroleo|minerio|dolar|ibovespa|recessao|banco central)/;
function ntFds(){var d=new Date().getDay();return d===0||d===6}
function ntAoVivo(x){return /(^|[^a-z0-9])ao vivo([^a-z0-9]|$)/.test(ntNorm(x.t))}
/* 1.164.0: troca de CEO/presidente (NTCEO) entra com importância 7+; assunto de mercado/macro (NTFDS + PIB, inflação, eleição...) com 10+ em dia útil */
var NTCEO=/( ceo |presidente-executivo|presidente executivo|deixa o cargo|deixa o comando|renuncia|renunciou|demitido|afastado do cargo)/,NTMAC=/(pib|inflacao|eleic|calote|default|crise)/;
function ntBig(x){if(ntAoVivo(x))return false;if(x.n>=3)return true;var t=' '+ntNorm(x.t)+' ';if(x.sc>=7&&NTCEO.test(t))return true;var mk=NTFDS.test(t)||NTMAC.test(t);return ntFds()?(x.sc>=9&&mk):(x.sc>=13||(x.sc>=10&&mk))}
function ntBell(x,M){return !ntAoVivo(x)&&(ntBig(x)||!!ntWho(x,M))}
/* Avisos de proventos das suas ações: anúncio novo, data-com chegando (até 3 dias) e pagamento chegando; guarda o que já viu para só avisar de novo anúncio */
var DVSK=LS+'-dvseen';
function dvAlerts(){var o=[],it;try{it=pvItems().filter(function(x){return x.st!=='rec'&&x.tk})}catch(e){return o}
  if(!it.length)return o;var st=null;try{st=JSON.parse(localStorage.getItem(DVSK)||'null')}catch(e){}
  var seed=!st,td=today(),now=Date.now(),ch=seed,d0=new Date();st=st||{};d0.setHours(0,0,0,0);var day0=d0.getTime(),dd=function(d){return d?d.slice(8,10)+'/'+d.slice(5,7):''};
  it.forEach(function(x){var k=x.tk+'|'+(x.dc||'')+'|'+(x.pay||'')+'|'+x.tipo+'|'+Math.round((x.r||0)*1e6);if(st[k]==null){st[k]=seed?0:now;ch=1}
    var base=x.tk+' · '+x.tipo,val=x.liq>0?' · você recebe cerca de '+brl.format(x.liq):'';
    if(st[k]>0&&now-st[k]<7*864e5)o.push({tk:x.tk,ts:st[k],tx:'Novo provento anunciado',sub:base+(x.r?' · '+brl.format(x.r)+' por ação':'')+(x.dc?' · data-com '+dd(x.dc):'')+(x.pay?' · pagamento '+dd(x.pay):' · pagamento ainda a definir')+val});
    if(x.dc&&x.dc>=td){var n=dayDiff(td,x.dc);if(n<=3)o.push({tk:x.tk,ts:day0,tx:n===0?'Data-com é hoje':n===1?'Data-com é amanhã':'Data-com em '+n+' dias',sub:base+' · quem tem a ação até '+dd(x.dc)+' recebe'+val})}
    if(x.pay&&x.pay>=td){var m=dayDiff(td,x.pay);if(m<=3)o.push({tk:x.tk,ts:day0,tx:m===0?'Pagamento hoje':m===1?'Pagamento amanhã':'Pagamento em '+m+' dias',sub:base+(x.liq>0?' · '+brl.format(x.liq)+' líquidos':'')})}});
  Object.keys(st).forEach(function(k){if(st[k]>0&&now-st[k]>400*864e5){delete st[k];ch=1}});/* proventos antigos saem do registro: ele não cresce para sempre */
  if(ch)try{localStorage.setItem(DVSK,JSON.stringify(st))}catch(e){}
  o.sort(function(a,c){return c.ts-a.ts});return o}
/* avisos de entrada: ativos da carteira (Brasil) e da lista que entraram na faixa confortável (preço bem abaixo do justo) */
var ENTSK=LS+'-entz',ENC={k:'',r:[]};
function entAlerts(){
  if(!(MD.d&&MD.d.fund&&MD.d.fund.d))return [];
  var R=compute(),tks=wlist().slice();R.held.forEach(function(x){if(x.p.market!=='US'&&tks.indexOf(x.p.ticker)<0)tks.push(x.p.ticker)});
  var key=MD.d.ts+'|'+tks.join(',')+'|'+ENT.mg+'|'+Math.floor(Date.now()/9e5)+'|'+OPC.k;if(ENC.k===key)return ENC.r;
  var st={};try{st=JSON.parse(localStorage.getItem(ENTSK)||'{}')||{}}catch(e){}var now=Date.now(),ch=0,o=[];
  tks.forEach(function(tk){var ev=null,E=null;try{ev=opEval(tk);E=ev&&ev.V?entInfo(tk,ev.d,ev.A,ev.V):null}catch(e){}if(!E)return;
    var s0=st[tk];if(!s0||(s0.z==='conf')!==(E.z==='conf')){s0=st[tk]={z:E.z,ts:E.z==='conf'?now:0};ch=1}else if(s0.z!==E.z){s0.z=E.z;ch=1}
    if(E.z==='conf'&&now-s0.ts<7*864e5&&!avFaixaOk(tk))o.push({tk:tk,ts:s0.ts,tx:'Entrou na faixa confortável',sub:tk+' · preço '+E.F.format(E.P)+', '+pf.format(E.mg*100)+'% abaixo do preço justo ('+E.F.format(E.V.med)+')'+(E.lu&&E.lu[0]==='al'?' · atenção: '+E.lu[1]:'')})});
  if(ch)try{localStorage.setItem(ENTSK,JSON.stringify(st))}catch(e){}
  o.sort(function(a,c){return c.ts-a.ts});ENC={k:key,r:o};return o}
/* 1.163.0: lido por item. Uma notícia ou aviso só deixa de ser novo quando você toca nele (ntLer) ou em "Marcar lidas" (NT.seen = agora).
   Abrir e fechar o sininho não marca mais nada como lido (antes marcava tudo depois de 2,5 s). NTR = {id: quando leu}, limpo depois de 5 dias. */
var NTRK=LS+'-ntlido',NTR={};try{NTR=JSON.parse(localStorage.getItem(NTRK)||'{}')||{}}catch(e){NTR={}}
function ntNova(id,ts){return ts>NT.seen&&!NTR[id]}
function ntLer(id){if(!id||NTR[id])return;var now=Date.now(),c=now-5*864e5;NTR[id]=now;Object.keys(NTR).forEach(function(k){if(NTR[k]<c)delete NTR[k]});try{localStorage.setItem(NTRK,JSON.stringify(NTR))}catch(e){}}
function mvId(m){return 'mv:'+m.k+(m.p>0?'+':'-')+new Date(m.ts).toDateString()}
function alId(a){return 'al:'+(a.tk||'')+'|'+a.tx+'|'+a.ts}
function ntUnread(){if(typeof ndItems==='function'){try{return ndItems().filter(function(z){return z.nw}).length}catch(e){}}var n=0,M=ntTermMap();ntItems().forEach(function(x){if(ntNova(x.id,x.d*1000)&&x.d*1000>Date.now()-36*3600000&&ntBell(x,M))n++});try{mvAlerts().forEach(function(m){if(ntNova(mvId(m),m.ts))n++})}catch(e){}try{dvAlerts().forEach(function(a){if(ntNova(alId(a),a.ts))n++})}catch(e){}try{entAlerts().forEach(function(a){if(ntNova(alId(a),a.ts))n++})}catch(e){}try{riAlerts().forEach(function(a){if(ntNova(alId(a),a.ts))n++})}catch(e){}try{avAlertas().forEach(function(a){if(ntNova(alId(a),a.ts))n++})}catch(e){}return n}
function ntBadge(){var b=$('bellb');if(!b)return;var n=ntUnread();b.hidden=!n;b.textContent=n>99?'99+':String(n)}
function loadNews(force){
  if(!S.keys.gh||NT.busy)return Promise.resolve();if(!force&&Date.now()-NT.at<8*60000&&NT.d)return Promise.resolve();
  NT.busy=true;var c=new AbortController(),to=setTimeout(function(){c.abort()},15000),h={'Authorization':'Bearer '+S.keys.gh,'Accept':'application/vnd.github.raw'};if(NT.etag&&NT.d)h['If-None-Match']=NT.etag;
  return fetch('https://api.github.com/repos/'+ghRepo()+'/contents/noticias.json?ref=main',{headers:h,signal:c.signal,cache:'no-store'}).then(function(r){clearTimeout(to);
    if(r.status===304){NT.at=Date.now();return null}if(r.status===404){NT.err='O robô ainda não buscou as notícias.';return null}if(!r.ok)throw new Error(r.status);
    var et=r.headers.get('ETag')||'';return r.json().then(function(j){NT.d=j;NT.etag=et;NT.at=Date.now();NT.err='';try{localStorage.setItem(NTK,JSON.stringify({d:j,etag:et,at:NT.at}))}catch(e){}})})
    .catch(function(e){NT.err='Não consegui carregar as notícias agora.'}).then(function(){NT.busy=false;ntBadge();if($('nt')&&!$('nt').hidden)ntRender()});
}
function ntCard(x){var fav='https://www.google.com/s2/favicons?sz=32&domain='+encodeURIComponent((x.l.match(/^https?:\/\/([^\/]+)/)||[])[1]||'');
  return '<a class="ntc'+(x.d*1000>NT.seen&&ntImp(x)?' nw':'')+'" href="'+esc(safeUrl(x.l))+'" target="_blank" rel="noopener noreferrer">'+(x.i?'<span class="nti"><img src="'+esc(x.i)+'" alt="" loading="lazy" referrerpolicy="no-referrer"></span>':'')+
    '<b class="ntt">'+esc(x.t)+'</b><span class="ntm"><img class="ntf" src="'+esc(fav)+'" alt="" width="16" height="16" loading="lazy"><span>'+esc(x.s)+'</span><span class="muted">'+ntAgo(x.d)+(x.n>1?' · '+x.n+' jornais':'')+'</span></span></a>'}
function ntEmpty(){return '<p class="muted ntmsg">'+(NT.d?'':(S.keys.gh?(NT.err||'Carregando...'):'Conecte seus dados da nuvem para ver as notícias.<br><button type="button" class="link" data-ajgo="dados" style="margin-top:8px">Abrir Ajustes › Dados</button>'))}
/* tela de Notícias (ícone de jornal): só tocar, sem abas */
function ntRender(){
  var b=$('nt-b');if(!b)return;
  var it=ntItems().slice().sort(function(a,c){return c.d-a.d}),cats=[['imp','Importantes'],['all','Todas'],['BR','Brasil'],['EX','Mundo'],['mine','Minhas ações']],ter=NT.cat==='mine'?ntTerms():[],
      lst=it.filter(function(x){return NT.cat==='all'?1:NT.cat==='imp'?ntImp(x):NT.cat==='mine'?ter.some(function(t){return ntNorm(x.t).indexOf(t)>=0}):x.c===NT.cat});
  setHtml(b,'<div class="ntch">'+cats.map(function(c){return '<button type="button" data-ntc="'+c[0]+'" aria-pressed="'+(NT.cat===c[0])+'">'+c[1]+'</button>'}).join('')+'</div>'+
    (lst.length?lst.slice(0,80).map(ntCard).join(''):(NT.d?'<p class="muted ntmsg">'+(NT.cat==='mine'?'Nenhuma notícia das suas ações agora.':'Nenhuma notícia nessa lista.')+'</p>':ntEmpty()))+
    (NT.d?'<p class="muted small ntn">Atualizado '+ntAgo(NT.d.at)+'. Manchetes dos próprios jornais; toque para ler no site.</p>':''))}
function ntOpen(){$('nt').hidden=false;document.body.style.overflow='hidden';ntRender();loadNews(true)}
function ntClose(){$('nt').hidden=true;document.body.style.overflow='';ntBadge()}
/* gaveta de Notificações (sininho ou puxar a tela para o lado): notícias importantes novas */
var ND={tab:'all'};
function ndN(h){return (h.match(/class="ndi[^"]*\bnw\b/g)||[]).length}
/* ndRender (a gaveta) mora em js/sininho.js desde a 1.148.0 */
function ndOpen(){var u=ntUnread();ndRender();$('nd').hidden=false;document.body.style.overflow='hidden';requestAnimationFrame(function(){$('nd').classList.add('on')});loadNews(true);}
function ndClose(){var d=$('nd');if(!d||d.hidden)return;d.classList.remove('on');document.body.style.overflow='';setTimeout(function(){d.hidden=true},250);if(NT.seen){ntBadge();ndRender()}}
document.addEventListener('click',function(e){var t=e.target;if(!t||!t.closest)return;
  var o=t.closest('[data-nt]');if(o){if(o.getAttribute('data-nt')==='close')ntClose();else ntOpen();return}
  var n=t.closest('[data-nd]');if(n){if(n.getAttribute('data-nd')==='close')ndClose();else ndOpen();return}
  var c=t.closest('[data-ntc]');if(c){NT.cat=c.getAttribute('data-ntc');ntRender();return}
  var d=t.closest('[data-ndt]');if(d){ND.tab=d.getAttribute('data-ndt');ndRender()}});
/* puxar a tela para a direita (a partir da borda esquerda ou do topo) abre a gaveta; puxar para a esquerda fecha */
/* 1.153.3: arrastar dentro de uma fileira que rola de lado (as abas Tudo/Mercado/Suas ações...) não fecha a gaveta */
function ndRolaLado(el){for(;el&&el.nodeType===1&&el.id!=='nd';el=el.parentNode){if(el.scrollWidth>el.clientWidth+2){var o=getComputedStyle(el).overflowX;if(o==='auto'||o==='scroll')return true}}return false}
(function(){var sx=0,sy=0,tr=false,hz=false;
  document.addEventListener('touchstart',function(e){var t=e.touches[0];sx=t.clientX;sy=t.clientY;tr=e.touches.length===1&&(sx<36||sy<64);hz=false;try{var d=$('nd');hz=!!(d&&!d.hidden&&ndRolaLado(e.target))}catch(x){}},{passive:true});
  document.addEventListener('touchend',function(e){var t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy,d=$('nd');
    if(d&&!d.hidden){if(!hz&&dx<-70&&Math.abs(dy)<50)ndClose();return}
    if(!tr||dx<80||Math.abs(dy)>45||Math.abs(dx)<Math.abs(dy)*2)return;var sh=document.querySelector('.sheet:not([hidden])');if(sh)return;ndOpen()},{passive:true});
})();

document.addEventListener('click',function(e){var t=e.target&&e.target.closest&&e.target.closest('[data-ndw]');if(!t)return;var k=t.getAttribute('data-ndw');ndClose();setTimeout(function(){if(idxDef(k))idxOpen(k);else stkOpen(k)},260)});
