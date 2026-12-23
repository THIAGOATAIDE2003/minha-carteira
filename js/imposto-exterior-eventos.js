/* Aporte · js/imposto-exterior-eventos.js — Imposto › Exterior: eventos que mexem na quantidade ou no custo (desdobramento/grupamento, troca de ativo, devolução de capital)
   e a atualização de custo pela Abex (Lei 14.754/2023, art. 14). Tudo é REGISTRO feito por você em S.irx {corp:[], abex:[]} (vai para a nuvem pelo cfg 'irx');
   nada é presumido: sem o registro o app não aplica nada, e registro incompleto trava o imposto e pede o dado que falta.
   O que a lei e a IN RFB 2.180/2024 dizem (e o que não dizem):
   - Abex (art. 14): opção de atualizar para o valor de mercado em 31/12/2023, imposto de 8% sobre a diferença, entrega da declaração Abex e pagamento até 31/05/2024;
     só vale para ativo já declarado na DAA 2022 e com valor de mercado maior que o custo (Perguntas e Respostas da Receita, 46 a 52). O valor atualizado vira custo de aquisição a partir de 01/01/2024.
   - Desdobramento, grupamento, bonificação, permuta, incorporação e fusão de ativo financeiro no exterior NÃO são tratados pela lei nem pelo capítulo das aplicações financeiras da IN:
     o app só faz a conta que não inventa resultado (muda a quantidade ou o ticker e mantém o custo total) e diz na tela que não há norma específica.
   - Devolução de capital: a lei só a cita para controladas (art. 7º). Para ETF/ação o tratamento aqui é PROVISÓRIO (reduz o custo; o que passa do custo vira ganho, dólar de venda do dia) e vem marcado assim.
   - Distribuição extraordinária que o informe da corretora classifica como dividendo: lance como dividendo comum (Proventos). Se classifica como devolução de capital: registre aqui. */
function irxS(){if(!S.irx||typeof S.irx!=='object')S.irx={};if(!Array.isArray(S.irx.corp))S.irx.corp=[];if(!Array.isArray(S.irx.abex))S.irx.abex=[];return S.irx}
/* os registros viram operações na linha do tempo da apuração (corp no dia; abex em 31/12/2023, depois de tudo que foi feito até lá) */
function irxEv(){var X=S.irx||{},o=[];(Array.isArray(X.corp)?X.corp:[]).forEach(function(e){if(e&&e.date)o.push({id:e.id,side:'corp',ev:e,ticker:e.tk,date:e.date})});(Array.isArray(X.abex)?X.abex:[]).forEach(function(a){if(a&&a.id)o.push({id:a.id,side:'abex',ab:a,ticker:a.tk,date:'2023-12-31'})});return o}
/* motivo pelo qual a Abex registrada NÃO vale (vazio = vale); nada de 8% automático: tudo vem do que você informou */
function irxAbexErr(a){
  if(!a.tk)return 'falta o ativo';if(!(a.qtd>0))return 'falta a quantidade de cotas da declaração de 2022 que você atualizou';if(!(a.custo>0))return 'falta o custo declarado na DAA 2022';
  if(!(a.valor>0))return 'falta o valor atualizado';if(!(a.imp>0))return 'falta o imposto pago';if(!a.entrega||!a.pgto)return 'faltam a data de entrega da Abex e a do pagamento';
  if(!a.daa22)return 'só ativo declarado na DAA 2022 pode ser atualizado (Receita, pergunta 52)';
  if(a.entrega<'2024-03-15')return 'a Abex só ficou disponível a partir de 15/03/2024';
  if(a.entrega>'2024-05-31'||a.pgto>'2024-05-31')return 'entrega e pagamento precisavam ser até 31/05/2024: depois disso a atualização não vale';
  if(!(a.valor>a.custo))return 'o valor atualizado precisa ser maior que o custo declarado (Receita, pergunta 51)';
  var e=0.08*(a.valor-a.custo);if(Math.abs(a.imp-e)>Math.max(1,0.01*e))return 'o imposto pago ('+brl.format(a.imp)+') não confere com 8% da diferença ('+brl.format(e)+')';return ''}
