/* Aporte · js/protege.js — proteção dos dados na nuvem (1.182.6).
   Versões antigas do app regravam um provento editado sem os campos novos (tipo, origem, bruto, retido). Cada provento salvo por esta versão leva a marca 'sv' e uma cópia
   em 'prov' no arquivo da nuvem (as versões antigas não mexem nessa chave). Provento sem a marca e com cópia = foi regravado por versão antiga: os campos voltam e você é avisado.
   'mt' é a hora da sua última edição: uma alteração feita em cima de um lançamento que outro aparelho já mudou não é aplicada (e você é avisado).
   'esquema' no arquivo: se um dia for maior que o deste app, ele não grava nada. */
var ESQUEMA=2;
var PCAMPOS=['note','tipo','tpu','nc','auto','conf','ed','orig','dc','pr','pq'],PVALOR=['bruto','irExt'];
function opDel(t){return {t:'del',id:t.id,base:t.mt||0}}
function provFoto(t){var o={side:t.side,market:t.market,ticker:t.ticker,date:t.date,price:t.price,fx:t.fx};PCAMPOS.concat(PVALOR).forEach(function(k){if(t[k]!=null)o[k]=t[k]});return o}
function provSela(trades,prov){var o=Object.assign({},prov||{});trades.forEach(function(t){if(t&&t.side==='div'){t.sv=ESQUEMA;o[t.id]=provFoto(t)}});return o}
function avisa(id,txt){S.avisos=(S.avisos||[]).filter(function(a){return a.id!==id}).concat([{id:id,txt:txt}]).slice(-20)}
function avVal(t){return (t.market==='US'?usd:brl).format(t.price)+' em '+fmtDate(t.date)}
/* só mexe no que veio da nuvem, antes de aplicar as alterações deste aparelho. Devolve a mesma lista se não há o que recuperar */
function provRestaura(trades,prov){var mudou=false;
  var out=(trades||[]).map(function(t){var f=t&&prov&&prov[t.id];if(!f||t.side!=='div'||t.sv)return t;mudou=true;
    var n=Object.assign({},t),mesmoAtivo=f.ticker===t.ticker&&f.market===t.market,igual=mesmoAtivo&&f.date===t.date&&f.price===t.price,txt='Um aparelho com versão antiga do app regravou o provento de '+t.ticker+'. Antes: '+f.ticker+' '+avVal(f)+'. Agora: '+avVal(t)+'.';
    if(!mesmoAtivo){n.sv=ESQUEMA;avisa('v'+t.id,txt+' O ativo mudou: confira o tipo e os impostos.');return n}
    PCAMPOS.forEach(function(k){if(n[k]==null&&f[k]!=null)n[k]=f[k]});
    if(igual){PVALOR.forEach(function(k){if(n[k]==null&&f[k]!=null)n[k]=f[k]});txt+=' Recuperei o tipo e a origem.'}
    else{if(f.auto&&!f.ed){n.ed=1;var o={},k;for(k in f)if(k!=='side'&&k!=='auto')o[k]=f[k];n.orig=o;delete n.pq;delete n.pr}
      if(f.bruto!=null||f.irExt!=null)txt+=' O valor ou a data mudou: confira o bruto e o imposto retido'+(f.bruto!=null?' (antes: bruto '+f.bruto+', retido '+(f.irExt||0)+')':'')+'.';else txt+=' Recuperei o tipo e a origem; confira o valor.'}
    avisa('v'+t.id,txt);return n});
  return mudou?out:trades}
/* alteração recusada: o outro aparelho gravou primeiro */
function provConflito(cur,tentou){avisa('c'+cur.id,'Sua alteração em '+cur.ticker+' não foi salva: outro aparelho mudou esse lançamento depois. Ficou '+avVal(cur)+'.'+(tentou?' Você tinha colocado '+avVal(tentou)+'. Se ainda quiser, edite de novo.':' Se ainda quiser excluir, exclua de novo.'))}
function avisosHtml(){var h=(S.avisos||[]).map(function(a){return '<div class="warn">'+esc(a.txt)+' <button type="button" class="link" data-avok="'+esc(a.id)+'">Entendi</button></div>'}).join('');
  if(S.trades.some(function(t){return t.side==='div'&&provNat(t)==='dev'}))h+='<p class="note"><b>Devolução de capital:</b> não é dividendo. Tratamento fiscal pendente de validação; o app não altera o custo do ativo.</p>';
  return h}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-avok]');if(!b)return;var id=b.getAttribute('data-avok');S.avisos=(S.avisos||[]).filter(function(a){return a.id!==id});save();render()});
