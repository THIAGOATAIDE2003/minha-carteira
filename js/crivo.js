/* Aporte · js/crivo.js (1.170.0, etapa 1) — o Crivo: segunda opinião independente, que tenta derrubar a tese antes de aprovar.
   Faz parte do app dividido em vários arquivos (veja a ordem em index.html). Só LÊ dados (CVM já baixada por ntDoc, indicadores do dia, faixa e pilares);
   não muda a nota dos 5 pilares (nota.js), nem stkAna, opData, faixa ou saúde.

   Cada item tem um tipo: 'fato' (número reportado pela empresa à CVM ou indicador do dia), 'calc' (conta feita pelo app com fatos),
   'est' (estimativa com premissas declaradas), 'nd' (não disponível). Item 'nd' NUNCA conta como risco: só tira confiança.

   Regras (todas com os números na frase):
   1. Lucro recorrente: por trimestre, lucro recorrente = (EBIT + resultado financeiro) × (1 − alíquota normal), alíquota normal = mediana da alíquota efetiva
      dos trimestres (entre 0 e 40%; sem dado = 34%). Trimestre não recorrente = lucro reportado longe do recorrente (mais de 15% e de 1% da receita).
      O lucro de 12 meses usado no resto do Crivo é o recorrente (normalizado). Diferença vira ressalva só acima de 15% do lucro.
   2. Caixa: fluxo de caixa operacional de 12 meses ÷ lucro recorrente. Abaixo de 0,7 = ressalva.
   3. Margens: margem EBIT dos últimos 4 trimestres contra os 4 anteriores. Queda de 2 p.p. ou mais = ressalva ("receita cresce e margem cai" quando a receita subiu).
   4. Dívida: dívida líquida de hoje contra 4 trimestres atrás, medida em EBIT de 12 meses. Subiu mais de 1× o EBIT = ressalva.
   5. Custo de capital (WACC estimado), metodologia: taxa livre de risco = taxa de médio prazo do app (bkTaxa: média da Selic de hoje com a Focus de 2 e 3 anos;
      sem Focus, a Selic); prêmio de risco das ações 5%; beta desalavancado por tipo de negócio (defensivo 0,6, cíclico 1,0, demais 0,8) realavancado por Hamada
      com dívida bruta ÷ valor de mercado (valor de mercado = P/VP × patrimônio); custo da dívida = taxa livre + spread (1,5 / 2,5 / 4 p.p. conforme dívida líquida ÷ EBIT)
      × (1 − 34%); pesos pelo valor de mercado. Faixa de incerteza: beta ± 0,2 e prêmio ± 1 p.p. Compara com o ROIC do dia (Fundamentus):
      ROIC abaixo do WACC mais alto da faixa = ressalva; abaixo do mais baixo = ressalva grave.
   6. Teste de estresse (cenário pessimista): receita de 12 meses −15%; custos fixos estimados pela reta EBIT × receita dos trimestres (inclinação = margem de contribuição,
      intercepto = custo fixo do trimestre; só se a reta explica bem, R² ≥ 0,5), e também a margem EBIT do quarto pior dos trimestres (percentil 25): vale o pior dos dois.
      Juros: resultado financeiro de 12 meses como está. Resiste = lucro estressado positivo, cobertura (EBIT ÷ despesa financeira) ≥ 1,5 e dívida líquida ≤ limite × EBIT
      estressado (limite 3,5×; negócio defensivo/regulado 5×). Não resiste = lucro ou EBIT estressado ≤ 0, cobertura < 1 ou dívida acima de 1,5× o limite; no meio = aperta. Capital de giro: 'nd'.
      CAPEX, D&A, custo e despesas (1.170.2, quando o robô já gravou): contexto da dívida e origem da queda de margem em js/crivo-causas.js.
   7. Setor: o que o tipo de negócio costuma depender (CRSET); é característica do setor, não dado da empresa.
   8. Não disponíveis sempre: concentração de clientes, poder de preço e processos/governança (estão no Formulário de Referência da CVM, em texto).
   Classificação: Reprovada no crivo só por fragilidade comprovada (lucro recorrente ≤ 0, ou prejuízo no estresse com dívida). ROIC abaixo do WACC, estresse que
   aperta ou não resiste com lucro positivo viram ressalva grave. Cíclica nunca reprova sozinha: vira ressalva, compensada quando o estresse resiste e há margem de segurança.
   "Boa empresa, preço não atrativo" = Qualidade dos pilares ≥ 7, resultados sem ressalva grave e preço acima da faixa (ou P/L recorrente acima de 20).
   "Em observação" = confiança abaixo de 50% ou 2+ ressalvas graves. "Passou com ressalvas" = alguma ressalva. "Passou no crivo" = nenhuma.
   Completude dos dados (não é probabilidade): 100 − 10 por item fixo não disponível (clientes, preço, processos) − 20 se menos de 8 trimestres − 10 sem EBIT na CVM
   − 10 sem ROIC − 10 sem dados regulatórios (setor regulado). Separada da confiança da análise (ev): números financeiros alta/média/baixa pelo que falta nos
   balanços; análise qualitativa limitada enquanto os 3 blocos de texto não existem; regulatório "não verificado" em setor regulado.
   Ajustes 1.170.1 (revisão): setor regulado (crAtiv: saneamento, gás, rodovias; no elétrico só transmissão/distribuição, integrada com limitação) compara ROIC contábil com o WACC convencional só como indicação (nunca "destrói valor"; abaixo da faixa = ressalva
   leve); queda de margem só vira ressalva quando é tendência (crTend: 3 dos últimos 4 trimestres abaixo do mesmo trimestre do ano anterior e margem de 12 meses
   sem recuperação no último trimestre), senão é "pontual, acompanhar"; crescimento: margem incremental (ΔEBIT ÷ Δreceita, só com receita ±3% ou mais) contra a
   margem anterior; ROIC abaixo do WACC + margem caindo + dívida subindo = ressalva grave explicada (há quanto tempo, acelera, caixa, dívida, explicação), nunca reprovação. */
