/* Aporte · js/mundo.js — Mercado › Analisar › Rankings › Maiores do mundo (1.152.0). Faz parte do app dividido em vários arquivos (veja a ordem em index.html).
   Lê MD.d.mundo (robô, scripts/mundo.py): as 150 maiores empresas de todas as bolsas do mundo em dólar (TradingView; reserva: Nasdaq), a posição do dia anterior (ant)
   e o histórico de quem entrou e saiu do top 100 (hist). Mostra as 100 primeiras, com filtro por região, seta de posições e, ao tocar, os números da empresa.
   Linha: [sym, nome, país, setor, valor US$, preço, moeda, var. dia %, var. 12m %, P/L, DY %, margem %, receita US$, logo, bolsa]. */
var MDR='all',MDH=0;try{var md0=localStorage.getItem(LS+'-mdr');if(/^(all|us|eu|as|br|ot)$/.test(md0||''))MDR=md0}catch(e){}
var MDPA={'United States':['🇺🇸','EUA','us'],'Saudi Arabia':['🇸🇦','Arábia Saudita','ot'],'China':['🇨🇳','China','as'],'Hong Kong':['🇭🇰','Hong Kong','as'],'Taiwan':['🇹🇼','Taiwan','as'],'Japan':['🇯🇵','Japão','as'],
  'Korea, Republic of':['🇰🇷','Coreia do Sul','as'],'South Korea':['🇰🇷','Coreia do Sul','as'],'India':['🇮🇳','Índia','as'],'Singapore':['🇸🇬','Singapura','as'],'Indonesia':['🇮🇩','Indonésia','as'],'Australia':['🇦🇺','Austrália','ot'],
  'United Kingdom':['🇬🇧','Reino Unido','eu'],'Netherlands':['🇳🇱','Holanda','eu'],'France':['🇫🇷','França','eu'],'Germany':['🇩🇪','Alemanha','eu'],'Switzerland':['🇨🇭','Suíça','eu'],'Denmark':['🇩🇰','Dinamarca','eu'],
  'Spain':['🇪🇸','Espanha','eu'],'Italy':['🇮🇹','Itália','eu'],'Ireland':['🇮🇪','Irlanda','eu'],'Sweden':['🇸🇪','Suécia','eu'],'Belgium':['🇧🇪','Bélgica','eu'],'Norway':['🇳🇴','Noruega','eu'],'Finland':['🇫🇮','Finlândia','eu'],
  'Canada':['🇨🇦','Canadá','ot'],'Brazil':['🇧🇷','Brasil','br'],'Mexico':['🇲🇽','México','ot'],'United Arab Emirates':['🇦🇪','Emirados Árabes','ot'],'Qatar':['🇶🇦','Catar','ot'],'South Africa':['🇿🇦','África do Sul','ot']};
var MDRG=[['all','Todos'],['us','EUA'],['eu','Europa'],['as','Ásia'],['br','Brasil'],['ot','Outros']];
var MDSE={'Electronic Technology':'Tecnologia','Technology Services':'Tecnologia','Technology':'Tecnologia','Retail Trade':'Varejo','Finance':'Finanças','Health Technology':'Saúde','Energy Minerals':'Petróleo e gás',
  'Consumer Non-Durables':'Consumo','Consumer Durables':'Consumo','Producer Manufacturing':'Indústria','Communications':'Telecom','Utilities':'Energia elétrica','Transportation':'Transporte','Non-Energy Minerals':'Mineração',
  'Process Industries':'Indústria','Commercial Services':'Serviços','Consumer Services':'Serviços','Health Services':'Saúde','Distribution Services':'Distribuição','Industrial Services':'Serviços','Miscellaneous':'Outros'};
