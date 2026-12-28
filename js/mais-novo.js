/* Aporte · js/mais-novo.js — Imposto dentro da Carteira (Carteira › Imposto) e o Mais só com os ajustes, em lista (1.138.0).
   Faz parte do app dividido em vários arquivos (veja a ordem em index.html): todos compartilham as mesmas variáveis e funções. */
var IRIC={top:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 9l6 6M9.5 15h.01M14.5 9h.01"/>',darf:'<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',
  nx:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',luc:'<path d="M4 17l6-6 4 4 6-7"/><path d="M15 8h5v5"/>',
  pa:'<path d="M9 14l-4-4 4-4"/><path d="M5 10h9a5 5 0 010 10h-2"/>',pf:'<path d="M4 21V9l8-6 8 6v12"/><path d="M9 21v-6h6v6"/>',
  mes:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 14h2M12 14h2M16 14h.01M8 17h2"/>',dec:'<path d="M7 3h10v18H7z"/><path d="M10 8h4M10 12h4M10 16h2"/>'};
/* topo do Imposto: cartão do mês (verde isento, amarelo perto dos R$ 20 mil, vermelho quando paga IR) + 4 quadrinhos + DARFs */
function irTopo(D,cur,cm,mn){var va=cur.lim!=null?cur.lim:cur.acao.v,st=va>20000?'l':va>=15000?'m':'g',y=cm.slice(0,4);
  var h='<section class="ipat irtop ir-'+st+'"><div class="ipt"><span class="hci"><svg viewBox="0 0 24 24">'+IRIC.top+'</svg></span><span>Vendas de ações em '+mn(cm).toLowerCase()+'</span>'+bal(BALT['Vendas de ações em']||'')+'</div>'+
    '<div class="ipv"><b class="num">'+brl.format(va)+'</b></div><div class="irbar2"><i style="width:'+Math.min(100,va/200)+'%"></i></div>'+
    '<div class="ipils"><span class="ipil irst">'+(st==='l'?'paga IR':st==='m'?'perto do limite':'isento')+'</span><span class="ipil ig">de R$ 20.000,00 isentos</span></div>'+
    '<p class="irtx">'+(st==='l'?'Passou de R$ 20 mil: o lucro das vendas deste mês paga 15% de IR (DARF código 6015 até '+fmtDate(cur.venc||today())+').':'Ainda pode vender '+brl.format(20000-va)+' em ações este mês sem pagar IR sobre o lucro.')+(cur.fii.v?' FIIs não têm isenção: o lucro paga 20%.':'')+'</p></section>';
  var due=D.rows.filter(function(r){return r.imp>0.005}),tImp=due.reduce(function(a,r){return a+r.imp},0),nx=due.slice().sort(function(a,b){return a.venc<b.venc?-1:1})[0];
  var lucY=D.rows.filter(function(r){return r.m.slice(0,4)===y}).reduce(function(a,r){return a+r.acao.g+(r.etf?r.etf.g:0)+r.fii.g+(r.dt?r.dt.g:0)},0);
  var t=function(k,tit,v,sub){return '<div class="iti iri-'+k+'"><svg class="atic" viewBox="0 0 24 24" aria-hidden="true">'+IRIC[k]+'</svg><span class="atn">'+tit+'</span><span class="atvv">'+v+'</span><small class="atsb">'+sub+'</small></div>'};
  h+='<div class="iat ir4">'+t('darf','DARF a pagar',tImp>0.005?'<b class="loss">'+brl.format(tImp)+'</b>':'<b class="gain">Nenhum</b>',due.length?due.length+(due.length>1?' guias':' guia'):'tudo em dia')+
    (nx?t('nx','Próximo DARF','<b>'+fmtDate(nx.venc)+'</b>',mn(nx.m).toLowerCase()+' de '+nx.m.slice(0,4)):t('luc','Lucro no ano','<b class="'+cls(lucY)+'">'+sgn(lucY)+'</b>','vendas de '+y))+
    t('pa','Prejuízo ações','<b>'+brl.format(D.pa||0)+'</b>','para abater')+t('pf','Prejuízo FIIs','<b>'+brl.format(D.pf||0)+'</b>','para abater')+'</div>';
  if(due.length)h+='<div class="panel"><h2>DARF a pagar</h2><div class="ibk">'+due.map(function(r){return '<div class="irm"><span class="idt irl">'+fmtDate(r.venc).slice(0,5)+'</span><span class="ihn"><b>'+mn(r.m)+' de '+r.m.slice(0,4)+'</b><small>código 6015, vence em '+fmtDate(r.venc)+'</small></span><b class="num loss">'+brl.format(r.imp)+'</b></div>'}).join('')+'</div></div>';
  if(D.warn.length)h+='<p class="warn">Compra e venda do mesmo ativo no mesmo dia ('+esc(D.warn.join(', '))+'). Só é day trade se foi na mesma corretora: confira em "Day trade" abaixo. Até lá, contei como operação comum e o imposto pode estar menor que o devido.</p>';
  return h}
/* mês a mês em linhas: mês em pílula, quanto vendeu e o lucro, situação em pílula */
function irMeses(D,mn){if(!D.rows.length)return '';
  return '<div class="panel"><h2 class="ih2"><svg viewBox="0 0 24 24" aria-hidden="true">'+IRIC.mes+'</svg>Mês a mês</h2><div class="ibk">'+D.rows.slice().reverse().map(function(r){var v=r.acao.v+r.etf.v+r.fii.v+r.dt.v,g=r.acao.g+r.etf.g+r.fii.g+r.dt.g;
      var s=r.imp>0.005?['l','DARF '+brl.format(r.imp)]:r.acum>0.005?['m','Abaixo de R$ 10,00: soma no próximo']:r.isento&&r.acao.g>0?['g','Isento']:g<0?['m','Prejuízo']:['n','Sem imposto'];
      return '<div class="irm"><span class="idt ok">'+mn(r.m).slice(0,3).toLowerCase()+'/'+r.m.slice(2,4)+'</span><span class="ihn"><b>vendeu '+brl.format(v)+'</b><small>'+(g<0?'prejuízo ':'lucro ')+'<span class="'+cls(g)+'">'+sgn(g)+'</span></small></span><em class="irp irp-'+s[0]+'">'+s[1]+'</em></div>'}).join('')+'</div>'+
    '<details><summary>Ver cada venda</summary><ul class="calc small" style="margin-top:12px">'+D.rows.slice().reverse().map(function(r){return r.acao.it.concat(r.etf?r.etf.it:[],r.fii.it,r.dt?r.dt.it:[]).map(function(x){return '<li><span><b>'+esc(x.tk)+'</b> <span class="muted">'+fmtDate(x.d)+(x.dt?' (day trade)':'')+', '+num(x.q)+' un., '+brl.format(x.v)+'</span></span><span class="num '+cls(x.g)+'">'+sgn(x.g)+'</span></li>'}).join('')}).join('')+'</ul></details></div>'}
/* conferência manual de day trade: os pares do histórico e o que foi comprado hoje (se vender hoje) */
function irDayTrade(D){var l=D.pares.slice(),hj=today(),tem={};l.forEach(function(p){tem[p.k]=1});
  compute().held.forEach(function(x){var k=x.p.ticker+'|'+hj,c=x.p.market==='BR'?brTipo(x.p.ticker):'';
    if(c&&c!=='td'&&c!=='etfrf'&&!tem[k]&&S.trades.some(function(t){return t.market==='BR'&&t.ticker===x.p.ticker&&t.side==='buy'&&t.date===hj}))l.push({k:k,v:S.dtc?S.dtc[k]:undefined})});
  if(!l.length)return '';
  return '<div class="panel"><h2>Day trade</h2><p class="note">O app não sabe a corretora de cada lançamento. Se compra e venda passaram por instituições diferentes, não é day trade. Se parte foi em uma e parte em outra, o app não separa: confira pela nota.</p>'+l.map(function(p){var a=p.k.split('|');
    return '<label class="small muted" style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:8px"><span>'+esc(a[0])+', '+fmtDate(a[1])+'</span><select data-dtc="'+esc(p.k)+'" style="max-width:220px"><option value="">Não conferido</option><option value="1"'+(p.v===1?' selected':'')+'>Mesma corretora (day trade)</option><option value="0"'+(p.v===0?' selected':'')+'>Corretoras diferentes</option></select></label>'}).join('')+'</div>'}
document.addEventListener('change',function(e){var t=e.target,k=t&&t.getAttribute&&t.getAttribute('data-dtc');if(!k)return;
  S.dtc=Object.assign({},S.dtc||{});if(t.value==='')delete S.dtc[k];else S.dtc[k]=+t.value;S.pend.push({t:'cfg',k:'dtc',v:S.dtc});save();ATLC={k:'',v:null};render();ghSync()});
/* classificação fiscal de cada ativo do Brasil: dá para corrigir quando o app errar */
var IRCLO=0;
function irClasses(){var tks={};S.trades.forEach(function(t){if(t.market==='BR'&&(t.side==='buy'||t.side==='sell')&&brTipo(t.ticker)!=='td')tks[t.ticker]=1});
  var l=Object.keys(tks).sort(),duv=l.filter(function(k){return !brClasse(k).ok});if(!l.length)return '';
  return '<details class="panel" data-ircl="1"'+(IRCLO||duv.length?' open':'')+'><summary>Tipo de cada ativo'+(duv.length?' ⚠ confira '+esc(duv.join(', ')):'')+'</summary>'+l.map(function(k){var c=brClasse(k).c;
    return '<label class="small muted" style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:8px"><span>'+esc(k)+'</span><select data-cls="'+esc(k)+'" style="max-width:220px">'+CLASSES.map(function(o){return '<option value="'+o[0]+'"'+(o[0]===c?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select></label>'}).join('')+'</details>'}
document.addEventListener('toggle',function(e){var d=e.target;if(d&&d.getAttribute&&d.getAttribute('data-ircl'))IRCLO=d.open?1:0},true);
document.addEventListener('change',function(e){var t=e.target,k=t&&t.getAttribute&&t.getAttribute('data-cls');if(!k)return;
  S.classe=Object.assign({},S.classe||{});S.classe[k]=t.value;S.pend.push({t:'cfg',k:'classe',v:S.classe});save();ATLC={k:'',v:null};render();ghSync()});
/* a declaração fica fechada numa linha; escolher o ano (refaz a tela) mantém aberta */
var IRDOP=0;
document.addEventListener('toggle',function(e){var d=e.target;if(d&&d.id==='irdec')IRDOP=d.open?1:0},true);

/* ===== Mais: lista dos ajustes (cada linha abre a seção; "‹ Ajustes" volta) ===== */
var AJT={perfil:'Seu perfil',aparencia:'Aparência',dados:'Dados na nuvem',precos:'Preços automáticos',assistente:'Assistente',sobre:'Sobre o app',uso:'Uso das telas'};
var AJIC={uso:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',perfil:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',aparencia:'<path d="M12 3a9 9 0 100 18c1 0 1.5-.7 1.5-1.5 0-1.2-1-1.5-1-2.5s.8-1.5 2-1.5H17a4 4 0 004-4c0-4.7-4-8.5-9-8.5z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
  dados:'<path d="M7 18h10a4 4 0 00.5-8A6 6 0 006 9.5 4.3 4.3 0 007 18z"/>',precos:'<path d="M20 11a8 8 0 00-14-5L4 8M4 3v5h5M4 13a8 8 0 0014 5l2-2M20 21v-5h-5"/>',
  assistente:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 1.8L21.5 18.5l-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z"/>',sobre:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>'};
function ajSt(k){try{
  if(k==='dados')return !S.keys.gh?['n','desligado']:GH.err?['l','erro']:['g','ok'];
  if(k==='precos'){var e=document.querySelectorAll('#srcinfo .stt.err').length,w=document.querySelectorAll('#srcinfo .stt.warn').length;return e?['l',e+(e>1?' erros':' erro')]:w?['m','usando o salvo']:['g','ok']}
}catch(x){}return null}
function ajSub(k){try{
  if(k==='perfil'){var p=pfOk();return p?pfTipo(p)[0]:'Responder perfil (2 min)'}
  if(k==='aparencia'){var tm=getTema();return 'Tema '+(tm==='branco'?'branco':tm==='preto'?'preto':'azul')}
  if(k==='dados')return !S.keys.gh?'Só neste aparelho':GH.last?'Salvo às '+new Date(GH.last).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'Conectando...';
  if(k==='precos')return 'Fontes de dados e chaves';
  if(k==='assistente')return (S.asfab?'Ligado':'Botão escondido')+' · '+(S.asia==='groq'?'Groq':'Gemini');
  if(k==='sobre')return 'Versão '+VERSAO;
  if(k==='uso'){var U=usoLoad(),n=Object.keys(U.t).length;return n?n+(n>1?' telas contadas':' tela contada'):'Começou a contar agora'}
}catch(x){}return ''}
function ajLista(){var el=$('ajseg');if(!el)return;
  var row=function(k){var s=ajSt(k);return '<button type="button" class="ajr ajk-'+k+'" data-ajv="'+k+'" aria-pressed="'+(AJV===k)+'"><span class="ajic"><svg viewBox="0 0 24 24" aria-hidden="true">'+AJIC[k]+'</svg></span><span class="ihn"><b>'+AJT[k]+'</b><small>'+esc(ajSub(k))+'</small></span>'+(s?'<em class="irp irp-'+s[0]+'">'+s[1]+'</em>':'')+'<span class="ajch" aria-hidden="true">›</span></button>'};
  setHtml(el,'<div class="ajcard">'+row('perfil')+'</div><div class="ajcard ajlist">'+['aparencia','dados','precos','assistente','uso','sobre'].map(row).join('')+'</div>')}
/* barra "‹ Ajustes" (camada do Voltar do Android, voltar.js): aparece só dentro de uma seção, com a aba Mais aberta */
function ajBar(){var b=$('ajbar');if(!b)return;var on=CURT==='mais'&&AJV!=='home';if(on&&$('ajtit'))$('ajtit').textContent=AJT[AJV]||'';if(b.hidden===on)b.hidden=!on}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#ajupd');if(!b)return;var m=$('ajupm');
  if(m)m.textContent='Procurando...';
  fetch('js/nucleo.js?_v='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.text():''}).then(function(t){var v=/var VERSAO='([0-9.]+)'/.exec(t||'');
    if(!v){if(m)m.textContent='Sem conexão. Tente de novo daqui a pouco.';return}
    if(v[1]===VERSAO){if(m)m.textContent='Você já está na versão mais nova.';return}
    if(m)m.textContent='Atualizando para a '+v[1]+'...';try{localStorage.removeItem(LS+'-autoup')}catch(x){}VIS0=Date.now();checkVersao()}).catch(function(){if(m)m.textContent='Sem conexão. Tente de novo daqui a pouco.'})});