/* desdobramento já tratado no aviso do topo (eventos.js: "Ajustar" reescreve os lançamentos; "Já está certo" diz que já estão certos): aplicar de novo contaria duas vezes */
function irxJaTratado(tk,d){return Object.keys(S.eventos||{}).some(function(k){var p=k.split('|');return p[0]===tk&&Math.abs(dayDiff(p[1],d))<=10})}
function irxApply(t,cx){
  var pos=cx.pos,ev=t.ev,ab=t.ab,pp=function(tk){return pos[tk]||(pos[tk]={tk:tk,q:0,cU:0,cB:0})},d=function(x){return fmtDate(x)};
  if(t.side==='abex'){var m=irxAbexErr(ab),p=pos[ab.tk];
    /* só entra o que estava na DAA 2022 (Receita, perguntas 47 e 52): o que foi comprado em 2023 fica com o próprio custo */
    var q22=p&&p.q22||0,eq=function(x,y){return Math.abs(x-y)<1e-6};
    if(!m&&!(q22>0))m='pelos lançamentos você não tinha '+ab.tk+' em 31/12/2022, e só o que estava na declaração de 2022 pode ser atualizado';
    if(!m&&p.b23&&p.s23)m='houve compra e venda de '+ab.tk+' em 2023 e não dá para separar com segurança as cotas da declaração de 2022: confirme o custo com seu contador';
    if(!m&&!p.s23&&!eq(ab.qtd,q22))m='as cotas informadas ('+num(ab.qtd,4)+') são diferentes das que você tinha em 31/12/2022 ('+num(q22,4)+')';
    if(!m&&p.s23&&!eq(ab.qtd,p.q))m='com venda em 2023, informe as cotas de 2022 que sobraram em 31/12/2023 ('+num(p.q,4)+'), não '+num(ab.qtd,4);
    if(m){cx.inc.push('Abex de '+ab.tk+' não aplicada: '+m+'. Corrija o registro ou apague-o.');return}
    var novo=ab.valor+(p.s23?0:p.cB-p.cB22);if(p.cB>0)p.cU*=novo/p.cB;p.cB=novo;cx.nota.push('Abex de '+ab.tk+': '+num(ab.qtd,4)+' cotas da declaração de 2022 passam a custar '+brl.format(ab.valor)+' desde 01/01/2024 (valor que você informou; imposto de 8% pago: '+brl.format(ab.imp)+')'+(novo-ab.valor>0.005?'; as compras de 2023 continuam com o custo delas':'')+'.');return}
  var tk=ev.tk,rot=ev.tipo==='dg'?'Desdobramento/grupamento':ev.tipo==='troca'?'Troca de ativo':'Devolução de capital',mk=function(w){cx.inc.push(rot+' de '+(tk||'?')+' em '+d(ev.date)+' incompleto: '+w+'. Complete ou apague o registro.')};
  if(!tk)return mk('falta o ativo');
  if(ev.tipo==='dg'){if(!(ev.de>0&&ev.para>0))return mk('falta a proporção');
    if(irxJaTratado(tk,ev.date)){cx.nota.push(d(ev.date)+' · '+tk+': não apliquei este registro, porque o desdobramento já foi tratado no aviso do topo do app (os lançamentos já valem). Pode apagar.');return}var p=pos[tk];if(!p||p.q<=0){cx.warn.push(rot+' de '+tk+' em '+d(ev.date)+' sem cotas em carteira nessa data: não apliquei.');return}
    var q0=p.q;p.q*=ev.para/ev.de;if(ev.date<='2022-12-31'){p.q22=p.q;p.cB22=p.cB}else if(ev.date<='2023-12-31'&&p.q22)p.q22*=ev.para/ev.de;cx.nota.push(d(ev.date)+' · '+tk+': '+(ev.para>ev.de?'desdobramento':'grupamento')+' de '+num(ev.de,4)+' para '+num(ev.para,4)+': '+num(q0,4)+' → '+num(p.q,4)+' cotas, custo total igual ('+brl.format(p.cB)+'). Sem norma específica da Receita: só mudei a quantidade.');return}
  if(ev.tipo==='troca'){if(!ev.novo||ev.novo===tk)return mk('falta o ativo novo');if(!(ev.de>0&&ev.para>0))return mk('falta a proporção');var o=pos[tk];if(!o||o.q<=0){cx.warn.push(rot+' de '+tk+' em '+d(ev.date)+' sem cotas em carteira nessa data: não apliquei.');return}
    var n=pp(ev.novo),q1=o.q*ev.para/ev.de;n.q+=q1;n.cU+=o.cU;n.cB+=o.cB;cx.nota.push(d(ev.date)+' · '+tk+' virou '+ev.novo+' ('+num(o.q,4)+' → '+num(q1,4)+' cotas): o custo ('+brl.format(o.cB)+') passa inteiro para o novo ativo, sem ganho nem perda. Sem norma específica da Receita; se houve dinheiro na troca, lance a parte recebida como venda.');o.q=0;o.cU=0;o.cB=0;return}
  if(ev.tipo==='devcap'){if(!(ev.usd>0))return mk('falta o valor recebido em dólar');var c=pos[tk];if(!c||c.q<=0){cx.warn.push(rot+' de '+tk+' em '+d(ev.date)+' sem cotas em carteira nessa data: não apliquei.');return}
    var pv=cx.ptv(ev.date),red=ev.usd*pv,r=Math.min(red,c.cB);c.cB-=r;c.cU=Math.max(0,c.cU-ev.usd);if(c.cB<1e-9)c.cB=0;var ex=red-r;
    if(ex>0.005&&ev.date>=IR_NOVO)cx.yr(ev.date.slice(0,4)).ops.push({tk:tk,d:ev.date,q:0,pr:red,cU:0,cB:r,pv:pv,v:red,g:ex,gp:ex,gc:0,ev:'devolução de capital'});
    cx.nota.push(d(ev.date)+' · '+tk+': devolução de capital de '+usd.format(ev.usd)+' ('+brl.format(red)+' pelo dólar de venda do dia) reduz o custo em '+brl.format(r)+(ex>0.005?'; o que passou do custo ('+brl.format(ex)+') virou ganho':'')+'. TRATAMENTO PROVISÓRIO: a lei não define a regra para ETF/ação, confirme com seu contador.');return}
  mk('tipo desconhecido')}
