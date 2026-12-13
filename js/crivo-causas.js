/* Aporte · js/crivo-causas.js — continuação de js/crivo.js (mesmo escopo global; só chamado por crivoFor em tempo de uso).
   1.170.2 (revisão do Crivo): (1) atividade no setor elétrico, (2) de onde veio a queda de margem (custo × despesas) com as causas possíveis marcadas como
   hipótese, (3) contexto da dívida (bruta, líquida, EBITDA, caixa da operação, CAPEX). Fatos e cálculos só com números da CVM; o que os balanços não
   separam aparece como 'hip' (hipótese, não comprovada) ou 'nd' (não disponível). Nada aqui muda notas, pilares ou cálculos da carteira. */
/* (1) Setor elétrico por atividade principal (classificação do app pelo negócio de cada empresa; a B3 junta tudo em "Energia Elétrica").
   tr transmissão e di distribuição = receita regulada (RAP / base de remuneração); ge geração = contratos, mercado livre, preço e hidrologia;
   int integrada = mistura (os balanços não separam o resultado por atividade). Fora da lista = atividade não identificada (limitação explícita). */
var CREL={TAEE:'tr',ISAE:'tr',TRPL:'tr',ALUP:'tr',EQTL:'di',ENGI:'di',LIGT:'di',COCE:'di',CEEB:'di',CLSC:'di',EKTR:'di',ENMT:'di',CEBR:'di',REDE:'di',
  EGIE:'ge',AURE:'ge',ENEV:'ge',SRNA:'ge',CSRN:'ge',GEPA:'ge',EMAE:'ge',ELET:'int',AXIA:'int',CMIG:'int',CPLE:'int',CPFE:'int',NEOE:'int'};
var CRELT={tr:'transmissão: a receita é regulada (RAP), paga pela disponibilidade das linhas',di:'distribuição: tarifa e base de remuneração definidas nas revisões da ANEEL',
  ge:'geração: o retorno depende de contratos de longo prazo, do mercado livre, do preço da energia, da hidrologia e da disponibilidade das usinas, não da remuneração regulatória de uma base de ativos',
  int:'integrada (geração junto com transmissão ou distribuição): parte regulada, parte exposta a preço e hidrologia; os balanços não separam o resultado por atividade'};
function crAtiv(tk,sub){var rg=['Água e Saneamento','Gás','Exploração de Rodovias'];if(rg.indexOf(sub)>=0)return {k:'reg',reg:true,misto:false};
  if(sub!=='Energia Elétrica')return {k:null,reg:false,misto:false};var k=CREL[String(tk).slice(0,4)]||'?';
  return {k:k,reg:k!=='ge',misto:k==='int'||k==='?',txt:k==='?'?'atividade principal não identificada pelo app (transmissão, distribuição ou geração): o tratamento regulatório abaixo é só indicativo':CRELT[k]}}
/* (2) De onde veio a queda de margem: EBIT = receita + custo (3.02) + despesas operacionais líquidas (3.04), então
   Δ margem EBIT = Δ margem bruta − Δ (despesas ÷ receita). Só soma janelas completas de 4 trimestres. */
var CRCOM=['Exploração, Refino e Distribuição','Minerais Metálicos','Siderurgia','Papel e Celulose','Petroquímicos','Químicos Diversos','Agricultura','Carnes e Derivados','Açucar e Alcool','Fertilizantes e Defensivos'];/* commodities: a causa provável muda */
function crPc(v){return (v<0?'−':'')+pf.format(Math.abs(v*100))}
function crCausa(L,t,n,x){var c12=crSoma(t,'cpv',4),c8=n>=8?crSoma(t.slice(0,n-4),'cpv',4):null,o12=crSoma(t,'dop',4),o8=n>=8?crSoma(t.slice(0,n-4),'dop',4):null;
  var hip=x.at&&x.at.k==='ge'?'hidrologia (risco hidrológico), preço da energia no mercado livre, disponibilidade das usinas, preço e volume dos contratos':
    CRCOM.indexOf(x.sub)>=0?'preço da matéria-prima ou do produto no ciclo, volume vendido, câmbio':'custos operacionais (pessoal, frete, insumos), mix de serviços ou produtos, pressão de preço dos clientes, expansão com margem menor no início';
  if(c12==null||c8==null||o12==null||o8==null||!(x.rec12>0)||!(x.rec8>0)){crItem(L,'nd','De onde veio a queda (custo dos serviços × despesas): não disponível nos balanços deste aparelho ainda.');
    crItem(L,'hip','Causas possíveis, não comprovadas: '+hip+'. Confirmar no release de resultados e no relatório da administração.');return null}
  var mb=(x.rec12+c12)/x.rec12,mb0=(x.rec8+c8)/x.rec8,de=-o12/x.rec12,de0=-o8/x.rec8,db=(mb-mb0)*100,dd=(de-de0)*100,cus=-db>=dd;
  crItem(L,'calc','De onde veio a queda: margem bruta de '+pf.format(mb0*100)+'% para '+pf.format(mb*100)+'% ('+crPP(mb-mb0)+' p.p., custo dos serviços/produtos) e despesas operacionais líquidas de '+
    crPc(de0)+'% para '+crPc(de)+'% da receita ('+crPP(de-de0)+' p.p.; inclui equivalência patrimonial e outras receitas/despesas). Principal origem: '+(cus?'o custo cresceu mais que a receita.':'as despesas cresceram mais que a receita.'),0);
  crItem(L,'hip','Por que '+(cus?'o custo subiu':'as despesas subiram')+' (não comprovado pelos balanços, que não separam isso): '+(cus?hip:'despesas para sustentar o crescimento, gastos não recorrentes, menor resultado de coligadas (equivalência)')+
    '. Confirmar no release de resultados e no relatório da administração.'+(x.at&&x.at.k==='ge'?' A comparação com o mesmo trimestre do ano anterior já desconta a sazonalidade.':''));return cus?'custo':'despesas'}
