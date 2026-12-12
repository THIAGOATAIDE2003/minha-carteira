/* Aporte · js/acao-sobre.js — "Sobre a empresa" completo da página da ação (1.133.0, etapa 2 do redesenho).
   Só dados que o app já tem: resumo/cadastro da CVM (sobOf/sobResumo), pontos da Nota (stkAna pos/neg), sensibilidade do setor (macroSens),
   betas contra Ibovespa/dólar/petróleo/minério (mesmas contas do Risco), balanço dos 4 últimos trimestres (cvmQ: receita, lucro, EBIT, financeiro, IR)
   e uma tabela por setor (SKSET) com do que o setor depende e o que estudar. Nada inventado: o que falta não aparece. */
var SKSET=[
  [/Intermedi[aá]rios Financeiros|Bancos/,['Confiança: banco vive da reputação','Calote dos clientes (inadimplência)'],['Inadimplência: quantos clientes não pagam','Índice de Basileia: o colchão de segurança do banco','Provisões para calote e custo do crédito']],
  [/Seguradoras|Previd[eê]ncia/,['Sinistros: quanto paga de indenização'],['Sinistralidade (indenizações ÷ prêmios)','Quanto ganha aplicando o dinheiro dos clientes','Crescimento dos prêmios']],
  [/Servi[cç]os Financeiros Diversos/,['Volume negociado na bolsa'],['Volume diário negociado','Novos produtos e tarifas','Concorrência']],
  [/Energia El[eé]trica/,['Regras do governo (reajuste de tarifas)','Chuvas e nível dos reservatórios'],['Contratos e reajustes de tarifa','Dívida e juros','Novos projetos de geração ou transmissão']],
  [/[AÁ]gua e Saneamento/,['Contratos com estados e municípios','Regras do governo (tarifas)'],['Metas do marco do saneamento','Investimentos obrigatórios','Reajustes de tarifa']],
  [/Petr[oó]leo|Explora[cç][aã]o, Refino/,['Preço do petróleo','Decisões do governo sobre combustíveis'],['Produção diária de barris','Custo de extração por barril','Política de dividendos']],
  [/Minera[cç][aã]o|Minerais Met[aá]licos|Siderurgia/,['Preço do minério e do aço','Economia da China'],['Volume vendido e preço médio','Custo por tonelada','Demanda da China']],
  [/Papel e Celulose|Madeira/,['Preço da celulose em dólar'],['Preço da celulose','Custo por tonelada','Dívida em dólar']],
  [/Carnes|Agropecu[aá]ria|Agricultura|A[cç][uú]car|Alimentos/,['Preço do boi, dos grãos ou do açúcar','Clima e safra'],['Margem de cada produto','Ciclo do boi ou da safra','Exportações e novos mercados']],
  [/Tecidos|Vestu[aá]rio|Cal[cç]ados|Eletrodom[eé]sticos|Com[eé]rcio|Produtos Diversos|M[oó]veis|Utilidades Dom[eé]sticas/,['Consumo e renda das famílias','Crédito ao consumidor'],['Vendas nas mesmas lojas','Estoques e margem','Vendas pela internet']],
  [/Incorpora|Constru[cç][aã]o Civil|Intermedia[cç][aã]o Imobili[aá]ria/,['Crédito imobiliário e programas do governo'],['Lançamentos e vendas','Distratos (compras desfeitas)','Banco de terrenos']],
  [/Explora[cç][aã]o de Im[oó]veis/,['Ocupação e valor dos aluguéis'],['Taxa de ocupação','Vendas dos lojistas','Dívida e juros']],
  [/Transporte A[eé]reo/,['Preço do combustível','Dólar'],['Ocupação dos voos','Dívida e leasing','Preço das passagens']],
  [/Servi[cç]os M[eé]dico|Medicamentos|Sa[uú]de/,['Custos médicos dos clientes (sinistralidade)'],['Sinistralidade','Reajuste dos planos','Aquisições e integração']],
  [/Telecomunica/,['Concorrência e preço dos planos'],['Número de clientes','Receita por cliente','Investimento em rede (fibra, 5G)']],
  [/Educacionais/,['Financiamento estudantil'],['Captação de alunos','Evasão','Ensino a distância']],
  [/Rodovias|Ferrovi|Portu[aá]rio|Log[ií]stica|Transporte/,['Contratos de concessão e volume transportado'],['Volume transportado','Reajustes e prazo das concessões','Dívida e juros']],
  [/Aluguel de carros/,['Juros: a frota é comprada com dívida','Preço dos carros usados'],['Tamanho da frota e uso','Preço de revenda dos carros','Dívida e juros']],
  [/Programas e Servi[cç]os|Tecnologia|Computadores/,['Clientes renovando os contratos'],['Receita recorrente','Novos clientes','Margem']]
];
function skSetT(tk){var t='';try{var s=setorOf(tk);t=(s.g||'')+'|'+(s.s||'')+'|'+(s.k||'')}catch(e){}try{t+='|'+rkSect(tk,false).join('|')}catch(e){}
  for(var i=0;i<SKSET.length;i++)if(SKSET[i][0].test(t))return SKSET[i];return null}
