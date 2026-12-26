/* Aporte · js/imposto-exterior-div.js — Imposto › Exterior: dividendo estimado × confirmado (o repetido é tratado em div-unico.js).
/* dividendo automático (auto:1) é só uma ESTIMATIVA (valor por ação × suas cotas, 30% retido); vira comprovado quando você confirma (conf:1) com o informe do Inter */
function divEst(t){return !!t.auto&&!t.conf}
/* rascunho do formulário de confirmação (a tela é redesenhada de tempos em tempos, então o que você digita fica guardado aqui) */
var DVC={id:'',b:'',r:''};
function dvForm(x){if(DVC.id!==x.id)return '<br><button type="button" class="link" data-dvo="'+esc(x.id)+'">Conferir e confirmar</button>';
  return '<div class="dvc"><label class="small">Bruto (US$)<input data-dvf="b" inputmode="decimal" value="'+esc(DVC.b)+'"></label><label class="small">Retido nos EUA (US$)<input data-dvf="r" inputmode="decimal" value="'+esc(DVC.r)+'"></label><button type="button" class="ata1" data-dvc="'+esc(x.id)+'">Confirmar com o informe</button> <button type="button" class="link" data-dvo="">Cancelar</button></div>'}
/* confirmar: o lançamento é o MESMO (mesmo id, sem criar outro); passa a valer como comprovado (conf:1). Se os valores mudaram, o líquido do dividendo acompanha. */
function dvConfirm(id){var t=S.trades.filter(function(x){return x.id===id})[0],b=parseNum(DVC.b),r=parseNum(DVC.r);if(!t||!(b>0)||!(r>=0)||r>=b)return false;
  var liq=Math.round((b-r)*100)/100;var antes=opDel(t);t.mt=Date.now();t.conf=1;t.bruto=b;t.irExt=r;if(Math.abs(liq-t.price)>0.004)t.price=liq;S.pend.push(antes);S.pend.push({t:'add',tr:t});DVC.id='';save();ghSync();return true}
