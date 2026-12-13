/* Aporte · js/nota.js (1.169.0) — nota única de 0 a 10 em 5 pilares. Faz parte do app dividido em vários arquivos (veja a ordem em index.html).
   notaNova(tk) devolve {n, p:{preco,qual,cresc,saude,div}, t:{...frase de cada pilar}, ciclo, atip, w:[pontos de atenção], peers, old} ou null.
   - Cada pilar compara a empresa com as do mesmo subsetor (catálogo da B3, mínimo NTPEER com dados e mais de R$ 1 mi por dia; senão, com o mercado todo):
     Preço = P/L e EV/EBIT (financeiras: P/L e P/VP; quanto menor, melhor) e a margem da faixa de preço justo quando existe; Qualidade = ROE, ROIC e margem líquida;
     Crescimento = receita em 5 anos e o lucro dos últimos 12 meses contra os 12 anteriores (CVM); Saúde = dívida bruta ÷ patrimônio e liquidez corrente;
     Dividendos = dividend yield (12% ou mais vale 10; acima de 15%, desconfia).
   - Nota = 20% Preço + 30% Qualidade + 15% Crescimento + 20% Saúde + 15% Dividendos.
   - Empresa cíclica (subsetores NTCIC: petróleo, mineração, siderurgia, papel, química, construção, veículos, transporte, agro...) perde NTCICP (1,5):
     o lucro delas sobe e desce com a economia e as commodities, e o P/L parece baixo justamente no auge. Trimestre recente fora do normal para cima (CVM, nr) perde 0,5.
   - Bancos e seguradoras: Preço por P/L e P/VP, Qualidade por ROE, Saúde neutra (5) porque dívida e liquidez não se aplicam.
   - É a mesma nota no Radar e na página da ação (acao-valor.js, acao-nova.js só trocam o número mostrado; stkAna e a conta antiga continuam iguais). */
var NTPEER=6,NTCICP=1.5,NTEST=1.6,NTC={k:'',m:{},g:{}};
var NTCIC=['Exploração, Refino e Distribuição','Siderurgia','Material Rodoviário','Minerais Metálicos','Papel e Celulose','Petroquímicos','Químicos Diversos','Automóveis e Motocicletas','Incorporações','Produtos para Construção','Madeira',
  'Material de Transporte','Fertilizantes e Defensivos','Transporte Hidroviário','Artefatos de Ferro e Aço','Construção Pesada','Açucar e Alcool','Transporte Rodoviário','Transporte Aéreo','Agricultura','Carnes e Derivados','Eletrodomésticos',
  'Máq. e Equip. Construção e Agrícolas','Artefatos de Cobre','Aluguel de carros','Tecidos, Vestuário e Calçados','Calçados','Fios e Tecidos',];
function ntCic(tk){var s='';try{s=setorOf(tk).s}catch(e){}return NTCIC.indexOf(s)>=0}
/* fração dos pares que a empresa supera (0 a 1); v nulo = null */
function ntPct(v,arr,menor){if(v==null||!isFinite(v)||!arr.length)return null;var b=0,e=0;arr.forEach(function(x){if(menor?x>v:x<v)b++;else if(x===v)e++});return (b+e/2)/arr.length}
function ntMed(a){a=a.filter(function(x){return x!=null});return a.length?a.reduce(function(s,x){return s+x},0)/a.length:null}
function ntPares(tk){var f=MD.d&&MD.d.fund,s='';if(!f||!f.d)return [];try{s=setorOf(tk).s}catch(e){}var k='s:'+s;if(NTC.g[k])return NTC.g[k];
  var all=Object.keys(f.d).map(function(t){var F=fundOf(t);if(F)F.tk=t;return F}).filter(function(F){return F&&F.liq2m>=1e6}),mesmo=s?all.filter(function(F){try{return setorOf(F.tk).s===s}catch(e){return false}}):[];
  var L=mesmo.length>=NTPEER?mesmo:all;L.setor=mesmo.length>=NTPEER;return (NTC.g[k]=L)}
