/* Aporte · js/checkup.js — Saúde da carteira (1.140.0): o topo da antiga aba Risco virou um checkup com nota de 0 a 10, plano de ação (até 3 passos),
   4 pilares (Diversificação, Proteção, Plano, Renda) e o que está bom. Regras folgadas, de padrões de mercado; nada de "ponha exatamente X% aqui".
   Usa riskData() (risco.js), pfRisco() (perfil.js), pvItems() (proventos.js) e os dados do robô (MD.d.sect: subsetor/segmento da B3; MD.d.sobre: acionistas da CVM).
   Faz parte do app dividido em vários arquivos (veja a ordem em index.html): todos compartilham as mesmas variáveis e funções. */
/* ETFs (contam como muitas empresas, nunca como "uma empresa pesa muito") */
var CKETF={VT:1,VOO:1,VTI:1,IVV:1,SPY:1,QQQ:1,VXUS:1,VEA:1,VWO:1,BND:1,BNDX:1,SCHD:1,ACWI:1,IEFA:1,IEMG:1,AGG:1,VGK:1,VNQ:1,BOVA11:1,BOVV11:1,IVVB11:1,SMAL11:1,HASH11:1,NASD11:1,WRLD11:1,DIVO11:1,ACWI11:1,SPXI11:1,XINA11:1,GOLD11:1,BBSD11:1,ECOO11:1,PIBB11:1,FIND11:1,MATB11:1,BRAX11:1,EURP11:1,TECK11:1};
function ckEtf(tk){return !!CKETF[tk]}
/* tipo de negócio: o segmento da B3 (ex.: Bancos ≠ Serviços Financeiros Diversos ≠ Seguradoras); sem o dado do robô, um mapa dos mais comuns */
var CKSEG={ITUB4:'Bancos',ITUB3:'Bancos',BBAS3:'Bancos',BBDC4:'Bancos',BBDC3:'Bancos',SANB11:'Bancos',BPAC11:'Bancos',ABCB4:'Bancos',BRSR6:'Bancos',ITSA4:'Bancos',ITSA3:'Bancos',
  BBSE3:'Seguradoras',CXSE3:'Seguradoras',PSSA3:'Seguradoras',IRBR3:'Seguradoras',B3SA3:'Bolsa e serviços financeiros',CIEL3:'Bolsa e serviços financeiros',
  SBSP3:'Saneamento',SAPR11:'Saneamento',CSMG3:'Saneamento',CMIG4:'Energia elétrica',CMIG3:'Energia elétrica',EGIE3:'Energia elétrica',TAEE11:'Energia elétrica',ALUP11:'Energia elétrica',AXIA3:'Energia elétrica',CPFE3:'Energia elétrica',ENGI11:'Energia elétrica',TRPL4:'Energia elétrica',ISAE4:'Energia elétrica',CPLE6:'Energia elétrica',
  PETR4:'Petróleo e gás',PETR3:'Petróleo e gás',PRIO3:'Petróleo e gás',VALE3:'Mineração',WEGE3:'Máquinas e equipamentos'};
function ckSeg(tk,us){if(ckEtf(tk))return null;var s=MD.d&&MD.d.sect&&MD.d.sect[tk];if(s&&s[1])return String(s[1]);if(CKSEG[tk])return CKSEG[tk];if(FIIS[tk])return 'Fundos imobiliários';return us?'Empresa dos EUA ('+tk+')':(rkSect(tk)[0]||'Outros')}
/* controle do governo (acionistas da CVM pelo robô): controlador é União, estado, município, BNDES ou estatal */
var CKGOV=/uni[aã]o federal|governo|estado d[eo]|secretaria|munic[ií]pio|prefeitura|bndes|banco do brasil|caixa econ|petrobras|fazenda|tesouro/i;
function ckGov(tk){try{var o=sobOf(tk);if(!o||!o.ac)return null;var c=o.ac.filter(function(a){return a[3]===1||a[3]===true});if(!c.length)c=o.ac.filter(function(a){return +a[2]>50});
  var g=c.filter(function(a){return CKGOV.test(a[0]||'')});return g.length?String(g[0][0]):null}catch(e){return null}}
