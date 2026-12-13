/* Aporte · js/crivo-tela.js — continuação de js/crivo.js (mesmo escopo global): painel do Crivo no Radar e aviso do Vigia no sininho. */
/* as perguntas (10 + crescimento), respondidas só com o que o Crivo achou (o que não se sabe aparece como "não disponível") */
function crRespostas(r,nn){var L=r.it,tem=function(re){return L.filter(function(x){return re.test(x.t)})[0]},sim=function(b){return b?'Sim':'Não'},q=nn&&nn.p&&nn.p.qual;
  var luc=tem(/^Lucro de 12/),ws=tem(/WACC/),es=r.es,mg=tem(/^Margem EBIT/),cr=tem(/^Crescimento/);
  return [['A empresa é boa?',q==null?'Sem dado de qualidade.':q>=7?'Sim pelos números: Qualidade '+num(q,1)+' nos 5 pilares.':q>=5?'Mediana: Qualidade '+num(q,1)+'.':'Fraca: Qualidade '+num(q,1)+'.'],
    ['Os lucros são sustentáveis?',luc?(luc.s>=1?'Em parte: '+luc.t:'Sim, o lucro reportado está perto do recorrente.'):'Não disponível.'],
    ['Existe vantagem competitiva duradoura?',(function(){var g=r.lg||{},s=[];if(g.roicMed!=null)s.push('ROIC mediano de '+pf.format(g.roicMed)+'% no histórico');if(g.gmAmp!=null)s.push('margem bruta '+(g.gmAmp<=5?'estável':'variável')+' ('+pf.format(g.gmAmp)+' p.p. de amplitude)');
      return s.length?'Sinais, não prova: '+s.join('; ')+'.'+(ws&&ws.s<0?' O retorno de hoje supera o custo de capital.':''):'Não disponível: depende de informação qualitativa (poder de preço, clientes, concorrência).'+(ws&&ws.s<0?' O retorno acima do custo de capital é um sinal a favor.':'')})()],
    ['Qual é o maior risco estrutural?',r.cal?r.cal.t:'Nenhum dos testes do Crivo apontou fragilidade.'],
    ['O que pode fazer a empresa piorar?',[mg&&mg.s>=1?'margem continuar caindo':'',r.cic?'virada do ciclo do setor':'',es&&!es.ok?'queda de receita (não resiste ao estresse)':''].filter(Boolean).join('; ')||'Nada específico nos números; ver as informações não disponíveis.'],
    ['O que pode fazê-la melhorar?',mg&&mg.s>=1?'Recuperar a margem EBIT de '+pf.format((r.mg0||0)*100)+'%.':'Manter margens e crescer a receita.'],
    ['O negócio é previsível?',(r.lg&&r.lg.mgMin!=null?'Margem EBIT de '+crPct(r.lg.mgMin)+' a '+crPct(r.lg.mgMax)+' no histórico'+(r.lg.estr?' (com mudança estrutural)':'')+'. ':'')+(r.cic?'Setor cíclico.':'Setor não cíclico.')],
    ['O valuation é atrativo?',r.plr==null?'Não disponível.':(r.ms!=null?(r.ms>=0?'Sim: '+pf.format(r.ms*100)+'% de margem até o cenário conservador.':'Não: preço acima do cenário conservador.'):'P/L recorrente de '+num(r.plr,1)+'.')],
    ['Principal argumento para NÃO comprar?',r.cal?r.cal.t:'Informações qualitativas não disponíveis: a análise só viu números.'],
    ['Merece entrar na carteira de longo prazo?',{ok:'Passou no Crivo; para longo prazo, confira as informações não disponíveis.',ress:'Com ressalvas: só depois de entender o calcanhar de Aquiles.',obs:'Ainda não: faltam informações ou há ressalvas graves.',boa:'A empresa sim; o preço de hoje não.',rej:'Não pelos números.',na:'Não se aplica.'}[r.c]],
    ['O crescimento da receita está criando valor?',cr?cr.t.replace(/^Crescimento: /,'')+(ws?(ws.s<0?' E o retorno sobre o capital supera o custo.':r.reg?' Retorno regulatório não verificado.':' Mas o retorno sobre o capital não supera o custo.'):''):'Não disponível: faltam 8 trimestres de receita e EBIT.']]}
