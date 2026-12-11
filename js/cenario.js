/* Aporte · js/cenario.js — Mercado › Analisar › Cenário econômico (1.151.0). Faz parte do app dividido em vários arquivos (veja a ordem em index.html).
   Lê MD.d.macro (robô, scripts/macro.py): Selic, IPCA, dólar, Focus (Selic por reunião, IPCA 12 meses, câmbio e PIB), EUA pelo FRED (Fed, inflação, juros de 2 e 10 anos),
   o termômetro dos próximos 3 meses (cen: rf = renda fixa, br = bolsa Brasil, ex = exterior; s = 1 favorável, 0 neutro, −1 cautela; por = o porquê) e o resumo da IA (cenIA).
   Preços do dia (dólar, petróleo, minério, juro de 10 anos) vêm da faixa (idxVal). Embaixo continuam o Banco Central (Copom) e o Medo e ganância.
   Descreve tendência, nunca certeza; nada aqui é recomendação. */
function cenNum(v,c){return v==null||!isFinite(v)?'—':pf.format(+(+v).toFixed(c==null?2:c))}
function cenIdx(k){try{var x=idxDef(k),o=idxVal(x);return o&&isFinite(o.v)?{v:o.v,p:o.p,t:idxFmt(x,o.v)}:null}catch(e){return null}}
var CENT={1:['▲ Favorável','gain'],0:['● Neutra','c2'],'-1':['▼ Cautela','loss']};
function cenTermo(c){if(!c)return '<p class="muted small cenvz">O termômetro chega com o robô (rodada completa, todo dia às 18h40).</p>';
  var card=function(k,nome,tx){var x=c[k];if(!x)return '';var t=CENT[x.s]||CENT[0];return bal(tx+' '+x.por,'<small>'+nome+'</small><b class="'+t[1]+'">'+t[0]+'</b><span>'+esc(x.por)+'</span>').replace('class="bal"','class="bal cent" style="--k:var(--'+t[1]+')"')};
  return '<div class="cen3">'+card('rf','Renda fixa','Renda fixa (Tesouro, CDB, LCI): é favorável quando o juro real (Selic menos a inflação esperada) está alto e a Selic não deve cair logo.')+
    card('br','Bolsa Brasil','Bolsa do Brasil: corte de juros costuma ajudar as ações; juro real muito alto faz muita gente preferir a renda fixa.')+
    card('ex','Exterior','Exterior (EUA e mundo): juro do Fed subindo e juro de 10 anos alto costumam pesar nas bolsas e puxar o dólar para cima.')+'</div>'}
