/* Aporte · js/crivo-longo.js — continuação de js/crivo.js (mesmo escopo global; só chamado por crivoFor em tempo de uso).
   1.171.0 (Etapa 2 do Crivo): histórico anual de até 11 anos (DFP, D.anos do robô) e Formulário de Referência completo (dados/fre/<TK>.json).
   Anos que a CVM não tem ficam de fora (nada é preenchido). Regras, todas com os números na frase:
   - Mudança estrutural: troca de individual para consolidado, ou receita que muda mais de 60% de um ano para o outro (numa cíclica, só se o capital
     empregado também mudar mais de 60%: senão é o próprio ciclo). As contas do ciclo usam só os anos
     depois da última mudança quando sobram 4 ou mais; senão usam todos e avisam.
   - Margem EBIT de hoje (12 meses) contra a faixa do histórico: abaixo do pior ano = ressalva; entre o pior ano e o quartil de baixo = informação, com quanto
     tempo a margem levou para voltar à mediana nas outras vezes; acima disso = dentro da faixa.
   - Prejuízo em 3 ou mais anos = ressalva, se em algum deles o EBIT também foi negativo (prejuízo só de juros/câmbio é dito, não pesa).
   - Lucro de ciclo = margem líquida mediana dos anos × receita de 12 meses; P/L de ciclo = valor de mercado ÷ lucro de ciclo (estimativa). Acima de 25 = ressalva;
     até 10 numa cíclica = a favor (o preço cabe no lucro médio do ciclo).
   - ROIC de cada ano = EBIT × (1 − 34%) ÷ (patrimônio + dívida líquida); mediana contra o WACC de hoje (estimativa: os juros mudaram no período, então
     só conta a favor quando supera até o WACC alto de hoje; abaixo dele é informação, não ressalva).
   - Dívida líquida ÷ EBITDA de hoje acima do maior nível do histórico = ressalva.
   - Dividendos somados acima de 1,2× o caixa livre somado (operação − CAPEX) = ressalva (associação: pagos com dívida ou caixa acumulado).
   - Margem bruta (receita + custo) ao longo dos anos: amplitude até 5 p.p. em 6+ anos = a favor; é sinal, não prova, de poder de preço (Hipótese).
   - Formulário de Referência: 1.5 clientes (nenhum com 10% = a favor; um cliente com 30% ou mais, ou clientes somando 50% ou mais = ressalva), 1.4 concorrência
     (trecho do documento), 4.4/4.5 processos (maior valor citado numa frase sobre provisão acima de 20% do patrimônio = ressalva). Quando há documento, o item deixa de ser "não disponível". */
function crFre(tk){var c=typeof FIN!=='undefined'&&FIN['fre/'+tk];return c&&!c.p&&c.d?c.d:null}/* só lê o que já chegou */
var CRFL={};function crFreGet(tk){if(crFre(tk)||CRFL[tk]||typeof finGet!=='function')return;CRFL[tk]=1;finGet('fre',tk).then(function(d){if(d)try{renderMkt()}catch(e){}},function(){})}
function crPn(v){return (v<0?'−':'')+pf.format(Math.abs(v))}function crPct(v){return crPn(v*100)+'%'}
function crQ(a,p){a=a.slice().sort(function(x,y){return x-y});return a[Math.floor((a.length-1)*p)]}
/* separa os anos depois da última mudança estrutural */
function crIC(q){return q.pl!=null&&q.div!=null&&q.cx!=null?q.pl+q.div-q.cx:null}/* capital empregado */
function crEstr(A,cic){var br=[];for(var i=1;i<A.length;i++){var p=A[i-1],q=A[i];if(q.a!==p.a+1)continue;if(p.dem!==q.dem){br.push({a:q.a,t:'passou a publicar '+(q.dem==='con'?'consolidado':'só o individual')});continue}
    var dr=p.rec>0&&q.rec>0?q.rec/p.rec-1:0,i0=crIC(p),i1=crIC(q),di=i0>0&&i1>0?i1/i0-1:0;
    /* receita que salta 60%: mudança estrutural; numa cíclica só quando o capital empregado também salta 60% (aquisição, fusão), senão é o ciclo */
    if(Math.abs(dr)>0.6&&(!cic||Math.abs(di)>0.6))br.push({a:q.a,t:'receita '+crPP(dr)+'% em um ano'+(Math.abs(di)>0.6?' e capital empregado '+crPP(di)+'%':'')})}
  var ult=br.length?br[br.length-1].a:null,dep=ult?A.filter(function(x){return x.a>=ult}):A;return {br:br,U:dep.length>=4?dep:A,usaTodos:!(dep.length>=4)}}
