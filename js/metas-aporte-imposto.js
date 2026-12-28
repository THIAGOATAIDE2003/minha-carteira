/* Aporte · js/metas-aporte-imposto.js — imposto de renda, aporte, metas de patrimônio e relatório de IR.
   Faz parte do app dividido em vários arquivos (veja a ordem em index.html): todos compartilham as mesmas variáveis e funções. */
/* imposto de renda: ações e FIIs no Brasil (swing trade), proventos e bens para a declaração */
var IRY=null;
/* extra: vendas de mentira (a simulação "se vendesse tudo" usa a mesma conta desta aba). Tesouro e ETF de renda fixa têm IR retido na fonte e ficam fora do DARF */
function irData(extra){
  var ts=S.trades.concat(extra||[]).filter(function(t){if(t.market!=='BR'||(t.side!=='buy'&&t.side!=='sell'))return false;var c=brTipo(t.ticker);return c!=='td'&&c!=='etfrf'}).sort(trOrd);/* mesma ordem do computeRaw (1.158.9) */
  var pos={},mo={},warn=[],pares=[],dia={};
  /* day trade: mesmo ativo, mesmo dia E mesma instituição. O lançamento não guarda a corretora: só vale quando você confirma (S.dtc['TICKER|data']=1); aí a quantidade casada não mexe no preço médio de antes */
  ts.forEach(function(t){var d=dia[t.ticker+'|'+t.date]||(dia[t.ticker+'|'+t.date]={bq:0,bc:0,sq:0});if(t.side==='buy'){d.bq+=t.qty;d.bc+=t.qty*ePx(t)}else d.sq+=t.qty});
  var mes=function(m){return mo[m]||(mo[m]={m:m,acao:{v:0,g:0,it:[]},etf:{v:0,g:0,it:[]},fii:{v:0,g:0,it:[]},dt:{v:0,g:0,it:[]},vDtAcao:0})};
  ts.forEach(function(t){
    var p=pos[t.ticker]||(pos[t.ticker]={q:0,c:0}),d=dia[t.ticker+'|'+t.date],dt=S.dtc&&S.dtc[t.ticker+'|'+t.date]===1?Math.min(d.bq,d.sq):0;
    if(t.side==='buy'){var qb=t.qty*(1-(d.bq?dt/d.bq:0));p.q+=qb;p.c+=qb*ePx(t);return}
    var m=t.date.slice(0,7),c=brTipo(t.ticker),k=c==='bdr'?'etf':c,qd=d.sq?t.qty*dt/d.sq:0;
    if(qd>1e-9){var gd=qd*(ePx(t)-d.bc/d.bq),r0=mes(m),bk=k==='fii'?'fii':'dt';r0[bk].v+=qd*t.price;r0[bk].g+=gd;r0[bk].it.push({tk:t.ticker,d:t.date,q:qd,v:qd*t.price,g:gd,dt:1});if(k==='acao')r0.vDtAcao+=qd*t.price}
    var q=Math.min(t.qty-qd,p.q);if(q<=1e-9)return;var avg=p.c/p.q,g=q*(ePx(t)-avg);
    var r=mes(m);r[k].v+=q*t.price;r[k].g+=g;r[k].it.push({tk:t.ticker,d:t.date,q:q,v:q*t.price,g:g});
    p.c-=avg*q;p.q-=q;if(p.q<1e-9){p.q=0;p.c=0}
  });
  Object.keys(dia).forEach(function(k){if(!dia[k].bq||!dia[k].sq)return;var v=S.dtc?S.dtc[k]:undefined;pares.push({k:k,v:v});if(v!==1&&v!==0)warn.push(k.split('|')[0]+' em '+fmtDate(k.split('|')[1]))});
  /* 1.158.12: ações (15%, isentas até R$ 20 mil de vendas de ações no mês) e ETFs (15%, sem isenção) dividem o mesmo prejuízo guardado (pa); FII (20%) só com FII (pf).
     IRRF "dedo-duro" de 0,005% sobre as vendas tributáveis do mês é descontado do imposto (o que sobrar desconta nos meses seguintes do mesmo ano).
     DARF abaixo de R$ 10,00 não é pago: acumula para o mês seguinte até chegar a R$ 10,00 (r.imp = o que pagar no mês; r.impMes = imposto do mês; r.acum = o que ficou para o próximo).
     Vencimento: último dia útil do mês seguinte, pulando fim de semana e feriados (b3Hol). */
  var pa=0,pf=0,pdt=0,irrfS=0,acum=0,ano='',rows=Object.keys(mo).sort().map(function(m){
    var r=mo[m],a=r.acao,e=r.etf,f=r.fii;if(m.slice(0,4)!==ano){ano=m.slice(0,4);irrfS=0}
    r.lim=a.v+r.vDtAcao;r.isento=r.lim<=20000;/* o limite conta todas as vendas de ações no mês, inclusive as de day trade (leitura conservadora) */
    var g15=(r.isento?Math.min(0,a.g):a.g)+e.g,b=g15-pa;if(b>0){r.baseA=b;pa=0}else{r.baseA=0;pa=-b}
    var bf=f.g-pf;if(f.v>0||f.g){if(bf>0){r.baseF=bf;pf=0}else{r.baseF=0;pf=-bf}}else r.baseF=0;
    var bd=r.dt.g-pdt;if(bd>0){r.baseD=bd;pdt=0}else{r.baseD=0;pdt=-bd}
    r.vTrib=(r.isento?0:a.v)+e.v+f.v;r.irrf=Math.round((r.vTrib*0.00005+Math.max(0,r.dt.g)*0.01)*100)/100;irrfS+=r.irrf;
    r.bA=r.baseA*0.15;r.bF=r.baseF*0.20;r.bD=r.baseD*0.20;var bruto=r.bruto=r.bA+r.bF+r.bD,usa=Math.min(bruto,irrfS);irrfS-=usa;r.impMes=bruto-usa;r.pa=pa;r.pf=pf;r.pdt=pdt;
    var tot=r.impMes+acum;if(tot>=10-1e-9){r.imp=tot;r.acum=0;acum=0}else{r.imp=0;r.acum=tot;acum=tot}
    var y=+m.slice(0,4),mm=+m.slice(5,7)+1;if(mm>12){mm=1;y++}var ld=new Date(Date.UTC(y,mm,0));
    while(ld.getUTCDay()===0||ld.getUTCDay()===6||(typeof b3Hol==='function'&&b3Hol(ld.toISOString().slice(0,10))))ld.setUTCDate(ld.getUTCDate()-1);r.venc=ld.toISOString().slice(0,10);
    return r});
  return {rows:rows,pa:pa,pf:pf,pdt:pdt,warn:warn,pares:pares};
}
function bensEm(dt){
  var pos={};S.trades.slice().sort(trOrd).forEach(function(t){
    if(t.date>dt)return;
    if(t.side==='rf'){pos['rf'+t.id]={tk:t.ticker,rf:1,q:1,c:t.price,mk:'RF'};return}
    if(t.side==='rfout'){delete pos['rf'+t.ref];return}
    if(t.market==='US'||(t.side!=='buy'&&t.side!=='sell'))return;/* exterior: custo fiscal (irExtBens), nunca o câmbio do banco */
    var p=pos[t.ticker]||(pos[t.ticker]={tk:t.ticker,mk:t.market,q:0,c:0,cu:0});
    if(t.side==='buy'){p.q+=t.qty;p.c+=t.qty*ePx(t);p.cu+=t.qty*ePx(t)}else{var q=Math.min(t.qty,p.q);if(q<=0)return;p.c-=p.c*q/p.q;p.cu-=p.cu*q/p.q;p.q-=q}
  });
  return Object.keys(pos).map(function(k){return pos[k]}).filter(function(p){return p.q>1e-9}).concat(irExtBens(dt));
}