function mdPa(c){return MDPA[c]||['🌐',c||'—','ot']}
function mdUs(v){if(v==null||!isFinite(v))return '—';var a=Math.abs(v);return 'US$ '+(a>=1e12?num(a/1e12,1)+' tri':a>=1e9?num(a/1e9,0)+' bi':num(a/1e6,0)+' mi')}
/* 1.152.3: nome curto como no esboço (Microsoft, não "Microsoft Corporation") */
var MDNM={'NVIDIA':'Nvidia','Alphabet':'Alphabet (Google)','Taiwan Semiconductor Manufacturing':'TSMC','Meta Platforms':'Meta','Saudi Arabian Oil':'Saudi Aramco','Amazon.com':'Amazon','Space Exploration Technologies':'SpaceX','JPMorgan Chase':'JPMorgan',
  'Industrial and Commercial Bank of China':'ICBC','Agricultural Bank of China':'Agricultural Bank','LVMH':'LVMH','Exxon Mobil':'ExxonMobil','International Business Machines':'IBM','Samsung Electronics':'Samsung',
  'Eli Lilly':'Eli Lilly','Philip Morris International':'Philip Morris','Toyota Motor':'Toyota'};
function mdNome(n){var t=String(n||'').replace(/\s*\(.*?\)\s*/g,' ').replace(/,?\s+(Class [A-Z]|Cl [A-Z]|Ordinary Shares?|Common Stock|Sponsored ADR|ADR)\b.*$/i,'');
  for(var i=0;i<3;i++)t=t.replace(/[,.]?\s+(Incorporated|Inc|Corporation|Corp|Company|Co|Ltd|Limited|PLC|S\.?A|AG|N\.?V|SE|SpA|S\.p\.A|A\/S|ASA|AB|Oyj|PBC|Holdings?|Group|Ltda|and)\.?$/i,'').replace(/[,.\s]+$/,'');
  t=t.trim();for(var k in MDNM)if(t.indexOf(k)===0)return MDNM[k];return t||String(n||'')}