function crLongo(L,tk,x){var D=x.D,A=(D&&D.anos||[]).filter(function(q){return q.rec>0}),r={n:A.length};if(A.length<5){crItem(L,'nd','Histórico anual: só '+A.length+' anos fechados na CVM; a análise de ciclo precisa de 5 ou mais.');r.curto=1;return r}
  var a0=A[0].a,a1=A[A.length-1].a,falt=[];for(var y=a0;y<=a1;y++)if(!A.some(function(q){return q.a===y}))falt.push(y);
  var E=crEstr(A,x.cic),U=E.U;r.estr=E.br.length>0;
  crItem(L,'fato','Histórico anual: '+A.length+' anos fechados na CVM ('+a0+' a '+a1+')'+(falt.length?'; sem demonstração em '+falt.join(', ')+' (não preenchido)':'')+'.'+
    (E.br.length?' Mudança estrutural: '+E.br.map(function(b){return b.a+' ('+b.t+')'}).join(', ')+'. '+(E.usaTodos?'Poucos anos depois dela: o ciclo abaixo usa todos os anos e é menos confiável.':'O ciclo abaixo usa só '+U[0].a+' a '+a1+'.'):''),0);
  /* margem EBIT: faixa e recuperação */
  var M=U.filter(function(q){return q.ebit!=null}).map(function(q){return {a:q.a,m:q.ebit/q.rec}});
  if(M.length>=4&&x.mg!=null){var ms=M.map(function(q){return q.m}),med=crMed(ms),mn=Math.min.apply(null,ms),mx=Math.max.apply(null,ms),p25=crQ(ms,0.25),pior=M.filter(function(q){return q.m===mn})[0].a,rec=[];
    for(var i=0;i<M.length;i++)if(M[i].m<=p25&&(i===0||M[i-1].m>p25)){for(var j=i+1;j<M.length;j++)if(M[j].m>=med){rec.push(j-i);break}}
    r.mgMed=med;r.mgMin=mn;r.mgMax=mx;
    var tx='Margem EBIT de hoje '+crPct(x.mg)+' contra a mediana de '+M.length+' anos de '+crPct(med)+' (faixa '+crPct(mn)+' em '+pior+' a '+crPct(mx)+').',sv=0;
    if(x.mg<mn){sv=1;tx+=' Abaixo do pior ano do histórico: além do ciclo normal da empresa.'}
    else if(x.mg<p25)tx+=' Na parte de baixo da faixa (quartil inferior)'+(rec.length?'; nas outras vezes a margem voltou à mediana em '+rec.join(' e ')+(rec.length>1||rec[0]>1?' anos':' ano')+'.':', e o histórico não mostra uma volta à mediana depois disso.');
    else tx+=' Dentro da faixa histórica.';
    crItem(L,'calc',tx,sv)}
  var pj=U.filter(function(q){return q.luc!=null&&q.luc<0}),po=pj.filter(function(q){return q.ebit!=null&&q.ebit<0});
  if(pj.length)crItem(L,'fato','Prejuízo em '+pj.length+' de '+U.length+' anos ('+pj.map(function(q){return q.a}).join(', ')+').'+(po.length<pj.length?' Em '+(pj.length-po.length)+' deles o EBIT foi positivo: o prejuízo veio do resultado financeiro (juros, câmbio) ou de impostos.':''),pj.length>=3&&po.length>0?1:0);
  /* lucro e P/L de ciclo */
  var nm=U.filter(function(q){return q.luc!=null}).map(function(q){return q.luc/q.rec});
  if(nm.length>=4&&x.rec12>0){var lc=crMed(nm)*x.rec12,plc=x.mc&&lc>0?x.mc/lc:null;r.plc=plc;
    crItem(L,'est','Lucro de ciclo (margem líquida mediana de '+nm.length+' anos, '+crPct(crMed(nm))+', × receita de 12 meses): '+crF(lc)+'.'+(plc!=null?' P/L de ciclo '+num(plc,1)+(x.plr!=null?' (P/L sobre o lucro recorrente de hoje: '+num(x.plr,1)+')':'')+'.'+(plc>25?' Caro mesmo no lucro médio do ciclo.':plc<=10&&x.cic?' O preço cabe no lucro médio do ciclo.':''):lc<=0?' A margem mediana não é positiva.':''),plc!=null&&plc>25?1:plc!=null&&plc<=10&&x.cic?-1:lc<=0?1:0)}
  /* ROIC ao longo do ciclo */
  var RO=U.filter(function(q){return q.ebit!=null&&q.pl>0&&q.div!=null&&q.cx!=null&&q.pl+q.div-q.cx>0}).map(function(q){return q.ebit*(1-CRT)/(q.pl+q.div-q.cx)});
  if(RO.length>=4){var rm=crMed(RO)*100;r.roicMed=rm;var w=x.w;
    crItem(L,'est','ROIC mediano de '+RO.length+' anos (EBIT × (1 − 34%) ÷ patrimônio mais dívida líquida): '+crPn(rm)+'% (faixa '+crPct(Math.min.apply(null,RO))+' a '+crPct(Math.max.apply(null,RO))+')'+
      (w?' contra WACC estimado de hoje de '+pf.format(w.c)+'%. Comparação aproximada: o WACC de hoje usa os juros de hoje, e eles mudaram muito no período.':'.')+(w&&!x.reg&&rm>w.hi?' Mesmo assim, o retorno do ciclo supera o custo de capital de hoje.':x.reg?' Setor regulado: comparação só indicativa.':''),w&&!x.reg&&rm>w.hi?-1:0)}
  /* dívida no ciclo */
  var AL=U.filter(function(q){return q.ebit!=null&&q.da!=null&&q.div!=null&&q.cx!=null&&q.ebit+q.da>0}).map(function(q){return {a:q.a,v:(q.div-q.cx)/(q.ebit+q.da)}});
  if(AL.length>=4&&x.al!=null){var mxa=AL.reduce(function(m,q){return q.v>m.v?q:m}),mda=crMed(AL.map(function(q){return q.v}));
    crItem(L,'calc','Dívida líquida ÷ EBITDA hoje '+num(x.al,1)+'× contra mediana de '+num(mda,1)+'× e máximo de '+num(mxa.v,1)+'× ('+mxa.a+') nos '+AL.length+' anos.'+(x.al>mxa.v?' A maior alavancagem do histórico.':''),x.al>mxa.v&&x.al>2?1:0)}
  /* caixa livre × dividendos no ciclo */
  var CF=U.filter(function(q){return q.fco!=null&&q.capex!=null&&q.divp!=null});
  if(CF.length>=4){var fl=CF.reduce(function(s,q){return s+q.fco-q.capex},0),dv=CF.reduce(function(s,q){return s+q.divp},0);
    crItem(L,'calc','Em '+CF.length+' anos: caixa livre somado (operação − CAPEX do fluxo de investimento) de '+crF(fl)+' e dividendos e JCP pagos de '+crF(dv)+'.'+(dv>1.2*Math.max(fl,0)&&dv>0?' Os dividendos passaram do caixa livre: estão associados a dívida ou caixa acumulado (associação, não prova).':' O caixa livre cobriu os dividendos.'),dv>1.2*Math.max(fl,0)&&dv>0?1:0)}
  /* margem bruta (sinal de poder de preço) */
  var GM=U.filter(function(q){return q.cpv!=null}).map(function(q){return {a:q.a,m:(q.rec+q.cpv)/q.rec}});
  if(GM.length>=4){var gs=GM.map(function(q){return q.m}),amp=(Math.max.apply(null,gs)-Math.min.apply(null,gs))*100;r.gmAmp=amp;r.gmN=GM.length;
    crItem(L,'calc','Margem bruta em '+GM.length+' anos: mediana '+crPct(crMed(gs))+', de '+crPct(Math.min.apply(null,gs))+' a '+crPct(Math.max.apply(null,gs))+' (amplitude de '+pf.format(amp)+' p.p.).',amp<=5&&GM.length>=6?-1:0);
    crItem(L,'hip','Margem bruta estável em vários ciclos é um sinal (não prova) de poder de preço; muito variável sugere preço ditado pelo mercado ou pelo custo.')}
  return r}
