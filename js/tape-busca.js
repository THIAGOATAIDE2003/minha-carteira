/* Aporte · js/tape-busca.js — busca de ações na folha "Faixa de cotações".
   Adicionar = acompanhar a ação (lista `S.watch`, já com preço e robô) e mostrar na faixa; Tirar = esconder da faixa (`TPOFF`). */
function tpBusca(q){
  var el=$('tp-res');if(!el)return;q=String(q||'').trim();
  if(!q){setHtml(el,'');return}
  var tk=q.toUpperCase().replace(/[^A-Z0-9]/g,''),sg=mkSug(q,6);
  if(/^[A-Z0-9]{2,7}$/.test(tk)&&/\d|^[A-Z]{1,5}$/.test(tk)&&sg.indexOf(tk)<0)sg.push(tk);
  var shown=tapeItems().filter(function(x){return TPOFF.indexOf(x.l)<0}).map(function(x){return x.l});
  var h=sg.map(function(x){
    var on=shown.indexOf(x)>=0,nm=nomeEmp(x);
    return '<li><span><b>'+esc(x)+(nm?' <span style="font-weight:400;color:var(--muted)">· '+esc(nm)+'</span>':'')+'</b></span><button type="button" class="btn small'+(on?' ghost':'')+'" data-tpa="'+esc(x)+'">'+(on?'Tirar da faixa':'Colocar na faixa')+'</button></li>'}).join('');
  setHtml(el,h?'<ul class="mkres">'+h+'</ul>':'<p class="muted small" style="padding:8px 2px">Nada encontrado.</p>')}
function tpAdd(tk){
  var on=tapeItems().some(function(x){return x.l===tk&&TPOFF.indexOf(tk)<0});
  if(on){if(TPOFF.indexOf(tk)<0)TPOFF.push(tk)}
  else{TPOFF=TPOFF.filter(function(x){return x!==tk});if(wlist().indexOf(tk)<0&&!tapeItems().some(function(x){return x.l===tk}))watchSet(wlist().concat([tk]))}
  tpSave();TPK='';renderTape();tpSheet();tpBusca($('tp-q').value);
  if(!on)try{doRefresh(true)}catch(e){}}
document.addEventListener('input',function(e){if(e.target&&e.target.id==='tp-q')tpBusca(e.target.value)});
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-tpa]');if(t)tpAdd(t.getAttribute('data-tpa'))});