/* alocação alvo e próximo aporte (só compras, sem vender nada) */
var APV='';try{if(S.perfil&&S.perfil.ap>0)APV=String(S.perfil.ap).replace('.',',')}catch(e){}
function splitNeed(cur,tgt,amt){
  var tot=0,ks=Object.keys(tgt);ks.forEach(function(k){tot+=cur[k]||0});
  var after=tot+amt,need={},sn=0;ks.forEach(function(k){need[k]=Math.max(0,tgt[k]/100*after-(cur[k]||0));sn+=need[k]});
  var out={};ks.forEach(function(k){out[k]=sn<=amt?need[k]+(amt-sn)*tgt[k]/100:(sn?amt*need[k]/sn:0)});return out;
}
function renderApo(){
  var el=$('apotab');if(!el)return;
  var R=compute(),T=R.tot,br=R.held.filter(function(x){return x.p.market==='BR'}),us=R.held.filter(function(x){return x.p.market==='US'});
  var cur={BR:0,US:0,RF:T.rfV||0};br.forEach(function(x){cur.BR+=x.v});us.forEach(function(x){cur.US+=x.v});
  var tot=cur.BR+cur.US+cur.RF;if(!tot){setHtml(el,'<div class="panel"><p class="muted">Lance suas compras para montar a divisão.</p></div>');return}
  var A={classes:alvoCls(),br:alvoBr()};var cl=A.classes||{BR:Math.round(cur.BR/tot*100),US:Math.round(cur.US/tot*100),RF:0};
  var adj=100-(cl.BR+cl.US+cl.RF);if(adj&&!A.classes)cl.US+=adj;
  var inB=A.br||{};br.forEach(function(x){if(inB[x.p.ticker]==null)inB[x.p.ticker]=+(100/br.length).toFixed(1)});
  var nm={BR:'Brasil (ações)',US:'EUA (VT)',RF:'Renda fixa'},h='';
  var row=function(k,lab,c,tg,id){return '<span>'+lab+'<br><span class="muted small">hoje '+pf.format(c)+'%</span></span><input id="'+id+'" inputmode="decimal" value="'+String(tg).replace('.',',')+'" aria-label="'+lab+' alvo em %"><div class="alvbar"><i style="width:'+Math.min(100,c)+'%"></i><b style="left:calc('+Math.min(100,tg)+'% - 1px)"></b></div>'};
  h+='<div class="panel"><h2>Quanto vai aportar?</h2><div style="display:flex;gap:8px;margin-top:4px"><input id="apo-v" inputmode="decimal" placeholder="1.000,00" value="'+esc(APV)+'" aria-label="Valor do aporte em reais"><button class="btn" type="button" id="apo-go">Calcular</button></div><div id="apo-res"></div></div>';
  h+='<p class="note exp" style="margin:0 4px">O cálculo só sugere compras: coloca o dinheiro primeiro onde está mais abaixo do alvo, sem vender nada. Não é recomendação de investimento, é a conta da divisão que você escolheu.</p>';
  setHtml(el,h);if(APV)apoCalc();
}
function apoCalc(){
  var raw=String($('apo-v').value||'').trim(),v=/^\d{1,3}(\.\d{3})+$/.test(raw)?parseFloat(raw.replace(/\./g,'')):parseNum(raw),out=$('apo-res');APV=raw;
  if(!(v>0)){setHtml(out,'<p class="msg err" style="margin-top:10px">Digite um valor, por exemplo 1.000.</p>');return}
  var R=compute(),T=R.tot,br=R.held.filter(function(x){return x.p.market==='BR'}),us=R.held.filter(function(x){return x.p.market==='US'});
  var cur={BR:0,US:0,RF:T.rfV||0};br.forEach(function(x){cur.BR+=x.v});us.forEach(function(x){cur.US+=x.v});
  var A={classes:alvoCls(),br:alvoBr()},tot=cur.BR+cur.US+cur.RF,cl=A.classes||{BR:Math.round(cur.BR/tot*100),US:Math.round(cur.US/tot*100),RF:0};
  var sc=cl.BR+cl.US+cl.RF;cl={BR:cl.BR/sc*100,US:cl.US/sc*100,RF:cl.RF/sc*100};
  var dist=splitNeed(cur,cl,v),fx=(fxToday()||{}).rate,li=[];
  if(dist.BR>0.5&&br.length){
    var inB=(A.br||{}),tg={},cb={},s2=0;br.forEach(function(x){tg[x.p.ticker]=inB[x.p.ticker]!=null?inB[x.p.ticker]:100/br.length;s2+=tg[x.p.ticker];cb[x.p.ticker]=x.v});
    Object.keys(tg).forEach(function(k){tg[k]=tg[k]/s2*100});
    var db=splitNeed(cb,tg,dist.BR),left=0;
    br.forEach(function(x){var a=db[x.p.ticker];if(a<0.5)return;var px=x.P1,q=px?Math.floor(a/px):0;left+=a-q*px;
      li.push('<li><span><b>'+esc(x.p.ticker)+'</b><br><span class="muted small">'+(q?q+(q>1?' ações':' ação')+' a '+brl.format(px)+' = '+brl.format(q*px):'menos de 1 ação ('+brl.format(px)+' cada)')+'</span></span><span class="num">'+brl.format(a)+'</span></li>')});
    if(left>0.5)li.push('<li class="muted small"><span>Sobra por arredondar em ações inteiras</span><span class="num">'+brl.format(left)+'</span></li>');
  }
  if(dist.US>0.5&&us.length){var x=us[0],u=fx?dist.US/fx:0,q=x.P1?u/x.P1:0;
    li.push('<li><span><b>'+esc(x.p.ticker)+'</b><br><span class="muted small">'+(fx?usd.format(u)+' a R$ '+num(fx,4)+' ≈ '+num(q,4)+' cotas a '+usd.format(x.P1)+', antes do spread e IOF do câmbio':'')+'</span></span><span class="num">'+brl.format(dist.US)+'</span></li>')}
  if(dist.RF>0.5)li.push('<li><span><b>Renda fixa</b><br><span class="muted small">CDB, LCI ou LCA</span></span><span class="num">'+brl.format(dist.RF)+'</span></li>');
  var after={BR:cur.BR+dist.BR,US:cur.US+dist.US,RF:cur.RF+dist.RF},ta=tot+v;
  setHtml(out,'<ul class="calc" style="margin-top:14px">'+li.join('')+'<li class="tot"><span>Total</span><span class="num">'+brl.format(v)+'</span></li></ul>'+
    '<p class="note">Depois do aporte: Brasil '+pf.format(after.BR/ta*100)+'%, EUA '+pf.format(after.US/ta*100)+'%, Renda fixa '+pf.format(after.RF/ta*100)+'% (alvo '+pf.format(cl.BR)+'% / '+pf.format(cl.US)+'% / '+pf.format(cl.RF)+'%).</p>');
}

