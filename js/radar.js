/* Aporte · js/radar.js (1.168.0) — Radar (antigas Ideias). Faz parte do app dividido em vários arquivos (veja a ordem em index.html).
   O app analisa sozinho as empresas que você não tem tempo de olhar e vigia as suas. Só lê opData() (mercado-oportunidades.js), que não mudou.
   - Topo: quantas empresas o app analisou (r.cand).
   - Vigia da sua carteira (rdVigia): uma linha por ação sua; bolinha verde "Tudo em ordem" ou laranja com o 1º ponto de atenção (opAvisos e alertas 'at');
     ETF/ação dos EUA sem análise de balanço fica com a bolinha cinza. Tocar abre a página da ação.
   - Descobertas (r.D, só empresas que você não tem): nota, faixa e potencial; tocar abre a tela da empresa (RDTK) com o cartão completo aberto
     (opCartao, que não mudou), e os botões Acompanhar (estrela) e Não gosto. "Não gosto" (S.radarNao, vai para a nuvem como cfg 'radarNao')
     tira a empresa das Descobertas e dos avisos de "Nova ideia" (avAlertas); a lista das escondidas fica no fim, com "Mostrar de novo".
   - Saíram as abas Sua lista | Sua carteira | Novas e o selo "N avisos". Os avisos da sua lista e da carteira continuam no sininho. */
var RDTK='',RDSHOW=0,RDMIN=6;/* 1.169.0: só entra nas Descobertas quem tem nota única (nota.js) 6 ou mais */
var RDPIL=[['preco','Preço'],['qual','Qualidade'],['cresc','Cresc.'],['saude','Saúde'],['div','Divid.']];
function rdN(o){var x=null;try{x=notaNova(o.tk)}catch(e){}return x}
function rdPil(x){return x?'<span class="rdpil">'+RDPIL.map(function(k){var v=x.p[k[0]];return '<span>'+k[1]+'<i style="--w:'+(v==null?0:v*10)+'%;--k:'+rdK(v==null?0:v)+'"></i></span>'}).join('')+'</span>':''}
function rdNao(tk){return (S.radarNao||[]).indexOf(tk)>=0}
function rdNaoSet(tk,on){var a=(S.radarNao||[]).filter(function(x){return x!==tk});if(on)a.push(tk);S.radarNao=a;S.pend.push({t:'cfg',k:'radarNao',v:a});save();try{ghSync()}catch(e){}}
function rdK(n){return n>=8?'var(--gain)':n>=6?'var(--c1)':n>=4?'#e6b450':'var(--loss)'}
function rdNota(n){return n==null||!isFinite(n)?'—':num(n,1)}
function rdSt(o){var av=[],at=[],cv=null;try{av=opAvisos(o)}catch(e){}try{cv=crivoFor(o.tk,o)}catch(e){}at=(o.al||[]).filter(function(a){return a[0]==='at'});
  if(cv&&(cv.c==='rej'||cv.c==='obs')&&cv.conf>0)return {k:'at',t:crClassNome(cv.c)+(cv.cal?': '+cv.cal.t:'')};/* 1.170.0: o Crivo também vigia */
  if(av.length)return {k:'at',t:av[0][0]+(av[0][1]?': '+String(av[0][1]).replace(/\.$/,''):'')};if(at.length)return {k:'at',t:at[0][1]};
  var b=o.gq&&o.gq.t?String(o.gq.t).split(' · ')[0]:'';return {k:'ok',t:'Tudo em ordem'+(cv&&cv.conf>0&&cv.c!=='na'?' · Crivo: '+crClassNome(cv.c).toLowerCase():'')+(b?' · '+b:'')}}
function rdVigia(r){var R=compute(),M={},L=[],h='',n=0,ord={at:0,ok:1,nd:2};(r.M||[]).forEach(function(o){M[o.tk]=o});
  R.held.forEach(function(x){var p=x.p,tk=p.ticker;if(!tk||p.market==='RF'||p.rf||!(p.qty>0))return;var o=M[tk],s=o?rdSt(o):{k:'nd',t:p.market==='US'?'Dos EUA: o Radar não analisa balanço daqui':'Sem análise agora'};n++;L.push([tk,s,p.market==='US'])});
  L.sort(function(a,b){return ord[a[1].k]-ord[b[1].k]});/* o que pede atenção vem primeiro */
  L.forEach(function(x){h+='<button type="button" class="rdvr" data-stk="'+esc(x[0])+'"><span class="rddot rd-'+x[1].k+'"></span>'+tkLogo(x[0],x[2])+'<span class="rdtx"><b>'+esc(x[0])+'</b><small>'+esc(x[1].t)+'</small></span><i aria-hidden="true">›</i></button>'});
  if(!n)return '';var nat=(r.M||[]).filter(function(o){return rdSt(o).k==='at'}).length;
  return '<div class="rdsec"><b>Vigia da sua carteira</b><small>'+(nat?nat+(nat>1?' com atenção':' com atenção'):'tudo em ordem')+'</small></div><div class="rdv">'+h+'</div>'}