var CRERP=5,CRT=0.34,CRV=1;
var CRDEF=['Energia Elétrica','Água e Saneamento','Gás','Seguradoras','Corretoras de Seguros','Exploração de Rodovias','Telecomunicações','Medicamentos e Outros Produtos','Serv.Méd.Hospit. Análises e Diagnósticos','Alimentos','Alimentos Diversos','Cervejas e Refrigerantes','Produtos de Uso Pessoal','Produtos de Limpeza'];
var CRSET={'Transporte Rodoviário':'do volume de cargas e, no transporte de veículos, das vendas das montadoras','Material Rodoviário':'da produção de veículos e caminhões','Automóveis e Motocicletas':'das vendas de veículos, do crédito e dos juros',
  'Exploração, Refino e Distribuição':'do preço do petróleo e do dólar','Minerais Metálicos':'do preço do minério e da economia da China','Siderurgia':'do preço do aço e da construção','Papel e Celulose':'do preço da celulose e do dólar',
  'Petroquímicos':'do preço de matérias-primas e da demanda industrial','Químicos Diversos':'da demanda industrial e do custo de insumos','Incorporações':'dos juros e do crédito imobiliário','Produtos para Construção':'da construção civil e dos juros',
  'Construção Pesada':'de obras e investimentos públicos','Transporte Aéreo':'do combustível, do dólar e da demanda de viagens','Agricultura':'do preço das safras e do clima','Carnes e Derivados':'do preço do grão e das exportações',
  'Açucar e Alcool':'do preço do açúcar e do etanol','Fertilizantes e Defensivos':'do preço dos grãos e do dólar','Energia Elétrica':'da regulação e das chuvas','Água e Saneamento':'da regulação e das tarifas',
  'Bancos':'dos juros e da inadimplência','Tecidos, Vestuário e Calçados':'do consumo e da renda','Eletrodomésticos':'do consumo, do crédito e dos juros','Aluguel de carros':'dos juros e do preço dos carros usados'};