/* queda em 3 meses pelo histórico semanal do robô (13 semanas) */
function ckQueda(tk){var h=MD.d&&MD.d.hist&&MD.d.hist[tk];if(!h||!h.w||h.w.length<14)return null;var w=h.w,a=+w[w.length-14][1],q=S.quotes[tk],b=q&&q.price>0?q.price:+w[w.length-1][1];return a>0&&b>0?b/a-1:null}
function ckP(v){return pf.format(v*100)+'%'}
/* monta os itens: [pilar, nível ok|at|al, título, texto, ação {t:texto, go:destino}] */
function ckData(r,P,R){var T=r.tot,I=[],pat=T,add=function(pl,lv,t,x,a){I.push({pl:pl,lv:lv,t:t,x:x,a:a||null})};
  /* — Diversificação — */
  var emp=r.as.filter(function(a){return !ckEtf(a.tk)}).sort(function(a,b){return b.v-a.v}),top=emp[0];
  if(top){var tw=top.v/pat;add('div',tw>0.3?'al':tw>0.2?'at':'ok',tw>0.2?'Uma empresa pesa muito':'Nenhuma empresa pesa demais','A maior é <b>'+esc(top.tk)+'</b>, com <b>'+ckP(tw)+'</b> do patrimônio'+(tw>0.2?'. Se ela cair 30%, a carteira toda cai uns '+pf.format(tw*30)+'%.':'.')+(r.as.some(function(a){return ckEtf(a.tk)})?' ETFs como o '+esc(r.as.filter(function(a){return ckEtf(a.tk)})[0].tk)+' contam como muitas empresas.':''),tw>0.2?{t:'Mande os próximos aportes para outros ativos',go:'metas'}:null)}
  var sg={};emp.forEach(function(a){var s=ckSeg(a.tk,a.us);if(!s)return;sg[s]=sg[s]||{v:0,t:[]};sg[s].v+=a.v;sg[s].t.push(a.tk)});
  var sk=Object.keys(sg).sort(function(a,b){return sg[b].v-sg[a].v});
  if(sk.length){var s0=sk[0],sw=sg[s0].v/pat,lst=sk.slice(0,4).map(function(k){return esc(k.toLowerCase())+' '+ckP(sg[k].v/pat)}).join(' · ');
    add('div',sw>0.4?'al':sw>0.25?'at':'ok',sw>0.25?'Muito num mesmo tipo de negócio':'Negócios bem separados',(sw>0.25?'<b>'+ckP(sw)+'</b> do patrimônio está em <b>'+esc(s0.toLowerCase())+'</b> ('+sg[s0].t.map(esc).join(', ')+'). Uma notícia ruim para esse negócio pega tudo junto.':'Por tipo de negócio (do patrimônio): '+lst+'. Nenhum passa de 25%.'),sw>0.25?{t:'Diversifique com outro tipo de negócio',go:'metas'}:null)}
  var uS=r.usdV/pat;
  add('div',uS<0.1||uS>0.8?'at':'ok',uS<0.1?'Quase nada fora do Brasil':uS>0.8?'Quase tudo fora do Brasil':'Boa divisão entre Brasil e exterior','<b>'+ckP(uS)+'</b> está em dólar.'+(uS<0.1?' Se o Brasil passar por crise, quase tudo sente junto; um pouco no exterior protege.':uS>0.8?' Você fica muito exposto ao dólar: se ele cair, a carteira toda sente.':' Uma parte no exterior protege quando o real se desvaloriza.'),uS<0.1||uS>0.8?{t:'Ajuste com os próximos aportes',go:'metas'}:null);
  var hc=r.cor.filter(function(c){var a=ckSeg(c.a),b=ckSeg(c.b);return c.c>=0.7&&a&&a===b}).sort(function(a,b){return b.c-a.c});
  if(hc.length)add('div','at','Ativos do mesmo negócio que caem juntos',hc.slice(0,2).map(function(c){return '<b>'+esc(c.a)+'</b> e <b>'+esc(c.b)+'</b>'}).join(', ')+' são do mesmo tipo de negócio e costumam cair juntos: protegem pouco um ao outro.',{t:'Ver quem anda junto',go:'cor'});
  else if(r.cor.length)add('div','ok','Seus ativos se compensam','Nenhum par do mesmo negócio anda muito junto.');
  /* — Proteção — */
  var pr=[];try{pr=pfRisco(P,T,uS)}catch(e){}var tol=pr[0];
  if(tol&&/Responda/.test(tol[1]))add('pro','at','Responda seu perfil','Assim o app diz se o risco da carteira combina com você.',{t:'Responder agora (2 min)',go:'perfil'});
  else if(tol)add('pro',tol[0],tol[1],tol[2],tol[0]!=='ok'?{t:'Mais renda fixa ou ativos mais calmos nos próximos aportes',go:'metas'}:null);
  else if(P.dd!=null)add('pro',P.dd<-0.35?'at':'ok','Pior queda: '+ckP(Math.abs(P.dd)),'Com os ativos de hoje, a maior queda dos últimos anos teria sido de <b>'+ckP(Math.abs(P.dd))+'</b>.');
  if(P.vol!=null)add('pro',P.vol>0.25?'at':'ok','Oscilação '+(P.vol<0.1?'baixa':P.vol<0.18?'moderada':'alta'),'A carteira sobe e desce uns <b>'+ckP(P.vol)+' ao ano</b>'+(P.ibVol?', contra '+ckP(P.ibVol)+' do Ibovespa':'')+'.');
  var gv=[],gvv=0;emp.forEach(function(a){if(a.us)return;var g=ckGov(a.tk);if(g){gv.push(a.tk);gvv+=a.v}});
  if(gv.length){var gw=gvv/pat;add('pro',gw>0.25?'at':'ok',gw>0.25?'Muito em empresas do governo':'Pouco em empresas do governo','<b>'+gv.map(esc).join(', ')+'</b> '+(gv.length>1?'têm':'tem')+' o governo como controlador ('+ckP(gw)+' do patrimônio). Mudanças de política e eleições podem mexer nelas.')}
  var qd=emp.map(function(a){return {tk:a.tk,q:ckQueda(a.tk)}}).filter(function(x){return x.q!=null&&x.q<-0.2}).sort(function(a,b){return a.q-b.q});
  qd.slice(0,2).forEach(function(x){add('pro','at','Reveja a tese de '+x.tk,'Caiu <b>'+ckP(Math.abs(x.q))+'</b> em 3 meses. Não é sinal de venda: só confira se o motivo da compra continua valendo.',{t:'Abrir a análise de '+x.tk,go:'stk:'+x.tk})});
  /* — Plano — */
  var cash=R.tot.cash||0,cw=cash/(pat+cash);
  if(cash>0.5)add('pla',cw>0.05?'at':'ok',cw>0.05?'Dinheiro parado':'Quase tudo aplicado',cw>0.05?'<b>'+brl.format(cash)+'</b> ('+ckP(cw)+') está parado na carteira, de vendas e proventos, sem render.':'Só '+brl.format(cash)+' parado.',cw>0.05?{t:'Ver onde aplicar',go:'metas'}:null);
  /* divisão ideal: a mesma do botão Alocação da Carteira (S.plano.t, js/plano-carteira.js), com a folga dela + 5 pontos; sem plano, a antiga das Metas (S.alvos) */
  var A=alvoCls();
  if(A){var F=plFoto(R),tt=F.T,fg=S.plano&&S.plano.t?plFg().t:5,nm={BR:'ações do Brasil',US:'exterior (ETFs)',RF:'renda fixa'},ds=Object.keys(nm).map(function(k){return {k:k,d:(tt?F.t[k].v/tt*100:0)-(+A[k]||0)}});
    var dv=ds.slice().sort(function(a,b){return Math.abs(b.d)-Math.abs(a.d)})[0],lo=ds.slice().sort(function(a,b){return a.d-b.d})[0];
    if(dv&&Math.abs(dv.d)>fg+5)add('pla','at','Longe da sua alocação','<b>'+esc(nm[dv.k])+'</b> está '+pf.format(Math.abs(dv.d))+' pontos '+(dv.d>0?'acima':'abaixo')+' do que você definiu ('+(+A[dv.k]||0)+'%).',{t:'Próximo aporte em '+nm[lo.k],go:'aloc'});
    else add('pla','ok','Perto da sua alocação','Nenhum tipo está mais de '+(fg+5)+' pontos longe do que você definiu.')}
  /* — Renda — */
  try{var d0=new Date(Date.now()-365*864e5).toISOString().slice(0,10),hj=today(),pv={},ps=0;var hd={};r.as.forEach(function(a){hd[a.tk]=1});pvItems().forEach(function(x){if(hd[x.tk]&&x.st==='rec'&&x.pay&&x.pay>=d0&&x.pay<=hj&&isFinite(x.liq)){pv[x.tk]=(pv[x.tk]||0)+x.liq;ps+=x.liq}});
    var pk=Object.keys(pv).sort(function(a,b){return pv[b]-pv[a]});
    if(ps>0&&pk.length){var pw=pv[pk[0]]/ps;add('ren',pw>0.6&&pk.length>1||pw>0.6&&emp.length>1?'at':'ok',pw>0.6?'Renda depende muito de uma empresa':'Renda bem espalhada',pw>0.6?'<b>'+ckP(pw)+'</b> dos proventos dos últimos 12 meses (dos ativos que você tem hoje) veio de <b>'+esc(pk[0])+'</b>. Se ela cortar o pagamento, sua renda cai junto.':'Os proventos dos últimos 12 meses vieram de <b>'+pk.length+'</b> '+(pk.length>1?'ativos':'ativo')+'; o maior pagador ('+esc(pk[0])+') deu '+ckP(pw)+'.')}}catch(e){}
  var pen=I.reduce(function(s,i){return s+(i.lv==='al'?2:i.lv==='at'?0.8:0)},0),nota=Math.max(0,Math.min(10,10-pen));
  return {it:I,nota:nota,vol:P.vol}}