function ntCol(P,c,ok){return P.map(function(F){return F[c]}).filter(function(v){return v!=null&&isFinite(v)&&(!ok||ok(v))})}
function ntDoc(tk){var c=typeof FIN!=='undefined'&&FIN['cvm/'+tk];return c&&!c.p&&c.d?c.d:null}/* só lê o que já chegou: a nota não baixa nada */
function ntLucro(tk){var D=ntDoc(tk);if(!D||!D.t||D.t.length<8)return null;var t=D.t,a=0,b=0;for(var i=0;i<4;i++){a+=t[t.length-1-i].luc||0;b+=t[t.length-5-i].luc||0}return b>0?a/b-1:null}
function ntAtip(tk){var D=ntDoc(tk);var nr=D&&D.nr||[];return nr.some(function(x){return x.tipo==='alto'})}
function notaNova(tk){var f=MD.d&&MD.d.fund;if(!f||!f.d||!f.d[tk])return null;var key=(MD.d.ts||'')+'|'+(f.at||'');if(NTC.k!==key){NTC={k:key,m:{},g:{}}}var mk=tk+(ntDoc(tk)?'|c':'');if(NTC.m[mk]!==undefined)return NTC.m[mk];
  var F=fundOf(tk);if(!F)return (NTC.m[mk]=null);var P=ntPares(tk),fin=false;try{fin=bkIs(tk)||!!sgKind(tk)}catch(e){}
  var pos=function(v){return v>0},c10=function(x){return x==null?null:Math.max(0,Math.min(10,x*10))},w=[],t={};
  var pPL=ntPct(F.pl>0?F.pl:null,ntCol(P,'pl',pos),1),pEV=fin?null:ntPct(F.evebit>0?F.evebit:null,ntCol(P,'evebit',pos),1),pPV=fin?ntPct(F.pvp>0?F.pvp:null,ntCol(P,'pvp',pos),1):null;/* P/VP só para financeiras: nas outras ele castiga quem tem ROE alto */
  var preco=c10(ntMed([pPL,pEV,pPV]));var o=null;try{o=opEval(tk)}catch(e){}var fx=null;try{if(o&&ntDoc(tk))fx=o.fx||fxFor(o)}catch(e){}
  if(preco!=null&&fx&&fx.ok&&isFinite(fx.ms)){preco=Math.max(0,Math.min(10,preco+(fx.ms>=0.3?1:fx.ms<0?-1:0)))}
  var qual=c10(fin?ntPct(F.roe,ntCol(P,'roe')):ntMed([ntPct(F.roe,ntCol(P,'roe')),ntPct(F.roic,ntCol(P,'roic')),ntPct(F.ml,ntCol(P,'ml'))]));if(qual!=null&&F.roe!=null&&F.roe<8)qual=Math.min(qual,4);
  var lg=ntLucro(tk),cresc=c10(ntPct(F.cr5,ntCol(P,'cr5')));if(cresc!=null&&lg!=null)cresc=Math.max(0,Math.min(10,cresc+(lg>0.05?1:lg<-0.1?-1.5:0)));
  var saude=fin?5:c10(ntMed([ntPct(F.divpl,ntCol(P,'divpl'),1),ntPct(F.lc,ntCol(P,'lc'))]));
  var dy=F.dy||0,div=dy>15?6:dy>=12?10:dy>=7?8+(dy-7)*0.4:dy>=4?5+(dy-4):dy*1.25;
  var p={preco:preco,qual:qual,cresc:cresc,saude:saude,div:div},W={preco:20,qual:30,cresc:15,saude:20,div:15},sw=0,sv=0;Object.keys(W).forEach(function(k){if(p[k]!=null){sw+=W[k];sv+=W[k]*p[k]}});if(!sw)return (NTC.m[mk]=null);
  var n=5+(sv/sw-5)*NTEST,cic=ntCic(tk)/* a média de percentis fica espremida perto de 5: abre a escala (×1,6 em volta do 5) para a melhor do mercado chegar perto de 9 */,atip=ntAtip(tk);if(cic){n-=NTCICP;w.push('Empresa cíclica: o lucro sobe e desce com a economia e as commodities, e o P/L parece baixo justamente no auge.')}if(atip){n-=0.5;w.push('Teve um trimestre recente com lucro bem acima do normal (pode não se repetir).')}
  var pc=function(v){return v==null?'':'melhor que '+Math.round(v*100)+'% '+(P.setor?'do setor':'do mercado')};
  t.preco='P/L '+(F.pl>0?num(F.pl,1):'negativo')+(pPL!=null?', '+pc(pPL):'')+(fx&&fx.ok&&isFinite(fx.ms)?' · margem até o conservador '+(fx.ms>=0?'':'−')+pf.format(Math.abs(fx.ms*100))+'%':'');
  t.qual='ROE '+(F.roe!=null?pf.format(F.roe)+'%':'—')+(fin?'':', ROIC '+(F.roic!=null?pf.format(F.roic)+'%':'—')+', margem '+(F.ml!=null?pf.format(F.ml)+'%':'—'));
  t.cresc='Receita '+(F.cr5!=null?(F.cr5>=0?'+':'−')+pf.format(Math.abs(F.cr5))+'% ao ano em 5 anos':'sem dado')+(lg!=null?' · lucro 12 meses '+(lg>=0?'+':'−')+pf.format(Math.abs(lg*100))+'%':'');
  t.saude=fin?'Banco ou seguradora: dívida e liquidez não se aplicam':'Dívida bruta '+(F.divpl!=null?pf.format(F.divpl)+'% do patrimônio':'—')+' · liquidez corrente '+(F.lc!=null?num(F.lc,2):'—');
  t.div='Dividend yield '+pf.format(dy)+'%'+(dy>15?' (alto demais: pode não se repetir)':'');
  var r={n:Math.max(0,Math.min(10,Math.round(n*10)/10)),p:p,t:t,ciclo:cic,atip:atip,w:w,peers:P.length,old:o&&o.score!=null?o.score:null};return (NTC.m[mk]=r)}
/* nota para mostrar: a nova quando existe, senão a antiga */
function notaDe(tk,velha){var x=null;try{x=notaNova(tk)}catch(e){}return x?x.n:velha}