function rdCv(o){var c=null;try{c=crivoFor(o.tk,o)}catch(e){}return c}
function rdRow(o){var e={t:'',c:'nd'},pu=null,sec='',x=rdN(o),cv=rdCv(o);try{e=opEtiq(o)}catch(y){}try{pu=opPot(o)}catch(y){}try{sec=setorOf(o.tk).s||setorRk(o.tk)||''}catch(y){}var n=x?x.n:o.score;
  return '<button type="button" class="rdr" data-rdtk="'+esc(o.tk)+'">'+tkLogo(o.tk,false)+'<span class="rdnm"><b>'+esc(o.tk)+'</b><small>'+esc(sec||(o.conc&&o.conc.sec)||'')+'</small></span><span class="rdnt" style="--k:'+rdK(n)+'">'+rdNota(n)+'</span>'+
    rdPil(x)+'<span class="rdf"><span class="rdtg rdtg-'+e.c+'">'+esc(e.t)+'</span>'+(pu!=null?'<span class="muted">potencial <b class="num">'+(pu>0?'+':pu<0?'−':'')+num(Math.abs(pu),1)+'%</b></span>':'')+'</span>'+(cv&&cv.conf>0&&cv.c!=='na'?'<span class="rdcv">'+crSelo(cv.c)+(cv.cal?'<small>'+esc(cv.cal.t)+'</small>':'')+'</span>':x&&x.ciclo?'<span class="rdwn">⚠ Cíclica: lucro sobe e desce com a economia</span>':'')+'</button>'}
function rdAchar(r,tk){var L=[].concat(r.D||[],r.W||[],r.M||[],r.X||[]);for(var i=0;i<L.length;i++)if(L[i]&&L[i].tk===tk)return L[i];return null}
function rdDet(r){var o=rdAchar(r,RDTK);if(!o){RDTK='';return radarHtml()}var x=rdN(o),inW=wlist().indexOf(o.tk)>=0,n=x?x.n:o.score,cf=o.cf&&o.cf.n;OPOPEN[o.tk]=1;
  return '<div class="rdhero" style="--k:'+rdK(n)+'"><span class="rdnt big" style="--k:'+rdK(n)+'">'+rdNota(n)+'</span><div><b>Nota '+rdNota(n)+' de 10</b><small>'+(cf?'Confiança '+esc(String(cf).toLowerCase())+'. ':'')+(x&&x.old!=null&&Math.abs(x.old-x.n)>=0.5?'Era '+num(x.old,1)+' pela conta antiga. ':'')+'Material para estudo, não é recomendação.</small></div></div>'+
    (x?'<div class="panel rdpb"><h2>Os 5 pilares</h2>'+RDPIL.map(function(k){var v=x.p[k[0]];return '<div class="rdpbr"><span>'+({preco:'Preço',qual:'Qualidade',cresc:'Crescimento',saude:'Saúde',div:'Dividendos'}[k[0]])+'</span><i style="--w:'+(v==null?0:v*10)+'%;--k:'+rdK(v==null?0:v)+'"></i><b class="num">'+(v==null?'—':num(v,1))+'</b><small>'+esc(x.t[k[0]]||'')+'</small></div>'}).join('')+'<p class="note">Cada pilar compara a empresa com '+x.peers+(x.peers>1?' empresas':' empresa')+' do mesmo setor (ou do mercado, quando o setor é pequeno). Pesos: Qualidade 30%, Preço e Saúde 20%, Crescimento e Dividendos 15%.</p></div>'+(x.w.length?'<div class="panel rdat"><h2>⚠ Pontos de atenção</h2>'+x.w.map(function(y){return '<p>'+esc(y)+'</p>'}).join('')+'</div>':''):'')+
    (function(){try{crFreGet(o.tk);return crivoHtml(crivoFor(o.tk,o))}catch(e){return ''}})()+
    '<div class="panel opp rddet">'+opCartao(x?Object.assign({},o,{score:x.n}):o,0)+'</div>'+
    '<div class="rdbtns"><button type="button" class="rdb rdb-w" data-wtog="'+esc(o.tk)+'">'+(inW?'⭐ Acompanhando':'⭐ Acompanhar')+'</button><button type="button" class="rdb rdb-n" data-rdnao="'+esc(o.tk)+'">'+(rdNao(o.tk)?'Mostrar de novo':'🚫 Não gosto')+'</button></div>'}
