/* Aporte · js/lucro-painel.js — Carteira › Lucro como painel de dados com 5 abas (1.143.0): Resumo, Origem, Por ativo, No tempo e Vender hoje.
   As contas são as de sempre: perfHtml (carteira.js) monta os blocos e guarda em PERFP/PERFW; aqui só se organiza e se acrescenta
   "Por ativo" (quanto cada ativo já deu: valor de hoje + vendas + proventos − compras) e "No tempo" (pdDias de inicio-dia.js, mês a mês).
   Troca de aba tocando em cima ou arrastando de lado. Faz parte do app dividido em vários arquivos (veja a ordem em index.html). */
var LUV='res',LUVA=null;try{var lv0=localStorage.getItem(LS+'-luv');if(/^(res|ori|atv|tmp|ven)$/.test(lv0||''))LUV=lv0}catch(e){}
var LUT=[['res','Resumo','<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="5" rx="2"/><rect x="13" y="10" width="8" height="11" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/>'],
  ['ori','Origem','<circle cx="12" cy="12" r="9"/><path d="M12 3v9l7 5"/>'],['atv','Por ativo','<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>'],
  ['tmp','No tempo','<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 15v3M12 13v5M16 16v2"/>'],['ven','Vender hoje','<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9h.01M18 15h.01"/>']];
