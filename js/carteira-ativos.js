/* Aporte · js/carteira-ativos.js — continuação de carteira.js (mesmo escopo global): cartões de posição e renda fixa, renderPositions e a tabela de Ativos (atvTable). Separado em 12/2026 para cada arquivo ficar pequeno. */
function rfCard(c,junto){
  var t=c.t,lg=c.liq-t.price,dm=function(d){return d?fmtDate(d).slice(0,5):''};
  return '<div class="pos"><div class="row"><span class="tk">'+esc(t.ticker)+'</span><span class="val num">'+brl.format(c.liq)+'</span></div>'+
    '<div class="row"><span class="det">'+num(t.pct,2)+'% do CDI, aplicado em '+fmtDate(t.date)+' ('+c.days+(c.days===1?' dia':' dias')+')'+(t.venc?', vence em '+fmtDate(t.venc):'')+(t.isento?', isento de IR':'')+(t.semIof?', sem IOF':'')+'</span>'+
    '<span class="num '+cls(lg)+'" style="white-space:nowrap">'+sgn(lg)+' ('+pct(t.price?lg/t.price:0)+')</span></div>'+
    '<ul class="calc small" style="margin-top:6px">'+
    '<li><span>Valor aplicado</span><span class="num">'+brl.format(t.price)+'</span></li>'+
    '<li><span>+ Rendimento bruto <span class="muted">('+c.n+(c.n===1?' dia útil':' dias úteis')+')</span></span><span class="num '+cls(c.gain)+'">'+sgn(c.gain)+'</span></li>'+
    '<li><span>− IOF <span class="muted">('+(c.iofP?c.iofP+'% do rendimento, resgate antes de 30 dias':t.semIof?'o banco não cobra':'zerado após 30 dias')+')</span></span><span class="num">'+brl.format(c.iof)+'</span></li>'+
    '<li><span>− IR <span class="muted">('+(t.isento?'isento':num(c.irP,1)+'% do rendimento')+')</span></span><span class="num">'+brl.format(c.ir)+'</span></li>'+
    '<li class="tot"><span>= Líquido se resgatar hoje</span><span class="num">'+brl.format(c.liq)+'</span></li></ul>'+
    '<div class="det">'+(c.n?'Último rendimento: '+sgn(rfLastLiq(c))+' (dia '+dm(c.last)+(c.est?', estimado'+bal('O Banco Central só publica o CDI do dia na manhã seguinte. Até lá o app credita o rendimento logo depois da meia-noite pela última taxa oficial (o CDI só muda quando o Copom mexe na Selic) e troca pelo valor oficial assim que ele sai. A diferença, quando tem, é de centavos.',
null,'Rendimento estimado')+')':', CDI oficial)')+'.':(CDI.dates.length?'Ainda sem rendimento: o primeiro entra logo depois da meia-noite do próximo dia útil.':'Esperando o CDI do Banco Central para calcular.'))+'</div>'+
    '<p style="margin:8px 0 0"><button class="link" type="button" data-edit="'+esc(t.id)+'">Editar aplicação (% do CDI, sem IOF, isento de IR)</button></p>'+
    (c.n&&!junto?'<details style="margin-top:6px"'+(RFAOK&&RFAOK.id===t.id?' open':'')+'><summary>Acertar pelo saldo do banco</summary><div class="stack" style="margin-top:10px">'+
      '<p class="small muted" style="margin:0">Digite o saldo que o app do banco mostra hoje. O app descobre a taxa de verdade (o % do CDI que bate com esse saldo) e passa a usar ela.</p>'+
      '<label class="small muted">Saldo no banco hoje (R$)<input inputmode="decimal" id="rfa-'+esc(t.id)+'" placeholder="ex.: '+String((Math.round(c.liq*100)/100).toFixed(2)).replace('.',',')+'"></label>'+
      '<button type="button" class="btn" data-rfacerta="'+esc(t.id)+'">Acertar</button><p class="small" id="rfam-'+esc(t.id)+'" style="margin:0">'+(RFAOK&&RFAOK.id===t.id?esc(RFAOK.msg):'')+'</p></div></details>':'')+
    '<details style="margin-top:6px"><summary>Resgatar</summary><div class="stack" style="margin-top:10px">'+
    '<label class="small muted">Data do resgate<input type="date" id="rfd-'+esc(t.id)+'" value="'+today()+'"></label>'+
    '<label class="small muted">Valor que caiu na conta (R$)<input inputmode="decimal" id="rfv-'+esc(t.id)+'" value="'+String(Math.round(c.liq*100)/100).replace('.',',')+'"></label>'+
    '<button class="btn small" type="button" data-rfok="'+esc(t.id)+'">Confirmar resgate</button></div></details></div>';
}
/* 1.181.0: o banco mostra um saldo só por lugar. Com 2 ou mais aplicações abertas no mesmo nome, mostra um total e um só "Acertar pelo saldo"; cada aplicação fica recolhida */
var RFVER={};
function rfKey(n){return String(n).trim().toLowerCase()}
function rfLista(rfo){var g={},ks=[];rfo.forEach(function(c){var k=rfKey(c.t.ticker);if(!g[k]){g[k]=[];ks.push(k)}g[k].push(c)});
  return ks.map(function(k){var l=g[k];if(l.length<2)return rfCard(l[0]);
    var liq=0,ap=0,n=0,id=l[0].t.id;l.forEach(function(c){liq+=CDI.dates.length?c.liq:c.t.price;ap+=c.t.price;n+=c.n});var lg=liq-ap,ok=RFAOK&&RFAOK.g===k;
    return '<div class="pos"><div class="row"><span class="tk">'+esc(l[0].t.ticker)+'</span><span class="val num">'+brl.format(liq)+'</span></div>'+
      '<div class="row"><span class="det">'+l.length+' aplicações · aplicado '+brl.format(ap)+'</span><span class="num '+cls(lg)+'" style="white-space:nowrap">'+sgn(lg)+' ('+pct(ap?lg/ap:0)+')</span></div>'+
      (n?'<div class="stack" style="margin-top:10px"><label class="small muted">Saldo total no banco hoje (R$) '+bal('Digite o saldo que o banco mostra, tudo junto. O app acha uma taxa (% do CDI) única para as aplicações daqui, para o líquido somado bater com esse saldo.')+'<input inputmode="decimal" id="rfg-'+esc(id)+'" placeholder="ex.: '+liq.toFixed(2).replace('.',',')+'"></label>'+
        '<button type="button" class="btn" data-rfgrupo="'+esc(id)+'">Acertar</button><p class="small" id="rfgm-'+esc(id)+'" style="margin:0">'+(ok?esc(RFAOK.msg):'')+'</p></div>':'')+
      '<details data-rfver="'+esc(k)+'" style="margin-top:6px"'+(RFVER[k]?' open':'')+'><summary>Ver cada aplicação (editar, resgatar)</summary>'+l.map(function(c){return rfCard(c,true)}).join('')+'</details></div>'}).join('')}
