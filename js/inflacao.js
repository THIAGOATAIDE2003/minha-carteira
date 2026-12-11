/* Aporte · js/inflacao.js — Lucro › Resumo: quanto a inflação comeu e o lucro acima da inflação (1.155.0).
   IPCA mensal do Banco Central (SGS 433, grátis, api.bcb.gov.br já está na CSP), guardado no aparelho (minha-carteira-v1-ipca) e atualizado 2x por dia.
   Conta: cada real que saiu do seu bolso (mesma regra do "Você colocou": compra paga com saldo parado não conta de novo) perde poder de compra
   pelo IPCA desde a data em que entrou até o último mês divulgado (o mês da entrada conta só os dias que faltavam). Lucro acima da inflação = lucro total − essa perda.
   Não mexe no compute() (os retratos dos testes continuam iguais). */
var IPC={d:null,ts:0,ld:0,fa:0},IPK=LS+'-ipca';
function ipcLoad(){if(IPC.d===null){try{var o=JSON.parse(localStorage.getItem(IPK)||'null');if(o&&o.m&&Object.keys(o.m).length){IPC.d=o.m;IPC.ts=+o.ts||0}}catch(e){}if(IPC.d===null)IPC.d=false}
  if((!IPC.d||Date.now()-IPC.ts>12*3600e3)&&!IPC.ld&&Date.now()-IPC.fa>10*60000&&typeof getJSON==='function'){IPC.ld=1;
    getJSON('https://api.bcb.gov.br/dados/serie/bcdata.sgs.433/dados/ultimos/72?formato=json').then(function(a){var m={};(Array.isArray(a)?a:[]).forEach(function(x){var p=String(x&&x.data||'').split('/'),v=parseFloat(String(x&&x.valor).replace(',','.'));if(p.length===3&&isFinite(v)&&Math.abs(v)<10)m[p[2]+'-'+p[1]]=v});
      if(Object.keys(m).length){IPC.d=m;IPC.ts=Date.now();try{localStorage.setItem(IPK,JSON.stringify({m:m,ts:IPC.ts}))}catch(e){}try{render()}catch(e){}}else IPC.fa=Date.now()}).catch(function(){IPC.fa=Date.now()}).then(function(){IPC.ld=0})}
  return IPC.d||null}
/* fator de inflação de uma data até o último IPCA divulgado */
function ipcFator(d,M){var ks=Object.keys(M).sort(),m0=String(d).slice(0,7),f=1;
  ks.forEach(function(k){if(k>m0)f*=1+M[k]/100;else if(k===m0){var y=+m0.slice(0,4),mo=+m0.slice(5,7),dim=new Date(Date.UTC(y,mo,0)).getUTCDate(),dia=+String(d).slice(8,10)||1;f*=1+M[k]/100*Math.max(0,(dim-dia)/dim)}});return f}
/* o dinheiro do seu bolso, com a data: refaz só o caixa do computeRaw (mesma ordem, mesma regra), sem mexer nele */
function ipcAportes(){var ev=[],cash=0,qt={},ts=S.trades.slice().sort(function(a,b){return a.date<b.date?-1:a.date>b.date?1:(a.id<b.id?-1:1)});
  var tira=function(d,v){cash-=v;if(cash<0){ev.push([d,-cash]);cash=0}};
  ts.forEach(function(t){var F=t.market==='US'?t.fx:1;
    if(t.side==='out'){var am=t.price*F;ev.push([t.date,-am]);tira(t.date,am);return}
    if(t.side==='rf'){tira(t.date,t.price);return}
    if(t.side==='rfout'){cash+=t.price;return}
    if(t.side==='div'){cash+=t.price*F;return}
    if(t.side==='buy'){qt[t.ticker]=(qt[t.ticker]||0)+t.qty;tira(t.date,t.qty*ePx(t)*F);return}
    var q=Math.min(t.qty,qt[t.ticker]||0);if(q<=0)return;qt[t.ticker]-=q;cash+=q*ePx(t)*F});
  return ev}
function ipcConta(R){var M=ipcLoad();if(!M)return null;var ev=ipcAportes();if(!ev.length)return null;var per=0;
  ev.forEach(function(e){per+=e[1]*(ipcFator(e[0],M)-1)});var ks=Object.keys(M).sort(),ul=ks[ks.length-1];
  return {perda:per,real:R.tot.gain-per,infl:ipcFator(ev[0][0],M)-1,ate:ul,col:R.tot.contrib}}
var IPMN=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
function ipcTiles(R){var c=null;try{c=ipcConta(R)}catch(e){}var ate=c?IPMN[+c.ate.slice(5,7)-1]+'/'+c.ate.slice(2,4):'';
  if(!c)return luTile('inf','var(--c5,var(--loss))','Inflação no período','—','buscando o IPCA')+luTile('rea','var(--gain)','Acima da inflação','—','');
  return luTile('inf','var(--c5,var(--loss))','Inflação no período',c.perda>0.005?'−'+brl.format(c.perda):brl.format(Math.abs(c.perda)),'IPCA '+pct(c.infl)+' até '+ate)+
    luTile('rea',c.real>=0?'var(--gain)':'var(--loss)','Acima da inflação',sgn(c.real),c.col>0?pct(c.real/c.col)+' sobre o que você colocou':'')}
