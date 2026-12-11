/* Aporte · js/cenario.js — Mercado › Analisar › Cenário econômico (1.150.0). Faz parte do app dividido em vários arquivos (veja a ordem em index.html).
   Etapa 1: junta Banco Central (Selic, IPCA, Copom) e Medo e ganância numa tela só. A etapa 2 traz o termômetro dos próximos 3 meses, o que move o mercado (Brasil, EUA e mundo), a agenda e o resumo da IA. */
function cenHtml(){var h='';try{h+=bcHtml()}catch(e){}try{h+=fgHtml()||''}catch(e){}return h||'<div class="panel"><p class="muted" style="margin:0">Carregando o cenário...</p></div>'}