/* ----- formulários (o que você digita fica em IRXF, porque a tela é redesenhada de tempos em tempos) ----- */
var IRXF={open:'',tipo:'dg',tk:'',date:'',de:'1',para:'',novo:'',usd:'',qtd:'',custo:'',valor:'',imp:'',entrega:'',pgto:'',daa22:false,msg:''};
function irxFld(k,l,ph,ty){return '<label class="small">'+l+'<input data-irf="'+k+'"'+(ty==='date'?' type="date"':' inputmode="decimal"'+(ty==='txt'?' autocapitalize="characters"':''))+' placeholder="'+esc(ph||'')+'" value="'+esc(IRXF[k])+'"></label>'}
function irxHtml(D,us){
  var X=irxS(),li=function(x){return '<li><span>'+x+'</span></li>'},h='<div class="panel"><div class="grp"><h2>Eventos e atualização de custo (Abex) '+bal('Registros feitos por você. O app não presume nada: sem registro não aplica desdobramento, troca, devolução de capital nem a atualização de 8% (Abex). Registro incompleto trava o imposto até você completar.')+'</h2></div>';
  h+='<ul class="calc small">'+(D.nota.length?D.nota.map(li).join(''):li('<span class="muted">Nenhum evento registrado.</span>'))+'</ul>';
  var rows=[];X.corp.forEach(function(e){rows.push(['corp:'+e.id,fmtDate(e.date)+' · '+esc(e.tk||'?')+' · '+(e.tipo==='dg'?'desdobramento/grupamento '+num(e.de,4)+' → '+num(e.para,4):e.tipo==='troca'?'troca por '+esc(e.novo||'?'):'devolução de capital '+usd.format(e.usd||0))])});
  X.abex.forEach(function(a){rows.push(['abex:'+a.id,'Abex · '+esc(a.tk||'?')+' · valor atualizado '+brl.format(a.valor||0)+' · imposto '+brl.format(a.imp||0)])});
  if(rows.length)h+='<ul class="calc small">'+rows.map(function(r){return '<li><span>'+r[1]+'</span><button type="button" class="link" data-irdel="'+esc(r[0])+'">Apagar</button></li>'}).join('')+'</ul>';
  if(IRXF.msg)h+='<p class="warn">'+esc(IRXF.msg)+'</p>';
  if(IRXF.open==='corp'){h+='<div class="dvc"><label class="small">Tipo<select data-irf="tipo"><option value="dg"'+(IRXF.tipo==='dg'?' selected':'')+'>Desdobramento ou grupamento</option><option value="troca"'+(IRXF.tipo==='troca'?' selected':'')+'>Troca de ativo (incorporação, fusão)</option><option value="devcap"'+(IRXF.tipo==='devcap'?' selected':'')+'>Devolução de capital</option></select></label>'+irxFld('tk','Ativo','VT','txt')+irxFld('date','Data','','date')+
      (IRXF.tipo==='dg'?irxFld('de','Cotas antes','1')+irxFld('para','Cotas depois','2'):IRXF.tipo==='troca'?irxFld('novo','Ativo novo','','txt')+irxFld('de','Cotas antigas','1')+irxFld('para','Cotas novas','1'):irxFld('usd','Recebido (US$)','0,00'))+
      '<button type="button" class="ata1" data-irsave="corp">Registrar</button> <button type="button" class="link" data-iro="">Cancelar</button></div>'+
      '<p class="note">'+(IRXF.tipo==='dg'?'Desdobramento 2:1 = 1 antes, 2 depois. Grupamento 10:1 = 10 antes, 1 depois. O custo total não muda. Se você já tocou em "Ajustar" no aviso do topo, não registre aqui.':IRXF.tipo==='troca'?'O custo passa inteiro para o ativo novo. Se recebeu dinheiro na troca, lance a parte recebida como venda.':'Só use se o informe da corretora classificar como devolução de capital. Se for dividendo (mesmo extraordinário), lance como dividendo comum.')+' Sem norma específica da Receita para isso: confirme com seu contador.</p>'}
  else if(IRXF.open==='abex'){h+='<div class="dvc">'+irxFld('tk','Ativo','VT','txt')+irxFld('qtd','Cotas atualizadas (as da DAA 2022)','0')+irxFld('custo','Custo delas na DAA 2022 (R$)','0,00')+irxFld('valor','Valor atualizado (R$)','0,00')+irxFld('imp','Imposto de 8% pago (R$)','0,00')+irxFld('entrega','Entrega da Abex','','date')+irxFld('pgto','Pagamento do imposto','','date')+
      '<label class="small dvck"><input type="checkbox" data-irf="daa22"'+(IRXF.daa22?' checked':'')+'> O ativo estava na minha declaração de 2022 (DAA 2022)</label><button type="button" class="ata1" data-irsave="abex">Registrar Abex</button> <button type="button" class="link" data-iro="">Cancelar</button></div>'+
      '<p class="note">Só preencha se você realmente entregou a Abex e pagou os 8% até 31/05/2024. O app confere as datas e se o imposto bate com 8% da diferença, e não aplica nada se faltar dado.</p>'}
  else h+='<p style="margin:8px 0 0"><button type="button" class="link" data-iro="corp">Registrar desdobramento, troca ou devolução de capital</button></p><p style="margin:4px 0 0"><button type="button" class="link" data-iro="abex">Informar que fiz a Abex (atualização a 8%)</button></p>';
  return h+'</div>'}
