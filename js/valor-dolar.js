/* Aporte · valor-dolar.js — formato do valor em US$ da lista Ativos (só exibição): < 1.000 → US$ 987,65 · US$ 4,3 mil · US$ 500 mil (sem decimal a partir de 100 mil, para caber na coluna de 360 px) · US$ 1,23 mi. */
function usdK(v){return usd.format(v)}
