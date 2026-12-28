/* Aporte · js/nuvem.js — sincronização com o repositório privado no GitHub.
   Faz parte do app dividido em vários arquivos (veja a ordem em index.html): todos compartilham as mesmas variáveis e funções. */
/* sincronização com o repositório privado no GitHub */
var GH={busy:false,last:0,err:'',again:false};
function ghRepo(){return (S.keys.repo||'THIAGOATAIDE2003/minha-carteira-dados').replace(/^https?:\/\/github\.com\//,'').replace(/\/+$/,'').trim()}
function b64dec(x){var b=atob(String(x).replace(/\s/g,'')),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new TextDecoder().decode(u)}
function b64enc(x){var u=new TextEncoder().encode(x),b='';for(var i=0;i<u.length;i+=8192)b+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(b)}
function ghReq(method,body,path){
  var c=new AbortController(),to=setTimeout(function(){c.abort()},15000);
  return fetch('https://api.github.com/repos/'+ghRepo()+'/contents/'+(path||'carteira.json')+(method==='GET'?'?ref=main&_='+Date.now():''),{method:method,signal:c.signal,cache:'no-store',
    headers:{'Authorization':'Bearer '+S.keys.gh,'Accept':'application/vnd.github+json'},body:body?JSON.stringify(body):undefined})
    .then(function(r){clearTimeout(to);return r.json().then(function(j){return {ok:r.ok,status:r.status,j:j}},function(){return {ok:r.ok,status:r.status,j:{}}})})
    .then(function(x){if(!x.ok&&x.status!==404&&x.status!==409)logErro('nuvem GitHub','HTTP '+x.status+(x.j&&x.j.message?' '+x.j.message:''));return x},function(e){clearTimeout(to);logErro('nuvem GitHub',errMsg(e,15));throw e});
}
function applyOps(trades,ops){
  /* 'base' = como o lançamento estava quando foi editado aqui. Mudou na nuvem (e não foi por uma gravação deste aparelho): não apaga por cima. */
  var out=trades.filter(function(x){return x&&typeof x==='object'&&x.id&&x.date});
  ops.forEach(function(o){
    if(o.t==='add'&&o.tr&&!out.some(function(x){return x.id===o.tr.id}))out.push(o.tr);
    else if(o.t==='del'){var cur=out.filter(function(x){return x.id===o.id})[0];
      if(cur&&o.base!==undefined&&(cur.mt||0)!==o.base&&!ops.some(function(a){return a.t==='add'&&a.tr&&a.tr.id===o.id&&a.tr.mt&&a.tr.mt===cur.mt})){
        var tentou=ops.slice(ops.indexOf(o)+1).filter(function(a){return a.t==='add'&&a.tr&&a.tr.id===o.id})[0];
        if(!tentou||tentou.tr.mt!==cur.mt)provConflito(cur,tentou&&tentou.tr);return}
      out=out.filter(function(x){return x.id!==o.id})}
  });
  return out;
}
function applyDvx(list,ops){var out=(list||[]).filter(function(x){return x&&x.tr&&x.tr.id});ops.forEach(function(o){if(o.t!=='dvx')return;out=out.filter(function(x){return x.tr.id!==o.id});if(o.v)out.push(o.v)});return out}
/* registros do exterior (desdobramento, Abex e respostas sobre repetido): item por item, para um aparelho não apagar o que o outro fez. Na resposta, vale a mais nova. */
function applyIrx(base,ops){var mine=ops.filter(function(o){return o.t==='irx'});if(!mine.length)return base||null;var o=JSON.parse(JSON.stringify(base||{}));o.corp=o.corp||[];o.abex=o.abex||[];o.resp=o.resp||{};
  mine.forEach(function(x){if(x.l==='resp'){var c=o.resp[x.k];if(!c||x.v.at>=c.at)o.resp[x.k]=x.v;return}o[x.l]=o[x.l].filter(function(e){return e.id!==x.k});if(x.v)o[x.l].push(x.v)});return o}
/* marcas de desdobramento/troca já tratados: somam, nunca apagam as do outro aparelho (perder uma faria o app oferecer o ajuste de novo) */
function applyEventos(base,ops){var v=base||null;ops.forEach(function(x){if(x.t==='cfg'&&x.k==='eventos')v=Object.assign({},v||{},x.v)});return v}
/* arquivo da nuvem sem 'dvx' ou 'irx' (cópia antiga restaurada): o que está no aparelho não se perde e sobe de novo */
function ghReenvia(d){if(d.dvx===undefined)(S.dvx||[]).forEach(function(it){S.pend.push({t:'dvx',id:it.tr.id,v:it})});
  if(d.irx===undefined&&S.irx){['corp','abex'].forEach(function(l){(S.irx[l]||[]).forEach(function(e){S.pend.push({t:'irx',l:l,k:e.id,v:e})})});Object.keys(S.irx.resp||{}).forEach(function(k){S.pend.push({t:'irx',l:'resp',k:k,v:S.irx.resp[k]})})}}
function applyPx(f,ops){var o=JSON.parse(JSON.stringify(f||{}));ops.forEach(function(x){if(x.t==='px'){(o[x.tk]=o[x.tk]||{})[x.m]=x.p}});return o}
function applyCfg(d,ops,k){k=k||'alvos';var a=d[k]||null;ops.forEach(function(x){if(x.t==='cfg'&&x.k===k)a=x.v});return a}
function ghAdopt(d){
  S.mclose=applyPx(d.fechamentos,S.pend||[]);S.alvos=null;var nm2=applyCfg(d,S.pend||[],'metas');if(nm2)S.metas=nm2;var nw2=applyCfg(d,S.pend||[],'watch');if(nw2)S.watch=nw2;var ni2=applyCfg(d,S.pend||[],'idx');if(ni2)S.idxSel=ni2;var np2=applyCfg(d,S.pend||[],'perfil');if(np2)S.perfil=np2;var nc=applyCfg(d,S.pend||[],'classe');if(nc)S.classe=nc;var nd=applyCfg(d,S.pend||[],'dtc');if(nd)S.dtc=nd;var nt3=applyCfg(d,S.pend||[],'teses');if(nt3)S.teses=nt3;var ne3=applyEventos(d.eventos,S.pend||[]);if(ne3)S.eventos=ne3;var ant=(S.pend||[]).length;ghReenvia(d);var reenvia=S.pend.length>ant,antes0=JSON.stringify(S.irx||null);var nx3=applyIrx(d.irx||S.irx,S.pend||[]);if(nx3)S.irx=nx3;var np3=applyCfg(d,S.pend||[],'plano');if(np3!==null||(S.pend||[]).some(function(x){return x.t==='cfg'&&x.k==='plano'}))S.plano=np3;
  var vindos=Array.isArray(d.trades)?d.trades:[],rest=provRestaura(vindos,d.prov||S.prov);
  /* arquivo ainda sem a proteção, ou regravado por versão antiga: grava de novo com ela */
  if((rest!==vindos||(d.esquema||1)<ESQUEMA&&vindos.some(function(t){return t.side==='div'}))&&!S.pend.some(function(o){return o.t==='selo'})){S.pend.push({t:'selo'});reenvia=true}
  var tr=applyOps(rest,S.pend||[]);if(d.prov)S.prov=d.prov;
  var before=JSON.stringify([S.trades,S.cambio||[],S.dvx||[]]);
  S.trades=tr;S.dvx=applyDvx(d.dvx===undefined?S.dvx:d.dvx,S.pend||[]);if(Array.isArray(d.cambio))S.cambio=applyCam(d.cambio,S.pend||[]);save();
  if(divRec()||reenvia)ghSync();
  if(JSON.stringify([S.trades,S.cambio||[],S.dvx||[]])!==before||JSON.stringify(S.irx||null)!==antes0){render();loadCDI()}
}
/* acima de 1 MB a API do GitHub não manda o conteúdo junto (encoding 'none'): aí busca o arquivo cru. Hoje a carteira tem ~40 KB, mas cresce com os anos */
function ghGrande(r){if(!r.ok||!r.j||r.j.content||!(r.j.size>0))return r;var c=new AbortController(),to=setTimeout(function(){c.abort()},30000);
  return fetch('https://api.github.com/repos/'+ghRepo()+'/contents/carteira.json?ref=main&_='+Date.now(),{signal:c.signal,cache:'no-store',headers:{'Authorization':'Bearer '+S.keys.gh,'Accept':'application/vnd.github.raw'}})
    .then(function(x){clearTimeout(to);if(!x.ok)throw {status:x.status};return x.text()}).then(function(t){r.txt=t;return r})}
/* Cópia semanal (1.158.0): 1 vez por semana grava backups/carteira-AAAA-MM-DD.json no repositório de dados, com o conteúdo que acabou de ler. Arquivo novo, nunca mexe no carteira.json; qualquer falha é ignorada */
function ghBackup(r){try{var wk=String(Math.floor(Date.now()/6048e5)),kk=LS+'-bkw';if(localStorage.getItem(kk)===wk)return;
  var d=new Date(),dd=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2),c=r.txt!=null?b64enc(r.txt):String(r.j.content||'').replace(/\s/g,'');if(!c)return;
  ghReq('PUT',{message:'Cópia semanal da carteira',content:c,branch:'main'},'backups/carteira-'+dd+'.json').then(function(x){if(x.ok||x.status===422)try{localStorage.setItem(kk,wk)}catch(e){}},function(){})}catch(e){}}
function ghRound(attempt){
  return ghReq('GET').then(ghGrande).then(function(r){
    var remote,sha=null;
    if(!r.ok)throw {status:r.status};
    GH.readOk=true;
    remote=JSON.parse(r.txt!=null?r.txt:b64dec(r.j.content||''));sha=r.j.sha;
    if((remote.esquema||1)>ESQUEMA)throw {esquema:1};/* gravado por uma versão mais nova: este app não escreve por cima */
    ghBackup(r);
    if(!S.ghInit){
      var ids={};(remote.trades||[]).forEach(function(x){ids[x.id]=1});
      S.trades.forEach(function(x){if(!ids[x.id]&&!/^n\d{3}$/.test(x.id)&&!S.pend.some(function(o){return o.tr&&o.tr.id===x.id}))S.pend.push({t:'add',tr:x})});
      S.ghInit=true;save();
    }
    var pend=(S.pend||[]).slice();
    if(!pend.length){ghAdopt(remote);return}
    var data=Object.assign({},remote,{versao:1,atualizadoEm:new Date().toISOString(),trades:applyOps(provRestaura(remote.trades||[],remote.prov||S.prov),pend),fechamentos:applyPx(remote.fechamentos,pend),cambio:applyCam(remote.cambio,pend)});delete data.alvos;var dx=applyDvx(remote.dvx===undefined?S.dvx:remote.dvx,pend);if(dx.length||remote.dvx)data.dvx=dx;/* a divisão antiga das Metas saiu (1.140.2): some da nuvem na próxima gravação */var m2=applyCfg(remote,
pend,'metas');if(m2)data.metas=m2;var w2=applyCfg(remote,pend,'watch');if(w2)data.watch=w2;var i2=applyCfg(remote,pend,'idx');if(i2)data.idx=i2;var p2=applyCfg(remote,pend,'perfil');if(p2)data.perfil=p2;var c2=applyCfg(remote,pend,'classe');if(c2)data.classe=c2;var d2=applyCfg(remote,pend,'dtc');if(d2)data.dtc=d2;var t3=applyCfg(remote,pend,'teses');if(t3)data.teses=t3;
var e3=applyEventos(remote.eventos,pend);if(e3)data.eventos=e3;var x3=applyIrx(remote.irx||S.irx,pend);if(x3)data.irx=x3;if(pend.some(function(x){return x.t==='cfg'&&x.k==='plano'}))data.plano=applyCfg(remote,pend,'plano');
    data.esquema=ESQUEMA;data.prov=provSela(data.trades,remote.prov||S.prov);
    var body={message:'App: '+pend.length+(pend.length>1?' alterações':' alteração'),content:b64enc(JSON.stringify(data,null,1)+'\n'),sha:sha,branch:'main'};
    return ghReq('PUT',body).then(function(w){
      if((w.status===409||w.status===422)&&attempt<3)return new Promise(function(r){setTimeout(r,1500*(attempt+1))}).then(function(){return ghRound(attempt+1)});
      if(!w.ok)throw {status:w.status};
      S.pend=(S.pend||[]).slice(pend.length);save();ghAdopt(data);
    });
  });
}
function ghSync(manual){
  if(!S.keys.gh){renderSync();return}
  if(GH.busy){GH.again=true;return}
  GH.busy=true;renderSync();
  ghRound(0).then(function(){GH.last=Date.now();GH.err='';GH.hard=false;GH.retry=0},function(e){
    var st=e&&e.status,jsErr=!st&&e&&e.message&&e.name!=='AbortError'&&!/fetch|network|Load failed|NetworkError/i.test(e.message);
    GH.hard=st===401||st===403||st===404||!!jsErr;
    GH.err=st===401?'A chave do GitHub não foi aceita (errada ou vencida). Crie outra e cole em Ajustes.':st===403||(st===404&&GH.readOk)?'A chave do GitHub só tem permissão de leitura. No GitHub, edite a chave e mude "Conteúdo" para "Leitura e gravação".':st===404?'Não achei o repositório '+ghRepo()+' com essa chave. Confira o nome e se a chave dá acesso a ele.':'Sem conexão com o GitHub agora. Suas alterações ficam guardadas aqui e eu tento de novo.';
    if(e&&e.esquema){GH.hard=true;GH.err='Os dados na nuvem foram salvos por uma versão mais nova do app. Feche e abra o app para atualizar; suas alterações ficam guardadas aqui.'}
    if(jsErr)GH.err='O app teve um erro ao salvar na nuvem ('+String(e.message).slice(0,120)+'). Me mande um print desta mensagem.';
    if(!GH.hard&&(GH.retry||0)<6){GH.retry=(GH.retry||0)+1;setTimeout(function(){ghSync()},20000*GH.retry)}
    if(manual)warnIn(GH.err);
  }).then(function(){GH.busy=false;render();if(GH.again){GH.again=false;ghSync()}});
}
function renderSync(){
  var n=(S.pend||[]).length,hm=function(t){return new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})},txt,bar='';
  if(!S.keys.gh){txt='Seus dados estão só neste aparelho. Cole a chave do GitHub para salvar tudo na nuvem automaticamente.';bar=''}
  else if(GH.busy){txt='Sincronizando com '+esc(ghRepo())+'...';bar=''}
  else if(GH.err){txt=esc(GH.err)+(n?' ('+n+(n>1?' alterações esperando':' alteração esperando')+')':'');bar=!n&&!GH.hard?'':'⚠ '+(n?n+(n>1?' alterações não salvas na nuvem':' alteração não salva na nuvem'):'Nuvem desconectada')}
  else if(GH.last){txt='Tudo salvo na nuvem ('+esc(ghRepo())+'). Última sincronização às '+hm(GH.last)+'. Lançou ou excluiu, salva sozinho.';bar=''}
  else{txt='Conectando...';bar=''}
  if(!bar&&typeof saudeProblemas==='function'){var sp=saudeProblemas();if(sp.length)bar='⚠ '+sp[0]+(sp.length>1?' +'+(sp.length-1):'')}
  if($('syncinfo'))setHtml($('syncinfo'),txt);
  if($('syncbar')){$('syncbar').textContent=bar;$('syncbar').className='pill'+(bar?' perr':'')}
}
try{if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js?v='+VERSAO)}catch(e){}
document.addEventListener('visibilitychange',function(){if(!document.hidden&&Date.now()-GH.last>60000)ghSync()});
