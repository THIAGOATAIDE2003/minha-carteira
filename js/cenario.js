/* Aporte · js/cenario.js — Mercado › Analisar › Cenário econômico (1.151.0). Faz parte do app dividido em vários arquivos (veja a ordem em index.html).
   Lê MD.d.macro (robô, scripts/macro.py): Selic, IPCA, dólar, Focus (Selic por reunião, IPCA 12 meses, câmbio e PIB), EUA pelo FRED (Fed, inflação, juros de 2 e 10 anos),
   o termômetro dos próximos 3 meses (cen: rf = renda fixa, br = bolsa Brasil, ex = exterior; s = 1 favorável, 0 neutro, −1 cautela; por = o porquê) e o resumo da IA (cenIA).
   Preços do dia (dólar, petróleo, minério, juro de 10 anos) vêm da faixa (idxVal). Embaixo continuam o Banco Central (Copom) e o Medo e ganância.
   Descreve tendência, nunca certeza; nada aqui é recomendação. */
function cenNum(v,c){return v==null||!isFinite(v)?'—':pf.format(+(+v).toFixed(c==null?2:c))}
function cenIdx(k){try{var x=idxDef(k),o=idxVal(x);return o&&isFinite(o.v)?{v:o.v,p:o.p,t:idxFmt(x,o.v)}:null}catch(e){return null}}
var CENT={1:['▲ Favorável','gain'],0:['● Neutra','c2'],'-1':['▼ Cautela','loss']};
function cenTermo(c){if(!c)return '<p class="muted small cenvz">O termômetro chega com a próxima rodada do robô (de 15 em 15 minutos no pregão).</p>';
  var card=function(k,nome,tx){var x=c[k];if(!x)return '';var t=CENT[x.s]||CENT[0];return bal(tx+' '+x.por,'<small>'+nome+'</small><b class="'+t[1]+'">'+t[0]+'</b><span>'+esc(x.c||x.por)+'</span>').replace('class="bal"','class="bal cent" style="--k:var(--'+t[1]+')"')};
  return '<div class="cen3">'+card('rf','Renda fixa','Renda fixa (Tesouro, CDB, LCI): é favorável quando o juro real (Selic menos a inflação esperada) está alto e a Selic não deve cair logo.')+
    card('br','Bolsa Brasil','Bolsa do Brasil: corte de juros costuma ajudar as ações; juro real muito alto faz muita gente preferir a renda fixa.')+
    card('ex','Exterior','Exterior (EUA e mundo): juro do Fed subindo e juro de 10 anos alto costumam pesar nas bolsas e puxar o dólar para cima.')+'</div>'}
function cenRow(ic,nome,val,cl,sub,exp){return '<div class="cenr">'+'<i aria-hidden="true">'+ic+'</i><b>'+nome+'</b><span class="v num '+(cl||'')+'">'+val+'</span><small>'+sub+' '+bal(exp)+'</small></div>'}
/* agenda oficial (1.152.3): datas publicadas pelo Banco Central (Copom 2027, divulgado em 23/06/2026), pelo Fed (calendário revisado em 12/11/2026; a reunião de 26–27/10/2027 não tem decisão)
   e pelo IBGE (IPCA de dezembro em 12/01/2027). Atualizar quando sair o calendário do ano seguinte. [data da decisão, texto] */
var CENAG=[['2027-01-12','IPCA de dezembro (IBGE)'],['2027-01-27','Copom decide a Selic'],['2027-01-27','Fed decide os juros dos EUA'],['2027-03-17','Copom decide a Selic'],['2027-03-17','Fed decide os juros dos EUA'],
  ['2027-04-28','Copom decide a Selic'],['2027-04-28','Fed decide os juros dos EUA'],['2027-06-09','Fed decide os juros dos EUA'],['2027-06-16','Copom decide a Selic'],['2027-07-28','Fed decide os juros dos EUA'],['2027-08-04','Copom decide a Selic'],
  ['2027-09-15','Fed decide os juros dos EUA'],['2027-09-22','Copom decide a Selic'],['2027-10-27','Copom decide a Selic'],['2027-11-17','Fed decide os juros dos EUA'],['2027-12-08','Copom decide a Selic'],['2028-01-26','Fed decide os juros dos EUA']];