function crSoma(a,k,n){var s=0,c=0;for(var i=a.length-n;i<a.length;i++){if(i<0)return null;var v=a[i][k];if(v==null||!isFinite(v))return null;s+=v;c++}return c?s:null}
function crMed(a){a=a.filter(function(x){return x!=null&&isFinite(x)}).sort(function(x,y){return x-y});if(!a.length)return null;var m=Math.floor(a.length/2);return a.length%2?a[m]:(a[m-1]+a[m])/2}
function crF(v){return (v<0?'−':'')+brl.format(Math.abs(v)/1e6).replace(/,\d+$/,'').replace(/\s/g,'\u00a0')+'\u00a0mi'}
function crItem(L,tp,txt,sev){L.push({tp:tp,t:txt,s:sev||0})}/* sev: 0 informativo, 1 ressalva, 2 ressalva grave, -1 a favor */
/* ---------- 1. lucro recorrente ---------- */
function crRecorrente(t){var tx=[];t.forEach(function(q){var b=q.ebit!=null&&q.rf!=null?q.ebit+q.rf:null;if(b!=null&&b>0&&q.luc!=null)tx.push(Math.max(0,Math.min(0.6,1-q.luc/b)))});
  var al=tx.length>=4?Math.max(0,Math.min(0.4,crMed(tx))):CRT,Q=t.map(function(q){var b=q.ebit!=null&&q.rf!=null?q.ebit+q.rf:null,r=b==null?null:b>0?b*(1-al):b,nr=r!=null&&q.luc!=null&&Math.abs(q.luc-r)>Math.max(0.15*Math.abs(r),0.01*Math.abs(q.rec||0));
    return {q:q.t+'T'+String(q.a).slice(2),luc:q.luc,rec:r,nr:nr}});return {al:al,Q:Q}}
/* tendência: margem EBIT de 12 meses móvel e cada trimestre contra o mesmo do ano anterior */
function crTend(t){var tm=[],yy=[];for(var i=3;i<t.length;i++){var a=t.slice(0,i+1),e=crSoma(a,'ebit',4),r=crSoma(a,'rec',4);tm.push(e!=null&&r>0?e/r:null);
    if(i>=4)yy.push(t[i].rec>0&&t[i-4].rec>0&&t[i].ebit!=null&&t[i-4].ebit!=null?t[i].ebit/t[i].rec-t[i-4].ebit/t[i-4].rec:null)}
  var k=0;for(var j=tm.length-1;j>0&&tm[j]!=null&&tm[j-1]!=null&&tm[j]<tm[j-1];j--)k++;
  var u=yy.slice(-4).filter(function(x){return x!=null}),neg=u.filter(function(x){return x<0}).length,ult=yy.length?yy[yy.length-1]:null,ant=crMed(yy.slice(-4,-1)),n=tm.length,
    rec=n>=2&&tm[n-1]!=null&&tm[n-2]!=null&&tm[n-1]>tm[n-2];
  return {k:k,neg:neg,nu:u.length,ult:ult,ant:ant,acel:ult!=null&&ant!=null&&ult<0&&ult<ant-0.005,rec:rec,pers:u.length>=3&&neg>=3&&!rec}}
