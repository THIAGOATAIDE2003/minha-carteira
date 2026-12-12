/* Aporte · js/atualizacao.js — busca automática de preços, horários das bolsas e faixa de cotações.
   Faz parte do app dividido em vários arquivos (veja a ordem em index.html): todos compartilham as mesmas variáveis e funções. */
/* atualização automática (só funciona fora do Claude, em site próprio) */
function getJSON(url){
  var c=new AbortController(),to=setTimeout(function(){c.abort()},8000);
  return fetch(url,{signal:c.signal}).then(function(r){clearTimeout(to);if(!r.ok)throw new Error(r.status);return r.json()}).catch(function(e){clearTimeout(to);logErro('rede '+String(url).replace(/^https?:\/\/([^\/?]+).*$/,'$1'),errMsg(e,8));throw e});
}
var RF={busy:false,last:0,err:''};
function loadFxHistory(){
  return getJSON('https://economia.awesomeapi.com.br/json/daily/USD-BRL/400').then(function(a){
    var ser={};(a||[]).forEach(function(d){var r=parseFloat(d.bid),t=parseInt(d.timestamp,10);if(r>3&&r<10&&t){var dt=new Date(t*1000+brOff(t*1000)).toISOString().slice(0,10);if(!ser[dt])ser[dt]=r}});
    if(Object.keys(ser).length>5){ingestFx({series:ser,source:'AwesomeAPI'});try{localStorage.setItem(LS+'-fxh',JSON.stringify({at:Date.now(),ser:ser}))}catch(e){}}else throw new Error('vazio');
  }).catch(function(){return fxHistBC()});
}
/* plano B do dólar histórico: a PTAX de venda do Banco Central (série 1). A AwesomeAPI passou a limitar o uso grátis (erro 429 "QuotaExceeded" visto em 12/2026) */
function fxHistBC(){var d0=new Date(Date.now()-400*864e5),f=('0'+d0.getUTCDate()).slice(-2)+'/'+('0'+(d0.getUTCMonth()+1)).slice(-2)+'/'+d0.getUTCFullYear();
  return getJSON('https://api.bcb.gov.br/dados/serie/bcdata.sgs.1/dados?formato=json&dataInicial='+f).then(function(a){var ser={};
    (a||[]).forEach(function(x){var v=parseFloat(x&&x.valor),p=String(x&&x.data||'').split('/');if(v>3&&v<10&&p.length===3)ser[p[2]+'-'+p[1]+'-'+p[0]]=v});
    if(Object.keys(ser).length>5){ingestFx({series:ser,source:'Banco Central (PTAX)'});try{localStorage.setItem(LS+'-fxh',JSON.stringify({at:Date.now(),ser:ser}))}catch(e){}}}).catch(function(){})}
/* bolsa: 10h às 18h15 (Brasília), dias úteis. Fora disso, o preço não muda e não gasto a cota grátis do brapi. */
/* um formatador por fuso, criado uma vez (criar um Intl.DateTimeFormat é caro e isto roda dezenas de vezes por desenho) */
var DTFZ={};function dtfZ(tz){return DTFZ[tz]||(DTFZ[tz]=new Intl.DateTimeFormat('en-US',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}))}
/* relógio de Brasília pelo fuso do aparelho (America/Sao_Paulo): se o horário de verão voltar, o celular já sabe e o pregão continua certo. Sem Intl, UTC−3 fixo */
var BRTC=null;/* 1.145.0: brt() é chamado centenas de vezes por redesenho; o resultado vale pelo mesmo segundo */
function brt(){var nw=Date.now();if(BRTC&&BRTC.t===Math.floor(nw/1000))return {wd:BRTC.v.wd,min:BRTC.v.min,d:new Date(BRTC.v.d.getTime())};var v=brt0();BRTC={t:Math.floor(nw/1000),v:{wd:v.wd,min:v.min,d:new Date(v.d.getTime())}};return v}
function brt0(){try{var p={};dtfZ('America/Sao_Paulo').formatToParts(new Date()).forEach(function(x){p[x.type]=x.value});
  var d=new Date(Date.UTC(+p.year,+p.month-1,+p.day,+p.hour%24,+p.minute,new Date().getUTCSeconds()));if(!isNaN(d))return {wd:d.getUTCDay(),min:d.getUTCHours()*60+d.getUTCMinutes(),d:d}}catch(e){}
  var f=new Date(Date.now()-3*3600000);return {wd:f.getUTCDay(),min:f.getUTCHours()*60+f.getUTCMinutes(),d:f}}
