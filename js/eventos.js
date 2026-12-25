/* Aporte · js/eventos.js — desdobramento, grupamento, bonificação e troca de código.
   O robô traz de MD.d.splits ({TICKER:[[data,novas,antigas],...]}, Yahoo, das ações que a carteira tem ou já teve).
   Quando um evento cai depois de compras que estão no app, aparece um aviso no topo com as duas quantidades (a do app e a que a corretora deve mostrar);
   "Ajustar" reescreve os lançamentos anteriores à data (quantidade × novas/antigas, preço ÷ o mesmo fator: custo total e preço médio em reais não mudam),
   "Já está certo" só marca. A escolha fica em S.eventos {'TK|data':'ok'|'ign'} e vai para a nuvem (cfg 'eventos'). Troca de código: formulário no Extrato. */
function evQtd(tr,d){var q=0;tr.forEach(function(t){if(t.date<d)q+=t.side==='buy'?t.qty:-t.qty});return q}
function evPend(){var sp=MD.d&&MD.d.splits,o=[],E=S.eventos||{};if(!sp||typeof sp!=='object')return o;
  Object.keys(sp).forEach(function(tk){var L=sp[tk];if(!Array.isArray(L))return;
    var tr=S.trades.filter(function(t){return t.ticker===tk&&(t.market==='BR'||t.market==='US')&&(t.side==='buy'||t.side==='sell')});if(!tr.length)return;
    L.forEach(function(e){if(!Array.isArray(e))return;var d=e[0],n=+e[1],dn=+e[2];
      if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!(n>0)||!(dn>0)||Math.abs(n/dn-1)<1e-6||E[tk+'|'+d]||d>today())return;
      var q=evQtd(tr,d);if(q<1e-6)return;   /* não tinha a ação na véspera: o evento não mexe na carteira */
      o.push({tk:tk,d:d,n:n,dn:dn,q:q})})});
  return o.sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:a.tk<b.tk?-1:1})}
function evTxt(e){var a=num(e.dn,0),b=num(e.n,0);return e.n>e.dn?(e.n/e.dn>=1.5?'desdobramento':'bonificação')+' (cada '+a+' ação'+(e.dn>1?'ões':'')+' virou '+b+')':'grupamento (cada '+a+' ações viraram '+b+')'}
function evBanner(){var L=evPend();if(!L.length)return '';var e=L[0],k=e.tk+'|'+e.d,q2=e.q*e.n/e.dn;
  return '<div class="panel evb" role="status"><b>'+esc(e.tk)+' teve '+esc(evTxt(e))+' em '+fmtDate(e.d)+'.</b>'+
    '<p class="small">Hoje o app conta '+num(e.q,e.q%1?2:0)+' ações compradas antes dessa data. Se na corretora elas viraram '+num(q2,q2%1?2:0)+', toque em Ajustar: o app corrige a quantidade e o preço dos lançamentos antigos, sem mudar o que você pagou no total.'+(L.length>1?' Depois aparece o próximo ('+(L.length-1)+').':'')+'</p>'+
    '<div class="evbb"><button type="button" class="btn small" data-evok="'+esc(k)+'">Ajustar</button><button type="button" class="btn small ghost" data-evign="'+esc(k)+'">Já está certo</button></div></div>'}
function evMarca(k,v){S.eventos=Object.assign({},S.eventos||{});S.eventos[k]=v;S.pend.push({t:'cfg',k:'eventos',v:S.eventos})}
function evAplica(k){var e=evPend().filter(function(x){return x.tk+'|'+x.d===k})[0];if(!e)return 0;var f=e.n/e.dn,n=0;
  S.trades.slice().forEach(function(t){if(t.ticker!==e.tk||t.date>=e.d||(t.market!=='BR'&&t.market!=='US')||(t.side!=='buy'&&t.side!=='sell'))return;
    var nt={},c;for(c in t)nt[c]=t[c];nt.qty=Math.round(t.qty*f*1e6)/1e6;nt.price=Math.round(t.price/f*1e6)/1e6;
    S.trades=S.trades.filter(function(x){return x.id!==t.id});S.pend.push({t:'del',id:t.id});S.trades.push(nt);S.pend.push({t:'add',tr:nt});n++});
  evMarca(k,'ok');return n}
/* troca de código (ex.: ELET3 → AXIA3): todos os lançamentos do código antigo passam para o novo, inclusive proventos; preço médio e histórico seguem iguais */
function evTroca(de,para){de=String(de||'').trim().toUpperCase();para=String(para||'').trim().toUpperCase();
  if(!/^[A-Z0-9.\-]{1,12}$/.test(de)||!/^[A-Z0-9.\-]{1,12}$/.test(para))return 'Digite os dois códigos, ex.: ELET3 e AXIA3.';if(de===para)return 'Os dois códigos são iguais.';
  var L=S.trades.filter(function(t){return t.ticker===de&&t.market!=='RF'});if(!L.length)return 'Não achei lançamentos de '+de+'.';
  var mk=L[0].market;if(S.trades.some(function(t){return t.ticker===para&&t.market!==mk}))return para+' já existe em outro mercado.';
  L.forEach(function(t){var nt={},c;for(c in t)nt[c]=t[c];nt.ticker=para;S.trades=S.trades.filter(function(x){return x.id!==t.id});S.pend.push({t:'del',id:t.id});S.trades.push(nt);S.pend.push({t:'add',tr:nt})});
  (S.dvx||[]).forEach(function(it){if(it.tr.ticker===de){it.tr.ticker=para;S.pend.push({t:'dvx',id:it.tr.id,v:it})}});/* o repetido guardado também muda de código */
  if(Array.isArray(S.watch)&&S.watch.indexOf(de)>=0){var W=S.watch.map(function(x){return x===de?para:x}).filter(function(x,i,a){return a.indexOf(x)===i});S.watch=W;S.pend.push({t:'cfg',k:'watch',v:W})}
  save();render();ghSync();try{doRefresh()}catch(e){}return ''}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-evok],[data-evign]');if(!b)return;
  var k=b.getAttribute('data-evok');if(k){var n=evAplica(k);try{var st=$('status');st.className='msg gain';st.textContent=(n?'Pronto: '+n+' lançamento'+(n>1?'s':'')+' de '+k.split('|')[0]+' ajustado'+(n>1?'s':'')+'.':'Nada para ajustar.')}catch(x){}}
  else evMarca(b.getAttribute('data-evign'),'ign');
  save();render();ghSync()});
document.addEventListener('submit',function(e){if(!e.target||e.target.id!=='ev-troca')return;e.preventDefault();
  var m=$('ev-msg'),er=evTroca($('ev-de').value,$('ev-para').value);m.className='msg '+(er?'err':'gain');m.textContent=er||'Pronto: os lançamentos de '+$('ev-de').value.trim().toUpperCase()+' agora estão em '+$('ev-para').value.trim().toUpperCase()+'.';if(!er){$('ev-de').value='';$('ev-para').value=''}});
