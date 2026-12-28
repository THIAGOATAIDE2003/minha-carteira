/* Aporte: abre na hora e sem internet. Arquivos do app: cópia salva primeiro (a versão inteira é baixada junta, de uma vez só, quando muda).
   Versão nova: o app compara a versão (js/nucleo.js sem cache) e atualiza; a versão vem do app (sw.js?v=...), cada versão usa um cache novo e apaga os antigos.
   Fontes: cache. APIs nunca passam por aqui. */
var V=new URL(self.location.href).searchParams.get('v')||'0',C='aporte-v'+V;
var ARQ=['./','index.html','style.css','style-proventos.css','style-extras.css','style-plano.css','style-lanca.css','style-cartao.css','style-acao.css','style-inicio.css','style-mercado.css','style-analise.css','style-mais.css','tema.js','js/nucleo.js','js/div-unico.js','js/proventos.js','js/proventos-novo.js','js/ui.js','js/grafico.js','js/inicio.js','js/inicio-novo.js','js/inicio-periodo.js','js/inicio-real.js','js/inicio-dia.js','js/mercado.js','js/mercado-oportunidades.js','js/mercado-visao.js','js/mercado-ranking.js','js/mercado-setores.js','js/analise.js','js/mercado-novo.js','js/mercado-colunas.js','js/ao-vivo.js','js/acao.js','js/acao-valor.js','js/acao-pagina.js','js/acao-nova.js','js/acao-sobre.js','js/risco.js','js/checkup.js','js/carteira.js','js/carteira-ativos.js','js/carteira-extrato.js','js/vendas-resultado.js','js/eventos.js','js/plano-carteira.js','js/simular-acoes.js','js/simular-tipos.js','js/carteira-atalhos.js','js/valor-dolar.js','js/tela.js','js/lanca-novo.js','js/ir-classe.js','js/metas-aporte-imposto.js','js/inicio-meta.js','js/evolucao.js','js/dados.js','js/imposto-exterior.js','js/imposto-exterior-eventos.js','js/imposto-exterior-div.js','js/protege.js','js/nuvem.js','js/atualizacao.js','js/atualizacao-faixa.js','js/tape-busca.js','js/precos.js','js/variacao.js','js/periodo.js','js/cambio.js','js/cambio-lanca.js','js/perfil.js','js/assistente.js','js/assistente-chat.js','js/assistente-relatorio.js','js/assistente-ferramentas.js','js/assistente-teste.js','js/assistente-memoria.js','js/assistente-calculos.js','js/assistente-voz.js','js/noticias.js','js/sininho.js','js/bc.js','js/cenario.js','js/mundo.js','js/plano.js','js/politica.js','js/empresa.js','js/resultados.js','js/historico.js','js/faixa.js','js/saude.js','js/qualidade.js','js/cartao.js','js/banco.js','js/seguradora.js','js/macro.js','js/parecer-nucleo.js','js/parecer.js','js/foto.js','js/metodo.js','js/tese.js','js/organizar.js','js/tempos.js','js/mais-novo.js','js/lucro-painel.js','js/inflacao.js','js/voltar.js','js/uso.js','js/abas.js','manifest.webmanifest','icon.svg'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return Promise.all(ARQ.map(function(u){return fetch(new Request(u,{cache:'reload'})).then(function(r){if(!r.ok)throw new Error(u+' '+r.status);return c.put(u,r)})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==C}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
  var r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  if(u.origin===location.origin){
    if(u.searchParams.has('_v')||r.cache==='no-store'||r.cache==='reload')return;/* conferência de versão e pedidos sem cache vão direto para a rede */
    e.respondWith(caches.match(r,{ignoreSearch:true}).then(function(m){
      if(m)return m;
      if(r.mode==='navigate')return caches.match('index.html').then(function(x){return x||fetch(r)});
      return fetch(r).then(function(res){if(res.ok){var cp=res.clone();caches.open(C).then(function(c){c.put(r,cp)})}return res});
    }));
  }else if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
    e.respondWith(caches.match(r).then(function(m){return m||fetch(r).then(function(res){var cp=res.clone();caches.open(C).then(function(c){c.put(r,cp)});return res})}));
  }
});