function mdTk(r){return String(r[0]).split(':').pop()}
function mdUsListed(r){return /^(NASDAQ|NYSE|AMEX|NYSE ARCA|US)$/i.test(r[14]||'')}
function mundoHtml(seg){var M=MD.d&&MD.d.mundo;
  if(!M||!M.it||!M.it.length)return seg+'<div class="panel"><p class="muted" style="margin:0">O ranking do mundo chega com o robô (1 vez por dia). Volte mais tarde.</p></div>';
  var top=M.it.slice(0,100),ant=M.ant||{},W=wlist(),L=top.map(function(r,i){return {r:r,i:i+1}}).filter(function(x){return MDR==='all'||mdPa(x.r[2])[2]===MDR});
  var at=M.at?((new Date(M.at*1000).toDateString()===new Date().toDateString()?'hoje, ':new Date(M.at*1000).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})+', ')+new Date(M.at*1000).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})):'';
  var h=seg+'<div class="mdinfo"><span>Top 100 por valor de mercado · em dólar '+bal('As 100 maiores empresas de todas as bolsas do mundo pelo valor de mercado (o que todas as ações valem juntas), convertido para dólar. O robô busca as 150 maiores do mundo inteiro 1 vez por dia: se uma empresa crescer e passar a 100ª, ela entra sozinha, e a que caiu sai. ▲▼ = quantas posições subiu ou caiu desde o dia anterior.'+(M.src==='nasdaq'?' Hoje a fonte principal não respondeu: a lista mostra só o que negocia nos EUA.':''))+'</span><span>'+esc(at)+'</span></div>'+
    (M.src==='nasdaq'?'<p class="warn" style="margin:0">Fonte principal fora do ar: mostrando só o que negocia nos EUA.</p>':'')+
    '<div class="chips mdch">'+MDRG.map(function(g){return '<button type="button" data-mdr="'+g[0]+'" aria-pressed="'+(MDR===g[0])+'">'+g[1]+'</button>'}).join('')+'</div>';
  h+='<div class="panel mdl">'+(L.length?L.map(function(x){var r=x.r,pa=mdPa(r[2]),a=ant[r[0]],dl=a?a-x.i:null,tk=mdTk(r),us=mdUsListed(r),inW=W.indexOf(tk)>=0;
      var lg=r[13]?'<span class="tlg"><span>'+esc(tk.slice(0,2))+'</span><img alt="" loading="lazy" src="https://s3-symbol-logo.tradingview.com/'+esc(r[13])+'.svg"></span>':'<span class="tlg"><span>'+esc(tk.slice(0,2))+'</span></span>';
      var mv=!Object.keys(ant).length?'':dl==null?'<i class="mdm up">novo</i>':dl?'<i class="mdm '+(dl>0?'up':'dn')+'">'+(dl>0?'▲':'▼')+Math.abs(dl)+'</i>':'<i class="mdm eq">=</i>';
      var ch=r[7]!=null&&isFinite(r[7])?'<span class="'+cls(r[7])+'">'+sg0(r[7])+pf.format(Math.abs(r[7]))+'%</span>':'';
      var det='<div class="mdd">'+[['Preço',r[5]!=null?num(r[5],2)+' '+esc(r[6]||''):'—'],['12 meses',r[8]!=null?'<span class="'+cls(r[8])+'">'+sg0(r[8])+pf.format(Math.abs(r[8]))+'%</span>':'—'],['P/L',r[9]!=null&&r[9]>0?num(r[9],1):'—'],['Dividendos',r[10]!=null?pf.format(r[10])+'% ao ano':'—'],['Margem líquida',r[11]!=null?pf.format(r[11])+'%':'—'],['Receita (12m)',mdUs(r[12])],['Bolsa',esc(r[14]||'—')+' · '+esc(tk)]].map(function(c){return '<div><small>'+c[0]+'</small><b>'+c[1]+'</b></div>'}).join('')+'</div>'+
        (us?'<div class="mdb"><button type="button" class="btn small ghost" data-stk="'+esc(tk)+'">Ver gráfico</button><button type="button" class="btn small'+(inW?' ghost':'')+'" data-wtog="'+esc(tk)+'">'+(inW?'★ Acompanhando':'☆ Acompanhar')+'</button></div>':'<p class="muted small" style="margin:6px 0 0">Negociada só na bolsa de origem ('+esc(pa[1])+'): por enquanto dá para ver os números aqui, mas não pôr na sua lista.</p>');
      return '<details class="mdr"><summary><span class="rkn">'+x.i+'</span>'+lg+'<span class="mdn"><b>'+esc(mdNome(r[1]))+'</b><small>'+esc(pa[1])+' · '+esc(MDSE[r[3]]||r[3]||'')+(ch?' · '+ch:'')+'</small></span><span class="mdv"><b class="num">'+mdUs(r[4])+'</b><small>'+mv+'</small></span></summary>'+det+'</details>'}).join(''):'<p class="muted" style="margin:6px 0">Nenhuma empresa dessa região no top 100 hoje.</p>')+'</div>';
  var H=(M.hist||[]).slice().reverse(),ev=[];H.forEach(function(d){(d.ent||[]).forEach(function(e){ev.push(['in',e[1]+' entrou em '+e[2]+'º',d.d])});(d.sai||[]).forEach(function(e){ev.push(['out',e[1]+' saiu do top 100',d.d])})});
  if(ev.length){var n=MDH?ev.length:5;h+='<div class="panel mdh"><h2 class="ih2">🔁 Entrou e saiu do top 100</h2>'+ev.slice(0,n).map(function(e){return '<p><span class="mdtg '+e[0]+'">'+(e[0]==='in'?'entrou':'saiu')+'</span><span>'+esc(e[1])+'</span><small>'+esc(e[2].slice(8,10)+'/'+e[2].slice(5,7))+'</small></p>'}).join('')+
    (ev.length>5?'<button type="button" class="link" data-mdh>'+(MDH?'Ver menos':'Ver histórico completo ('+ev.length+')')+'</button>':'')+'</div>'}
  else h+='<p class="muted small" style="margin:0 4px">O histórico de quem entra e sai do top 100 começa a partir de hoje.</p>';
  return h}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-mdr],[data-mdh]');if(!t)return;
  if(t.hasAttribute('data-mdh'))MDH=MDH?0:1;else{MDR=t.getAttribute('data-mdr');try{localStorage.setItem(LS+'-mdr',MDR)}catch(x){}}renderMkt()});