function crPP(x){return (x>=0?'+':'−')+pf.format(Math.abs(x*100))}
function crClassNome(c){return {ok:'Passou no crivo',ress:'Passou com ressalvas',obs:'Em observação',boa:'Boa empresa, preço não atrativo',rej:'Reprovada no crivo',na:'Crivo não se aplica'}[c]||c}
/* ---------- o Crivo ---------- */
function crivoFor(tk,o){var D=null;try{D=ntDoc(tk)}catch(e){}var F=null;try{F=fundOf(tk)}catch(e){}var fin=false;try{fin=bkIs(tk)||!!sgKind(tk)}catch(e){}
  var sub='';try{sub=setorOf(tk).s||''}catch(e){}
  if(fin)return {v:CRV,tk:tk,c:'na',conf:0,comp:0,ev:null,it:[{tp:'nd',t:'Bancos e seguradoras têm outra contabilidade (sem EBIT e dívida operacional): o Crivo da etapa 1 não se aplica.',s:0}],calc:'',r10:[]};
  if(!D||!D.t||D.t.length<4||!F)return {v:CRV,tk:tk,c:'obs',conf:0,comp:0,ev:null,it:[{tp:'nd',t:'Sem os balanços da CVM desta empresa no aparelho ainda: o Crivo precisa de pelo menos 4 trimestres.',s:0}],calc:'',r10:[]};
  var t=D.t,n=t.length,L=[],conf=100,R=crRecorrente(t),lr12=crSoma(R.Q,'rec',4),lu12=crSoma(t,'luc',4),rec12=crSoma(t,'rec',4),rec8=n>=8?crSoma(t.slice(0,n-4),'rec',4):null,
    eb12=crSoma(t,'ebit',4),eb8=n>=8?crSoma(t.slice(0,n-4),'ebit',4):null,rf12=crSoma(t,'rf',4),fco12=crSoma(t,'fco',4),last=t[n-1],dl=last.dl,dl4=n>=5?t[n-5].dl:null;
  var cic=false;try{cic=ntCic(tk)}catch(e){}var def=CRDEF.indexOf(sub)>=0,at=crAtiv(tk,sub),reg=at.reg,T=crTend(t);
  if(n<8){conf-=20;crItem(L,'nd','Só '+n+' trimestres na CVM: comparações de 12 meses contra 12 meses ficam limitadas.')}
  if(eb12==null){conf-=10;crItem(L,'nd','Sem EBIT nos balanços da CVM: lucro recorrente, margens e estresse não calculados.')}
  /* 1. lucro recorrente */
  var nrq=R.Q.slice(-4).filter(function(q){return q.nr});
  if(lr12!=null&&lu12!=null){var dif=lu12-lr12,pp=lr12!==0?dif/Math.abs(lr12):0;
    crItem(L,'calc','Lucro de 12 meses: '+crF(lu12)+' reportado e '+crF(lr12)+' recorrente (alíquota normal de '+pf.format(R.al*100)+'%).'+(nrq.length?' Fora do normal: '+nrq.map(function(q){return q.q+' (reportado '+crF(q.luc)+', recorrente '+crF(q.rec)+')'}).join('; ')+'.':''),Math.abs(pp)>0.15?1:0);
    if(lr12<=0)crItem(L,'calc','O lucro recorrente de 12 meses não é positivo.',3)}
  else crItem(L,'nd','Lucro recorrente: faltam EBIT ou resultado financeiro em algum dos últimos 4 trimestres.');
  /* 2. caixa */
  var CX=crCaixa(t),fop=CX.fop;/* locadora: compara o caixa antes da frota (a compra de carros está no operacional) */
  if(fop!=null&&lr12>0){var cv=fop/lr12;crItem(L,'calc','Caixa da operação em 12 meses'+(CX.cl==='frota'?' antes da frota':'')+': '+crF(fop)+' = '+num(cv,2)+'× o lucro recorrente.'+(CX.cl==='ctr'?' Inclui obras de concessão misturadas (ativo de contrato).':''),cv<0.7&&CX.cl!=='ctr'?1:cv>=1?-1:0)}else crItem(L,'nd','Conversão em caixa: fluxo de caixa operacional incompleto.');
  /* 3. margens */
  var mg=null,mg0=null;if(eb12!=null&&rec12>0)mg=eb12/rec12;if(eb8!=null&&rec8>0)mg0=eb8/rec8;
  var inc=null;if(mg!=null&&mg0!=null){var dm=(mg-mg0)*100,rr=rec8>0?rec12/rec8-1:null,tm='Margem EBIT: '+pf.format(mg*100)+'% nos últimos 12 meses contra '+pf.format(mg0*100)+'% nos 12 anteriores ('+(dm>=0?'+':'−')+pf.format(Math.abs(dm))+' p.p.)'+(rr!=null?'; receita '+crPP(rr)+'%':'')+'.',sm=dm>=2?-1:0;
    if(dm<=-2){if(T.nu<3)tm+=' Tendência não verificável: poucos trimestres comparáveis.';
      else if(T.pers){sm=1;tm+=' Tendência estatística (sozinha, não prova deterioração estrutural): '+T.neg+' dos últimos '+T.nu+' trimestres ficaram abaixo do mesmo trimestre do ano anterior e a margem de 12 meses '+(T.k>=2?'cai há '+T.k+' trimestres seguidos':'não voltou a subir')+(T.acel?'; a queda está acelerando':'')+'.'}
      else tm+=' Parece pontual, não tendência: '+(T.neg<3?'só '+T.neg+' dos últimos '+T.nu+' trimestres '+(T.neg===1?'ficou':'ficaram')+' abaixo do mesmo trimestre do ano anterior':'a margem de 12 meses voltou a subir no último trimestre')+'. Acompanhar.';
      if(rr>=0.03)tm+=' A receita cresce e a margem cai.';if(at.k==='ge'||cic)tm+=' Em '+(at.k==='ge'?'geração':'setor cíclico')+' pode ser condição temporária; os balanços não separam isso.'}
    crItem(L,'fato',tm,sm);
    /* crescimento cria valor? margem incremental = EBIT a mais ÷ receita a mais */
    if(rr!=null&&eb8!=null&&rec12!==rec8){inc=(eb12-eb8)/(rec12-rec8);var eg=eb8>0?eb12/eb8-1:null;
      crItem(L,'calc','Crescimento: receita '+crPP(rr)+'%'+(eg!=null?', EBIT '+crPP(eg)+'%':'')+'. '+(rr>=0.03?'Cada R$ 100 a mais de receita '+(inc>=0?'trouxe R$ '+num(inc*100,0)+' de EBIT':'veio com R$ '+num(-inc*100,0)+' a menos de EBIT')+', contra margem anterior de '+pf.format(mg0*100)+'%: '+
        (inc>=mg0?'o crescimento mantém ou melhora a rentabilidade.':inc>0?'o crescimento traz mais volume com rentabilidade menor.':'o crescimento não trouxe EBIT a mais.'):rr>-0.03?'Receita praticamente estável: sem crescimento para medir.':'A receita caiu.'),0)}
    if(dm<=-2||(rr>=0.03&&inc!=null&&inc<mg0))crCausa(L,t,n,{rec12:rec12,rec8:rec8,at:at,cic:cic,sub:sub})}  /* 4. dívida */
  crDivida(L,t,n,{dl:dl,dl4:dl4,eb12:eb12,eb8:eb8,fco12:fco12,lim:def||reg?5:3.5,at:at,sub:sub,cx:CX});
  if(CX.cl)crItem(L,CX.cl==='inv'||CX.cl==='frota'?'calc':'nd',crCaixaTxt(CX),0);
  /* 5. WACC × ROIC */
  var tx=null;try{tx=bkTaxa()}catch(e){}var rf=tx?(tx.medio!=null?tx.medio:tx.selic):13,mc=F.pvp>0&&F.pl_r>0?F.pvp*F.pl_r:null,dv=last.div,w=null;
  if(mc&&dv!=null){var bu=def?0.6:cic?1:0.8,de=dv/mc,lev=eb12>0&&dl!=null?dl/eb12:0,sp=lev<=1?1.5:lev<=3?2.5:4,kd=(rf+sp)*(1-CRT),wa=function(b,erp){var bl=b*(1+(1-CRT)*de),ke=rf+bl*erp;return (mc*ke+dv*kd)/(mc+dv)};
    w={c:wa(bu,CRERP),lo:wa(bu-0.2,CRERP-1),hi:wa(bu+0.2,CRERP+1),bu:bu,de:de,rf:rf,sp:sp}}
  if(w&&F.roic!=null&&F.roic!==0){var wt='Custo de capital (WACC estimado'+(reg?', método geral':'')+'): '+pf.format(w.c)+'% (faixa '+pf.format(w.lo)+'% a '+pf.format(w.hi)+'%). ROIC '+(reg?'contábil ':'')+'do dia: '+pf.format(F.roic)+'%.';
    if(F.roic>w.hi)crItem(L,'est',wt+' Cria valor: o retorno sobre o capital supera o custo.',-1);
    else if(reg)crItem(L,'est',wt+' Abaixo do WACC convencional'+(F.roic>=w.lo?' (dentro da faixa)':'')+'.'+(at.misto?' Limitação: '+at.txt+'.':'')+' Na parte regulada o retorno vem da regulação (base de ativos, revisões tarifárias, concessões e contratos), e o ROIC contábil pode não mostrar o retorno econômico: isso não prova destruição de valor.',F.roic<w.lo?1:0);
    else crItem(L,'est',wt+(F.roic<w.lo?' Destrói valor: o retorno não paga o custo do capital.':' Empata com o custo do capital.'),F.roic<w.lo?2:1)}
  else{conf-=10;crItem(L,'nd','ROIC ou valor de mercado indisponível: não deu para comparar o retorno com o custo de capital.')}
  if(reg){conf-=10;crItem(L,'nd','Retorno regulatório permitido (WACC regulatório), base de ativos regulatória e sua evolução: não disponíveis (notas técnicas da agência reguladora e Formulário de Referência). Sem eles, a comparação ROIC × WACC é só indicativa.')}
  /* 6. estresse */
  var es=null;if(rec12>0&&eb12!=null){var xs=[],ys=[];t.forEach(function(q){if(q.rec>0&&q.ebit!=null){xs.push(q.rec);ys.push(q.ebit)}});var mx=xs.reduce(function(a,b){return a+b},0)/xs.length,my=ys.reduce(function(a,b){return a+b},0)/ys.length,sxx=0,sxy=0;
    var syy=0;xs.forEach(function(x,i){sxx+=(x-mx)*(x-mx);sxy+=(x-mx)*(ys[i]-my);syy+=(ys[i]-my)*(ys[i]-my)});var sl=sxx>0?sxy/sxx:null,r2=sxx>0&&syy>0?sxy*sxy/(sxx*syy):0,it0=sl!=null?my-sl*mx:null,rs=rec12*0.85,
    ebA=sl!=null&&sl>0&&sl<1&&it0<0&&r2>=0.5?sl*rs+it0*4:null,/* custo fixo só quando a reta explica bem (R² ≥ 0,5) */
    mgs=t.filter(function(q){return q.rec>0&&q.ebit!=null}).map(function(q){return q.ebit/q.rec}).sort(function(a,b){return a-b}),pm=mgs[Math.floor((mgs.length-1)*0.25)],/* margem ruim = percentil 25 dos trimestres, não o pior (um trimestre de baixa contábil distorce) */ebB=pm*rs,ebS=ebA!=null?Math.min(ebA,ebB):ebB,desp=rf12!=null&&rf12<0?-rf12:0,
    luS=(ebS+(rf12||0))>0?(ebS+(rf12||0))*(1-R.al):ebS+(rf12||0),cob=desp>0?ebS/desp:null,alav=dl!=null&&ebS>0?dl/ebS:null,lim=def?5:3.5,/* negócio regulado/defensivo aguenta mais dívida */
    ok=luS>0&&ebS>0&&(cob==null||cob>=1.5)&&(alav==null||alav<=lim),quebra=luS<=0||ebS<=0||(cob!=null&&cob<1)||(alav!=null&&alav>lim*1.5);
    es={ok:ok,quebra:quebra,luS:luS,ebS:ebS,cob:cob,alav:alav,lim:lim,fixo:ebA!=null?-it0*4:null,ebA:ebA,ebB:ebB};
    crItem(L,'est','Estresse (receita −15%'+(es.fixo?', custo fixo estimado de '+crF(es.fixo)+' por ano':'')+', margem do quarto pior dos trimestres): EBIT de '+crF(ebS)+', lucro de '+crF(luS)+(cob!=null?', cobertura de juros '+num(cob,1)+'×':', sem despesa financeira líquida')+(alav!=null?', dívida líquida '+num(alav,1)+'× o EBIT':'')+(alav!=null?' (limite '+num(lim,1)+'×)':'')+'. '+(ok?'Resiste.':quebra?'Não resiste.':'Aperta: passa no lucro, mas fica no limite.'),ok?-1:quebra&&dl!=null&&dl>0?2:1)}
  crItem(L,'nd','Capital de giro no estresse: não disponível.');
  /* 7. setor */
  if(at.k&&at.k!=='reg')crItem(L,'setor','Atividade principal (classificação do app): '+at.txt+'.',0);
  if(CRSET[sub]&&at.k!=='ge')crItem(L,'setor','O setor ('+sub+') costuma depender '+CRSET[sub]+'.',cic?1:0);else if(cic)crItem(L,'setor','Setor cíclico ('+sub+'): o lucro sobe e desce com a economia.',1);
  /* 8. não disponíveis */
  ['Concentração de clientes','Poder de preço e vantagem competitiva','Processos judiciais, regulação e governança'].forEach(function(x){conf-=10;crItem(L,'nd',x+': não disponível (está no Formulário de Referência da CVM, em texto).')});
  conf=Math.max(0,conf);
  /* preço */
  var fx=o&&o.fx,plr=mc&&lr12>0?mc/lr12:null,caro=(fx&&fx.ok&&o.d&&o.d.price>fx.oti)||(plr!=null&&plr>20),ms=fx&&fx.ok&&isFinite(fx.ms)?fx.ms:null;
  if(plr!=null)crItem(L,'calc','P/L sobre o lucro recorrente: '+num(plr,1)+'.'+(ms!=null?(ms<-1?' Preço muito acima do cenário conservador da faixa.':' Margem até o cenário conservador da faixa: '+(ms>=0?'':'−')+pf.format(Math.abs(ms*100))+'%.'):''),caro?1:0);
  /* combinação ROIC < WACC + margem caindo + dívida subindo: ressalva grave explicada, nunca reprovação */
  if(!reg&&w&&F.roic!=null&&F.roic<w.lo&&mg!=null&&mg0!=null&&mg<mg0-0.02&&dl!=null&&dl4!=null&&eb12>0&&(dl-dl4)/eb12>0.3){/* dívida subindo de verdade: mais de 0,3× o EBIT em um ano */var kd2=0;for(var j2=n-1;j2>0&&t[j2].dl!=null&&t[j2-1].dl!=null&&t[j2].dl>t[j2-1].dl;j2--)kd2++;
    var a0=eb8>0&&dl4!=null?dl4/eb8:null,a1=eb12>0?dl/eb12:null;
    crItem(L,'calc','Combinação de alerta: ROIC abaixo do custo de capital, margem caindo e dívida subindo ao mesmo tempo. Há quanto tempo: margem de 12 meses caindo há '+T.k+(T.k===1?' trimestre':' trimestres')+', dívida líquida subindo há '+kd2+(kd2===1?' trimestre':' trimestres')+'. Acelerando: '+
      (T.ult==null||T.ant==null?'não dá para medir':T.acel?'sim (último trimestre '+crPP(T.ult)+' p.p. contra o mesmo do ano anterior; antes, '+crPP(T.ant)+' p.p.)':'não (último trimestre '+crPP(T.ult)+' p.p.; antes, '+crPP(T.ant)+' p.p.)')+
      '. Caixa: '+(fco12==null?'não disponível':fco12>0?'a operação ainda gera caixa ('+crF(fco12)+' em 12 meses'+(lr12>0?', '+num(fco12/lr12,2)+'× o lucro recorrente':'')+')':'a operação não gerou caixa em 12 meses ('+crF(fco12)+')')+
      '. Dívida: '+(a0!=null&&a1!=null?'de '+num(a0,1)+'× para '+num(a1,1)+'× o EBIT de 12 meses ('+(a1>a0+0.3?'mais difícil de sustentar':'sem piora relevante')+')':'relação com o EBIT não disponível')+
      '. Explicação: '+(cic?'setor cíclico, pode ser conjuntural; confirmar no release de resultados':'não disponível nos números; confirmar no release de resultados')+'. Ressalva grave, não reprovação.',2)}
  /* completude dos dados × confiança da análise (não é probabilidade) */
  var gap=(n<8?1:0)+(eb12==null?1:0)+(fco12==null?1:0)+(rf12==null?1:0)+(w&&F.roic?0:1),ev={fin:gap?gap>=2?'baixa':'média':'alta',qual:'limitada',reg:reg?'não verificado':null,
    falta:['concentração de clientes','poder de preço','processos e governança'].concat(reg?['retorno regulatório e base de ativos']:[])};
  /* classificação */
  var gr=L.filter(function(x){return x.s>=2}),re=L.filter(function(x){return x.s===1}),fa=L.filter(function(x){return x.s<0}),c,nn=null;try{nn=notaNova(tk)}catch(e){}
  var rej=L.some(function(x){return x.s>=3})||(es&&es.quebra&&dl!=null&&dl>0&&!(es.luS>0&&es.ebS>0));/* reprova só com prejuízo comprovado (recorrente ou no estresse, com dívida); o resto vira ressalva */
  if(cic&&es&&es.ok&&ms!=null&&ms>=0.2)L.forEach(function(x){if(x.tp==='setor'&&x.s===1){x.s=0;x.t+=' Compensado: resiste ao estresse e tem margem de segurança de '+pf.format(ms*100)+'%.'}});
  re=L.filter(function(x){return x.s===1});
  if(rej)c='rej';else if(conf<50||gr.length>=2)c='obs';else if(nn&&nn.p&&nn.p.qual>=7&&!gr.length&&caro)c='boa';else if(re.length||gr.length)c='ress';else c='ok';
  /* calcanhar de Aquiles: a ressalva mais grave (grave > estresse > margem > recorrente > setor) */
  var pri=function(x){return x.s*10+(/^Combinação/.test(x.t)?6:/Estresse/.test(x.t)?5:/Margem EBIT/.test(x.t)?4:/Lucro de 12/.test(x.t)?3:/Dívida/.test(x.t)?2:x.tp==='setor'?1:0)},cal=L.filter(function(x){return x.s>=1}).sort(function(a,b){return pri(b)-pri(a)})[0]||null;
  var r={v:CRV,tk:tk,c:c,conf:conf,comp:conf,ev:ev,reg:reg,T:T,it:L,cal:cal,es:es,w:w,lr12:lr12,lu12:lu12,plr:plr,ms:ms,cic:cic,mg:mg,mg0:mg0};r.r10=crRespostas(r,nn);return r}
