/* Aporte · js/inicio-novo.js — Início novo (1.135.0, esboço aprovado em 09/12): Patrimônio com 👁 (esconde valores), 6 atalhos coloridos no lugar
   do carrossel (Hoje/Último pregão, Valorização, Lucro total, Câmbio, Proventos 12m, Evolução), "Sua carteira hoje" (maior alta e maior queda),
   "Próximos proventos", Distribuição com abas (renderSummary/distHtml em inicio.js usam estas peças). Números iguais aos do carrossel antigo. */
var IHID=(function(){try{return localStorage.getItem(LS+'-hidev')==='1'}catch(e){return false}})();
var IEYE={on:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',off:'<path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7c1.7 0 3.2-.5 4.5-1.2"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'};
var IIC={dia:'<path d="M12 4v2M12 18v2M4 12h2M18 12h2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4"/><circle cx="12" cy="12" r="3.5"/>',val:'<path d="M4 17l5-5 4 3 7-8"/><path d="M15 7h5v5"/>',
  luc:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9.5v5M18 9.5v5"/>',cam:'<circle cx="12" cy="12" r="8"/><path d="M14.5 9.2c-.4-.8-1.4-1.2-2.5-1.2-1.4 0-2.5.7-2.5 1.9 0 2.7 5 1.3 5 4 0 1.2-1.1 2-2.5 2-1.2 0-2.2-.5-2.6-1.4M12 6.5V8m0 8v1.5"/>',
  prov:'<circle cx="9" cy="9" r="5"/><path d="M14.5 6.5a5 5 0 1 1-6 9.5"/><path d="M9 7v4"/>',evo:'<path d="M4 19h16"/><path d="M4 15l4-4 4 3 7-7"/><path d="M4 19v-4M8 19v-8M12 19v-5M16 19v-9"/>',
  hoje:'<path d="M3 12h4l3-7 4 14 3-7h4"/>',agenda:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4M10 15h4"/>'};
function iniK(v){var a=Math.abs(v);return sg0(v)+'R$ '+(a>=1e6?num(a/1e6,1)+' mi':a>=1000?num(a/1000,1)+' mil':num(a,0))}
/* proventos líquidos que caíram na conta nos últimos 12 meses e os próximos anunciados */
function iniProv(){var it=[];try{it=pvItems()}catch(e){}var hj=today(),d0=new Date(Date.now()-365*864e5).toISOString().slice(0,10),s=0;
  it.forEach(function(x){if(x.st==='rec'&&x.pay&&x.pay>=d0&&x.pay<=hj&&isFinite(x.liq))s+=x.liq});
  var up=it.filter(function(x){return x.st==='up'&&x.pay&&x.pay>=hj&&isFinite(x.liq)}).sort(function(a,b){return a.pay<b.pay?-1:a.pay>b.pay?1:0}),df=it.filter(function(x){return x.st==='def'}).length;
  return {s:s,up:up,df:df}}
/* atalho colorido; v = html do valor (já escapado) */
function iniTile(k,tit,v,attr,sub){return '<button type="button" class="iti iti-'+k+'" '+attr+'><svg class="atic" viewBox="0 0 24 24" aria-hidden="true">'+IIC[k]+'</svg><span class="atn">'+tit+'</span><span class="atvv">'+v+'</span>'+(sub?'<small class="atsb num pv">'+sub+'</small>':'')+'</button>'}
function iniPill(v,txt){return '<span class="ipil '+cls(v)+'">'+(Math.abs(v)<0.005?'':v>0?'▲ ':'▼ ')+txt+'</span>'}
/* sua carteira hoje: todos os ativos (renda variável), da maior alta à maior queda, com quanto a posição ganhou ou perdeu em R$ (só preço, como o atalho Hoje; zerado fora do pregão). 1.138.1 */
function iniHoje(R,dl,sp){var l=[];sp=sp||'';R.held.forEach(function(x){var tk=x.p.ticker,q=S.quotes[tk];if(!q||!q.prev||q.src!=='auto'||!(x.p.qty>0))return;var us=x.p.market==='US',z=dzero(us,q.at),p=z?0:q.price/q.prev-1,rs=z?0:x.p.qty*(q.price-q.prev)*(us?(R.tot.fxNow||x.F1||1):1);if(isFinite(p))l.push({tk:tk,us:us,p:p,rs:rs})});
  if(!l.length&&!sp)return '';l.sort(function(a,b){return b.p-a.p});var hi=l[0],lo=l[l.length-1],rows=[];
  l.forEach(function(x){rows.push([x,x===hi&&x.p>0?'maior alta':x===lo&&x.p<0?'maior queda':x.p>0?'subindo':x.p<0?'caindo':'parado'])});
  var row=function(x){return '<button type="button" class="ihr" data-stk="'+esc(x[0].tk)+'">'+tkLogo(x[0].tk,x[0].us)+'<span class="ihn"><b>'+esc(x[0].tk)+'</b><small>'+x[1]+(Math.abs(x[0].rs)>=0.005?' · <span class="pv '+cls(x[0].rs)+'">'+sgn(x[0].rs)+'</span>':'')+'</small></span><b class="num '+cls(x[0].p*100)+'">'+sg0(x[0].p*100)+pf.format(Math.abs(x[0].p*100))+'%</b></button>'};
  return '<section class="panel ibk"><h2 class="ih2"><svg viewBox="0 0 24 24" aria-hidden="true">'+IIC.hoje+'</svg>'+(dl.t==='hoje'?'Sua carteira hoje':'Sua carteira no último pregão ('+esc(dl.d)+')')+'</h2>'+
    (sp?'<p class="isplit">'+sp+'</p>':'')+rows.slice(0,8).map(row).join('')+
    '<button type="button" class="ilink" data-igo="ativos">Ver todas ›</button></section>'}
function iniProxHtml(P){if(!P.up.length&&!P.df)return '';var fd=function(d){return d.slice(8,10)+'/'+d.slice(5,7)};
  return '<section class="panel ibk"><h2 class="ih2 ig"><svg viewBox="0 0 24 24" aria-hidden="true">'+IIC.agenda+'</svg>Próximos proventos</h2>'+
    P.up.slice(0,3).map(function(x){return '<button type="button" class="ihr" data-igo="proventos"><span class="idt">'+fd(x.pay)+'</span><span class="ihn"><b>'+esc(x.tk)+'</b><small>'+esc(x.tipo||'Provento')+'</small></span><b class="num pv">'+brl.format(x.liq)+'</b></button>'}).join('')+
    (P.up.length>3||P.df?'<p class="muted small" style="margin:6px 0 0">'+(P.up.length>3?'+'+(P.up.length-3)+' anunciado'+(P.up.length>4?'s':''):'')+(P.up.length>3&&P.df?' · ':'')+(P.df?P.df+' com data a definir':'')+'</p>':'')+
    '<button type="button" class="ilink" data-igo="proventos">Ver proventos ›</button></section>'}
function iniEye(){document.body.classList.toggle('hidev',IHID);document.body.classList.toggle('asoff',!S.asfab);/* ✦ só com a chave de Ajustes › Assistente */[].forEach.call(document.querySelectorAll('[data-hidev]'),function(b){b.setAttribute('aria-pressed',String(IHID));b.setAttribute('aria-label',IHID?'Mostrar valores':'Esconder valores');setHtml(b,'<svg viewBox="0 0 24 24" aria-hidden="true">'+(IHID?IEYE.off:IEYE.on)+'</svg>')})}
document.addEventListener('click',function(e){var t=e.target;if(!t||!t.closest)return;
  var g=t.closest('[data-igo]');if(g){var k=g.getAttribute('data-igo');try{vlHash(k)}catch(x){}showTab(k);return}
  if(t.closest('[data-hidev]')){IHID=!IHID;try{localStorage.setItem(LS+'-hidev',IHID?'1':'0')}catch(x){}iniEye();return}
  var d=t.closest('[data-dtab]');if(d){DCI=+d.getAttribute('data-dtab')||0;try{dtipHide()}catch(x){}render()}});