/* para onde vai cada R$ 100 que entra: soma dos 4 últimos trimestres da CVM */
function skCem(tk){var q=cvmQ(tk);if(!q||q.length<4)return null;var L=q.slice(-4),S=[0,0,0,0,0],ok=[1,1,1,1,1];
  L.forEach(function(x){[2,3,4,5,6].forEach(function(i,j){if(x[i]==null||!isFinite(x[i]))ok[j]=0;else S[j]+=x[i]})});
  var rec=S[0],luc=S[1];if(!ok[0]||!ok[1]||!(rec>0))return null;var c=function(v){return v/rec*100};
  var imp=ok[4]?Math.max(0,-S[4]):0,fin=ok[3]?S[3]:0,jur=fin<0?-fin:0,op=ok[2]?rec-S[2]:rec-luc-imp-jur;
  var p={op:c(op),jur:c(jur),imp:c(imp),luc:c(luc)};p.out=100-p.op-p.jur-p.imp-p.luc;
  if(p.op<0||p.op>100&&luc>0)return null;
  return {p:p,rec:rec,luc:luc,ganho:fin>0?c(fin):0,ini:L[0][1]+'º tri '+L[0][0],fim:L[3][1]+'º tri '+L[3][0]}}
function skCemHtml(tk,fin){if(fin)return '';/* banco/seguradora: a receita do balanço (3.01) não é a receita toda, a conta enganaria */var C=skCem(tk);if(!C)return '';var p=C.p,r=function(v){return Math.round(v)};
  if(C.luc<0&&r(-p.luc)>=1)return '<h3 class="skh"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg>Para onde vai cada R$ 100 que entra</h3><p class="sktx">Gastou mais do que faturou: para cada R$ 100 que entraram, a empresa perdeu R$ '+r(-p.luc)+' no fim.</p><p class="sksrc">CVM · '+esc(C.ini)+' a '+esc(C.fim)+'</p>';
  var it=[['op',p.op,'para produzir e vender',''],['jur',p.jur,'juros das dívidas',''],['imp',p.imp,'impostos',''],['out',p.out,'outros (sócios minoritários, itens extraordinários)',''],['luc',Math.max(0,p.luc),r(p.luc)<1?'de lucro: praticamente nada sobrou':'sobram de lucro','']].filter(function(x){return r(x[1])>=1||x[0]==='luc'});
  return '<h3 class="skh"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg>Para onde vai cada R$ 100 que entra '+bal('Conta feita com o balanço oficial da CVM, somando os 4 últimos trimestres: de cada R$ 100 de receita, quanto foi para custos e despesas, juros, impostos e quanto sobrou de lucro.'+(C.ganho>=1?' A empresa ainda ganhou uns R$ '+r(C.ganho)+' a cada R$ 100 com aplicações financeiras.':''))+'</h3>'+
    '<div class="skbar">'+it.map(function(x){return '<span class="skc-'+x[0]+'" style="flex:'+Math.max(x[1],1).toFixed(1)+'"></span>'}).join('')+'</div>'+
    '<ul class="skleg">'+it.map(function(x){return '<li><i class="skc-'+x[0]+'"></i><b class="num">R$ '+r(x[1])+'</b> '+esc(x[2])+(x[3]?'<span class="muted">'+esc(x[3])+'</span>':'')+'</li>'}).join('')+'</ul><p class="sksrc">CVM · '+esc(C.ini)+' a '+esc(C.fim)+'</p>'}