/* metas: UMA META POR ANO (S.metas.anos {'2026':valor}), o usuário escreve/ajusta/apaga em Ajustar; sem metas padrão. Prazo = dezembro do ano. Renda passiva opcional. */
var MTS=null,MTC=-1;
function mesesAte(d){var a=today(),y=+d.slice(0,4)-+a.slice(0,4),m=+d.slice(5,7)-+a.slice(5,7);return y*12+m}
function mtMes(mm,curto){var d=new Date(),t=d.getMonth()+mm,y=d.getFullYear()+Math.floor(t/12);return curto?MESL[t%12].slice(0,3)+'/'+String(y).slice(2):MESL[t%12]+' de '+y}
function mtR(v){return brl.format(v)}
/* lista [{a:ano,v:valor}] em ordem de ano; ignora lixo */
function mtG(){var M=S.metas||{},o=M.anos,r=[];if(o&&typeof o==='object'&&!Array.isArray(o))Object.keys(o).forEach(function(k){var a=+k,v=+o[k];if(a>=2000&&a<=2100&&isFinite(v)&&v>0)r.push({a:a,v:v})});r.sort(function(x,y){return x.a-y.a});return r}
/* meta em foco: a do ano atual; sem ela, a do próximo ano que existir; sem nenhuma, -1 */
function mtAtual(G){var ya=+today().slice(0,4),i=-1;G.forEach(function(g,k){if(g.a===ya)i=k});if(i<0)G.forEach(function(g,k){if(i<0&&g.a>ya)i=k});return i}
function mtCenter(){var ml=$('mtl');if(!ml||!ml.clientWidth)return;if(MTS!=null){ml.scrollLeft=MTS;return}var c=ml.querySelector('.cur')||ml.lastChild;if(c)ml.scrollLeft=Math.max(0,c.offsetLeft-ml.clientWidth/2+c.clientWidth/2)}
document.addEventListener('scroll',function(e){var c=e.target;if(c&&c.id==='mtl'&&c.clientWidth)MTS=c.scrollLeft},true);
function metasHtml(R){
  var T=R.tot,M=S.metas||{},G=mtG(),pat=T.value+T.cash,ci=mtAtual(G),ya=+today().slice(0,4);if(ci!==MTC){MTC=ci;MTS=null}
  var h='<div class="panel" id="metasbox"><h2 class="ih2 ig"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/></svg>Metas '+bal('Uma meta de patrimônio por ano, escolhida por você. Todo ano você define quanto quer juntar até dezembro, vê se está no caminho e ajusta com calma se precisar. Metas de anos passados ficam guardadas com o resultado. Toque nos quadros e nos anos para ver os detalhes.')+'</h2>';
  var ev=evoData(),k=ev.length,ap=0,nm=0;if(k>1){var i0=Math.max(0,k-7);ap=(ev[k-1].apl-ev[i0].apl);nm=(k-1)-i0}var apm=nm?ap/nm:0;
  var cdiM=CDI.dates.length?Math.pow(1+CDI.s[CDI.dates[CDI.dates.length-1]]/100,21)-1:0.008;
  /* em quantos meses o patrimônio chega a cada valor no ritmo atual (aporte médio + CDI) */
  var etaDe=function(V){if(pat>=V)return 0;if(apm<=0)return -1;var v=pat,mm=0;while(v<V&&mm<600){v=v*(1+cdiM)+apm;mm++}return mm>=600?-1:mm};
  h+='<div class="mt">';
  if(ci<0){var yd=+today().slice(5,7)>=11?ya+1:ya;/* em novembro e dezembro já sugere a meta do ano que vem */h+='<div class="mth"><div><span class="k">'+(G.length?'Sem meta para '+(yd>ya?'o ano que vem':'este ano'):'Nenhuma meta definida')+'</span><div class="v">Defina a de '+yd+'</div></div></div><p class="small muted" style="margin:8px 0 0">Toque em Ajustar, escreva quanto quer juntar até dezembro de '+yd+' e salve. Você muda ou apaga quando quiser.</p>'}
  else{var g=G[ci],V=g.v,done=pat>=V,pc=Math.min(1,pat/V),fal=Math.max(0,V-pat),n=mesesAte(g.a+'-12'),e=etaDe(V),chips='',t2;
    var IC={cal:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',ok:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>',at:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/></svg>'};
    chips+='<span class="pill mtp">'+IC.cal+'até dezembro de '+g.a+'</span>';
    if(done)chips+='<span class="pill mtp ok">'+IC.ok+'meta batida ✓</span>';
    else if(g.a<ya)chips+='<span class="pill mtp bad">'+IC.at+'ano encerrado</span>';
    else if(e>0)chips+=e<=n?'<span class="pill mtp ok">'+IC.ok+'no prazo</span>':bal(mtAtrasoTx(pat,V,fal,n,e,apm,g.a),'<span class="pill mtp bad">'+IC.at+(e-n)+(e-n>1?' meses':' mês')+' de atraso <span class="bi">i</span></span>','Por que a meta está atrasada');
    else if(e<0)chips+='<span class="pill mtp bad">'+IC.at+'sem aportes para estimar</span>';
    h+='<div class="mth"><div><span class="k">Meta de '+g.a+'</span><div class="v"><span class="pv">'+mtR(pat)+'</span> <span class="det">de '+mtR(V)+'</span></div></div><span class="p">'+pf.format(pc*100)+'%</span></div>'+
      '<div class="meta-bar"><i style="width:'+(pc*100)+'%"></i></div><div class="mtc">'+chips+'</div><div class="mtks">';
    h+=bal(done?'Você tem '+brl.format(pat)+', acima da meta de '+brl.format(V)+'. Se quiser, defina uma meta maior ou a do próximo ano em Ajustar.':'Você tem '+brl.format(pat)+'. Faltam '+brl.format(fal)+' para chegar a '+brl.format(V)+'.','<small>Faltam</small><b>'+(done?'—':mtR(fal))+'</b>').replace('class="bal"','class="bal mtk"');
    if(!done&&n>0){var gg=Math.pow(1+cdiM,n),pmt=(V-pat*gg)*cdiM/(gg-1);
      t2=bal('Para chegar lá até dezembro de '+g.a+' ('+n+(n>1?' meses':' mês')+'), precisa aportar cerca de '+brl.format(Math.max(0,pmt))+' por mês se a carteira render como o CDI ('+pf.format(cdiM*100)+'% ao mês)'+(pmt<=0?'; só o rendimento já leva você lá':'')+'. Sem rendimento nenhum, seriam '+brl.format(fal/n)+' por mês.','<small>Aporte por mês</small><b>'+mtR(Math.max(0,pmt))+'</b>')}
    else t2=bal(done?'Meta já batida.':g.a<ya?'Esse ano já acabou. Defina a meta do ano atual em Ajustar.':'Estamos no último mês do ano: o que falta é '+brl.format(fal)+'.','<small>Aporte por mês</small><b>'+(done?'—':g.a<ya?'ano encerrado':mtR(fal))+'</b>');
    h+=t2.replace('class="bal"','class="bal mtk"');
    h+=bal(done?'Meta batida.':apm>0?(e>0?'Aportando '+brl.format(apm)+' por mês do bolso, como nos últimos meses, e com a carteira rendendo como o CDI, você chega lá em '+e+(e>1?' meses':' mês')+' ('+mtMes(e)+').':'Nesse ritmo levaria mais de 50 anos.'):'Ainda não há aportes recentes para estimar quando você chega lá.','<small>No seu ritmo</small><b>'+(done?'✓':apm>0&&e>0?mtMes(e,1):'—')+'</b>').replace('class="bal"','class="bal mtk"');
    h+='</div>'}
  /* trilha por ano: passados com o resultado, atual em destaque, próximos com a previsão */
  if(G.length)h+='<div class="mtl" id="mtl">'+G.map(function(g,i){var st=g.a<ya&&i!==ci?'ok':i===ci?'cur':'fut',sub,tx,ic,res=null;
    if(g.a<ya){for(var j=0;j<ev.length;j++)if(ev[j].m.slice(0,4)<=String(g.a))res=ev[j].pat;var bat=res!=null&&res>=g.v;
      st=bat?'ok':'fut';ic=bat?'✓':'✗';sub=res==null?'sem dados':bat?'batida':pf.format(res/g.v*100)+'%';
      tx='Meta de '+g.a+': '+brl.format(g.v)+'. '+(res==null?'Sem dados do patrimônio no fim do ano.':'Patrimônio no fim do ano: '+brl.format(res)+' ('+pf.format(res/g.v*100)+'% da meta).')}
    else{var e2=etaDe(g.v);ic=String(g.a).slice(2);sub=i===ci?(pat>=g.v?'batida':'atual'):e2>0?mtMes(e2,1):'';
      tx='Meta de '+g.a+': '+brl.format(g.v)+'. '+(pat>=g.v?'Já batida.':'Faltam '+brl.format(g.v-pat)+'.'+(e2>0?' No seu ritmo, você chega lá em '+mtMes(e2)+'.':''))}
    return '<button type="button" class="bal mts '+st+'" data-bal="'+esc(tx)+'"><i>'+ic+'</i><b>'+g.a+'</b><small>'+sub+'</small></button>'}).join('')+'</div>';
  h+='</div>';
  if(M.renda&&M.renda.valor>0){
    var d0=S.trades.map(function(t){return t.date}).sort()[0],ini=new Date(Date.now()-365*864e5).toISOString().slice(0,10),from=d0>ini?d0:ini;
    var rec=0;S.trades.forEach(function(t){if(t.side==='div'&&t.date>=from)rec+=t.price*(t.market==='US'?t.fx:1)});
    var meses=Math.max(1,Math.round(dayDiff(from,today())/30.44)),rm=rec/meses,W=M.renda.valor,pr=Math.min(1,rm/W),yl=pat?rm*12/pat:0;
    h+='<div class="mt"><div class="mth"><div><span class="k">Renda passiva '+bal('Média dos proventos '+(meses<12?'desde '+fmtDate(from):'dos últimos 12 meses')+': '+brl.format(rm)+' por mês, '+pf.format(pr*100)+'% da meta de '+brl.format(W)+'. '+(yl>
0?'Com os proventos rendendo '+pf.format(yl*100)+'% ao ano sobre o patrimônio, a meta pede um patrimônio de cerca de '+brl.format(W*12/yl)+'.':'Ainda não há proventos suficientes para estimar.'))+'</span><div class="v">'+brl.format(rm)+'<span class="det"> de '+
mtR(W)+' por mês</span></div></div><span class="p" style="color:var(--c2)">'+pf.format(pr*100)+'%</span></div>'+
      '<div class="meta-bar r"><i style="width:'+(pr*100)+'%"></i></div></div>'}
  h+='<details'+(ci<0?' open':'')+'><summary>Ajustar</summary><div class="stack" style="margin-top:12px">'+
    '<label class="small muted">Metas por ano (uma por linha: ano e valor em R$). Apague a linha para excluir.<textarea id="mt-an" rows="'+Math.max(3,G.length+1)+'" placeholder="'+(+today().slice(5,7)>=11?ya+1:ya)+': 80000">'+esc(G.map(function(g){return g.a+': '+Math.round(g.v)}).join('\n'))+'</textarea></label>'+
    '<label class="small muted">Renda passiva por mês (R$, opcional)<input id="mt-rv" inputmode="decimal" placeholder="deixe vazio se não quiser" value="'+(M.renda&&M.renda.valor?String(M.renda.valor).replace('.',','):'')+'"></label>'+
    '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="btn small" type="button" id="mt-save">Salvar</button><button class="btn small ghost" type="button" id="mt-reset">Apagar todas as metas</button><span class="msg" id="mt-msg"></span></div></div></details></div>';
  return h;
}
function mtParse(t){t=String(t||'').replace(/^R\$\s*/i,'').replace(/\s/g,'');return /^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)?parseFloat(t.replace(/\./g,'').replace(',','.')):parseNum(t)}
function metasSave(reset){
  var old=S.metas||{},M={},mm=$('mt-msg'),erro=function(t){if(mm){mm.className='msg loss';mm.textContent=t}};
  var an={};
  if(!reset){var raw=String($('mt-an')?$('mt-an').value:'').split(/\n+/),bad=false;
    raw.forEach(function(l){l=l.trim();if(!l)return;var m=l.match(/^(\d{4})\s*[:;=\-–]?\s*(.+)$/);if(!m){bad=true;return}var a=+m[1],v=mtParse(m[2]);if(a<2000||a>2100||!(v>0)||v>1e10){bad=true;return}an[a]=v});
    if(bad){erro('Escreva uma meta por linha: ano e valor. Ex.: '+today().slice(0,4)+': 80000');return}}
  if(Object.keys(an).length)M.anos=an;
  var rv=reset?(old.renda&&old.renda.valor):mtParse($('mt-rv').value);if(rv>0)M.renda={valor:rv};
  S.metas=M;S.pend.push({t:'cfg',k:'metas',v:M});save();try{document.activeElement.blur()}catch(e){}MTC=-1;render();ghSync();
  mm=$('mt-msg');if(mm){mm.className='msg gain';mm.textContent=reset?'Metas apagadas.':'Salvo.'}
}
function renderIR(){
  var el=$('irtab');if(!el)return;
  if(IRS==='ex'){renderIRex(el);return}/* 1.180.0: seção Exterior (js/imposto-exterior.js); o cálculo do Brasil abaixo não mudou */
  var D=irData(),cm=today().slice(0,7),cur=D.rows.filter(function(r){return r.m===cm})[0]||{acao:{v:0,g:0},etf:{v:0,g:0},fii:{v:0,g:0},dt:{v:0,g:0},lim:0,isento:true};
  var mn=function(m){var x=MESL[+m.slice(5,7)-1];return x.charAt(0).toUpperCase()+x.slice(1)};
  var h=irSeg()+irTopo(D,cur,cm,mn)+irMeses(D,mn)+irDayTrade(D)+irClasses();
  var ys={};S.trades.forEach(function(t){ys[t.date.slice(0,4)]=1});var years=Object.keys(ys).sort();if(!IRY||!ys[IRY])IRY=years[years.length-1]||today().slice(0,4);
  var pgIof=0,pgIofN=0,pgExt=0;(S.cambio||[]).forEach(function(c){if(String(c[0]).slice(0,4)===IRY&&c[4]>0){pgIof+=c[4];pgIofN++}});
  S.trades.forEach(function(t){if(t.side==='div'&&t.market==='US'&&t.date.slice(0,4)===IRY)pgExt+=(t.irExt||0)*(t.fx||0)});
  /* 1.180.2: com o dólar oficial do Banco Central (ano de 2024 em diante) o IR retido sai pela cotação fiscal; sem ele fica pelo seu câmbio e a tela diz isso */
  var fxF=irExtFiscal(IRY),pgExtF=!!fxF;if(fxF){pgExt=0;Object.keys(fxF).forEach(function(k){pgExt+=fxF[k].ir})}
  if(pgIof>0||pgExt>0)h+='<div class="panel"><div class="grp"><h2>Impostos pagos em '+IRY+' '+bal('Esses impostos já saíram do seu dinheiro: o IOF foi cobrado na compra do dólar e o IR foi retido nos EUA antes do dividendo cair. Não precisa pagar de novo.')+'</h2></div><ul class="calc">'+
    (pgIof>0?'<li><span>IOF na compra de dólar<br><span class="muted small">'+pgIofN+(pgIofN>1?' operações':' operação')+' de câmbio, valor exato do comprovante</span></span><span class="num loss">'+brl.format(pgIof)+'</span></li>':'')+
    (pgExt>0?'<li><span>IR retido nos EUA<br><span class="muted small">sobre dividendos do exterior · '+(pgExtF?'pelo dólar de compra do Banco Central (valor fiscal)':'pelo seu câmbio, não é o valor fiscal; o fiscal está em Exterior')+'</span></span><span class="num loss">'+brl.format(pgExt)+'</span></li>':'')+
    '<li class="tot"><span>Total pago</span><span class="num loss">'+brl.format(pgIof+pgExt)+'</span></li></ul></div>';
  if(ptFrom())ptAuto();/* Bens e Direitos do exterior precisa da PTAX */
  var Y=+IRY,end=IRY+'-12-31',prev=(Y-1)+'-12-31',b1=bensEm(end),b0=bensEm(prev),b0m={};b0.forEach(function(p){b0m[p.tk]=p});
  var dv=S.trades.filter(function(t){return t.side==='div'&&t.date.slice(0,4)===IRY}),byT={};
  dv.forEach(function(t){var k=t.market==='US'?'ext':provNat(t);var o=(byT[k]=byT[k]||{});var r=o[t.ticker]||(o[t.ticker]={v:0,b:0,ir:0});r.v+=t.price*(t.market==='US'?t.fx:1);r.b+=(t.bruto||t.price)*(t.market==='US'?t.fx:1);r.ir+=(t.irExt||0)*(t.market==='US'?t.fx:1)});
  var lst=function(o,f){return Object.keys(o||{}).sort().map(function(k){return '<li><span><b>'+esc(k)+'</b></span><span class="num">'+f(o[k])+'</span></li>'}).join('')};
  var tot=function(o,f){return Object.keys(o||{}).reduce(function(a,k){return a+f(o[k])},0)};
  if(byT.ext&&fxF)Object.keys(byT.ext).forEach(function(k){if(fxF[k]){byT.ext[k].b=fxF[k].b;byT.ext[k].ir=fxF[k].ir}});
  var cod=function(p){return p.rf?'Grupo 04, código 02 (CDB e outros títulos de renda fixa)':p.mk==='US'?'Grupo 07, código 99 (fundo/ETF no exterior, Lei 14.754/2023), localização 249 – Estados Unidos':{acao:'Grupo 03, código 01 (ações)',fii:'Grupo 07, código 03 (FII)',td:'Grupo 04, código 02 (título público)',etf:'ETF: grupo 07, confira o código no informe',etfrf:'ETF de renda fixa: grupo 07, confira o código no informe',bdr:'BDR: confira grupo e código no informe'}[brTipo(p.tk)]};
  h+='<details class="panel irdec" id="irdec"'+(IRDOP?' open':'')+'><summary class="irdsum"><span class="ajic iri-dec"><svg viewBox="0 0 24 24" aria-hidden="true">'+IRIC.dec+'</svg></span><span class="ihn"><b>Declaração anual</b><small>Bens e Direitos, dividendos e JCP de '+
IRY+'</small></span><span class="ajch" aria-hidden="true">›</span></summary><div class="grp" style="margin-top:12px"><h2>Declaração de IR</h2>'+(years.length>1?'<div class="yrs">'+years.map(function(y){return '<button type="button" data-iry="'+y+'" aria-pressed="'+
(y===IRY)+'">'+y+'</button>'}).join('')+'</div>':'<span class="det">ano '+IRY+'</span>')+'</div>'+
    '<p class="note" style="margin:0 0 10px">O que vai na declaração entregue em '+(Y+1)+', referente a '+IRY+'.'+(IRY===today().slice(0,4)?' O ano ainda não acabou: os valores mudam até 31/12.':'')+'</p>'+
    '<h3 style="margin:12px 0 6px">Bens e Direitos</h3><p class="note exp" style="margin:0 0 8px">Cada ativo pelo custo (preço médio × quantidade), não pelo valor de mercado. Ativos dos EUA: custo fiscal em reais, pelo dólar PTAX de venda do Banco Central na data de cada compra (o mesmo de Imposto › Exterior), não pelo câmbio do seu banco.</p>'+
    (b1.concat(b0).some(function(p){return p.c===null})?'<p class="warn">'+(b1.concat(b0).some(function(p){return p.pend})?'Há um registro pendente em Imposto › Exterior: o custo do exterior não é mostrado até resolver.':'Falta o dólar PTAX do Banco Central de alguma compra: o custo do exterior não é mostrado. O app não usa o câmbio do seu banco no lugar. Abra Imposto › Exterior para buscar de novo.')+'</p>':'')+
    (b1.concat(b0).some(function(p){return p.sub})?'<p class="note">Há compra em dia sem cotação: usei a PTAX anterior (veja os dias em Imposto › Exterior).</p>':'')+
    (b1.length||b0.length?'<div style="overflow-x:auto"><table class="dvtab"><thead><tr><th>Ativo</th>'+(b0.length?'<th>31/12/'+(Y-1)+'</th>':'')+'<th>31/12/'+Y+'</th></tr></thead><tbody>'+
      b1.concat(b0.filter(function(p){return !b1.some(function(x){return x.tk===p.tk&&!!x.rf===!!p.rf})}).map(function(p){return {tk:p.tk,mk:p.mk,rf:p.rf,q:0,c:0,gone:1}})).map(function(p){var o=b0m[p.tk];
        return '<tr><td><b>'+esc(p.tk)+'</b><br><span class="muted small">'+(p.gone?'vendido no ano':p.rf?'aplicação, pelo valor aplicado':num(p.q)+' un.'+(p.mk==='US'?' · '+usd.format(p.cu)+(p.c!==null&&p.cu>0?' · dólar médio R$ '+num(p.c/p.cu,4):''):''))+'<br>'+cod(p)+'</span></td>'+(b0.length?'<td>'+(!o?'R$ 0,00':o.c===null?'—':brl.format(o.c))+'</td>':'')+'<td>'+(p.c===null?'—':brl.format(p.c))+'</td></tr>'}).join('')+'</tbody></table></div>':'<p class="muted small">Nenhum bem nesse ano.</p>')+
    '<h3 style="margin:16px 0 6px">Rendimentos isentos (dividendos)</h3>'+(byT.div?'<ul class="calc">'+lst(byT.div,function(r){return brl.format(r.v)})+'<li class="tot"><span>Total</span><span class="num">'+brl.format(tot(byT.div,function(r){return r.v}))+'</span></li></ul>':'<p class="muted small">Nenhum.</p>')+
    '<h3 style="margin:16px 0 6px">Tributação exclusiva (JCP)</h3>'+(byT.jcp?'<ul class="calc">'+lst(byT.jcp,function(r){return brl.format(r.v)})+'<li class="tot"><span>Total líquido</span><span class="num">'+brl.format(tot(byT.jcp,function(r){return r.v}))+'</span></li></ul><p class="note">Valor líquido, como caiu na conta. O informe de rendimentos da corretora traz o valor bruto, que é o que vai na declaração.</p>':'<p class="muted small">Nenhum.</p>')+
    [['rend','Rendimentos de FII','Separados dos dividendos. O app não decide o tratamento: a isenção de FII depende de condições do fundo. Use o informe de rendimentos.'],['dev','Devolução de capital','Não é dividendo nem rendimento isento. Tratamento fiscal pendente de validação: confira no informe. O app não altera o custo do ativo.'],['pend','Sem classificação','Fora dos isentos e do JCP até você classificar.']].map(function(x){var o=byT[x[0]];return o?'<h3 style="margin:16px 0 6px">'+x[1]+'</h3><ul class="calc">'+lst(o,function(r){return brl.format(r.v)})+'<li class="tot"><span>Total</span><span class="num">'+brl.format(tot(o,function(r){return r.v}))+'</span></li></ul><p class="'+(x[0]==='pend'?'warn':'note')+'">'+x[2]+'</p>':''}).join('')+(byT.pend?provPendHtml():'')+
    (byT.ext?'<h3 style="margin:16px 0 6px">Dividendos do exterior</h3><ul class="calc">'+lst(byT.ext,function(r){return brl.format(r.b)+' bruto<br><small class="muted">'+brl.format(r.ir)+' retido nos EUA</small>'})+'</ul><p class="note">Declarados na ficha de aplicações no exterior. '+(pgExtF?'Valores em reais pelo dólar oficial do Banco Central (venda para o dividendo, compra para o imposto retido), os mesmos da seção Exterior.':'Valores em reais pelo seu câmbio, que não é a cotação fiscal: abra Imposto › Exterior para os valores pelo dólar oficial.')+' O crédito do imposto retido nos EUA é limitado a 15% do dividendo, mas os ganhos de venda do exterior são tributados à parte (veja Exterior).</p>':'')+
    '</details>';
  h+='<p class="note exp" style="margin:0 4px">Regras usadas: ações à vista com isenção para vendas de até R$ 20 mil no mês e 15% acima disso; FIIs sem isenção, 20%; ETFs e BDRs 15% sem isenção; day trade (mesmo ativo, dia e corretora, conferido por você) 20%, com prejuízo separado; por prudência, as vendas de day trade também contam no limite de R$ 20 mil (a orientação oficial consultada não esclarece esse ponto); Tesouro e ETF de renda fixa têm o IR retido na fonte e não entram no DARF; prejuízo descontado de lucros futuros do mesmo tipo. O custo inclui as taxas da B3 das notas (somadas na compra e descontadas na venda), como pede a Receita. Os informes da Nubank e do Inter valem como fonte oficial. Isto é um apoio, não substitui um contador.</p>';
  setHtml(el,h);
}
