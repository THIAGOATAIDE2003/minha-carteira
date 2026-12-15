/* Aporte · ao-vivo.js — a parte do robô que muda a cada 15 min (faixa, ranking, medo e ganância, "por quê") vem num arquivo pequeno (ao-vivo.json); o mercado.json grande só muda nas rodadas completas.
   Sem o ao-vivo.json (robô antigo) nada muda: vale o que está no mercado.json. */
var ML={j:null,etag:'',at:0,busy:false,none:0,tried:false};
/* a parte ao vivo também fica guardada no celular: sem isso a primeira tela mostraria a faixa velha que vem dentro do mercado.json guardado (de horas atrás) até a rede responder */
try{var vv0=JSON.parse(localStorage.getItem(LS+'-vivo')||'null');if(vv0&&vv0.j&&vv0.j.tape){ML.j=vv0.j;ML.etag=vv0.etag||''}}catch(e){}
function mdVivo(j){var d=MD.d;if(!d||!j||!j.tape||!j.tape.it)return false;var t0=(d.tape&&d.tape.ts)||0;if(!(j.tape.ts>t0))return false;
  d.tape=j.tape;if(j.rank)d.rank=j.rank;if(j.fg)d.fg=j.fg;if(j.why)d.why=j.why;return true}
function loadLive(force){
  if(!S.keys.gh||ML.busy||!MD.d)return Promise.resolve();
  if(ML.none&&Date.now()-ML.none<30*60000)return Promise.resolve();
  if(!force&&Date.now()-ML.at<4*60000){mdVivo(ML.j);return Promise.resolve()}
  ML.busy=true;var c=new AbortController(),to=setTimeout(function(){c.abort()},15000),h={'Authorization':'Bearer '+S.keys.gh,'Accept':'application/vnd.github.raw'};if(ML.etag&&ML.j)h['If-None-Match']=ML.etag;
  return fetch('https://api.github.com/repos/'+ghRepo()+'/contents/ao-vivo.json?ref=main',{headers:h,signal:c.signal,cache:'no-store'}).then(function(r){clearTimeout(to);
    if(r.status===304){ML.at=Date.now();return mdVivo(ML.j)}
    if(r.status===404){ML.none=Date.now();return false}
    if(!r.ok)throw new Error(r.status);
    var et=r.headers.get('ETag')||'';return r.json().then(function(j){ML.j=j;ML.etag=et;ML.at=Date.now();ML.none=0;try{localStorage.setItem(LS+'-vivo',JSON.stringify({j:j,etag:et}))}catch(e){}return mdVivo(j)})
  }).then(function(mudou){if(mudou){STKC={};try{tapeMerge()}catch(e){}render();if(!$('stk').hidden&&(STK.tk||STK.idx))stkLoad()}}).catch(function(){}).then(function(){ML.busy=false;ML.tried=true;try{if($('mkttab')&&$('mkttab').offsetParent)renderMkt()}catch(e){}})
}
/* quem pedia o mercado.json agora também pega a parte ao vivo */
function loadMD(force){return loadMD0(force).then(function(){return loadLive(force)})}
try{mdVivo(ML.j)}catch(e){}/* já na primeira tela */

/* 1.179.3: minério de ferro sem pontos de minuto (o Yahoo parou; o TradingView dá 1 número por rodada). O robô guarda 1 ponto por rodada em mercado.json › tape.ip e o gráfico do dia usa isso */
function ironIntra(){var t=MD.d&&MD.d.tape,ip=t&&t.ip,it=t&&t.it,x=it&&it.filter(function(i){return i[5]==='iron'})[0];if(!ip||ip.length<2||!x)return null;
  var p=ip.map(function(q){return [+q[0],+q[1]]}),v=p.map(function(q){return q[1]});
  return {cur:'USD',off:-18000,o:p[0][1],h:Math.max.apply(null,v),l:Math.min.apply(null,v),at:p[p.length-1][0],prev:+x[2]||p[0][1],p:p}}
