# Imposto › Exterior: regras, fontes e o que NÃO está validado (1.181.0)

Estimativa de apoio, não é declaração. Confirme com contador e com o informe da corretora.

## O que está fundamentado em norma
| Regra | Fonte |
|---|---|
| 15% ao ano sobre rendimentos (juros, dividendos, ganhos de venda), na declaração de ajuste anual, sem dedução na base | Lei 14.754/2023, arts. 2º e 3º; IN RFB 2.180/2024, arts. 8º a 10 |
| Regime de caixa (conta no ano em que recebeu) | IN 2.180, art. 10, parágrafo único |
| Custo em reais pela cotação de COMPRA do dia da compra; venda pela cotação de VENDA do dia | Perguntas e Respostas da Receita (versão após a IN 2.180), pergunta 21 |
| Conversão geral pela cotação de fechamento de VENDA do BCB na data do fato gerador | Lei 14.754, art. 15; IN 2.180, art. 57 |
| Imposto pago no exterior convertido pela cotação de COMPRA do dia do pagamento | Lei 14.754, art. 4º, § 2º; IN 2.180, art. 12, § 3º |
| Crédito do imposto pago nos EUA: limite = IRPF com menos IRPF sem o rendimento; não abate outra aplicação; não passa para outro ano | Lei 14.754, art. 4º; IN 2.180, art. 12; pergunta 23 |
| Perdas compensam rendimentos do mesmo período e dos seguintes, cada perda uma só vez, pelo valor nominal | Lei 14.754, art. 9º, §§ 2º e 3º; IN 2.180, art. 11 |
| Abex: atualização a valor de mercado em 31/12/2023, 8% sobre a diferença, entrega da Abex e pagamento até 31/05/2024, só ativo declarado na DAA 2022, valor de mercado maior que o custo, vale como custo a partir de 01/01/2024 (compras de 2023 ficam com o próprio custo; com compra e venda em 2023 o app não separa o lote e trava) | Lei 14.754, art. 14; Perguntas e Respostas 46 a 52 |
| Pagamento: o imposto sai na declaração (data da declaração, cotas conforme a norma do ano) | Lei 14.754, art. 2º; IN 2.180, art. 10 |

## Implementado, mas sem norma específica (tratamento provisório, marcado na tela)
- **Desdobramento / grupamento:** a lei e o capítulo das aplicações financeiras da IN não tratam. O app só muda a quantidade e mantém o custo total (não cria ganho nem perda). Você registra o evento.
- **Troca de ativo (incorporação, fusão, permuta):** idem. O custo passa inteiro para o ativo novo. Dinheiro recebido na troca deve ser lançado como venda.
- **Devolução de capital:** a lei só a cita para controladas (art. 7º). Aqui reduz o custo e o que passa do custo vira ganho (dólar de venda do dia). Provisório.
- **Distribuição extraordinária:** se o informe classifica como dividendo, lance como dividendo comum; se como devolução de capital, registre como tal. O app não adivinha a classificação.
- **Dia sem cotação (fim de semana, feriado):** usa a última cotação anterior (até 10 dias). Não achei norma que diga isso expressamente; é a prática comum.
- **Prejuízos de antes de 2024:** não são trazidos para o regime novo (a lei vale para rendimentos a partir de 2024 e não encontrei previsão de aproveitá-los). Conservador: pode pagar mais do que o devido.

## Nada é presumido
- Abex: só vale se você registrar (ativo, cotas da declaração de 2022, custo na DAA 2022, valor atualizado, imposto pago, datas). Dado faltando, datas fora do prazo, imposto que não bate com 8% da diferença ou cotas diferentes das de 31/12/2022: não aplica e trava o imposto pedindo o dado.
- Dividendo automático da Alpha Vantage: ESTIMADO. A retenção de 30% é suposição e só vira crédito depois de confirmada.
- Câmbio: sem cotação oficial o app não calcula (nunca usa o dólar do seu banco no fiscal).

## Cuidados
- Desdobramento já tratado no aviso do topo (botões Ajustar / Já está certo) não é aplicado de novo aqui.
- Evento registrado só no imposto não muda a carteira: a tela avisa quando as quantidades diferem.
- Dividendo automático e manual do mesmo pagamento só são reconhecidos como um até 7 dias de diferença.

## NÃO validado
- API do Banco Central (SGS 1 e 10813, e a 2ª fonte Olinda): o sandbox não alcança o BCB. Metadados oficiais descrevem as séries como PTAX de fechamento (1 = venda, 10813 = compra), e uma tabela pública baseada nelas traz venda 4,8413 em 29/12/2023, igual ao câmbio da Abex divulgado pela Receita. O caminho da 2ª fonte foi testado só com resposta simulada.
- Interpretação de desdobramento, grupamento, troca e devolução de capital para ativos no exterior (sem norma específica).
- Regra de dia sem cotação.
- Pagamento em cotas: o texto diz "até 8 cotas nas últimas declarações"; a regra do ano vem na norma da declaração.