var LUIC={inf:'<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-6 1 1 2 2 2 4 1-2 1-5 1-8z"/>',rea:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',luc:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',rit:'<path d="M4 20c4-1 6-3 7-7l7-7 2 2-7 7c-4 1-6 3-7 7z"/><path d="M14 6l4 4"/>',
  col:'<path d="M19 10c0-3-3-5-7-5S5 7 5 10c0 2 1 3 2 4v3h3v-2h4v2h3v-3c1-1 2-2 2-4z"/><path d="M15 9h.01"/>',val:'<path d="M3 7h15a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H3z"/><path d="M3 7l12-4v4M17 14h.01"/>',
  mes:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',ano:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h2M12 14h2M16 14h.01M8 17h2"/>',
  hoj:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',bol:'<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  pre:'<path d="M4 19l5-6 4 3 7-9"/><path d="M15 7h5v5"/>',dol:'<path d="M12 3v18M16 7c-1-1.5-2.5-2-4-2-2.2 0-4 1.2-4 3s1.8 2.6 4 3 4 1.2 4 3-1.8 3-4 3c-1.8 0-3.3-.7-4.2-2"/>',rf:'<path d="M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
  ven:'<path d="M4 7h13M13 3l4 4-4 4M20 17H7M11 13l-4 4 4 4"/>',pro:'<circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .9-3 2.2 0 3 6 1.5 6 4.3 0 1.3-1.3 2.2-3 2.2-1.5 0-2.6-.6-3.1-1.6M12 6v2m0 8v2"/>',tax:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>'};
/* 1.153.2: ⓘ em cada quadrinho do Resumo do Lucro (toque no ⓘ não abre o gráfico: o balão para o clique) */
var LUEX={luc:'Tudo o que a carteira ganhou desde a 1ª compra: o que ela vale hoje mais o que já entrou no seu bolso (vendas e proventos), menos o que você colocou. É a soma de "O que você tem hoje rendeu" com "Já no seu bolso". A % é sobre o que você colocou. Toque no quadrinho para ver o gráfico.',
  rit:'Quanto a carteira renderia em 1 ano inteiro no ritmo atual, levando em conta a data de cada compra e venda (XIRR). Com menos de 1 ano de carteira, esse número exagera: olhe mais o lucro sobre o que você colocou.',
  col:'Dinheiro que saiu do seu bolso para a carteira: compras e aplicações, menos o que você tirou. Compra feita com saldo parado (dinheiro de vendas e proventos) não conta de novo.',
  val:'Quanto vale tudo agora: ações, exterior em reais (dólar de hoje) e renda fixa já sem IR, mais o saldo parado, se houver. Toque no quadrinho para ver o gráfico do patrimônio.',
  mes:'Quanto a carteira ganhou ou perdeu neste mês: preço, dólar, proventos e renda fixa. Aportes não contam como lucro. A % é sobre o valor médio da carteira no mês.',
  ano:'Quanto a carteira ganhou ou perdeu neste ano, somando os meses: preço, dólar, proventos e renda fixa, sem aportes. Se a 1ª compra foi neste ano, fica igual ao lucro total.',
  hoj:'Lucro que ainda não virou dinheiro: o valor de hoje do que você ainda tem menos o que pagou (no exterior, com o dólar da compra). Só fica no seu bolso se vender. A % é sobre o que você pagou.',
  inf:'Quanto a inflação (IPCA, do Banco Central) tirou do poder de compra do dinheiro que você colocou, de cada data de entrada até o último mês divulgado. A % é o IPCA desde a sua 1ª compra.',
  rea:'O seu ganho de verdade: o lucro total menos o que a inflação comeu. Positivo quer dizer que a carteira rendeu mais que a inflação e o seu dinheiro compra mais coisas do que antes.',
  bol:'Lucro que já virou dinheiro: resultado das vendas (preço de venda menos o preço médio), proventos recebidos e rendimento resgatado da renda fixa, menos as taxas.'};
function luTile(k,cor,tit,v,sub,go,ex){return '<div class="lut" style="--k:'+cor+'"'+(go?' data-hero="'+go+'" role="button" tabindex="0"':'')+'><span class="lut-t"><svg viewBox="0 0 24 24" aria-hidden="true">'+LUIC[k]+'</svg>'+tit+(ex||LUEX[k]?bal(ex||LUEX[k],null,'Explicação de '+tit):'')+'</span><b class="num pv">'+v+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div>'}
/* 1.173.0: uma linha do Resumo: rótulo com ⓘ, frase curta embaixo e o valor à direita (cor só em lucro/prejuízo: cl = 'g'/'l'/'z' de cls). forte = linha de total */
function luRow(k,rot,sub,v,cl,go,forte,extra,ex){return '<div class="lur'+(forte?' tot':'')+'" data-k="'+k+'"'+(go?' data-hero="'+go+'" role="button" tabindex="0"':'')+'><span class="lurt"><span>'+rot+(ex||LUEX[k]?bal(ex||LUEX[k],null,'Explicação de '+rot.replace(/^[−=] /,'')):'')+'</span>'+(sub?'<small>'+sub+'</small>':'')+(extra||'')+'</span><b class="num pv '+(cl||'')+'">'+v+'</b></div>'}
function luBox(tit,inner){return '<div class="panel lubox"><h2>'+tit+'</h2>'+inner+'</div>'}
/* mês a mês, de inicio-dia.js (sem aportes) */
function luMeses(){try{var R=pdDias(pdIni('max')),m={},o=[];R.dias.forEach(function(x){var k=x.d.slice(0,7),v=x.pr+x.fx+x.dv+x.rf,e=m[k];if(!e){e=m[k]={k:k,v:0,b:0,n:0};o.push(e)}e.v+=v;if(x.base>0){e.b+=x.base;e.n++}});return o}catch(e){return []}}
/* por ativo: quanto cada um já deu, em reais (o VT com o dólar de cada operação) */
function luAtivos(R){var o={},T=R.tot;S.trades.forEach(function(t){if(!t.ticker||t.market==='RF')return;var F=t.market==='US'?(t.fx||T.fxNow||1):1,a=o[t.ticker]||(o[t.ticker]={tk:t.ticker,us:t.market==='US',c:0,s:0,d:0,v:0});
    if(t.side==='buy')a.c+=t.qty*ePx(t)*F;else if(t.side==='sell')a.s+=t.qty*ePx(t)*F;else if(t.side==='div')a.d+=t.price*F});
  R.held.forEach(function(x){var a=o[x.p.ticker];if(a)a.v=x.v});
  var l=Object.keys(o).map(function(k){var a=o[k];a.g=a.v+a.s+a.d-a.c;a.tem=a.v>0.005;return a}).filter(function(a){return a.c>0.005||a.d>0.005});
  var rf=(T.rfU||0)+(T.rfR||0);if(Math.abs(rf)>0.005||(R.rfs||[]).length)l.push({tk:'Renda fixa',rf:1,g:rf,tem:(R.rfs||[]).some(function(c){return !c.rs})});
  return l.sort(function(a,b){return b.g-a.g})}
/* 1.179.0: "Como esse valor foi calculado" sob Ainda no papel: cada ativo que você ainda tem, linha por linha */
var LUOP={};document.addEventListener('toggle',function(e){var d=e.target;if(d&&d.getAttribute&&d.getAttribute('data-luk'))LUOP[d.getAttribute('data-luk')]=d.open},true);
function luPapel(R,T){var H=R.held.slice().sort(function(a,b){return a.gain-b.gain}),L=function(t,v,c){return '<div class="lurp"><span class="lurt"><span>'+t+'</span></span><b class="num '+(c||'')+'">'+v+'</b></div>'},h='<p class="muted">Entram só os ativos que você ainda tem. O que você já vendeu está em “Já no seu bolso”.</p>';
  H.forEach(function(x){var us=x.p.market==='US',d=x.v-x.p.cB;
    h+='<div class="lubox2"><h3>'+esc(x.p.ticker)+(us?' (exterior)':'')+'</h3>'+L('Você pagou',brl.format(x.p.cB))+L('Vale hoje',brl.format(x.v))+
      (us?L('Preço em dólar','pagou US$ '+x.p.cN.toFixed(2)+', vale US$ '+(x.p.qty*x.P1).toFixed(2))+L('Efeito do preço',sgn(x.a),cls(x.a))+L('Efeito do dólar (R$ '+x.F0.toFixed(2).replace('.',',')+' → R$ '+x.F1.toFixed(2).replace('.',',')+')',sgn(x.f),cls(x.f)):'')+
      L('Diferença',sgn(d),cls(d))+'</div>'});
  if(T.rfC>0.005)h+='<div class="lubox2"><h3>Renda fixa</h3>'+L('Você aplicou',brl.format(T.rfC))+L('Vale hoje (sem IR)',brl.format(T.rfV))+L('Diferença',sgn(T.rfU),cls(T.rfU))+'</div>';
  h+=L('Total “Ainda no papel”',sgn(T.uA+T.uF+T.rfU),cls(T.uA+T.uF+T.rfU));
  if(R.held.some(function(x){return x.p.market==='US'}))h+='<p class="muted">Na aba Início, o exterior aparece só pelo preço em dólar, sem o efeito do dólar. Por isso o número lá é diferente.</p>';
  return '<details class="ludet lupap" data-luk="pap"'+(LUOP.pap?' open':'')+'><summary>Como esse valor foi calculado</summary>'+h+'</details>'}
function lucroHtml(R){var T=R.tot,base=perfHtml(R),P=PERFP||{};if(!P.A)return base;
  var M=luMeses(),hj=today(),mes=M.filter(function(m){return m.k===hj.slice(0,7)})[0],ano=M.filter(function(m){return m.k.slice(0,4)===hj.slice(0,4)}).reduce(function(a,m){return a+m.v},0),pz=T.uA+T.uF+T.rfU,bol=T.rA+T.rF+T.rfR+T.div-T.fees;
  var tabs='<nav class="lutabs" role="tablist" aria-label="Partes do lucro">'+LUT.map(function(t){return '<button type="button" role="tab" data-luv="'+t[0]+'" aria-selected="'+(LUV===t[0])+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+t[2]+'</svg>'+t[1]+'</button>'}).join('')+'</nav>';
  var h='';
  if(LUV==='res'){var det=(P.A.match(/<details>[\s\S]*<\/details>/)||[''])[0],cI=null;try{cI=ipcConta(R)}catch(e){}
    /* 1.173.0: Resumo sem quadrinhos coloridos: um destaque, a conta do lucro e blocos com uma frase em cada número (luRow, luBox). Só o valor de lucro ou prejuízo tem cor */
    var ini=S.trades.map(function(t){return t.date}).filter(Boolean).sort()[0]||'',per=T.days<365?xirrPer(T):null,mx=Math.max(Math.abs(pz),Math.abs(bol))||1,
      bar=function(v){return '<span class="lurbar"><i class="'+(v>=0?'gain':'loss')+'" style="width:'+Math.max(3,Math.abs(v)/mx*100).toFixed(0)+'%"></i></span>'};
    h='<div class="panel luhero2" data-hero="luc" role="button" tabindex="0"><small class="muted">Lucro total desde a 1ª compra'+(ini?' ('+ini.slice(8,10)+'/'+ini.slice(5,7)+'/'+ini.slice(0,4)+')':'')+bal(LUEX.luc,null,'Explicação do lucro total')+'</small>'+
      '<b class="num pv '+cls(T.gain)+'">'+sgn(T.gain)+'</b><p>'+pct(T.simple)+' sobre os '+brl.format(T.contrib)+' que você colocou. Hoje a carteira vale '+brl.format(T.value+T.cash)+'.</p></div>'+
      luBox('Como chegamos nesse número',luRow('val','Quanto vale hoje','ações, exterior em reais e renda fixa já sem IR'+(T.cash>0.5?', mais '+brl.format(T.cash)+' parado':''),brl.format(T.value+T.cash),'','pat')+
        luRow('col','− Quanto você colocou','compras e aplicações, menos o que você tirou',brl.format(T.contrib),'')+luRow('luc','= Lucro total','',sgn(T.gain),cls(T.gain),'',1)+(det?det.replace('<details>','<details class="ludet" data-luk="det"'+(LUOP.det?' open':'')+'>'):''))+
      luBox('De onde veio o lucro',luRow('bol','Já no seu bolso','vendas com lucro, proventos e renda fixa resgatada, menos taxas. Esse dinheiro já é seu.',sgn(bol),cls(bol),'',0,bar(bol))+
        luRow('hoj','Ainda no papel','o que você ainda tem vale '+(pz<0?'menos':'mais')+' do que pagou'+(T.cost>0?' ('+pct(pz/T.cost)+')':'')+'. Só vira dinheiro se vender.',sgn(pz),cls(pz),'',0,bar(pz))+luPapel(R,T)+luRow('luc','Somando os dois','',sgn(T.gain),cls(T.gain),'',1))+
      luBox('No tempo',luRow('mes','Este mês',mes&&mes.n?pct(mes.v/(mes.b/mes.n))+' em '+PDMN[+hj.slice(5,7)-1]+', até hoje. Preço, dólar, proventos e renda fixa; aportes não contam.':'',mes?sgn(mes.v):'—',mes?cls(mes.v):'')+
        luRow('ano','Este ano',hj.slice(0,4)+(M.length&&M[0].k.slice(0,4)===hj.slice(0,4)?', desde a 1ª compra':'')+': a soma do lucro de cada mês.',M.length?sgn(ano):'—',M.length?cls(ano):''))+
      luBox('Ritmo e inflação',(per!=null?luRow('rit','Rendeu no período','em '+T.days+' dias, contando a data de cada compra e venda. Esticado para 1 ano daria '+pct(T.xirr)+', mas com pouco tempo esse número exagera.',pct(per),cls(per),'',0,'','Quanto a carteira rendeu desde a 1ª compra ('+T.days+' dias), levando em conta a data de cada compra e venda (TIR do período). Embaixo, o mesmo ritmo esticado para 1 ano inteiro: com menos de 1 ano de carteira ele exagera.')
          :luRow('rit','Ritmo ao ano','considera a data de cada compra e venda.',T.xirr==null?'—':pct(T.xirr),T.xirr==null?'':cls(T.xirr)))+
        (cI?luRow('inf','A inflação comeu','IPCA de '+pct(cI.infl)+' até '+IPMN[+cI.ate.slice(5,7)-1]+'/'+cI.ate.slice(2,4)+': o que o dinheiro que você colocou perdeu de poder de compra.',cI.perda>0.005?'−'+brl.format(cI.perda):brl.format(Math.abs(cI.perda)),cI.perda>0.005?'loss':'')+
          luRow('rea','Ganho de verdade','lucro total menos a inflação'+(cI.col>0?' ('+pct(cI.real/cI.col)+' sobre o que você colocou)':'')+'. Positivo: seu dinheiro compra mais do que antes.',sgn(cI.real),cls(cI.real),'',1)
         :luRow('inf','Inflação','buscando o IPCA do Banco Central…','—','')))+
      (P.D?'<details class="panel ludet2"><summary><h2>Comparado com o mercado e o CDI</h2></summary>'+P.D.replace(/^<div class="panel">/,'<div>')+'</details>':'')+(P.G||'')+(P.F||'')}
  else if(LUV==='ori'){var IC={'Preço':['pre','var(--loss)','sobe e desce com a bolsa'],'Dólar':['dol','var(--c1)','o que o dólar fez no VT'],'Renda':['rf','var(--c6,var(--gain))','já sem IR'],'Resultado':['ven','var(--c4)','lucro já realizado'],'Proventos':['pro','var(--c2)','dividendos e JCP, líquidos'],'Taxas':['tax','var(--muted)','corretagem e emolumentos']},mx=Math.max.apply(null,PERFW.map(function(w){return Math.abs(w[1])}))||1;
    h='<div class="panel"><h2 class="ih2"><svg viewBox="0 0 24 24" aria-hidden="true">'+LUT[1][2]+'</svg>De onde veio cada real</h2><div class="luori">'+PERFW.slice().sort(function(a,b){return b[1]-a[1]}).map(function(w){var k=IC[w[0].split(' ')[0]]||['luc','var(--muted)',''],hk=w[0].indexOf('Preço das')===0?'val':w[0].indexOf('Dólar')===0?'cam':w[0].indexOf('Resultado')===0?'enc':'';
      return '<div class="luor" style="--k:'+k[1]+'"'+(hk?(hk==='enc'?' data-luenc="1"':' data-hero="'+hk+'"')+' role="button" tabindex="0"':'')+'><span class="luoi"><svg viewBox="0 0 24 24" aria-hidden="true">'+LUIC[k[0]]+'</svg></span><span class="ihn"><b>'+esc(w[0])+(hk?' ›':'')+'</b><small>'+k[2]+'</small></span><b class="num pv '+cls(w[1])+'">'+sgn(w[1])+'</b><span class="trk"><i class="'+(w[1]>=0?'g':'l')+'" style="width:'+Math.max(1.5,Math.abs(w[1])/mx*100).toFixed(1)+'%"></i></span></div>'}).join('')+
      '<div class="luor tot" data-hero="luc" role="button" tabindex="0"><span class="ihn"><b>'+(T.gain>=0?'Lucro':'Prejuízo')+' total ›</b></span><b class="num pv '+cls(T.gain)+'">'+sgn(T.gain)+'</b></div></div></div>'+(typeof vendasPanel==='function'?vendasPanel(R):'')}
  else if(LUV==='atv'){var L=luAtivos(R),mx2=Math.max.apply(null,L.map(function(a){return Math.abs(a.g)}))||1;
    h='<div class="panel"><h2 class="ih2"><svg viewBox="0 0 24 24" aria-hidden="true">'+LUT[2][2]+'</svg>Quanto cada ativo já te deu</h2><p class="note" style="margin:-4px 0 10px">Valor de hoje + o que você recebeu nas vendas + proventos − o que você pagou, em reais. Inclui o que você já vendeu.</p><div class="luatv">'+
      L.map(function(a){return '<div class="lua"'+(a.rf?'':' data-stk="'+esc(a.tk)+'"')+'>'+(a.rf?'<span class="luoi" style="--k:var(--c6,var(--gain))"><svg viewBox="0 0 24 24" aria-hidden="true">'+LUIC.rf+'</svg></span>':tkLogo(a.tk,a.us))+'<span class="ihn"><b>'+
esc(a.tk)+'</b><small>'+(a.rf?'rendimento líquido':a.tem?'você tem':'vendida')+(a.d>0.005?' · proventos '+brl.format(a.d):'')+'</small></span><span class="luag"><b class="num pv '+cls(a.g)+'">'+sgn(a.g)+'</b><span class="trk"><i class="'+(a.g>=0?'g':'l')+
'" style="width:'+Math.max(2,Math.abs(a.g)/mx2*100).toFixed(1)+'%"></i></span></span></div>'}).join('')+'</div></div>'}
  else if(LUV==='tmp'){var U=M.slice(-12),mx3=Math.max.apply(null,U.map(function(m){return Math.abs(m.v)}))||1,ys={};M.forEach(function(m){var y=m.k.slice(0,4);ys[y]=ys[y]||{v:0,b:0,n:0};ys[y].v+=m.v;ys[y].b+=m.b;ys[y].n+=m.n});
    var best=M.reduce(function(a,m){return !a||m.v>a.v?m:a},null),worst=M.reduce(function(a,m){return !a||m.v<a.v?m:a},null),nm=function(k){return PDMN[+k.slice(5,7)-1]+'/'+k.slice(2,4)},up=M.filter(function(m){return m.v>0.005}).length;
    h=!M.length?'<div class="panel"><p class="muted">Ainda não há meses com histórico de preço.</p></div>':'<div class="panel"><h2 class="ih2"><svg viewBox="0 0 24 24" aria-hidden="true">'+LUT[3][2]+'</svg>Lucro de cada mês</h2><div class="lubars">'+U.map(function(m){var hh=Math.max(3,Math.abs(m.v)/mx3*46);return '<div class="lub"><span class="lubv '+(m.v>=0?'g':'l')+'" style="height:'+hh.toFixed(0)+'px;top:'+(m.v>=0?(50-hh).toFixed(0):'50')+'px"></span><small>'+PDMN[+m.k.slice(5,7)-1]+'</small></div>'}).join('')+'</div>'+
      '<div class="lumr">'+U.slice().reverse().map(function(m){return '<div class="pdmr"><span>'+nm(m.k)+(m.k===hj.slice(0,7)?' <small>(até hoje)</small>':'')+'</span><b class="num pv '+cls(m.v)+'">'+sgn(m.v)+(m.n?' · '+pct(m.v/(m.b/m.n)):'')+'</b></div>'}).join('')+'</div></div>'+
      '<div class="panel"><h2 class="ih2"><svg viewBox="0 0 24 24" aria-hidden="true">'+LUIC.ano+'</svg>Cada ano</h2>'+Object.keys(ys).sort().reverse().map(function(y){var e=ys[y];return '<div class="pdmr"><span>'+y+(y===hj.slice(0,4)?' <small>(até hoje)</small>':'')+'</span><b class="num pv '+cls(e.v)+'">'+sgn(e.v)+(e.n?' · '+pct(e.v/(e.b/e.n)):'')+'</b></div>'}).join('')+
      '<div class="lugrid" style="margin-top:12px">'+luTile('luc','var(--gain)','Melhor mês',best?sgn(best.v):'—',best?nm(best.k):'')+luTile('tax','var(--loss)','Pior mês',worst?sgn(worst.v):'—',worst?nm(worst.k):'')+'</div>'+
      '<p class="note">'+up+' de '+M.length+' meses no positivo. Sem aportes: só o que a carteira rendeu (preço, dólar, proventos e renda fixa). A % é sobre o valor médio aplicado no período.</p></div>'}
  else h=P.C||'';
  return tabs+'<div class="lupg">'+h+'</div>'}
function luSet(v,dir){if(v===LUV)return;LUV=v;try{localStorage.setItem(LS+'-luv',v)}catch(e){}renderPerf(compute());var g=document.querySelector('#perftab .lupg');if(g&&dir){g.classList.remove('mksl','mksr');void g.offsetWidth;g.classList.add(dir>0?'mksl':'mksr')}
  var b=document.querySelector('#perftab [data-luv="'+v+'"]');if(b&&b.scrollIntoView)try{b.scrollIntoView({block:'nearest',inline:'center'})}catch(e){}}
document.addEventListener('click',function(e){var t=e.target;if(!t.closest)return;
  var b=t.closest('#perftab [data-luv]');if(b){var i=LUT.map(function(x){return x[0]}).indexOf(b.getAttribute('data-luv')),j=LUT.map(function(x){return x[0]}).indexOf(LUV);luSet(b.getAttribute('data-luv'),i>j?1:-1);return}
  var en=t.closest('#perftab [data-luenc]');if(en){var d=document.querySelector('#perftab details[data-g="enc"]');if(d){d.open=true;try{d.scrollIntoView({behavior:'smooth',block:'start'})}catch(x){}}}});
/* arrastar de lado troca de aba (como no Mercado) */
document.addEventListener('touchstart',function(e){var m=$('perftab');LUVA=null;if(!m||m.hidden||!m.contains(e.target)||e.touches.length!==1)return;
  for(var n=e.target;n&&n!==m;n=n.parentElement){if(n.tagName==='INPUT')return;if(n.scrollWidth>n.clientWidth+4){var ox=getComputedStyle(n).overflowX;if(ox==='auto'||ox==='scroll')return}}
  LUVA={x:e.touches[0].clientX,y:e.touches[0].clientY}},{passive:true});
document.addEventListener('touchend',function(e){if(!LUVA)return;var c=e.changedTouches[0],dx=c.clientX-LUVA.x,dy=c.clientY-LUVA.y;LUVA=null;if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.5)return;
  var ks=LUT.map(function(x){return x[0]}),i=ks.indexOf(LUV)+(dx<0?1:-1);if(i>=0&&i<ks.length)luSet(ks[i],dx<0?1:-1)},{passive:true});