function irxSave(k){var X=irxS(),F=IRXF,n=function(v){return parseNum(v)},id=(k==='abex'?'x':'c')+Date.now().toString(36)+Math.random().toString(36).slice(2,4),tk=String(F.tk||'').toUpperCase().replace(/[^A-Z0-9.\-]/g,''),m='';
  if(k==='corp'){var e={id:id,tk:tk,date:F.date,tipo:F.tipo};
    if(!tk||!F.date)m='Informe o ativo e a data.';
    else if(F.tipo==='dg'){e.de=n(F.de);e.para=n(F.para);if(!(e.de>0&&e.para>0)||e.de===e.para)m='Informe a proporção (cotas antes e depois, diferentes).';else if(irxJaTratado(tk,F.date))m='Não registrei: esse desdobramento já foi tratado no aviso do topo do app. Registrar de novo contaria duas vezes.'}
    else if(F.tipo==='troca'){e.novo=String(F.novo||'').toUpperCase().replace(/[^A-Z0-9.\-]/g,'');e.de=n(F.de);e.para=n(F.para);if(!e.novo||e.novo===tk||!(e.de>0&&e.para>0))m='Informe o ativo novo (diferente) e a proporção.'}
    else{e.usd=n(F.usd);if(!(e.usd>0))m='Informe o valor recebido em dólar.'}
    if(!m)X.corp.push(e)}
  else{var a={id:id,tk:tk,qtd:n(F.qtd),custo:n(F.custo),valor:n(F.valor),imp:n(F.imp),entrega:F.entrega,pgto:F.pgto,daa22:!!F.daa22};m=irxAbexErr(a);if(m)m='Não registrei: '+m+'.';else X.abex.push(a)}
  IRXF.msg=m;if(!m){IRXF.open='';S.pend.push({t:'cfg',k:'irx',v:S.irx});save();ghSync()}render()}
function irxDel(x){var p=x.split(':'),X=irxS(),L=p[0]==='abex'?X.abex:X.corp,i=L.map(function(e){return e.id}).indexOf(p[1]);if(i<0)return;L.splice(i,1);IRXF.msg='';S.pend.push({t:'cfg',k:'irx',v:S.irx});save();ghSync();render()}