/* Formulário de Referência: devolve quais blocos ficaram disponíveis (para a completude) */
function crFreItens(L,tk,x){var F=crFre(tk),o={cli:0,pre:0,pro:0,doc:F};if(!F||!F.itens)return o;var I=F.itens,S=F.sinais||{},fon='Formulário de Referência '+String(F.ref||'').slice(0,4)+', item ';
  var tr=function(t,n){t=String(t||'').replace(/\s+/g,' ').trim();return t.length>n?t.slice(0,n).replace(/\s\S*$/,'')+'…':t};
  if(I['1.5']){o.cli=1;if(S.nenhum10)crItem(L,'fato',fon+'1.5: a empresa declara que nenhum cliente responde por 10% ou mais da receita.',-1);
    else if(S.cli_conj)crItem(L,'fato',fon+'1.5: '+(S.cli_conj.n?S.cli_conj.n+' clientes somam ':'clientes com 10% ou mais somam ')+num(S.cli_conj.pct,1)+'% da receita'+(S.cli_conj.pct>=50?': concentração alta.':'.')+(S.cli_frase?' (“'+tr(S.cli_frase,220)+'”)':''),S.cli_conj.pct>=50?1:0);
    else if(S.cli_ind&&S.cli_ind.length){var mx=S.cli_ind[0];crItem(L,'fato',fon+'1.5: clientes com '+S.cli_ind.slice(0,4).map(function(v){return num(v,1)+'%'}).join(', ')+' da receita'+(S.cli_frase==='tabela de clientes do item 1.5'?' (tabela do item; pode trazer mais de um ano)':'')+(mx>=30?': concentração alta num cliente.':'.'),mx>=30?1:0)}
    else {o.cli=0.5;crItem(L,'fato',fon+'1.5 (sem número claro): “'+tr(I['1.5'],260)+'”',0)}}
  if(S.merc&&S.merc.length){o.pre=x.gm?1:0.5;var m0=String(S.merc[0]).replace(/\s+/g,' '),k=m0.search(/[.:;] [A-ZÀ-Ú]/);m0=k>=0&&k<140?m0.slice(k+2):m0.replace(/^\S*\s/,'');/* começa numa frase, não no meio de uma palavra */
    crItem(L,'fato',fon+'1.4, sobre concorrência e mercado: “…'+tr(m0,300)+'”',0)}else if(x.gm)o.pre=0.5;
  if(I['4.4']||I['4.5']){o.pro=1;var pv=S.prov_max,pl=x.pl;
    crItem(L,'fato',fon+'4.4/4.5: '+(S.proc_n?S.proc_n+' processos relevantes não sigilosos listados':'processos relevantes descritos no documento')+(pv?'; maior valor citado em frase sobre provisão: '+crF(pv)+(pl>0?' ('+pf.format(pv/pl*100)+'% do patrimônio)':''):'; sem valor provisionado claro no texto')+'.',pv&&pl>0&&pv/pl>0.2?1:0)}
  return o}
