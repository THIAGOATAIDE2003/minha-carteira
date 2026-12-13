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
/* (3) Contexto da dívida: bruta e líquida, EBITDA (EBIT + depreciação e amortização da DFC), caixa da operação e CAPEX (imobilizado, intangível e ativo de contrato) em 12 meses.
   Investimento = o CAPEX não coberto pelo caixa da operação explica 70% ou mais do aumento da dívida líquida; se a operação paga todo o CAPEX, o aumento veio de outros usos. Dívida mais rápida que a geração de caixa = dívida líquida cresce 10 p.p. acima do EBITDA. */
/* onde o investimento entra no caixa operacional (IFRS 15 nas concessões de energia; frota nas locadoras), o CAPEX da DFC não mede o investimento */
function crCpxOp(x){var k=x.at&&x.at.k;return k==='tr'?'transmissão, as obras entram no caixa operacional (ativo de contrato)':k==='di'?'distribuição, boa parte das obras entra no caixa operacional (ativo de contrato)':x.sub==='Aluguel de carros'?'locação de carros, a compra da frota entra no caixa operacional':''}
function crDivida(L,t,n,x){var op=crCpxOp(x);var dl=x.dl,dl4=x.dl4,eb12=x.eb12;if(dl==null||dl4==null||!(eb12>0))return;var dd=(dl-dl4)/eb12,ddl=dl-dl4,last=t[n-1],dv=last.div,dv4=n>=5?t[n-5].div:null;
  var da12=crSoma(t,'da',4),da8=n>=8?crSoma(t.slice(0,n-4),'da',4):null,cp12=crSoma(t,'capex',4),e12=da12!=null?eb12+da12:null,e8=da8!=null&&x.eb8!=null?x.eb8+da8:null,
    tx='Dívida líquida: '+crF(dl)+' hoje contra '+crF(dl4)+' há 4 trimestres ('+(dd>=0?'+':'−')+num(Math.abs(dd),1)+'× o EBIT de 12 meses)'+(dv!=null&&dv4!=null?'; dívida bruta de '+crF(dv4)+' para '+crF(dv):'')+'.',sv=dd>1?1:0;
  if(ddl>0&&dd>0.3){var a1=e12>0?dl/e12:null,a0=e8>0?dl4/e8:null,ge=e8>0&&e12!=null?e12/e8-1:null,gd=dl4>0?dl/dl4-1:null,rapido=gd!=null&&ge!=null&&gd>ge+0.1,
      fcl=cp12!=null&&x.fco12!=null?x.fco12-cp12:null,inv=!op&&fcl!=null&&x.fco12>0&&fcl<0&&-fcl>=0.7*ddl;
    tx+=' Em 12 meses: caixa da operação '+(x.fco12!=null?crF(x.fco12):'não disponível')+(op?'':', CAPEX '+(cp12!=null?crF(cp12)+', sobra depois do investimento '+crF(fcl):'não disponível (ou contas diferentes entre trimestres)'))+
      '. EBITDA de 12 meses '+(e12!=null?crF(e12)+(ge!=null?' ('+crPP(ge)+'%)':'')+'; dívida líquida ÷ EBITDA '+(a0!=null?'de '+num(a0,1)+'× para ':'')+num(a1,1)+'×':'não disponível')+'. '+
      (op?'Em '+op+' e não no CAPEX: com a DFC não dá para separar a dívida que financiou investimento da que teve outros usos.':x.fco12!=null&&x.fco12<=0?'A operação não gerou caixa: a dívida está cobrindo o dia a dia (deterioração financeira).':
        fcl==null?'Sem o CAPEX não dá para dizer se a dívida financiou investimento.':fcl>=0?'A operação pagou todo o investimento e sobrou caixa: o aumento da dívida veio de outros fatores (dividendos, aquisições, variação cambial da dívida em dólar ou juros incorporados; ver a DFC).':
        inv?'A dívida subiu para financiar investimento: o investimento não coberto pelo caixa da operação ('+crF(-fcl)+') explica '+pf.format(Math.min(-fcl/ddl,1)*100)+'% do aumento.':'O investimento não coberto pelo caixa da operação ('+crF(-fcl)+') explica só '+pf.format(-fcl/ddl*100)+'% do aumento: o resto veio de outros usos (dividendos, aquisições, câmbio ou juros; ver a DFC).')+
      (rapido?' A dívida cresce mais rápido que o EBITDA ('+crPP(gd)+'% contra '+crPP(ge)+'%): merece atenção.':ge!=null?' A geração de caixa acompanha a dívida.':'')+' Capacidade futura: depende do retorno desses investimentos (não disponível).';
    sv=inv&&!rapido&&a1!=null&&a1<=x.lim?0:dd>1||rapido||(x.fco12!=null&&x.fco12<=0)?1:0}
  crItem(L,'fato',tx,sv)}