/* feriados da B3: fixos + Carnaval, Sexta-feira Santa e Corpus Christi (pela Páscoa) */
var HOLC={};
function b3Hol(ymd){var y=+ymd.slice(0,4);if(!HOLC[y]){var a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=(h+l-7*m+114)%31+1;
  var ea=Date.UTC(y,mo-1,da),o={},add=function(t){o[new Date(t).toISOString().slice(0,10)]=1};
  [-48,-47,-2,60].forEach(function(n){add(ea+n*864e5)});
  ['01-01','04-21','05-01','09-07','10-12','11-02','11-15','11-20','12-24','12-25','12-31'].forEach(function(md){o[y+'-'+md]=1});HOLC[y]=o}
  return !!HOLC[y][ymd]}
function bDay(d){var w=d.getUTCDay();return w>=1&&w<=5&&!b3Hol(d.toISOString().slice(0,10))}
/* bolsas abertas ou fechadas no topo: B3 (10h às 18h de Brasília) e EUA (NYSE 9h30 às 16h de Nova York, com feriados) */
var USHC={};
function usHol(ymd){var y=+ymd.slice(0,4);if(!USHC[y]){var o={},f=function(m,d){return y+'-'+(m<10?'0':'')+m+'-'+(d<10?'0':'')+d},nth=function(m,wd,n){var d=new Date(Date.UTC(y,m-1,1)),c=0;while(true){if(d.getUTCDay()===wd&&++c===n)return d.toISOString().slice(0,
10);d=new Date(d.getTime()+864e5)}},last=function(m,wd){var d=new Date(Date.UTC(y,m,0));while(d.getUTCDay()!==wd)d=new Date(d.getTime()-864e5);return d.toISOString().slice(0,10)},obs=function(m,dd){var d=new Date(Date.UTC(y,m-1,dd)),w=d.getUTCDay();if(w===
6)d=new Date(d.getTime()-864e5);else if(w===0)d=new Date(d.getTime()+864e5);o[d.toISOString().slice(0,10)]=1};
  obs(1,1);obs(6,19);obs(7,4);obs(12,25);o[nth(1,1,3)]=1;o[nth(2,1,3)]=1;o[last(5,1)]=1;o[nth(9,1,1)]=1;o[nth(11,4,4)]=1;
  var a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,g0=Math.floor((b+8)/25),g=Math.floor((b-g0+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=(h+l-7*m+114)%31+1;
  o[new Date(Date.UTC(y,mo-1,da)-2*864e5).toISOString().slice(0,10)]=1;USHC[y]=o}return !!USHC[y][ymd]}
function nyNow(){try{var p={};dtfZ('America/New_York').formatToParts(new Date()).forEach(function(x){p[x.type]=x.value});
  var d=new Date(Date.UTC(+p.year,+p.month-1,+p.day));return {d:d,min:(+p.hour%24)*60+ +p.minute}}catch(e){return null}}
/* câmbio (dólar, euro...) negocia de domingo 17h a sexta 17h (Nova York); fora disso a variação do dia fica zerada */
function fxParado(){var n=nyNow();if(!n)return false;var w=n.d.getUTCDay();return w===6||(w===5&&n.min>=1020)||(w===0&&n.min<1020)}
/* futuros e commodities (CME): fechado de sexta 17h a domingo 18h (Nova York) e na pausa diária das 17h às 18h */
/* pausa diária do CME (17h às 18h de Nova York, segunda a quinta): a variação da sessão que acabou continua valendo; só o fim de semana zera */
function cmePausa(){var n=nyNow();if(!n)return false;var w=n.d.getUTCDay();return w>=1&&w<=4&&n.min>=1020&&n.min<1080}
function cmeParado(){var n=nyNow();if(!n)return false;var w=n.d.getUTCDay();return w===6||(w===5&&n.min>=1020)||(w===0&&n.min<1080)||(w>=1&&w<=4&&n.min>=1020&&n.min<1080)}
/* bolsas da Europa: seg a sex, 9h às 17h30 (Londres 8h às 16h30), no horário local */
function euParado(k){try{var tz=k==='^FTSE'?'Europe/London':k==='^IBEX'||k==='^FCHI'||k==='^GDAXI'||k==='FTSEMIB.MI'?(k==='^IBEX'?'Europe/Madrid':k==='^FCHI'?'Europe/Paris':k==='^GDAXI'?'Europe/Berlin':'Europe/Rome'):'Europe/Paris',p={};new Intl.DateTimeFormat('en-US',{timeZone:tz,weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(function(x){p[x.type]=x.value});
  var m=(+p.hour%24)*60+ +p.minute,wk=p.weekday!=='Sat'&&p.weekday!=='Sun',a=k==='^FTSE'?480:540,f=k==='^FTSE'?990:1050;return !(wk&&m>=a&&m<f)}catch(e){return false}}
/* mercado fechado agora? vale para os cartões de Índices e a faixa: variação do dia fica neutra (bolsas BR/EUA já passam por dzero) */
/* commodity sem preço novo do robô (mais de 4 h) = não está sendo mostrada ao vivo: variação zerada e cinza, como nas ações fora do pregão */
function cmdVelho(x){var t=x.tp&&tapeIdx(x.tp);return !!(t&&t.at&&Date.now()-t.at>4*3600000)}
function idxFechado(x){if(!x)return false;if(x.k==='usd'||x.k==='eur'||x.k==='gbp')return fxParado();if(x.k==='tnx')return dzero(true,0);if(x.src==='cmd')return (cmeParado()&&!cmePausa())||cmdVelho(x);if(x.src==='fut')return euParado(x.k);return false}
function usBDay(d){var w=d.getUTCDay();return w>=1&&w<=5&&!usHol(d.toISOString().slice(0,10))}
function hfm(m){var h=Math.floor(m/60),n=m%60;return h+'h'+(n?(n<10?'0':'')+n:'')}
function dur(m){return m<60?m+' min':hfm(m)}
var DSEM=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
function nextOpen(d,ok){var x=new Date(d.getTime()+864e5),k=0;while(!ok(x)&&k<15){x=new Date(x.getTime()+864e5);k++}return x}
/* mercados do mundo: horário local, feriados (com nome) e estado agora; Brasília é a referência de leitura */
function zNow(tz){try{var p={};dtfZ(tz).formatToParts(new Date()).forEach(function(x){p[x.type]=x.value});return {d:new Date(Date.UTC(+p.year,+p.month-1,+p.day)),min:(+p.hour%24)*60+ +p.minute}}catch(e){return null}}
function ymdS(t){return new Date(t).toISOString().slice(0,10)}
function easterMs(y){var a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451);return Date.UTC(y,Math.floor((h+l-7*m+114)/31)-1,(h+l-7*m+114)%31+1)}
function nthD(y,m,wd,n){var t=Date.UTC(y,m-1,1),c=0;while(true){if(new Date(t).getUTCDay()===wd&&++c===n)return ymdS(t);t+=864e5}}
function lastD(y,m,wd){var t=Date.UTC(y,m,0);while(new Date(t).getUTCDay()!==wd)t-=864e5;return ymdS(t)}
var HNC={};
function holNames(mk,y){var k=mk+y;if(HNC[k])return HNC[k];var o={},e=easterMs(y),ad=function(n,nm){o[ymdS(e+n*864e5)]=nm},F=function(md,nm){o[y+'-'+md]=nm},obs=function(m,d,nm,sat){var t=new Date(Date.UTC(y,m-1,d)),w=t.getUTCDay();if(w===6&&sat)t=new Date(t.getTime()-864e5);else if(w===6)t=new Date(t.getTime()+2*864e5);else if(w===0)t=new Date(t.getTime()+864e5);o[ymdS(t)]=nm};
  if(mk==='br'){F('01-01','Confraternização Universal');ad(-48,'Segunda de Carnaval');ad(-47,'Terça de Carnaval');ad(-2,'Sexta-feira Santa');F('04-21','Tiradentes');F('05-01','Dia do Trabalho');ad(60,'Corpus Christi');F('09-07','Independência');F('10-12','Nossa Senhora Aparecida');F('11-02','Finados');F('11-15','Proclamação da República');F('11-20','Consciência Negra');F('12-24','Véspera de Natal');F('12-25','Natal');F('12-31','Véspera de Ano Novo')}
  else if(mk==='us'){obs(1,1,'Ano Novo',1);o[nthD(y,1,1,3)]='Dia de Martin Luther King';o[nthD(y,2,1,3)]='Dia dos Presidentes';ad(-2,'Sexta-feira Santa');o[lastD(y,5,1)]='Memorial Day';obs(6,19,'Juneteenth',1);obs(7,4,'Independência dos EUA',1);o[nthD(y,9,1,1)]='Dia do Trabalho';o[nthD(y,11,4,4)]='Ação de Graças';obs(12,25,'Natal',1)}
  else if(mk==='uk'){obs(1,1,'Ano Novo');ad(-2,'Sexta-feira Santa');ad(1,'Segunda-feira de Páscoa');o[nthD(y,5,1,1)]='Feriado de maio';o[lastD(y,5,1)]='Feriado de primavera';o[lastD(y,8,1)]='Feriado de verão';var w=new Date(Date.UTC(y,11,25)).getUTCDay();if(w===6){F('12-27','Natal (compensado)');F('12-28','Boxing Day (compensado)')}else if(w===0){F('12-27','Natal (compensado)');F('12-26','Boxing Day')}else if(w===5){F('12-25','Natal');F('12-28','Boxing Day (compensado)')}else{F('12-25','Natal');F('12-26','Boxing Day')}}
  else if(mk==='de'){F('01-01','Ano Novo');ad(-2,'Sexta-feira Santa');ad(1,'Segunda-feira de Páscoa');F('05-01','Dia do Trabalho');F('12-24','Véspera de Natal');F('12-25','Natal');F('12-26','Segundo dia de Natal');F('12-31','Véspera de Ano Novo')}
  else if(mk==='fr'){F('01-01','Ano Novo');ad(-2,'Sexta-feira Santa');ad(1,'Segunda-feira de Páscoa');F('05-01','Dia do Trabalho');F('12-25','Natal');F('12-26','Segundo dia de Natal')}
  else if(mk==='jp'){F('01-01','Ano Novo');F('01-02','Ano Novo');F('01-03','Ano Novo');o[nthD(y,1,1,2)]='Dia da Maioridade';F('02-11','Fundação do Estado');F('02-23','Aniversário do Imperador');F('03-'+Math.floor(20.8431+.242194*(y-1980)-Math.floor((y-
1980)/4)),'Equinócio de primavera');F('04-29','Dia Showa');F('05-03','Dia da Constituição');F('05-04','Dia do Verde');F('05-05','Dia das Crianças');o[nthD(y,7,1,3)]='Dia do Mar';F('08-11','Dia da Montanha');o[nthD(y,9,1,3)]='Respeito aos Idosos';F('09-'+
Math.floor(23.2488+.242194*(y-1980)-Math.floor((y-1980)/4)),'Equinócio de outono');o[nthD(y,10,1,2)]='Dia do Esporte';F('11-03','Dia da Cultura');F('11-23','Agradecimento ao Trabalho');F('12-31','Fim de ano')}
  else if(mk==='hk'){F('01-01','Ano Novo');ad(-2,'Sexta-feira Santa');ad(-1,'Sábado de Páscoa');ad(1,'Segunda-feira de Páscoa');F('05-01','Dia do Trabalho');F('07-01','Dia da Região Administrativa');F('10-01','Dia Nacional da China');F('12-25','Natal');F('12-26','Dia seguinte ao Natal')}
  else if(mk==='cn'){F('01-01','Ano Novo');for(var i=1;i<=5;i++)F('05-0'+i,'Feriado do Dia do Trabalho');for(i=1;i<=7;i++)F('10-0'+i,'Semana de Ouro (Dia Nacional)')}
  return HNC[k]=o}
function holOf(mk,ymd){var y=+ymd.slice(0,4);if(mk==='br')return b3Hol(ymd)?(holNames('br',y)[ymd]||'Feriado'):'';if(mk==='us')return usHol(ymd)?(holNames('us',y)[ymd]||'Feriado'):'';return holNames(mk,y)[ymd]||''}
var MKS=[{id:'br',n:'Brasil',s:'B3',tz:'America/Sao_Paulo',ses:[[600,1080]],p:1},{id:'us',n:'Estados Unidos',s:'NYSE e Nasdaq',tz:'America/New_York',ses:[[570,960]],p:1},
  {id:'uk',n:'Reino Unido',s:'Londres',tz:'Europe/London',ses:[[480,990]]},{id:'de',n:'Alemanha',s:'Frankfurt',tz:'Europe/Berlin',ses:[[540,1050]]},{id:'fr',n:'França',s:'Paris',tz:'Europe/Paris',ses:[[540,1050]]},
  {id:'jp',n:'Japão',s:'Tóquio',tz:'Asia/Tokyo',ses:[[540,690],[750,930]],ap:1},{id:'hk',n:'Hong Kong',s:'HKEX',tz:'Asia/Hong_Kong',ses:[[570,720],[780,960]],ap:1},{id:'cn',n:'China',s:'Xangai',tz:'Asia/Shanghai',ses:[[570,690],[780,900]],ap:1}];
function mkWhen(z,nb){var dd=Math.round((nb-z.d)/864e5);return dd===1?'amanhã':DSEM[nb.getUTCDay()]+' ('+fmtDate(ymdS(nb)).slice(0,5)+')'}
function mkEval(m){var z=zNow(m.tz),b=zNow('America/Sao_Paulo');if(!z||!b)return null;
  var off=Math.round(((b.min-z.min)+1440)%1440/60)*60;if(off>720)off-=1440;
  var ymd=ymdS(z.d),hol=holOf(m.id,ymd),wd=z.d.getUTCDay(),bd=wd>=1&&wd<=5&&!hol,ses=m.ses,cur=-1,i,first=ses[0][0],last=ses[ses.length-1][1];
  var br=function(mn){return hfm((((mn+off)%1440)+1440)%1440)},isBD=function(d){return d.getUTCDay()>=1&&d.getUTCDay()<=5&&!holOf(m.id,ymdS(d))};
  if(bd)for(i=0;i<ses.length;i++)if(z.min>=ses[i][0]&&z.min<ses[i][1])cur=i;
  var on=cur>=0,pz=false,sub;
  if(on){sub=cur<ses.length-1?'Pausa para o almoço às '+br(ses[cur][1])+' (Brasília), volta às '+br(ses[cur+1][0])+'.':'Fecha às '+br(last)+' (Brasília), daqui a '+dur(last-z.min)+'.'}
  else if(bd&&z.min<first)sub='Abre hoje às '+br(first)+' (Brasília).';
  else if(bd&&z.min<last){pz=true;for(i=0;i<ses.length;i++)if(z.min<ses[i][0]){sub='Pausa para o almoço. Volta às '+br(ses[i][0])+' (Brasília).';break}}
  else{var nb=nextOpen(z.d,isBD);sub=(!bd?(hol?'Feriado: '+hol+'. ':'Fim de semana. '):'Pregão encerrado. ')+'Abre '+mkWhen(z,nb)+' às '+br(first)+' (Brasília).'}
  var hrs=m.p?(br(first)+' às '+br(last)+' (Brasília)'):('Local '+hfm(first)+' às '+hfm(last)+(ses.length>1?' (com pausa)':'')+' · Brasília '+br(first)+' às '+br(last));
  var nf=null;if(m.p){var x=new Date(z.d.getTime()+864e5),k=0,h;while(k<400){h=x.getUTCDay()>=1&&x.getUTCDay()<=5?holOf(m.id,ymdS(x)):'';if(h){nf=h+' ('+fmtDate(ymdS(x)).slice(0,5)+', '+DSEM[x.getUTCDay()]+')';break}x=new Date(x.getTime()+864e5);k++}}
  return {m:m,on:on,pz:pz,st:on?'Aberta':pz?'Pausa':'Fechada',sub:sub,hrs:hrs,nf:nf}}
function mktState(){return MKS.map(mkEval).filter(Boolean)}
function renderMktSt(){var el=$('mktst');if(!el)return;var st=mktState(),on=st.some(function(x){return x.m.p&&x.on});
  setHtml(el,'<button type="button" class="mks'+(on?' on':'')+'" data-mk="open" aria-label="Situação dos mercados"><i></i><b><span class="mkl">Mercado </span>'+(on?'aberto':'fechado')+'</b></button>');
  if($('mk')&&!$('mk').hidden)mkRender(st)}
function mkCard(x){return '<div class="mkc'+(x.on?' on':x.pz?' pz':'')+'"><i></i><div><div class="mkt"><b>'+x.m.n+'</b><span>'+x.m.s+'</span><em>'+x.st+'</em></div><div class="mkd">'+x.sub+'</div><div class="mkh">'+x.hrs+'</div>'+(x.nf?'<div class="mkf">Próximo feriado: '+esc(x.nf)+'</div>':'')+'</div></div>'}
function mkRender(st){st=st||mktState();var el=$('mk-b');if(!el)return;
  setHtml(el,'<div class="mkh2">Principais</div>'+st.filter(function(x){return x.m.p}).map(mkCard).join('')+'<div class="mkh2">Outras bolsas do mundo</div>'+st.filter(function(x){return !x.m.p}).map(mkCard).join('')+'<div class="note muted mkn">Horários e feriados calculados no app, sem consultar a internet. Os horários de verão (EUA e Europa) já entram. Nas bolsas da Ásia só entram os feriados de data certa: feriados lunares (como o Ano Novo Lunar) e dias de ponte podem não estar na lista. Dias de meio período não aparecem.</div>')}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-mk]');if(!t)return;var o=t.getAttribute('data-mk');if(o==='close'){$('mk').hidden=true;document.body.style.overflow=''}else{$('mk').hidden=false;document.body.style.overflow='hidden';mkRender()}});