function cenAgenda(n){var td=today();return CENAG.filter(function(a){return a[0]>=td}).slice(0,n||3)}
function cenProxCopom(){var a=CENAG.filter(function(x){return x[0]>=today()&&/Copom/.test(x[1])})[0];return a?a[0].slice(8,10)+'/'+a[0].slice(5,7):''}
function cenHtml(){var M=MD.d&&MD.d.macro,h='',mais='';
  if(M){var s=M.selic||{},f2=M.focus2||{},sr=M.selicR||{},us=M.eua||{},yr=String(new Date().getFullYear()),px=(sr.prox||[]),ip=M.ipca12||{};
    var at=M.ts?new Date(M.ts*1000).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'';
    h+='<div class="cenhd"><span>Próximos 3 meses · tendência, não certeza</span><span>'+(at?'atualizado '+esc(at):'')+'</span></div>';
    h+='<h2 class="ih2 cenh">🌡️ Termômetro</h2>'+cenTermo(M.cen);
    var R=[],pc=cenProxCopom();
    var CR={'R8/2026':'2026-12-09','R1/2027':'2027-01-27','R2/2027':'2027-03-17','R3/2027':'2027-04-28','R4/2027':'2027-06-16','R5/2027':'2027-08-04','R6/2027':'2027-09-22','R7/2027':'2027-10-27','R8/2027':'2027-12-08'},td0=today();
    px=px.filter(function(r){var d=CR[r[0]];return !d||d>=td0});/* 1.152.3: o Focus de antes da reunião ainda traz a que já aconteceu (R8/2026 em 09/12): só as próximas */
    if(s.meta!=null){var n1=px[0],ex=n1?(Math.abs(n1[1]-s.meta)<0.125?'Focus espera manter':'Focus espera '+cenNum(n1[1])+'%'):'';
      R.push(cenRow('🇧🇷','Selic',cenNum(s.meta)+'%','',esc([pc?'Próximo Copom: '+pc:'',ex].filter(Boolean).join(' · ')),'É o juro básico do Brasil, decidido pelo Copom a cada 45 dias. Selic alta = renda fixa rende mais e empréstimo fica caro, o que costuma segurar a bolsa. Quando o mercado espera corte, as ações tendem a subir antes.'))}
    var fed=us.fed;if(fed&&fed.v!=null){var d=fed.v-(fed.v3m==null?fed.v:fed.v3m);
      R.push(cenRow('🇺🇸','Juros do Fed',cenNum(fed.v)+'%'+(d>0?' ▲':d<0?' ▼':''),d>0?'loss':d<0?'gain':'',fed.v>=4?'Juro alto nos EUA puxa dinheiro de países como o Brasil':'Juro mais baixo nos EUA ajuda países como o Brasil','É o juro básico dos EUA. Quando sobe, o dinheiro do mundo vai para os títulos americanos, que ficam mais rentáveis e seguros: sai de países como o Brasil, o dólar sobe e as bolsas tendem a cair. Quando cai, o contrário.'))}
    if(ip.v!=null){var f12=f2.ipca12f;R.push(cenRow('📈','Inflação Brasil (12m)',cenNum(ip.v,1)+'%',ip.v>4.5?'loss':'',(ip.v>3?'Acima':'Dentro')+' da meta de 3%'+(f12!=null?' · Focus vê '+cenNum(f12,1)+'% em 12 meses':''),'IPCA: quanto os preços subiram em 12 meses. Acima da meta, o Banco Central segura a Selic alta por mais tempo.'))}
    var dl=cenIdx('usd'),fc=(f2.cambio||{})[yr];if(dl||(M.dolar&&M.dolar.v))R.push(cenRow('💵','Dólar',dl?dl.t.replace(/(\d,\d\d)\d\d$/,'$1'):'R$ '+cenNum(M.dolar.v,2),dl&&dl.p?cls(dl.p):'',fc!=null?'Focus espera R$ '+cenNum(fc,2)+' no fim do ano':(M.dolar&&M.dolar.nivel==='alto'?'Acima da média de 12 meses':'Perto da média de 12 meses'),'Dólar alto deixa mais caro investir lá fora e importar; ajuda exportadoras (Vale, Suzano, frigoríficos). Sobe quando o mundo fica com medo ou o juro dos EUA sobe.'))
    var br=cenIdx('brent');if(br){var w=null;try{w=whyOf('brent')}catch(e){}var bt=br.p?(br.p>0?'Subiu ':'Caiu ')+pf.format(Math.abs(br.p))+'% hoje':'Preço do barril';
      R.push(cenRow('🛢️','Petróleo Brent','US$ '+num(br.v,0)+(br.p?' '+(br.p>0?'▲':'▼'):''),br.p?cls(br.p):'',bt+(w&&w.ok?' · o motivo está no':''),(w&&w.ok?'Hoje: '+w.t+' ':'')+'Mexe com Petrobras e PRIO, com a gasolina e com a inflação do mundo. Sobe com guerra e corte de produção da Opep; cai com medo de recessão.'))}
    var ir=cenIdx('iron');if(ir)R.push(cenRow('🇨🇳','China',ir.t.replace(/,\d\d$/,'')+' minério',ir.p?cls(ir.p):'','Compra minério e soja: mexe com Vale e agro','A China é a maior compradora de minério e soja do mundo: quando a economia dela desacelera, Vale, siderúrgicas e o agro sentem.'));
    h+='<h2 class="ih2 cenh">⚙️ O que move o mercado agora</h2><div class="cenl">'+R.join('')+'</div>';
    var AG=cenAgenda(3);if(AG.length)h+='<h2 class="ih2 cenh">📅 Agenda</h2><div class="cenag">'+AG.map(function(a){return '<div><span>'+a[0].slice(8,10)+'/'+a[0].slice(5,7)+'</span>'+esc(a[1])+'</div>'}).join('')+'</div>';
    var ia=M.cenIA;h+='<div class="cenia"><b>✦ Resumo do cenário</b>'+(ia&&ia.t?'<p>'+esc(ia.t)+'</p><small>Feito por IA com os números acima e as manchetes do dia; não é recomendação.</small>':'<p class="muted">O resumo chega com o robô, uma vez por dia.</p>')+'</div>';
    /* o que não estava no esboço fica em "Mais detalhes": juro de 10 anos, inflação dos EUA, PIB, Banco Central/Copom e Medo e ganância */
    var X=[],t10=cenIdx('tnx'),j10=t10?t10.v:(us.j10||{}).v,j2=(us.j2||{}).v;
    if(j10!=null)X.push(cenRow('🏦','Juro de 10 anos dos EUA',cenNum(j10)+'%','',j2!=null?(fed&&j2<fed.v?'O de 2 anos ('+cenNum(j2)+'%) abaixo do Fed: mercado espera corte':'O de 2 anos ('+cenNum(j2)+'%) acima do Fed: mercado espera alta'):'Título do Tesouro americano','É quanto o governo dos EUA paga para pegar dinheiro por 10 anos. Serve de base para o mundo todo: quando sobe muito, ações (principalmente de tecnologia) ficam menos atraentes.'));
    if(us.cpi12&&us.cpi12.v!=null)X.push(cenRow('🛒','Inflação EUA (12m)',cenNum(us.cpi12.v,1)+'%',us.cpi12.v>3?'loss':'','Meta do Fed: 2%','Inflação ao consumidor dos EUA. Acima de 2%, o Fed tende a manter ou subir os juros.'));
    var pib=f2.pib||{},py=pib[String(+yr+1)]!=null?String(+yr+1):(pib[yr]!=null?yr:null);if(py)X.push(cenRow('🏭','PIB do Brasil',cenNum(pib[py],1)+'%','','Focus espera para '+py,'Quanto a economia deve crescer. Crescimento forte ajuda o lucro das empresas; fraco, ajuda a Selic a cair.'));
    if(X.length)mais+='<div class="cenl">'+X.join('')+'</div>'}
  else h+='<div class="panel"><p class="muted" style="margin:0">O cenário chega com o robô. Volte em alguns minutos.</p></div>';
  try{mais+=bcHtml()}catch(e){}try{mais+=fgHtml()||''}catch(e){}
  return h+(mais?'<details class="cenmais"><summary>Mais detalhes: juros dos EUA, PIB, Copom e humor do mercado</summary><div class="cenmb">'+mais+'</div></details>':'')}
