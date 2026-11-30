/* 1ª tela do Mercado com cópia guardada velha (faixa de 3 h, Brent −2,10%): grava tudo que o card mostra ao abrir e confere que a variação velha nunca aparece. Rede simulada (GitHub 200 com atraso, Worker, ao-vivo 404). */
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch(),c=await b.newContext({viewport:{width:360,height:740},timezoneId:'America/Sao_Paulo'}),p=await c.newPage();
const md={ts:100,at:'2026-11-30T12:00+00:00',tape:{ts:1,v:4,it:[['PETRÓLEO',88.14,88.05,'USD','i','brent'],['MINÉRIO',90.69,90.64,'USD','i','iron'],['OURO',3652.4,3639.6,'USD','i','GLD'],['PRATA',43.2,43.167,'USD','i','silver']]},idx:{iron:{d:[[20782,90.64],[20784,90.69]],w:[]}},hist:{},prov:{}};/* dados inventados: nada do repositório privado */
const velho=JSON.parse(JSON.stringify(md));const it=velho.tape.it.find(x=>x[0]==='PETRÓLEO');it[1]=88.3;it[2]=90.19;const AG=Date.parse('2026-11-30T14:00:00-03:00')/1000;velho.tape.ts=AG-3*3600;
const cors={'access-control-allow-origin':'*','access-control-expose-headers':'ETag','content-type':'application/json'},agora=AG;
const W={'BZ=F':{p:88.2,prev:88.05,t:agora-30,o:91.87,h:92.39,l:88,cur:'USD'},'TIO=F':{p:90.69,prev:133.82,t:agora-3600*20},'GC=F':{p:3652,prev:3668.5,t:agora-30},'SI=F':{p:43.2,prev:43.7,t:agora-30},'CL=F':{p:64,prev:64.2,t:agora-30}};
await c.route(u=>!/^(file|data):/.test(u.toString()),async r=>{const u=r.request().url();
 if(/workers\.dev\/q/.test(u)){await new Promise(x=>setTimeout(x,500));return r.fulfill({status:200,headers:cors,body:JSON.stringify(W)})}
 if(/contents\/mercado\.json/.test(u)){await new Promise(x=>setTimeout(x,1200));return r.fulfill({status:200,headers:Object.assign({etag:'"n"'},cors),body:JSON.stringify(md)})}
 if(/contents\/ao-vivo/.test(u))return r.fulfill({status:404,headers:cors,body:'{}'});
 return r.abort()});
await p.addInitScript(([velho])=>{window.__APORTE_TESTE__=true;localStorage.setItem('minha-carteira-v1',JSON.stringify({trades:[],keys:{gh:'tok',repo:'u/r',proxy:'https://x.workers.dev'},quotes:{},pend:[],idxSel:['ibov','SPY','QQQ','DIA','brent','iron','GLD','silver','usd']}));
localStorage.setItem('minha-carteira-v1-md',JSON.stringify({d:velho,etag:'"x"',at:Date.now()-3600000}));},[velho]);
await p.clock.setFixedTime(new Date(AG*1000));await p.goto('file:///home/claude/minha-carteira/index.html');await p.waitForFunction(()=>window.__aporte);await p.waitForTimeout(1500);
await p.evaluate(()=>{window.__L=[];var t0=Date.now();var last='';function snap(){var out=[];[].slice.call(document.querySelectorAll('#mkttab *')).filter(function(n){var t=n.textContent.replace(/\s+/g,' ').trim();return /^(Petróleo Brent|Minério de ferro|Prata|Ouro|Petróleo WTI)/.test(t)&&t.length<60&&n.children.length<5}).forEach(function(n){out.push(n.textContent.replace(/\s+/g,' ').trim())});out=out.filter(function(v,i){return out.indexOf(v)===i});var s=out.join(' | ');if(s!==last){last=s;window.__L.push((Date.now()-t0)+'ms  '+s)}}
new MutationObserver(snap).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true});window.__snap=snap;
var btn=document.querySelector('[data-tab-go="mercado"],button[data-go="mercado"]');});
const nav=await p.evaluate(()=>{var b=[].slice.call(document.querySelectorAll('nav button,#tabs button,.tabbar button'));return b.map(x=>x.textContent.trim()+'|'+(x.dataset.tab||x.dataset.go||'')).join(' ; ')});console.log('nav',nav.slice(0,200));
await p.evaluate(()=>{MKV='idx';showTab('mercado')});
await p.waitForTimeout(4000);const L=await p.evaluate(()=>window.__L);console.log(L.join('\n'));const ruim=L.filter(l=>/Petróleo BrentUS\$ [\d.,]+[−-]2,1/.test(l));console.log(ruim.length?'✗ Brent com a variação velha (−2,10%) apareceu':'✓ Brent nunca mostra a variação velha ao abrir (cópia guardada velha)');if(ruim.length)process.exitCode=1;console.log('DOM:',(await p.evaluate(()=>{var m=document.getElementById('mkttab');return m?m.hidden+'|'+m.textContent.replace(/\s+/g,' ').slice(0,500):'sem mkttab'})));await b.close()})().catch(e=>{console.log('ERRO',e.message.slice(0,300));process.exit(1)});setTimeout(()=>{console.log('✗ tempo esgotado');process.exit(1)},60000).unref?.()
