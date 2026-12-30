/* Ids separados pelo robô ('de'): o que já estava lido continua lido; o que não estava continua novo. */
const path=require('path');const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await p.addInitScript(()=>{window.__APORTE_TESTE__=1});
await p.goto('file://'+path.join(__dirname,'..','index.html'));await p.waitForFunction(()=>window.__aporte);
const r=await p.evaluate(()=>{var now=Date.now(),s=Math.floor(now/1000),f=[];function ok(c,n){if(!c)f.push(n)}
  function it(id,de){return {id:id,t:'Ibovespa '+id,s:'x',d:s-60,l:'https://x/'+id,i:'',c:'BR',sc:6,n:1,de:de}}
  function nova(id){ntItems();return ntNova(id,(s-60)*1000)}
  NT.seen=now-3600e3;
  NTR={velho:now-1000};NT.d={itens:[it('velho'),it('sep',['velho',s])]};ok(!nova('velho')&&!nova('sep'),'lida antes da troca: as duas seguem lidas');
  NTR={};NT.d={itens:[it('velho'),it('sep',['velho',s])]};ok(nova('velho')&&nova('sep'),'não lida: as duas seguem novas');
  NTR={velho:now+5000};NT.d={itens:[it('velho'),it('sep',['velho',s-10])]};ok(nova('sep'),'lida depois da troca: não marca a outra');
  NTR={velho:now-1000};NT.d={itens:[it('velho'),it('outra')]};ok(nova('outra'),'notícia sem origem não herda');
  NTR={};ntLer('sep');ok(!ntNova('sep',s*1000)&&ntNova('velho',s*1000),'ler a separada não marca a antiga');
  return f});
await b.close();if(r.length||err.length){console.log('✗',r,err);process.exit(1)}console.log('✓ noticias-lidas')})();