/* (3) Caixa e investimento em 12 meses, sem depender de onde a empresa classifica o investimento na DFC:
   'inv'   investimento no fluxo de investimento (CAPEX = imobilizado, intangível, biológico, ativo de contrato);
   'frota' compra/venda de frota no fluxo operacional (locadoras): separável;
   'ctr'   variação do ativo de contrato no fluxo operacional (concessões): obra e recebimento misturados, não separável;
   'baixo' CAPEX do fluxo de investimento abaixo de 30% da depreciação: o investimento pode estar em outra linha (não quer dizer que não investe).
   Caixa livre = caixa da operação − CAPEX do fluxo de investimento. O que está no operacional já foi descontado do caixa da operação: não se subtrai de novo. */
function crCaixa(t){var s=function(k){return crSoma(t,k,4)},o={fco:s('fco'),cp:s('capex'),cpo:s('capop'),vno:s('venop'),ctr:s('ctr'),capt:s('capt'),amo:s('amort'),divp:s('divp'),da:s('da')};
  var ctr=t.slice(-4).filter(function(q){return q.ctr}).length>0;
  o.cl=o.cpo>0?'frota':ctr?'ctr':o.cp!=null&&o.da>0&&o.cp<0.3*o.da?'baixo':o.cp!=null?'inv':null;
  o.fcl=o.fco!=null&&o.cp!=null?o.fco-o.cp:null;o.fop=o.fco!=null&&o.cl==='frota'?o.fco+o.cpo-(o.vno||0):o.fco;return o}
function crCaixaTxt(o){if(!o||!o.cl)return '';var tx={inv:'Investimento classificado no fluxo de investimento (CAPEX '+crF(o.cp)+').',
  frota:'Frota no fluxo operacional: compras '+crF(o.cpo)+' e vendas de usados '+crF(o.vno||0)+' (frota líquida '+crF(o.cpo-(o.vno||0))+'), mais CAPEX de '+crF(o.cp||0)+' no fluxo de investimento. O caixa da operação ('+crF(o.fco)+') já vem descontado da frota; antes dela seria '+crF(o.fop)+'.',
  ctr:'Obras de concessão no fluxo operacional (variação do ativo de contrato de '+crF(o.ctr||0)+'): construção e recebimentos vêm misturados e não dá para separar o investimento; o CAPEX do fluxo de investimento ('+crF(o.cp||0)+') não mostra o investimento todo.',
  baixo:'O CAPEX do fluxo de investimento ('+crF(o.cp)+') é bem menor que a depreciação ('+crF(o.da)+'): o investimento pode estar classificado em outra linha. Isso não quer dizer que a empresa não investe.'}[o.cl];
  return tx+(o.fcl!=null?' Caixa livre (operação − investimento, sem contar duas vezes o que já está no operacional): '+crF(o.fcl)+'.':'')}
/* (4) Contexto da dívida. Necessidade de financiamento = investimento − caixa da operação. Fluxo de financiamento da DFC: captações, amortizações, dividendos/JCP.
   Dívida bruta do balanço também muda por juros, correção e câmbio (sem caixa); dívida líquida também pela variação do caixa. Tudo é associação, não prova de causa:
   a DFC não liga cada real a um uso. "Compatível com financiar investimento" = necessidade ≥ 70% do aumento da dívida líquida (e não é concessão com obra no operacional). */