/* ---------- tela (Radar) ---------- */
var CRTP={fato:['Fato','fato'],calc:['Cálculo','calc'],est:['Estimativa','est'],nd:['Não disponível','nd'],hip:['Hipótese','hip'],setor:['Setor','setor']};
function crSelo(c){return '<span class="crsel crs-'+c+'">'+crClassNome(c)+'</span>'}
function crivoHtml(r){if(!r)return '';var h='<div class="panel crv"><h2>🧪 Crivo <small>segunda opinião</small></h2><div class="crtop">'+crSelo(r.c)+'<span class="muted">completude '+r.comp+'%'+bal('Completude é quanto dos dados que o Crivo usa estava disponível. Não é probabilidade de acerto. Dado que falta não conta como risco: só aparece aqui.')+'</span></div>';
  if(r.ev)h+='<div class="crev"><p>Números financeiros: confiança <b>'+r.ev.fin+'</b></p><p>Análise qualitativa: <b>'+esc(r.ev.qual)+'</b></p>'+(r.ev.hist?'<p>Histórico anual: <b>'+esc(r.ev.hist)+'</b></p>':'')+(r.ev.reg?'<p>Retorno regulatório: <b>'+r.ev.reg+'</b></p>':'')+'<p class="muted">Não verificado: '+esc(r.ev.falta.join(', '))+'</p></div>';
  if(r.cal)h+='<div class="crcal"><b>Calcanhar de Aquiles</b><p>'+esc(r.cal.t)+'</p></div>';
  h+='<div class="crit">'+r.it.map(function(x){var k=CRTP[x.tp]||CRTP.calc;return '<p class="cri'+(x.s>=2?' g':x.s===1?' r':x.s<0?' f':'')+'"><span class="crtp crt-'+k[1]+'">'+k[0]+'</span>'+esc(x.t)+'</p>'}).join('')+'</div>';
  if(r.r10&&r.r10.length)h+='<details class="crr"><summary>As '+r.r10.length+' perguntas</summary>'+r.r10.map(function(x,i){return '<p><b>'+(i+1)+'. '+esc(x[0])+'</b><br>'+esc(x[1])+'</p>'}).join('')+'</details>';
  return h+'<p class="note">O Crivo tenta derrubar a tese antes de aprovar. Fato = número da empresa na CVM ou indicador do dia; Cálculo = conta do app com esses números; Estimativa = conta com premissas (escritas na frase); Não disponível = o app não sabe e isso só reduz a completude, não conta como risco. Hipótese = causa possível que os balanços não comprovam. Material para estudo, não é recomendação.</p></div>'}
/* ---------- Vigia: aviso quando uma ação sua piora no Crivo ---------- */
var CRVK=LS+'-crv',CRORD={ok:0,ress:1,boa:1,obs:2,rej:3,na:-1};
function crAlertas(){var r=null;try{r=opData()}catch(e){}if(!r||!r.M)return [];var st={};try{st=JSON.parse(localStorage.getItem(CRVK)||'{}')||{}}catch(e){st={}}var now=Date.now(),ch=0,o=[];
  r.M.forEach(function(x){var c=null;try{c=crivoFor(x.tk,x)}catch(e){}if(!c||c.c==='na'||c.conf===0)return;var e=st[x.tk];
    if(!e){st[x.tk]={c:c.c,ts:0};ch=1;return}
    if(e.c!==c.c){if(CRORD[c.c]>CRORD[e.c])e.w={de:e.c,para:c.c,ts:now,cal:c.cal?c.cal.t:''};else delete e.w;e.c=c.c;ch=1}});
  if(ch)try{localStorage.setItem(CRVK,JSON.stringify(st))}catch(e){}
  Object.keys(st).forEach(function(tk){var w=st[tk].w;if(w&&now-w.ts<7*864e5)o.push({tk:tk,ts:w.ts,tx:'Piorou no Crivo: '+crClassNome(w.para),sub:'Antes: '+crClassNome(w.de)+(w.cal?' · '+w.cal:'')})});return o}