function renderPositions(R){
  try{var sh=$('alocsh');if(sh&&!sh.hidden&&!PLED&&!(document.activeElement&&sh.contains(document.activeElement)))alocRender()}catch(e){}/* janela da Alocação aberta: acompanha os preços (menos enquanto você edita) */
  var el=$('positions'),rfs=R.rfs||[],rfo=rfs.filter(function(c){return !c.rs}),rfc=rfs.filter(function(c){return c.rs}),T=R.tot;
  if(!R.held.length&&!R.closed.length&&!rfs.length){setHtml(el,'<div class="panel"><p class="muted">Nenhum ativo ainda.</p><button class="btn" data-novo="1" type="button" style="margin-top:10px">Lançar uma compra</button></div>');return}
  var grp=function(title,sub,total,body,res,key){return '<details class="panel gbox" data-g="'+key+'"'+(GOPEN[key]?' open':'')+'><summary><div class="grp"><div><h2>'+title+'</h2>'+(sub?'<span class="det">'+sub+'</span>':'')+'</div><div class="gr">'+(total!=null?'<span class="num gt">'+brl.format(total)+'</span>':'')+(res?'<span class="num small '+cls(res[0])+'">'+sgn(res[0])+(res[1]!=null?' ('+pct(res[1])+')':'')+'</span>':'')+'</div></div></summary><div class="gbody">'+body+'</div></details>'};
  var sum=function(a,f){return a.reduce(function(s,x){return s+f(x)},0)};
  var h='';
  if(R.held.length||rfo.length)h+=atvTable(R);
  try{h+=atAtalhos(R)}catch(e){}/* 1.131.0: atalhos no lugar das sub-abas (Evolução, Lucro, Risco, Câmbio, Extrato, Imposto) */
  RFSH=rfo.length?rfLista(rfo)+(typeof thRF==='function'?thRF():'')+
    '<details><summary>Como a renda fixa é calculada</summary><div class="small" style="margin-top:10px;display:flex;flex-direction:column;gap:8px">'+
    '<p><b>Rendimento:</b> todo dia útil o CDI do dia (taxa do Banco Central) é aplicado sobre o seu saldo, multiplicado pelo seu % do CDI. Por exemplo, CDI de 0,055% ao dia × 110% dá 0,0605% naquele dia. O banco credita de madrugada o rendimento do dia anterior, e o app também: logo depois da meia-noite ele credita pela última taxa oficial (estimado) e troca pelo CDI oficial quando o Banco Central publica, de manhã.</p>'+
    '<p><b>IOF:</b> só se resgatar antes de 30 dias. Começa em 96% do rendimento no 1º dia e cai até zerar no 30º. Se o banco não cobra IOF, marque "Sem IOF" ao lançar (ou editar) a aplicação.</p>'+
    '<p><b>IR:</b> sobre o rendimento, pela tabela regressiva: 22,5% até 180 dias, 20% até 360, 17,5% até 720 e 15% depois. LCI e LCA são isentas.</p>'+
    '<p><b>Líquido:</b> aplicado + rendimento − IOF − IR. É o que cai na conta se resgatar hoje. Pode diferir alguns centavos do banco por arredondamento do CDI.</p>'+
    (CDI.err?'<p class="msg err">'+esc(CDI.err)+'</p>':'')+'</div></details>':'';/* a renda fixa detalhada (editar, acertar pelo saldo, resgatar) abre na janela #rfsh ao tocar no nome */
  try{var rb=$('rfbd'),ae=document.activeElement;if(rb&&!$('rfsh').hidden&&!(ae&&rb.contains(ae)&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)))setHtml(rb,RFSH)}catch(e){}
  setHtml(el,h);
}