function cenRow(ic,nome,val,cl,sub,exp){return '<div class="cenr">'+'<i aria-hidden="true">'+ic+'</i><b>'+nome+'</b><span class="v num '+(cl||'')+'">'+val+'</span><small>'+sub+' '+bal(exp)+'</small></div>'}
function cenHtml(){var M=MD.d&&MD.d.macro,h='';
  if(M){var s=M.selic||{},f2=M.focus2||{},sr=M.selicR||{},us=M.eua||{},yr=String(new Date().getFullYear()),px=(sr.prox||[]),ip=M.ipca12||{};
    var at=M.ts?new Date(M.ts*1000).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'';
    h+='<div class="cenhd"><span>Próximos 3 meses · tendência, não certeza</span><span>'+esc(at)+'</span></div>';
    h+='<h2 class="ih2 cenh">🌡️ Termômetro</h2>'+cenTermo(M.cen);
    var R=[];
    if(s.meta!=null){var n1=px[0],sub=n1?'Focus espera '+cenNum(n1[1])+'% na próxima reunião'+(px[1]?' e '+cenNum(px[1][1])+'% na seguinte':''):(M.regime&&M.regime.r?'Selic '+({caindo:'em queda',subindo:'em alta',estavel:'estável'}[M.regime.r]||''):'');
      R.push(cenRow('🇧🇷','Selic',cenNum(s.meta)+'%','',esc(sub),'É o juro básico do Brasil, decidido pelo Copom a cada 45 dias. Selic alta = renda fixa rende mais e empréstimo fica caro, o que costuma segurar a bolsa. Quando o mercado espera corte, as ações tendem a subir antes.'))}
    var fed=us.fed;if(fed&&fed.v!=null){var d=fed.v-(fed.v3m==null?fed.v:fed.v3m);
      R.push(cenRow('🇺🇸','Juros do Fed',cenNum(fed.v)+'%'+(d>0?' ▲':d<0?' ▼':''),d>0?'loss':d<0?'gain':'',d>0?'Subiu nos últimos 3 meses':d<0?'Caiu nos últimos 3 meses':'Parado nos últimos 3 meses','É o juro básico dos EUA. Quando sobe, o dinheiro do mundo vai para os títulos americanos, que ficam mais rentáveis e seguros: sai de países como o Brasil, o dólar sobe e as bolsas tendem a cair. Quando cai, o contrário.'))}
    var t10=cenIdx('tnx'),j10=t10?t10.v:(us.j10||{}).v,j2=(us.j2||{}).v;
    if(j10!=null)R.push(cenRow('🏦','Juro de 10 anos dos EUA',cenNum(j10)+'%','',j2!=null?(j2<(fed&&fed.v||j2)?'O de 2 anos ('+cenNum(j2)+'%) abaixo do Fed: mercado espera corte':'O de 2 anos ('+cenNum(j2)+'%) acima do Fed: mercado espera alta'):'Título do Tesouro americano','É quanto o governo dos EUA paga para pegar dinheiro por 10 anos. Serve de base para o mundo todo: quando sobe muito, ações (principalmente de tecnologia) ficam menos atraentes.'))
    if(ip.v!=null){var f12=f2.ipca12f;R.push(cenRow('📈','Inflação Brasil (12 meses)',cenNum(ip.v,1)+'%',ip.v>4.5?'loss':'','Meta de 3%'+(f12!=null?' · Focus espera '+cenNum(f12,1)+'% nos próximos 12 meses':''),'IPCA: quanto os preços subiram em 12 meses. Acima da meta, o Banco Central segura a Selic alta por mais tempo.'))}
    if(us.cpi12&&us.cpi12.v!=null)R.push(cenRow('🛒','Inflação EUA (12 meses)',cenNum(us.cpi12.v,1)+'%',us.cpi12.v>3?'loss':'','Meta do Fed: 2%','Inflação ao consumidor dos EUA. Acima de 2%, o Fed tende a manter ou subir os juros.'))
    var dl=cenIdx('usd'),fc=(f2.cambio||{})[yr];if(dl||(M.dolar&&M.dolar.v))R.push(cenRow('💵','Dólar',dl?dl.t:'R$ '+cenNum(M.dolar.v,2),dl&&dl.p?cls(dl.p):'',(fc!=null?'Focus espera R$ '+cenNum(fc,2)+' no fim do ano':'')+(M.dolar&&M.dolar.nivel?(fc!=null?' · ':'')+(M.dolar.nivel==='alto'?'Acima da média de 12 meses':M.dolar.nivel==='baixo'?'Abaixo da média de 12 meses':'Perto da média de 12 meses'):''),'Dólar alto deixa mais caro investir lá fora e importar; ajuda exportadoras (Vale, Suzano, frigoríficos). Sobe quando o mundo fica com medo ou o juro dos EUA sobe.'))
    var br=cenIdx('brent');if(br){var w=null;try{w=whyOf('brent')}catch(e){}R.push(cenRow('🛢️','Petróleo Brent',br.t+(br.p?' '+(br.p>0?'▲':'▼'):''),br.p?cls(br.p):'',w&&w.ok?esc(w.t.slice(0,90))+(w.t.length>90?'…':''):(br.p?(br.p>0?'+':'−')+pf.format(Math.abs(br.p))+'% hoje':'Preço do barril'),'Mexe com Petrobras e PRIO, com a gasolina e com a inflação do mundo. Sobe com guerra e corte de produção da Opep; cai com medo de recessão.'))}
    var ir=cenIdx('iron');if(ir)R.push(cenRow('🇨🇳','Minério de ferro (China)',ir.t,ir.p?cls(ir.p):'','A China compra a maior parte','A China é a maior compradora de minério e soja do mundo: quando a economia dela desacelera, Vale, siderúrgicas e o agro sentem.'))
    var pib=f2.pib||{},py=pib[String(+yr+1)]!=null?String(+yr+1):(pib[yr]!=null?yr:null);if(py)R.push(cenRow('🏭','PIB do Brasil',cenNum(pib[py],1)+'%','','Focus espera para '+py,'Quanto a economia deve crescer. Crescimento forte ajuda o lucro das empresas; fraco, ajuda a Selic a cair.'));
    h+='<h2 class="ih2 cenh">⚙️ O que move o mercado agora</h2><div class="cenl">'+R.join('')+'</div>';
    var ia=M.cenIA;if(ia&&ia.t)h+='<div class="cenia"><b>✦ Resumo do cenário</b><p>'+esc(ia.t)+'</p><small>Feito por IA com os números acima e as manchetes do dia, em '+new Date(ia.at*1000).toLocaleDateString('pt-BR')+'. Não é recomendação.</small></div>';
    if(M.err&&M.err.length)h+='<p class="muted small cenvz">Algumas fontes não responderam na última coleta; os números delas são da coleta anterior.</p>'}
  else h+='<div class="panel"><p class="muted" style="margin:0">O cenário chega com o robô. Volte em alguns minutos.</p></div>';
  h+='<h2 class="ih2 cenh">🏛️ Banco Central e Copom</h2>';try{h+=bcHtml()}catch(e){}
  try{var fg=fgHtml();if(fg)h+='<h2 class="ih2 cenh">😐 Humor do mercado</h2>'+fg}catch(e){}
  return h}