function radarHtml(){var r=null;try{r=opData()}catch(e){}if(!r)return '<div class="panel"><p class="muted">Os dados chegam com o robô diário. Volte em alguns minutos.</p></div>';
  if(RDTK)return rdDet(r);
  var REJ=[],D=(r.D||[]).filter(function(o){if(rdNao(o.tk))return false;var x=rdN(o);if(x&&x.n<RDMIN)return false;var cv=rdCv(o);if(cv&&cv.c==='rej'){REJ.push([o.tk,cv]);return false}return true}).sort(function(a,b){var x=rdN(a),y=rdN(b);return (y?y.n:b.score)-(x?x.n:a.score)}),nao=S.radarNao||[];
  var h='<div class="rdtop"><span class="rdic">📡</span><div><b>'+r.cand+' empresas analisadas</b><small>Números dos balanços da CVM, preço justo, saúde e setor. Material para estudo, não é recomendação.</small></div></div>'+rdVigia(r)+
    '<div class="rdsec"><b>Descobertas</b><small>empresas que você não tem</small></div>'+(D.length?D.map(rdRow).join(''):'<p class="muted small rdvz">Nenhuma empresa passou nos filtros agora.</p>');
  if(REJ.length)h+='<details class="rdesc"><summary>Reprovadas no Crivo ('+REJ.length+')</summary>'+REJ.map(function(x){return '<div class="rdescr"><b>'+esc(x[0])+'</b><small class="muted">'+esc(x[1].cal?x[1].cal.t:'')+'</small><button type="button" class="link" data-rdtk="'+esc(x[0])+'">Ver</button></div>'}).join('')+'</details>';
  if(nao.length)h+='<details class="rdesc"'+(RDSHOW?' open':'')+'><summary>Escondidas por você ('+nao.length+')</summary>'+nao.map(function(tk){return '<div class="rdescr"><b>'+esc(tk)+'</b><button type="button" class="link" data-rdnao="'+esc(tk)+'">Mostrar de novo</button></div>'}).join('')+'</details>';
  return h+'<p class="note">O Radar olha sozinho as ações com mais de R$ 2 milhões negociados por dia e separa as que têm nota boa e preço abaixo ou perto do valor justo. Passar nos filtros não quer dizer que seja boa compra: estude antes.</p>'}
/* barra de cima: dentro de uma empresa, "‹ Radar" no lugar de "‹ Mercado" */
function rdBar(){var b=$('rdbar');if(!b)return;var on=CURT==='mercado'&&MKV==='ana'&&ANV==='opp'&&!!RDTK;if(on){var v=$('mkvb'),v2=$('mkvb2');if(v)v.hidden=true;if(v2)v2.hidden=true;if($('rdtit'))$('rdtit').textContent=RDTK}if(b.hidden===on)b.hidden=!on}
function rdVolta(){RDTK='';try{renderMkt()}catch(e){}try{window.scrollTo(0,0)}catch(e){}}
document.addEventListener('click',function(e){var t=e.target;if(!t||!t.closest)return;var x;
  if((x=t.closest('[data-rdtk]'))){RDTK=x.getAttribute('data-rdtk');renderMkt();try{window.scrollTo(0,0)}catch(y){}return}
  if((x=t.closest('[data-rdback]'))){rdVolta();return}
  if((x=t.closest('[data-rdnao]'))){var tk=x.getAttribute('data-rdnao'),on=!rdNao(tk);rdNaoSet(tk,on);if(on){RDTK='';try{mkAviso(tk+' não aparece mais no Radar nem nos avisos de ideia nova.')}catch(y){}}else RDSHOW=1;renderMkt();return}});
