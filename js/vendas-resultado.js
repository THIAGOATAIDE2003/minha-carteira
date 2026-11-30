/* Aporte · vendas-resultado.js — "Resultado das vendas" (grupo enc). Lê compute(); resultado por ação = rA+rF, antes das taxas. */
var VR_PM='É a média do que você pagou, ponderada pela quantidade. Comprou 10 a R$ 10 e 10 a R$ 20: o preço médio é R$ 15. Vender a R$ 18 dá +R$ 3 por ação.';
var VRREC=false;document.addEventListener('toggle',function(e){var d=e.target;if(d&&d.getAttribute&&d.getAttribute('data-vr'))VRREC=d.open},true);
function vrQ(n){return String(+(+n).toFixed(4)).replace('.',',')}
/* cada ação vira um cartão: cabeçalho (nome, situação, resultado), resumo, uma linha por venda (data | quantidade × preço | resultado e taxa), totais sem/só/com taxas e, recolhidas, as compras */
function vrD(d){var a=d.split('-');return a[2]+'/'+a[1]+'/'+a[0].slice(2)}
function vrVendas(p,m){var z0=function(v){return Math.abs(v)<0.005},S=p.sv||[],C=p.bv||[],sr=0,st=0;
  var tx=function(v){return z0(v)?'sem taxa':'taxa '+brl.format(v)};
  var L=S.map(function(v){var f=v.fv+v.fb;sr+=v.r;st+=f;
    return '<div class="vrr"><span class="vrd1">'+vrD(v.d)+'</span><span class="vrq">'+vrQ(v.q)+' × '+m(v.px)+'<small>custo '+m(v.pm)+'</small></span><span class="vrv num '+cls(v.r)+'">'+sgn(v.r)+'<small>'+tx(f)+'</small></span></div>'}).join('');
  var T=S.length?'<div class="vrt"><span><small>Sem taxas</small><b class="num '+cls(sr)+'">'+sgn(sr)+'</b></span><span><small>Só as taxas</small><b class="num">'+brl.format(st)+'</b></span><span><small>Com taxas</small><b class="num '+cls(sr-st)+'">'+sgn(sr-st)+'</b></span></div>':'';
  var B=C.length?'<details class="vrc"><summary>Minhas compras ('+C.length+')</summary>'+C.map(function(c){return '<div class="vrr"><span class="vrd1">'+vrD(c.d)+'</span><span class="vrq">'+vrQ(c.q)+' × '+m(c.px)+'</span><span class="vrv muted"><small>'+tx(c.tx)+'</small></span></div>'}).join('')+'</details>':'';
  return '<div class="vrs"><div class="vrl">Vendas</div>'+L+T+'</div>'+B}
