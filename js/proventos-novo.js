/* Aporte · js/proventos-novo.js — Proventos novo (1.137.0, esboço aprovado em 09/12): total recebido com pílulas (Brasil em R$, VT em US$
   que vira R$ no dólar de hoje ao tocar, pagamentos) e 👁, 6 atalhos no lugar do carrossel pvCards (mesmos números), "Próximos pagamentos".
   As contas são as do pvCards (proventos.js); o total continua com o VT pelo dólar do dia em que pagou. */
var PVUSD=0;/* 1 = pílula do VT mostrando R$ no dólar de hoje */
var PVIC2={y12:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4M8 14h2M12 14h4M8 17h4"/>',mes:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4M9 15l2 2 4-4"/>',
  rec:'<path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9"/>',nx:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/><circle cx="12" cy="15" r="1.6"/>',
  med:'<path d="M4 18l5-6 4 3 7-9"/><path d="M4 21h16"/>',meta:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".9"/>',tot:'<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>'};
function pvNums(items){var td=today(),cm=td.slice(0,7),rec=items.filter(function(i){return i.st==='rec'}),fut=items.filter(function(i){return i.st!=='rec'});
  var d0=S.trades.map(function(t){return t.date}).sort()[0]||td,y1=new Date(Date.now()-365*864e5).toISOString().slice(0,10),from=d0>y1?d0:y1;
  var r12=sum0(rec.filter(function(i){return i.pay>=y1})),nM=Math.max(1,Math.min(12,Math.round(dayDiff(from,td)/30.44)));
  var usd=0;S.trades.forEach(function(t){if(t.side==='div'&&t.market==='US'&&t.date<=td&&isFinite(t.price))usd+=t.price});
  return {rec:rec,fut:fut,tot:sum0(rec),tUS:sum0(rec.filter(function(i){return i.us})),usd:usd,r12:r12,nM:nM,med:r12/nM,mes:sum0(rec.filter(function(i){return i.pay.slice(0,7)===cm})),
    mesF:sum0(fut.filter(function(i){return i.pay&&i.pay.slice(0,7)===cm})),aRec:sum0(fut),nx:fut.filter(function(i){return i.pay}).sort(function(a,b){return a.pay<b.pay?-1:1})[0],nDef:fut.filter(function(i){return !i.pay}).length,
    meta:S.metas&&S.metas.renda&&S.metas.renda.valor>0?S.metas.renda.valor:0,cm:cm}}
function pvTopo(items){var N=pvNums(items),fx=0;try{fx=compute().tot.fxNow||(fxToday()||{}).rate||0}catch(e){}
  var vt='';if(N.tUS>0.005){var us=N.usd>0.005;vt='<button type="button" class="ipil pvvt" data-pvusd="1" aria-pressed="'+!!PVUSD+'">🇺🇸 VT <span class="num pv">'+(PVUSD&&us&&fx?brl.format(N.usd*fx):us?usd.format(N.usd):brl.format(N.tUS))+'</span>'+(PVUSD&&us&&fx?' <small>no dólar de hoje</small>':'')+'</button>'}
  var h='<section class="ipat pvtop"><div class="ipt"><span class="hci"><svg viewBox="0 0 24 24">'+PVIC2.tot+'</svg></span><span>Total de proventos recebidos</span>'+bal('Tudo que já caiu na conta desde a primeira compra, líquido de IR. No total, o VT entra em reais pelo dólar do dia em que pagou. Na pílula do VT, toque para ver em dólar (o que caiu na conta) ou em reais pelo dólar de hoje.')+'<button type="button" class="ieye" data-hidev></button></div>'+
    '<div class="ipv"><b class="num pv">'+brl.format(N.tot)+'</b></div><div class="ipils"><span class="ipil pvbr">🇧🇷 Brasil <span class="num pv">'+brl.format(N.tot-N.tUS)+'</span></span>'+vt+'<span class="ipil ig">'+N.rec.length+' pagamento'+(N.rec.length===1?'':'s')+'</span></div></section>';
  var t=function(k,tit,v,sub,go){return '<button type="button" class="iti pvi-'+k+'" data-pvgo="'+go+'"><svg class="atic" viewBox="0 0 24 24" aria-hidden="true">'+PVIC2[k]+'</svg><span class="atn">'+tit+'</span><span class="atvv">'+v+'</span>'+(sub?'<small class="atsb">'+sub+'</small>':'')+'</button>'};
  var pc=N.meta?Math.round(Math.min(1,N.med/N.meta)*100):0;
  h+='<nav class="iat pvat" aria-label="Resumo dos proventos">'+
    t('y12','12 meses','<b class="pv">'+brl.format(N.r12)+'</b>','<span class="pv">'+brl.format(N.med)+'</span>/mês','evo')+
    t('mes','Este mês','<b class="pv">'+brl.format(N.mes)+'</b>',N.mesF>0.005?'+<span class="pv">'+brl.format(N.mesF)+'</span> a receber':'recebido','evo')+
    t('rec','A receber','<b class="pv">'+brl.format(N.aRec)+'</b>',N.nDef?N.nDef+' sem data':'anunciados','prox')+
    t('nx','Próximo',N.nx?'<b>'+esc(N.nx.tk)+'</b>':'<span class="atv0">—</span>',N.nx?fmtDate(N.nx.pay):'nenhum anunciado','prox')+
    t('med','Média '+(N.nM<12?N.nM+(N.nM>1?' meses':' mês'):'12 meses'),'<b class="pv">'+brl.format(N.med)+'</b>','por mês','evo')+
    t('meta','Meta de renda',N.meta?'<b>'+pc+'%</b>':'<b>definir</b>',N.meta?'de <span class="pv">'+brl.format(N.meta)+'</span>/mês':'em Início › Metas','meta')+'</nav>';
  return h}
/* próximos pagamentos: os 4 primeiros por data, depois os sem data */
function pvProx(items){var f=items.filter(function(i){return i.st!=='rec'}).sort(function(a,b){return !a.pay?1:!b.pay?-1:a.pay<b.pay?-1:a.pay>b.pay?1:0});if(!f.length)return '';
  var fd=function(d){return d?d.slice(8,10)+'/'+d.slice(5,7):'sem data'};
  return '<section class="panel ibk" id="pvprox"><h2 class="ih2 ig"><svg viewBox="0 0 24 24" aria-hidden="true">'+IIC.agenda+'</svg>Próximos pagamentos</h2>'+f.slice(0,4).map(function(x){return '<div class="ihr pvpr"><span class="idt'+(x.pay?'':' sd')+'">'+fd(x.pay)+'</span>'+tkLogo(x.tk,x.us)+'<span class="ihn"><b>'+esc(x.tk)+'</b><small>'+esc(x.st==='def'?'provisionado':x.tipo||'Provento')+'</small></span><b class="num pv">'+brl.format(x.liq)+'</b></div>'}).join('')+
    (f.length>4?'<p class="muted small" style="margin:6px 0 0">+'+(f.length-4)+' na lista completa</p>':'')+'<button type="button" class="ilink" data-pvgo="lista">Ver todos os meus proventos ›</button></section>'}
document.addEventListener('click',function(e){var t=e.target;if(!t||!t.closest)return;
  if(t.closest('[data-pvusd]')){PVUSD=PVUSD?0:1;try{pvRedraw()}catch(x){}return}
  var g=t.closest('[data-pvgo]');if(!g)return;var k=g.getAttribute('data-pvgo');
  if(k==='meta'){try{vlHash('resumo')}catch(x){}showTab('resumo');setTimeout(function(){var m=$('metasbox');if(m)m.scrollIntoView({behavior:'smooth',block:'start'})},60);return}
  var el=k==='prox'?$('pvprox'):k==='lista'?$('pvmeus'):[].filter.call(document.querySelectorAll('#divtab .panel h2'),function(h){return /Evolução de proventos/.test(h.textContent)})[0];
  if(el)(el.closest('.panel,section')||el).scrollIntoView({behavior:'smooth',block:'start'})});