/* tabela de ativos (estilo Investidor10): logo, quantidade, variação total e do dia; toque no % mostra o valor, toque na linha abre a análise */
/* 1.183.5: rendimento do último dia já sem IOF e IR, como o banco mostra e como o Início conta */
function rfLastLiq(c){return c.lastGain*(c.gain>0?(c.liq-c.t.price)/c.gain:1)}
var RFSH='';function rfHoje(c){return c&&c.n?(rfDiaUtil()&&c.last===rfUltUtil()?rfLastLiq(c):0):null}
var ATF='all',ASRT={k:'v',d:-1},CXALL=false,ATBRL=false,ATG={};try{ATG=JSON.parse(localStorage.getItem(LS+'-atg')||'{}')||{}}catch(e){}
var ATN={BR:'Ações',US:'Exterior',RF:'Renda fixa'},ATI={BR:'<svg viewBox="0 0 24 24"><path d="M3 21h18M5 21V10m14 11V10M9 21v-7m6 7v-7M3 10l9-6 9 6z"/></svg>',US:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',RF:'<svg viewBox="0 0 24 24"><path d="M5 11a7 6 0 0 1 13-2l2-1v4l-1 1v3h-3v2h-3v-2H9v2H6v-3a6 6 0 0 1-1-4z"/><circle cx="15" cy="10" r=".6"/></svg>'};
var ATSV={mais:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>',alvo:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.3"/></svg>'};
/* valor da tabela sempre com centavos (1.154.0) */
function atVal(v,F){return F.format(v)}
function pf0(v){return (Math.round(v)).toLocaleString('pt-BR')}
function tkLogo(tk,us,rf){var ini=esc(tk.slice(0,2));if(rf)return '<span class="tlg tlrf">'+ATI.RF+'</span>';return '<span class="tlg"><span>'+ini+'</span><img alt="" loading="lazy" src="'+(us?'https://financialmodelingprep.com/image-stock/'+encodeURIComponent(tk)+'.png':'https://icons.brapi.dev/icons/'+encodeURIComponent(tk)+'.svg')+'"></span>'}
function vpill(p,txt){if(p==null||!isFinite(p))return '<span class="vpl n">—</span>';var z=Math.abs(p*100)<0.005;return bal(txt,'<span class="vpl '+(z?'n':p>0?'g':'l')+'">'+(z?'':p>0?'+':'−')+pf.format(Math.abs(p*100))+'%'+(z?'':' <i>'+(p>0?'▲':'▼')+'</i>')+'</span>')}
function sgU(n){return (n>0.005?'+':n<-0.005?'−':'')+usd.format(Math.abs(n))}
function atvTable(R){
  /* 1.131.0 (nova Carteira): uma tabela com os grupos Ações · Exterior · Renda fixa (faixa de cada grupo abre/fecha com um toque),
     filtros Todos/Ações/Exterior/Renda fixa, colunas Ativo | Total | Hoje | Valor visíveis e, arrastando, Quant. | Ganho R$ | Preço médio | Preço atual */
  var T=R.tot,fx=T.fxNow||1,dl=dayLbl(),rows=R.held.map(function(x){var us=x.p.market==='US',F=us?fx:1,pm=x.p.cN/x.p.qty,q=S.quotes[x.p.ticker];
    var tg=(x.P1-pm)*x.p.qty*F,dd=q&&q.prev&&q.src==='auto'?(dzero(us,q.at)?0:(q.price-q.prev)*x.p.qty*F):null;
    return {x:x,c:us?'US':'BR',tk:x.p.ticker,us:us,q:x.p.qty,v:x.p.qty*x.P1*F,vU:us?x.p.qty*x.P1:null,pm:pm,px:x.P1,t:pm?x.P1/pm-1:null,tg:tg,tgU:us?(x.P1-pm)*x.p.qty:null,dgU:us&&dd!=null?(dzero(us,q.at)?0:(q.price-q.prev)*x.p.qty):null,d:dd!=null?(dzero(us,q.at)?0:q.price/q.prev-1):null,dg:dd,prev:q&&q.prev,sq:!x.hasQuote}});
  (R.rfs||[]).filter(function(c){return !c.rs}).forEach(function(c){var liq=CDI.dates.length?c.liq:c.t.price,ap=c.t.price,dg=null;try{dg=rfHoje(c)}catch(e){}
    rows.push({rf:c,c:'RF',tk:c.t.ticker,q:null,v:liq,pm:ap,px:null,t:ap?liq/ap-1:null,tg:liq-ap,d:dg!=null&&liq?dg/(liq-dg):null,dg:dg,n:1})});
  /* 1.180.0: aplicações do mesmo lugar (mesmo nome, sem ligar para maiúscula) viram UMA linha na tabela, como o banco mostra: valor, ganho e rendimento do dia somados.
     Cada aplicação continua separada por dentro (data, taxa, IR e IOF próprios, na janela da renda fixa); só a exibição junta. */
  var gj={},rows2=[];rows.forEach(function(r){if(r.c!=='RF'){rows2.push(r);return}var k=String(r.tk).trim().toLowerCase(),g=gj[k];
    if(!g){gj[k]=r;rows2.push(r);return}
    g.v+=r.v;g.pm+=r.pm;g.tg+=r.tg;g.n+=1;if(r.dg!=null)g.dg=(g.dg||0)+r.dg});
  rows=rows2;rows.forEach(function(r){if(r.c==='RF'&&r.n>1){r.t=r.pm?r.v/r.pm-1:null;r.d=r.dg!=null&&r.v?r.dg/(r.v-r.dg):null}});
  var has={BR:0,US:0,RF:0};rows.forEach(function(r){has[r.c]++});if(ATF!=='all'&&!has[ATF])ATF='all';
  var tot=rows.reduce(function(s,r){return s+r.v},0),nc=(has.BR?1:0)+(has.US?1:0)+(has.RF?1:0);
  var hd=function(k,l,cl){return '<button type="button" class="ath'+(cl?' '+cl:'')+'" data-asrt="'+k+'">'+l+' <i>'+(ASRT.k===k?(ASRT.d<0?'↓':'↑'):'⇅')+'</i></button>'};
  var srt=function(a,b){var k=ASRT.k,A=k==='n'?a.tk:a[k],B=k==='n'?b.tk:b[k];if(A==null)return 1;if(B==null)return -1;return (A<B?-1:A>B?1:0)*ASRT.d};
  var ib=bal('Arraste a tabela para o lado para ver quantidade, ganho em reais, preço médio e preço atual. Toque no % para ver em reais, no nome para abrir a análise e na faixa de cada grupo para abrir ou fechar. O VT aparece em dólar: toque no valor para ver em reais.');
  var h='<div class="panel atv"><div class="athd2">'+(nc>1?'<div class="chips atf">'+[['all','Todos'],['BR','Ações'],['US','Exterior'],['RF','Renda fixa']].filter(function(f){return f[0]==='all'||has[f[0]]}).map(function(f){return '<button type="button" data-atf="'+f[0]+'" aria-pressed="'+(ATF===f[0])+'">'+f[1]+'</button>'}).join('')+'</div>':'<h2 class="atti">Ativos</h2>')+ib+'</div>'+
    '<div class="atsc"><div class="atr ahd">'+hd('n','Ativo','a1')+hd('t','Total')+hd('d',dl.t==='hoje'?'Hoje':'Dia')+hd('v','Valor')+hd('q','Quant.')+hd('tg','Ganho R$')+hd('pm','Preço médio')+hd('px','Preço atual')+'</div>';
  ['BR','US','RF'].forEach(function(c){if(!has[c]||(ATF!=='all'&&ATF!==c))return;var g=rows.filter(function(r){return r.c===c}).sort(srt),gv=g.reduce(function(s,r){return s+r.v},0),gu=g.reduce(function(s,r){return s+(r.vU||0)},0),fe=!!ATG[c];
    h+='<div class="atr agp ag'+c+'"><button type="button" class="agl" data-atg="'+c+'" aria-expanded="'+!fe+'"><i class="agi" aria-hidden="true">'+ATI[c]+'</i><b>'+ATN[c]+'</b> · '+pf0(tot?gv/tot*100:0)+'% · <b class="num">'+(c==='US'&&!ATBRL?usd.format(gu):brl.format(gv))+'</b><i class="agc" aria-hidden="true"></i></button></div>';
    if(fe)return;
    g.forEach(function(r){var F=r.us?usd:brl,qt=r.rf?(r.n>1?r.n+' aplicações':'1 aplicação'):num(r.q,r.us?4:0),qs=r.rf?(r.n>1?r.n+' aplic.':'1 aplic.'):num(r.q,r.us?2:0);
      var nm=r.rf?'<button type="button" class="a1" data-rfsh="1" aria-label="Ver a aplicação '+esc(r.tk)+'"><span class="an"><b>'+esc(r.tk)+'</b></span></button>':'<button type="button" class="a1" data-stk="'+esc(r.tk)+'" aria-label="Abrir análise de '+esc(r.tk)+'">'+tkLogo(r.tk,r.us)+'<span class="an"><b>'+esc(r.tk)+'</b></span></button>';
      var val=r.us&&!ATBRL&&isFinite(r.vU)?'<button type="button" class="av avb" data-atbrl="1" aria-label="Ver em reais">'+atVal(r.vU,usd)+'</button>':r.us?'<button type="button" class="av avb" data-atbrl="1" aria-label="Ver em dólar">'+atVal(r.v,brl)+'</button>':'<span class="av">'+atVal(r.v,brl)+'</span>';
      /* 1.158.10: sem cotação o app usa o preço médio (lucro zero); marca discreta embaixo do valor, com o mesmo aviso do Início */
      if(r.sq)val='<span class="avw">'+val+bal('Sem preço atual para '+r.tk+'. Usei o preço médio até a cotação chegar, então o ganho aparece zerado.','<small class="avsq">sem cotação</small>')+'</span>';
      h+='<div class="atr'+(r.rf?' arf':'')+'">'+nm+
        vpill(r.t,r.tk+': '+sgn(r.tg)+(r.rf?' de rendimento líquido desde a aplicação (aplicado '+brl.format(r.pm)+')':' desde a compra ('+qt+(r.us?' cotas':' ações')+', preço médio '+F.format(r.pm)+', agora '+F.format(r.px)+(r.us?'; em reais pelo dólar de hoje, sem câmbio. Em dólar: '+sgU(r.tgU):'')+')')+'.')+
        vpill(r.d,r.tk+(r.rf?' rendeu no último dia útil':dl.t==='hoje'?' hoje':' no último pregão ('+dl.d+')')+': '+(r.dg!=null?sgn(r.dg)+(r.us&&r.dgU!=null?' · em dólar '+sgU(r.dgU):'')+(r.rf?'':' (de '+F.format(r.prev)+' para '+F.format(r.px)+')'):'sem dado')+'.')+
        val+'<span class="aq">'+qs+'</span>'+
        '<span class="av '+cls(r.tg)+'">'+sgn(r.tg)+(r.us?'<small class="avu">'+sgU(r.tgU)+'</small>':'')+'</span><span class="av">'+F.format(r.pm)+'</span><span class="av">'+(r.rf?'—':F.format(r.px))+'</span></div>'})});
  h+='</div><div class="atacts"><button type="button" class="ata1" data-novo="1">'+ATSV.mais+'Novo lançamento</button>'+(typeof alocBtn==='function'?alocBtn(R,1):'')+'</div></div>';
  return h;
}