/* do que mais depende: setor (juros/dólar), quanto acompanha petróleo/minério/dólar/bolsa, tabela do setor, controle do governo */
function skDep(tk,us,etf){var o=[],add=function(t,x){if(o.length<5&&!o.some(function(y){return y[0]===t}))o.push([t,x])};
  if(etf){add('Bolsas do mundo','Um fundo que copia um índice sobe e cai junto com as bolsas que tem dentro.');add('Dólar','Para quem investe em reais, o resultado também muda com o dólar.')}
  if(!us)try{var m=macroSens(tk);if(m){
    if(m.selic===1)add('Juros: Selic mais baixa ajuda','O setor ('+m.setor+') se beneficia de juro menor: '+m.rs+'.');else if(m.selic===-1)add('Juros: Selic alta ajuda','O setor ('+m.setor+') ganha com juro alto: '+m.rs+'.');
    else if(m.nq)add('Juros: efeito dos dois lados','Selic mais baixa '+m.nq+'; mais alta, '+m.na+'.');
    if(m.dolar===1)add('Dólar alto ajuda','A empresa '+m.rd+'.');else if(m.dolar===-1)add('Dólar alto atrapalha','A empresa tem '+m.rd+'.')}}catch(e){}
  var B={};try{var h=MD.d&&MD.d.hist&&MD.d.hist[tk],I=MD.d&&MD.d.idx||{};if(h&&h.w&&h.w.length>=30){var r=rkRet(rkSer(h.w));['brent','iron','usd','ibov','SPY'].forEach(function(k){var D=I[k];if(D&&D.w){var p=rkPair(r,rkRet(rkSer(D.w)));if(p)B[k]=p}})}}catch(e){}
  var cm={brent:'Preço do petróleo',iron:'Preço do minério de ferro'};['brent','iron'].forEach(function(k){var p=B[k];if(p&&p.c>=0.4)add(cm[k],'Nos últimos anos a ação subiu e caiu junto com o '+(k==='brent'?'petróleo':'minério')+' (correlação de '+num(p.c,2)+'; 1 seria igualzinho).')});
  if(!us&&B.usd&&Math.abs(B.usd.c)>=0.35)add(B.usd.c>0?'Dólar alto ajuda':'Dólar alto atrapalha','Nos últimos anos a ação '+(B.usd.c>0?'subiu':'caiu')+' quando o dólar subia (correlação de '+num(B.usd.c,2)+').');
  var st=us?null:skSetT(tk);if(st)st[1].forEach(function(t){add(t,'O que mais pesa nesse tipo de empresa.')});
  var bx=us?B.SPY:B.ibov,bn=us?'a bolsa americana (S&P 500)':'o Ibovespa';
  if(bx&&bx.b>=1.2)add('Bolsa: balança mais que '+(us?'a bolsa':'o Ibovespa'),'Quando '+bn+' sobe ou cai 1%, a ação costuma mexer uns '+pf.format(bx.b)+'%.');else if(bx&&bx.b>0&&bx.b<=0.7)add('Bolsa: balança menos que '+(us?'a bolsa':'o Ibovespa'),'Quando '+bn+' sobe ou cai 1%, a ação costuma mexer só uns '+pf.format(bx.b)+'%.');
  var e=us?null:(sobOf(tk)||(function(){var x=null;try{sibList(tk).some(function(t){x=sobOf(t);return !!x})}catch(y){}return x})()),gc=e&&e.ac?e.ac.filter(function(a){return a[3]&&/Uni[aã]o|Governo|Estado d|BNDES|Tesouro|Munic[ií]pio/i.test(a[0])})[0]:null;
  if(gc)add('Governo é o dono',gc[0]+' controla a empresa com '+(+gc[2]).toFixed(1).replace('.',',')+'% das ações com voto: decisões podem seguir a política, não só o lucro.');else if(e&&e.c&&/estatal|governo|p[uú]blic/i.test(e.c))add('Governo é o dono','Controle '+String(e.c).toLowerCase()+': decisões podem seguir a política, não só o lucro.');
  return o}
function skLista(t,ic,cor,it){if(!it.length)return '';return '<h3 class="skh '+cor+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+ic+'</svg>'+t+'</h3><ol class="skol '+cor+'">'+it.slice(0,5).map(function(x,i){return '<li><span class="skn1">'+(i+1)+'</span><span class="skit">'+esc(x[0])+'</span>'+(x[1]?bal(String(x[1]),null,x[0]):'')+'</li>'}).join('')+'</ol>'}
function skOrd(a){return (a||[]).map(function(x,i){return [x[0],x[1],x[2]||1,i]}).sort(function(a,b){return b[2]-a[2]||a[3]-b[3]})}
/* funcionários por região (FRE): {t: total, r: [[região, %]] só as com 1% ou mais} */
function skFunc(e){var f=e&&e.fu;if(!f||f.length!==6)return null;var t=f.reduce(function(a,b){return a+(+b||0)},0);if(!(t>0))return null;
  var n=['Norte','Nordeste','Centro-Oeste','Sudeste','Sul','Exterior'],r=f.map(function(v,i){return [n[i],Math.round(v/t*100)]}).filter(function(x){return x[1]>=1}).sort(function(a,b){return b[1]-a[1]});return {t:t,r:r}}