var CKPL=[['div','Diversificação','<circle cx="12" cy="12" r="8"/><path d="M12 4v8l6 5"/>'],['pro','Proteção','<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>'],['pla','Plano','<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8"/>'],['ren','Renda','<circle cx="12" cy="12" r="8"/><path d="M14.5 9.5c-.4-.8-1.3-1.3-2.5-1.3-1.5 0-2.5.8-2.5 1.9 0 2.6 5.2 1.1 5.2 3.8 0 1.1-1.1 1.9-2.7 1.9-1.2 0-2.2-.5-2.7-1.4M12 6.5V8m0 8v1.5"/>']];
function ckHtml(r,P,R){var D=ckData(r,P,R),n=D.nota,cl=n>=8.5?'g':n>=7?'g':n>=5?'m':'l',nm=n>=8.5?'ótima':n>=7?'boa':n>=5?'regular':'precisa de atenção';
  var al=D.it.filter(function(i){return i.lv==='al'}),at=D.it.filter(function(i){return i.lv==='at'}),acs=al.concat(at).filter(function(i){return i.a}).slice(0,3),ok=D.it.filter(function(i){return i.lv==='ok'});
  var vol=D.vol==null?'':'<span class="sdvol sd-'+(D.vol<0.1?'g':D.vol<0.18?'m':'l')+'">oscilação '+(D.vol<0.1?'baixa':D.vol<0.18?'moderada':'alta')+' · '+pf.format(D.vol*100)+'%/ano</span>';
  var act=function(a){return '<button type="button" class="link sdgo" data-sdgo="'+esc(a.go)+'">'+esc(a.t)+' ›</button>'};
  var h='<section class="panel rkhero sdhero sd-'+cl+'"><div class="sdtop"><div><span class="lbl">Nota da carteira '+bal('Um checkup feito pelo app: começa em 10 e perde pontos a cada alerta (vermelho) ou ponto de atenção (amarelo) em diversificação, proteção, plano e renda. Usa padrões de mercado folgados, não regras rígidas. Não é recomendação de investimento.')+'</span>'+
    '<b class="sdn num">'+num(n,1)+' <small>/ 10 · '+nm+'</small></b></div>'+vol+'</div><div class="sdbar"><i style="width:'+(n*10).toFixed(0)+'%"></i></div>'+
    '<p class="sdmsg">'+(!al.length&&!at.length?'Sua carteira está ótima. Continue assim: aportando com regularidade e sem pressa.':n>=8.5?'Sua carteira está ótima. Só '+(al.length+at.length>1?(al.length+at.length)+' pontos':'1 ponto')+' para olhar abaixo.':al.length?'Tem <b>'+al.length+(al.length>1?' alertas':' alerta')+'</b>'+(at.length?' e '+at.length+' '+(at.length>1?'pontos':'ponto')+' de atenção':'')+'. Veja o plano abaixo.':'Sua carteira está bem montada. '+(at.length>1?'Faltam <b>'+at.length+' ajustes</b>':'Falta <b>1 ajuste</b>')+' para ficar ótima.')+'</p></section>';
  if(acs.length)h+='<div class="panel sdplan"><h2 class="ih2"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/></svg>Plano de ação</h2>'+acs.map(function(i,k){return '<div class="sdst"><span class="sdk">'+(k+1)+'</span><div><b>'+esc(i.t)+'</b><p>'+i.x+'</p>'+act(i.a)+'</div></div>'}).join('')+'</div>';
  var lv=function(pl){var l=D.it.filter(function(i){return i.pl===pl});return !l.length?null:l.some(function(i){return i.lv==='al'})?'al':l.some(function(i){return i.lv==='at'})?'at':'ok'};
  h+='<div class="iat sd4">'+CKPL.map(function(p){var l=lv(p[0]);if(!l)return '';return '<button type="button" class="iti sdp sdl-'+l+'" data-rkj="sd-'+p[0]+'"><svg class="atic" viewBox="0 0 24 24" aria-hidden="true">'+p[2]+'</svg><span class="atn">'+p[1]+'</span><span class="atvv"><b>'+(l==='ok'?'Boa':l==='at'?'Ajustar':'Cuidado')+'</b></span></button>'}).join('')+'</div>';
  h+='<div id="rk-diag">'+CKPL.map(function(p){var l=D.it.filter(function(i){return i.pl===p[0]});if(!l.length)return '';
    return '<div class="panel" id="sd-'+p[0]+'"><h2 class="ih2"><svg viewBox="0 0 24 24" aria-hidden="true">'+p[2]+'</svg>'+p[1]+'</h2><ul class="rkl">'+l.map(function(i){return '<li>'+rkLvl(i.lv)+'<div><b>'+esc(i.t)+'</b><p>'+i.x+'</p>'+(i.a&&i.lv!=='ok'?act(i.a):'')+'</div></li>'}).join('')+'</ul></div>'}).join('')+
    (ok.length?'<div class="panel sdok"><h2 class="ih2"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11v9H4v-9zM7 11l4-7c1.5 0 2.5 1 2.2 2.6L12.6 10H19a2 2 0 012 2.3l-1.2 6A2 2 0 0117.8 20H7"/></svg>Está bom, continue assim</h2><p class="sdokl">'+ok.map(function(i){return esc(i.t)}).join(' · ')+'</p></div>':'')+'</div>';
  return h}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-sdgo]');if(!b)return;var g=b.getAttribute('data-sdgo');
  if(g==='perfil'){try{pfOpen()}catch(x){var q=document.querySelector('[data-pf="open"]');if(q)q.click()}return}
  if(g==='cor'){var c=$('rk-cor');if(c){c.open=true;c.scrollIntoView({behavior:'smooth',block:'start'})}return}
  if(g.indexOf('stk:')===0){stkOpen(g.slice(4));return}
  if(g==='aloc'){try{vlHash('ativos')}catch(x){}CARV='pos';showTab('ativos');setTimeout(function(){var q=document.querySelector('[data-aloc]');if(q)q.click()},80);return}
  if(g==='metas'){try{vlHash('resumo')}catch(x){}showTab('resumo');setTimeout(function(){var m=$('metasbox');if(m)m.scrollIntoView({behavior:'smooth',block:'start'})},60)}});