function vrRow(p){
  var us=p.market==='US',m=function(v){return us?usd.format(v):brl.format(v)},g=p.rA+p.rF,n=p.sN||1,pv=p.sP/p.sQ,pg=p.sC/p.sQ,full=p.qty<1e-9;
  return '<li class="vrli"><div class="vrh"><span><b>'+esc(p.ticker)+'</b> <span class="tag">'+(full?'Vendida por completo':'Vendida em parte')+'</span></span><span class="num '+cls(g)+'">'+sgn(g)+'</span></div>'+
    '<p class="muted small vrsum">'+(full?'':'Ainda tenho '+vrQ(p.qty)+'. ')+'Vendi '+vrQ(p.sQ)+(p.sQ===1?' unidade':' unidades')+(n>1?' em '+n+' vendas':'')+' a '+m(pv)+' em média; eu tinha pago '+m(pg)+'.</p>'+
    vrVendas(p,m)+(us?'<p class="muted small vrsum">Em reais: '+sgn(p.rA)+' do preço da ação e '+sgn(p.rF)+' do dólar.</p>':'')+'</li>';
}
function vendasRes(R,rfc){
  var T=R.tot,all=R.held.concat(R.closed).map(function(x){return x.p||x}),ac=all.filter(function(p){return p.sQ>0}),rows=ac.map(function(p){return {g:p.rA+p.rF,h:vrRow(p)}});
  rfc.forEach(function(c){rows.push({g:c.realized,h:'<li><span><b>'+esc(c.t.ticker)+'</b> <span class="tag">Renda fixa</span><br><span class="muted small">Resgate. O valor já está sem IOF e sem IR.</span></span><span class="num '+cls(c.realized)+'">'+sgn(c.realized)+'</span></li>'})});
  if(!rows.length)return null;
  rows.sort(function(a,b){return b.g-a.g});
  var txv=0;ac.forEach(function(p){(p.sv||[]).forEach(function(v){txv+=v.fv+v.fb})});
  var gan=0,per=0,rz=T.rA+T.rF+T.rfR,pz=T.uA+T.uF+T.rfU,vd=R.closed.map(function(x){return x.p||x}).filter(function(p){return (p.div||0)>0.005});
  rows.forEach(function(r){if(r.g>0.005)gan+=r.g;else if(r.g<-0.005)per+=r.g});
  var body='<p class="note" style="margin:10px 0">Só o ganho ou a perda de vender. Dividendos não entram (ficam em Proventos), então uma ação pode ter perda aqui e lucro no total. Valores antes das taxas da B3. O imposto é calculado na tela de Imposto. '+bal(VR_PM,'<span class="bi">i</span>','Preço médio')+' <span class="muted small">preço médio</span></p>'+
    '<ul class="calc">'+rows.map(function(r){return r.h}).join('')+
    '<li><span>Ganhos nas vendas</span><span class="num '+cls(gan)+'">'+sgn(gan)+'</span></li><li><span>Perdas nas vendas</span><span class="num '+cls(per)+'">'+sgn(per)+'</span></li><li class="tot"><span>= Resultado das vendas</span><span class="num '+cls(rz)+'">'+sgn(rz)+'</span></li></ul>'+
    '<div class="vrs vrgeral"><div class="vrl">Todas as vendas</div><div class="vrt vrt0"><span><small>Sem taxas</small><b class="num '+cls(rz)+'">'+sgn(rz)+'</b></span><span><small>Só as taxas</small><b class="num">'+brl.format(txv)+'</b></span><span><small>Com taxas</small><b class="num '+cls(rz-txv)+'">'+sgn(rz-txv)+'</b></span></div></div>'+
    '<details class="vrrec" data-vr="1"'+(VRREC?' open':'')+'><summary>Como isso entra no seu Lucro total</summary><ul class="calc">'+
    '<li><span>Ações e renda fixa que você ainda tem</span><span class="num '+cls(pz)+'">'+sgn(pz)+'</span></li>'+
    '<li><span>+ Resultado das vendas</span><span class="num '+cls(rz)+'">'+sgn(rz)+'</span></li>'+
    '<li><span>+ Proventos recebidos</span><span class="num '+cls(T.div)+'">'+sgn(T.div)+'</span></li>'+
    (T.fees>0.005?'<li><span>− Taxas da B3 (compras e vendas)</span><span class="num loss">'+sgn(-T.fees)+'</span></li>':'')+
    '<li class="tot"><span>= Lucro total</span><span class="num '+cls(T.gain)+'">'+sgn(T.gain)+'</span></li></ul>';
  if(vd.length){var dv=0;vd.forEach(function(p){dv+=p.div});vd.sort(function(a,b){return b.div-a.div});
    body+='<p class="note" style="margin-top:8px">Dos proventos, '+brl.format(dv)+' vieram de ações que você não tem mais ('+vd.slice(0,5).map(function(p){return esc(p.ticker)+' '+brl.format(p.div)}).join(', ')+(vd.length>5?' e mais '+(vd.length-5):'')+'). Eles não entram nas vendas: estão em Proventos e já fazem parte do Lucro total.</p>'}
  body+='</details>';
  var soma=pz+rz+T.div-T.fees;if(Math.abs(soma-T.gain)>0.01)body+='<p class="warn">A conta não fecha em '+brl.format(Math.abs(soma-T.gain))+'. Revise os lançamentos.</p>';
  return {sub:rows.length+' com venda',body:body,tot:rz};
}
