/* Aporte · js/uso.js — contador de uso das telas (1.155.0), só neste aparelho (minha-carteira-v1-uso, não vai para a nuvem).
   usoTick() (a cada 2 s, kickoff no fim de abas.js) olha qual tela está na frente; quando muda e fica, soma 1 para ela.
   Mostra em Mais › Ajustes › Uso das telas: da mais usada para a menos, com a última vez, e as telas que você nunca abriu desde que o contador começou. */
var USK=LS+'-uso',USO=null,USA='',USN=0;
function usoLoad(){if(!USO){try{USO=JSON.parse(localStorage.getItem(USK)||'null')}catch(e){USO=null}if(!USO||!USO.t)USO={d0:Date.now(),t:{}}}return USO}
function usoSalva(){try{localStorage.setItem(USK,JSON.stringify(USO))}catch(e){}}
var USMK={ana:'Análise',opp:'Radar',gar:'Radar',rank:'Rankings',ini:'Análise',set:'Setor',est:'Para estudar',scr:'Filtrar',cmp:'Comparar',cen:'Cenário econômico',mundo:'Maiores do mundo',fg:'Medo e ganância',bc:'Banco Central'};
var USCV={pos:'Carteira',evo:'Evolução',perf:'Lucro',risk:'Saúde da carteira',cx:'Câmbio',ext:'Extrato',ir:'Imposto'};
var USLU={res:'Resumo',ori:'Origem',atv:'Por ativo',tmp:'No tempo',ven:'Vender hoje'};
/* qual tela está na frente agora (a de cima ganha: janela aberta > aba) */
function usoKey(){var v=function(id){var e=document.getElementById(id);return e&&!e.hidden};
  if(v('assist'))return 'Assistente';if(v('alocsh'))return 'Alocação'+(typeof SMOPEN!=='undefined'&&SMOPEN?' › Simular ações':'');
  var nd=document.getElementById('nd');if(nd&&!nd.hidden)return 'Notificações (sininho)';if(v('rfsh'))return 'Renda fixa (detalhe)';
  if(v('stk')&&typeof STK!=='undefined'){if(STK.hero)return 'Gráfico: '+((typeof HERON!=='undefined'&&HERON[STK.hero])||STK.hero);if(STK.idx)return 'Página de índice';
    var sk='Página da ação';if(typeof STKD!=='undefined'&&STKD&&typeof SKV!=='undefined')sk+=' › '+(SKV[STV]||STV);if(typeof THE!=='undefined'&&THE)sk+=' › Tese';return sk}
  if(v('tp'))return 'Faixa de cotações';if(v('mk'))return 'Mercados (lista)';
  var t=typeof CURT!=='undefined'?CURT:'resumo';
  if(t==='resumo')return 'Início';if(t==='proventos')return 'Proventos';
  if(t==='ativos'){var c=USCV[CARV]||CARV;if(CARV==='perf'&&typeof LUV!=='undefined')c+=' › '+(USLU[LUV]||LUV);return c==='Carteira'?'Carteira':'Carteira › '+c}
  if(t==='mercado'){if(typeof MKV==='undefined'||MKV==='home')return 'Mercado';var k=MKV==='ana'&&typeof ANV!=='undefined'?ANV:MKV;if(k==='opp'&&typeof OPV!=='undefined'&&OPV==='gar')k='gar';return 'Mercado › '+(USMK[k]||k)}
  if(t==='mais')return 'Mais'+(typeof AJV!=='undefined'&&AJV!=='home'?' › '+((typeof AJT!=='undefined'&&AJT[AJV])||AJV):'');
  return t}
function usoTick(){if(document.hidden)return;var k='';try{k=usoKey()}catch(e){return}if(!k)return;
  if(k===USA){if(USN===1){var U=usoLoad(),o=U.t[k]||(U.t[k]={n:0,l:0});o.n++;o.l=Date.now();usoSalva()}USN++;return}USA=k;USN=1}
/* telas que o app tem, para mostrar as nunca abertas */
var USLISTA=['Início','Carteira','Carteira › Evolução','Carteira › Lucro › Resumo','Carteira › Lucro › Origem','Carteira › Lucro › Por ativo','Carteira › Lucro › No tempo','Carteira › Lucro › Vender hoje','Carteira › Saúde da carteira','Carteira › Câmbio','Carteira › Extrato','Carteira › Imposto','Alocação','Alocação › Simular ações','Proventos','Mercado','Mercado › Ideias','Mercado › Ideias › Novas','Mercado › Rankings','Mercado › Cenário econômico','Mercado › Maiores do mundo','Página da ação','Página da ação › Tese','Notificações (sininho)','Assistente','Mais'];
function usoHtml(){var U=usoLoad(),ks=Object.keys(U.t).sort(function(a,b){return U.t[b].n-U.t[a].n}),dd=Math.max(1,Math.round((Date.now()-U.d0)/864e5)),nunca=USLISTA.filter(function(k){return !U.t[k]});
  var dt=function(ms){var d=new Date(ms);return ('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)};
  return '<h2>Uso das telas '+bal('Conta quantas vezes cada tela foi aberta, só neste celular (não vai para a nuvem). Serve para ver o que você usa e o que dá para tirar do app.')+'</h2>'+
    '<p class="muted small" style="margin:0 0 8px">Contando desde '+dt(U.d0)+' ('+dd+(dd>1?' dias':' dia')+').</p>'+
    (ks.length?'<ul class="calc usol">'+ks.map(function(k){return '<li><span>'+esc(k)+'</span><span class="num">'+U.t[k].n+'× <small class="muted">· '+dt(U.t[k].l)+'</small></span></li>'}).join('')+'</ul>':'<p class="muted">Ainda sem contagem. Use o app normalmente.</p>')+
    (nunca.length?'<h3 style="margin:14px 0 6px">Nunca abertas</h3><p class="muted small" style="margin:0">'+nunca.map(esc).join(' · ')+'</p>':'')+
    '<button type="button" class="btn ghost small" data-usozera="1" style="margin-top:12px">Zerar contagem</button>'}
function usoRender(){if(typeof CURT==='undefined'||CURT!=='mais'||typeof AJV==='undefined'||AJV!=='uso')return;/* sem offsetParent: ele força o navegador a medir a tela toda a cada render (1.157.1) */var b=document.getElementById('usobox');if(b)setHtml(b,usoHtml())}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-usozera]');if(!b)return;if(b.getAttribute('data-usozera')==='1'){b.setAttribute('data-usozera','2');b.textContent='Toque de novo para zerar';return}USO={d0:Date.now(),t:{}};usoSalva();usoRender()});
