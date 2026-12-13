/* Aporte · js/crivo-tela.js — continuação de js/crivo.js (mesmo escopo global): painel do Crivo no Radar e aviso do Vigia no sininho. */
/* ---------- tela (Radar) ---------- */
var CRTP={fato:['Fato','fato'],calc:['Cálculo','calc'],est:['Estimativa','est'],nd:['Não disponível','nd'],hip:['Hipótese','hip'],setor:['Setor','setor']};
function crSelo(c){return '<span class="crsel crs-'+c+'">'+crClassNome(c)+'</span>'}
function crivoHtml(r){if(!r)return '';var h='<div class="panel crv"><h2>🧪 Crivo <small>segunda opinião</small></h2><div class="crtop">'+crSelo(r.c)+'<span class="muted">completude '+r.comp+'%'+bal('Completude é quanto dos dados que o Crivo usa estava disponível. Não é probabilidade de acerto. Dado que falta não conta como risco: só aparece aqui.')+'</span></div>';
  if(r.ev)h+='<div class="crev"><p>Números financeiros: confiança <b>'+r.ev.fin+'</b></p><p>Análise qualitativa: <b>'+r.ev.qual+'</b></p>'+(r.ev.reg?'<p>Retorno regulatório: <b>'+r.ev.reg+'</b></p>':'')+'<p class="muted">Não verificado: '+esc(r.ev.falta.join(', '))+'</p></div>';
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