/* segmento de listagem da B3: nome curto e se conta como ponto forte */
function skGov(e){var g=e&&e.g;if(!g)return null;var t=/Novo Mercado/i.test(g)?'Novo Mercado':/N[ií]vel 2/i.test(g)?'Nível 2':/N[ií]vel 1/i.test(g)?'Nível 1':/Mais/i.test(g)?'Bovespa Mais':/B[aá]sico/i.test(g)?'Básico':g;
  return {t:t,bom:t==='Novo Mercado'||t==='Nível 2',x:t==='Novo Mercado'?'O segmento mais exigente da B3: só ações com voto e regras mais fortes de proteção a quem tem poucas ações.':'Segundo nível mais exigente da B3: regras mais fortes de proteção a quem tem poucas ações.'}}
function skSobre(tk,d,K,A){var us=d.cur==='USD',e=us?null:sobOf(tk),rs='',h='',gr='',sc='',tq=tk;
  if(!us&&!e)try{sibList(tk).some(function(t){var x=sobOf(t);if(x){e=x;tq=t}return !!x})}catch(x){}/* a unit pode não estar no cadastro: usa o da outra classe (mesma empresa) */
  try{rs=us?'':sobResumo(tq)}catch(x){}
  try{if(!us){var s=rkSect(tk,false);sc=s[1]||'';gr=s[0]!=='Outros'?s[0]:''}}catch(x){}
  var fin=/Intermedi|Bancos|Segur|Previd/.test(sc+'|'+(function(){try{var s=setorOf(tk);return (s.s||'')+'|'+(s.k||'')}catch(x){return ''}})());
  var I={faz:'<path d="M4 8h16v11H4z"/><path d="M9 8V5h6v3"/>',onde:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',forte:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
    fraco:'<path d="M7 13V4H4v9zM7 13l4 7c1.5 0 2.5-1 2-2.5L12 14h6a2 2 0 0 0 2-2.3l-1-6A2 2 0 0 0 17 4H7"/>',dep:'<path d="M12 3l9 16H3z"/><path d="M12 10v4M12 17v.5"/>',est:'<path d="M3 9l9-5 9 5-9 5z"/><path d="M7 11v5c3 2 7 2 10 0v-5"/>',fic:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M14 10h4M14 14h4M6 16c.5-1.5 5.5-1.5 6 0"/>'};
  /* o que faz */
  if(rs||e&&e.a)h+='<h3 class="skh"><svg viewBox="0 0 24 24" aria-hidden="true">'+I.faz+'</svg>O que faz</h3><p class="sktx">'+esc(rs||e.a)+'</p>'+(rs&&e&&e.a?'<details class="sobof"><summary>Texto oficial da CVM</summary><p class="sktx">'+esc(e.a)+'</p></details>':'');
  else if(!us)h+='<p class="muted small">A CVM não trouxe o cadastro dessa empresa (o que ela faz, sede e controle).</p>';
  if(!us)h+=skCemHtml(tk,fin);
  var sd=e?sobSede(e):'',fu=skFunc(e);if(sd||fu)h+='<h3 class="skh"><svg viewBox="0 0 24 24" aria-hidden="true">'+I.onde+'</svg>Onde atua'+(fu?' '+bal('Onde estão os '+num(fu.t,0)+' funcionários da empresa, por região, segundo o formulário de referência entregue à CVM.'):'')+'</h3><div class="skchips">'+(sd?'<span>Sede: '+esc(sd)+'</span>':'')+(fu?fu.r.map(function(x){return '<span class="skfu">'+esc(x[0])+' <b>'+x[1]+'%</b></span>'}).join(''):'')+'</div>'+(fu?'<p class="sksrc">Onde estão os funcionários · CVM</p>':'');
  var gv=skGov(e);if(A&&!A.etf){h+=skLista('O forte dela',I.forte,'skg',skOrd(A.pos).concat(gv&&gv.bom?[[gv.t+' na B3',gv.x]]:[]));h+=skLista('Pontos fracos',I.fraco,'skr',skOrd(A.neg))}
  h+=skLista('Do que mais depende',I.dep,'ska',skDep(tk,us,A&&A.etf));
  /* para estudar: o que olhar nesse setor + onde achar */
  var st=us?null:skSetT(tk),es=A&&A.etf?['Quais países, setores e empresas tem dentro','Taxa de administração','Quanto ele acompanha o índice que copia']:st?st[2]:['Lucro e receita dos últimos trimestres','Dívida e caixa','Planos da empresa (relatório de resultados)'],ur=function(u,t){return '<a class="skln" href="'+esc(safeUrl(u))+'" target="_blank" rel="noopener noreferrer">'+t+'</a>'},q=encodeURIComponent;
  h+='<h3 class="skh skb"><svg viewBox="0 0 24 24" aria-hidden="true">'+I.est+'</svg>Para estudar</h3><div class="skest"><ul>'+es.map(function(t){return '<li><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12l3 3 5-6"/></svg>'+esc(t)+'</li>'}).join('')+'</ul><div class="skchips">'+
    (e&&e.w?ur(/^https?:/i.test(e.w)?e.w:'https://'+e.w,'Site da empresa'):'')+(us?ur('https://finance.yahoo.com/quote/'+q(tk),'Yahoo Finance'):ur('https://www.google.com/search?q='+q(tk+' relações com investidores'),'Relações com investidores')+ur('https://statusinvest.com.br/acoes/'+q(tk.toLowerCase()),'Balanços e histórico'))+'</div></div>';
  /* ficha */
  var nm='';try{nm=us?'':nomeEmp(tk)||''}catch(x){}
  var li=function(k,v){return v?'<div><span>'+k+'</span><b>'+esc(v)+'</b></div>':''},mc=K&&K.mc?(us?'US$ ':'R$ ')+(K.mc>=1e9?num(K.mc/1e9,1)+' bi':num(K.mc/1e6,0)+' mi'):'';
  var fi=li('Setor',us?(d.sector||''):[gr,sc].filter(function(x,i,a){return x&&a.indexOf(x)===i}).join(' · '))+li('Constituída em',e&&e.f?e.f+(sobIdade(e)?' ('+sobIdade(e)+')':''):'')+li('Controle',e&&e.c)+li('Funcionários',fu?num(fu.t,0):'')+li('Governança na B3',gv?gv.t:'')+li('Valor de mercado',mc)+li('Nome oficial',nm);
  if(fi)h+='<h3 class="skh"><svg viewBox="0 0 24 24" aria-hidden="true">'+I.fic+'</svg>Ficha</h3><div class="anc">'+fi+'</div>';
  var p1=function(v){return (+v).toFixed(1).replace('.',',')};if(e&&e.ac&&e.ac.length)h+='<h3 class="skh"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2c2.8.3 5 2.6 5 5.8"/></svg>Maiores donos '+
bal('Quem tem as ações da empresa, segundo o formulário de referência entregue à CVM. O número é a parte de todas as ações; "manda" marca quem controla a empresa, com a parte das ações que votam.')+'</h3><ul class="skdon">'+e.ac.map(function(a){var w=Math.max(1,
Math.min(100,a[1]));return '<li><span class="skdn">'+esc(a[0])+(a[3]?' <em>manda'+(a[2]>0?' · '+p1(a[2])+'% dos votos':'')+'</em>':'')+'</span><b class="num">'+p1(a[1])+'%</b><i style="width:'+w.toFixed(1)+'%"'+(a[3]?' class="ctl"':'')+'></i></li>'}).join('')+
'</ul><p class="sksrc">CVM · formulário de referência</p>';
  var ts=MD.d&&(MD.d.ts||MD.d.at),dt=ts?new Date(typeof ts==='number'&&ts<1e12?ts*1000:ts):null;
  return '<section class="panel sksob"><h2><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21V8l8-5 8 5v13"/><path d="M9 21v-6h6v6M8 10h.01M12 10h.01M16 10h.01"/></svg>Sobre a empresa</h2>'+h+
    '<p class="sksrc">'+(dt&&isFinite(dt)?'Dados de '+dt.toLocaleDateString('pt-BR')+' · ':'')+'Fontes: '+(us?'Finnhub, Yahoo':'CVM, Fundamentus')+' e contas do próprio app. Para estudar, não é recomendação.</p></section>'}