function crDivida(L,t,n,x){var dl=x.dl,dl4=x.dl4,eb12=x.eb12;if(dl==null||dl4==null||!(eb12>0))return;var dd=(dl-dl4)/eb12,ddl=dl-dl4,last=t[n-1],q4=n>=5?t[n-5]:{},dv=last.div,dv4=q4.div,o=x.cx||{};
  var da12=o.da,da8=n>=8?crSoma(t.slice(0,n-4),'da',4):null,e12=da12!=null?eb12+da12:null,e8=da8!=null&&x.eb8!=null?x.eb8+da8:null,
    tx='Dívida líquida: '+crF(dl)+' hoje contra '+crF(dl4)+' há 4 trimestres ('+(dd>=0?'+':'−')+num(Math.abs(dd),1)+'× o EBIT de 12 meses)'+(dv!=null&&dv4!=null?'; dívida bruta de '+crF(dv4)+' para '+crF(dv):'')+'.',sv=dd>1?1:0;
  if(ddl>0&&dd>0.3){var a1=e12>0?dl/e12:null,a0=e8>0?dl4/e8:null,ge=e8>0&&e12!=null?e12/e8-1:null,gd=dl4>0?dl/dl4-1:null,rapido=gd!=null&&ge!=null&&gd>ge+0.1,
      nec=o.fcl!=null?-o.fcl:null,cl=o.capt!=null&&o.amo!=null?o.capt-o.amo:null,dp=o.divp,dB=dv!=null&&dv4!=null?dv-dv4:null,dcx=last.cx!=null&&q4.cx!=null?last.cx-q4.cx:null,
      compat=o.cl!=='ctr'&&o.fop>0&&nec!=null&&nec>0&&nec>=0.7*ddl;
    tx+=' Em 12 meses: caixa da operação '+(o.fco!=null?crF(o.fco):'não disponível')+(o.fcl!=null?(o.cl==='ctr'?'; depois do CAPEX do fluxo de investimento sobram '+crF(o.fcl)+' (as obras de concessão já estão dentro do caixa da operação)':nec>0?'; necessidade de financiamento (investimento maior que o caixa da operação) de '+crF(nec):'; a operação cobriu o investimento e sobrou '+crF(o.fcl)):'; investimento não disponível')+'.'+
      (cl!=null?' Fluxo de financiamento: captações '+crF(o.capt)+', amortizações '+crF(o.amo)+' (captação líquida '+crF(cl)+')':' Captações e amortizações: não disponíveis (ou contas diferentes entre trimestres)')+'; dividendos e JCP pagos '+(dp!=null?crF(dp):'não disponíveis')+'.'+
      (dB!=null?' Dívida bruta no balanço '+(dB>=0?'+':'−')+crF(Math.abs(dB))+(cl!=null?' (a diferença para a captação líquida vem de juros, correção monetária e câmbio, que não passam pelo caixa)':'')+';':'')+
      ' dívida líquida +'+crF(ddl)+(dcx!=null?' (inclui a variação do caixa, '+(dcx>=0?'+':'−')+crF(Math.abs(dcx))+')':'')+'.'+
      (e12!=null?' EBITDA de 12 meses '+crF(e12)+(ge!=null?' ('+crPP(ge)+'%)':'')+'; dívida líquida ÷ EBITDA '+(a0!=null?'de '+num(a0,1)+'× para ':'')+num(a1,1)+'×.':' EBITDA: não disponível.')+' Leitura: '+
      (o.fop!=null&&o.fop<=0?'a dívida subiu enquanto a operação consumiu caixa.':o.cl==='ctr'?'com as obras misturadas no caixa operacional, não dá para dizer quanto da dívida está ligado a investimento.':nec==null?'sem o investimento não dá para relacionar a dívida a ele.':
        nec>0?'os números são compatíveis com o investimento ter sido financiado com dívida: '+(cl!=null&&dp!=null?'a necessidade de financiamento ('+crF(nec)+') mais os dividendos ('+crF(dp)+') somam '+crF(nec+dp)+', e a captação líquida foi '+crF(cl)+' ('+pf.format(cl/(nec+dp)*100)+'% disso)':cl!=null?'a necessidade de financiamento ('+crF(nec)+') e a captação líquida ('+crF(cl)+'; dividendos não disponíveis)':'a necessidade de financiamento equivale a '+pf.format(nec/ddl*100)+'% do aumento da dívida líquida')+'.':
        'a operação cobriu todo o investimento, então o aumento da dívida não está associado a ele; aparece junto com '+(dp!=null&&dp>0?'dividendos e JCP de '+crF(dp)+', ':'')+'aquisições, câmbio ou juros (ver a DFC).')+
      ' A demonstração não liga cada real a um uso: é associação, não prova de causa.'+
      (rapido?' A dívida líquida cresce mais rápido que o EBITDA ('+crPP(gd)+'% contra '+crPP(ge)+'%): merece atenção.':ge!=null?' A geração de caixa acompanha a dívida.':'')+' Capacidade futura: depende do retorno desses investimentos (não disponível).';
    sv=compat&&!rapido&&a1!=null&&a1<=x.lim?0:dd>1||rapido||(o.fop!=null&&o.fop<=0)?1:0}
  crItem(L,'fato',tx,sv)}