/* as 10 perguntas, respondidas só com o que o Crivo achou (o que não se sabe aparece como "não disponível") */
function crRespostas(r,nn){var L=r.it,tem=function(re){return L.filter(function(x){return re.test(x.t)})[0]},sim=function(b){return b?'Sim':'Não'},q=nn&&nn.p&&nn.p.qual;
  var luc=tem(/^Lucro de 12/),ws=tem(/WACC/),es=r.es,mg=tem(/^Margem EBIT/),cr=tem(/^Crescimento/);
  return [['A empresa é boa?',q==null?'Sem dado de qualidade.':q>=7?'Sim pelos números: Qualidade '+num(q,1)+' nos 5 pilares.':q>=5?'Mediana: Qualidade '+num(q,1)+'.':'Fraca: Qualidade '+num(q,1)+'.'],
    ['Os lucros são sustentáveis?',luc?(luc.s>=1?'Em parte: '+luc.t:'Sim, o lucro reportado está perto do recorrente.'):'Não disponível.'],
    ['Existe vantagem competitiva duradoura?','Não disponível: depende de informação qualitativa (poder de preço, clientes, concorrência).'+(ws&&ws.s<0?' O retorno acima do custo de capital é um sinal a favor.':'')],
    ['Qual é o maior risco estrutural?',r.cal?r.cal.t:'Nenhum dos testes do Crivo apontou fragilidade.'],
    ['O que pode fazer a empresa piorar?',[mg&&mg.s>=1?'margem continuar caindo':'',r.cic?'virada do ciclo do setor':'',es&&!es.ok?'queda de receita (não resiste ao estresse)':''].filter(Boolean).join('; ')||'Nada específico nos números; ver as informações não disponíveis.'],
    ['O que pode fazê-la melhorar?',mg&&mg.s>=1?'Recuperar a margem EBIT de '+pf.format((r.mg0||0)*100)+'%.':'Manter margens e crescer a receita.'],
    ['O negócio é previsível?',r.cic?'Menos: setor cíclico.':'Mais: setor não cíclico.'],
    ['O valuation é atrativo?',r.plr==null?'Não disponível.':(r.ms!=null?(r.ms>=0?'Sim: '+pf.format(r.ms*100)+'% de margem até o cenário conservador.':'Não: preço acima do cenário conservador.'):'P/L recorrente de '+num(r.plr,1)+'.')],
    ['Principal argumento para NÃO comprar?',r.cal?r.cal.t:'Informações qualitativas não disponíveis: a análise só viu números.'],
    ['Merece entrar na carteira de longo prazo?',{ok:'Passou no Crivo; para longo prazo, confira as informações não disponíveis.',ress:'Com ressalvas: só depois de entender o calcanhar de Aquiles.',obs:'Ainda não: faltam informações ou há ressalvas graves.',boa:'A empresa sim; o preço de hoje não.',rej:'Não pelos números.',na:'Não se aplica.'}[r.c]],
    ['O crescimento da receita está criando valor?',cr?cr.t.replace(/^Crescimento: /,'')+(ws?(ws.s<0?' E o retorno sobre o capital supera o custo.':r.reg?' Retorno regulatório não verificado.':' Mas o retorno sobre o capital não supera o custo.'):''):'Não disponível: faltam 8 trimestres de receita e EBIT.']]}
