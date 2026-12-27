# Imposto › Exterior: regras, fontes e o que NÃO está validado (1.182.1)

Estimativa de apoio, não é declaração. Confirme com contador e com o informe da corretora.

Como as normas foram lidas: a ferramenta de leitura devolve paráfrase por trecho, não o texto literal. Lei 14.754 (planalto.gov.br), IN RFB 2.180 (cópia em legisweb.com.br, não oficial),
Perguntas e Respostas IRPF 2026 e de offshores (gov.br). Só foram lidos os dispositivos e perguntas citados abaixo, não os documentos inteiros.

## Regras

| Regra | Fonte | Dispositivo | Interpretação adotada | Implementação | Teste |
|---|---|---|---|---|---|
| 15% ao ano, ganhos e dividendos juntos, regime de caixa | Lei 14.754; IN 2.180 | Lei arts. 2º, 3º; IN arts. 8º-10 | Apura por ano do recebimento/venda | `irExtData` | imposto-exterior.js 1-12 |
| Conversão por PTAX de venda do fato gerador | Lei 14.754; IN 2.180 | Lei art. 15; IN art. 57 | Vendas e dividendos pela venda do dia | `ptv` | 1-7, P1 |
| **PENDENTE:** custo de aquisição pela PTAX de venda da data da compra | P&R IRPF 2026, 474; Fazenda, P&R offshores, 21 | ver "Divergência do custo" | Mantido venda, avisado na tela. 1.182.7: Bens e Direitos usa a mesma conta (`irExtBens`), sem câmbio do banco | `irExtData` (compras), `irExtBens` | A1, A2, P1, BP1–BP5 |
| Imposto pago fora convertido pela PTAX de compra do dia do pagamento | Lei 14.754; IN 2.180; P&R IRPF 2026 | Lei art. 4º; IN art. 12; perg. 475 | Compra, só para o retido | `ptc` | 7, A7, A8 |
| Crédito: limite = acréscimo do IR causado pelo rendimento; imposto de uma aplicação não abate outra nem passa de ano | Lei 14.754; IN 2.180; P&R offshores | Lei art. 4º, §§ 1º e 4º; IN art. 12, §§ 1º, 2º, 5º, 7º; perg. 23 | Limite por ativo (cada ticker = uma aplicação) e teto do ano. A proporção entre ativos quando o teto aperta só muda o detalhe exibido, não o total. Somar os pagamentos do mesmo ativo no ano é interpretação nossa | `irExtData` | A4, A5, B4-B9 |
| Perdas compensam o mesmo período e os seguintes, uma vez, valor nominal | Lei 14.754; IN 2.180; P&R IRPF 2026 | Lei art. 9º; IN art. 11; perg. 476 | Usa a mais antiga primeiro (a norma não fixa ordem entre anos) | `lots` | 10, L1-L4 |
| Regime novo vale de 01/01/2024 | Lei 14.754 | art. 47 | Venda e dividendo de 2023 ou antes ficam fora (regime anterior, o app não calcula) | `IR_NOVO` | A2, A3, R1 |
| Ativo antigo vendido depois de 2023 mantém o custo | P&R IRPF 2026 | pergs. 474, 639, 640 | Custo médio em reais pela venda de cada compra (no regime antigo, origem em reais também usava venda) | `irExtData` | A2, A3b, R1 |
| Regime anterior: ganho de capital; venda de pequeno valor isenta até R$ 35 mil/mês | P&R IRPF 2026 | pergs. 639-642, 646 | Fora do app; informado aqui | — | — |
| Perda anterior a 2024 não é trazida | — | Nenhum dispositivo que permita foi localizado (art. 9º trata do novo regime) | Não transporta | `irExtData` | A3, L5 |
| Abex: 8% sobre valor de mercado em 31/12/2023 menos custo; só bem declarado na DAA 2022 (entregue até 31/05/2023), não adquirido em 2023 nem baixado antes da opção; entrega (de 15/03 a 31/05/2024) e pagamento até 31/05/2024; definitiva só com pagamento; por bem | Lei 14.754; IN 2.180; P&R offshores | Lei art. 14 (§§ 3º, 7º-11); IN arts. 48-56; pergs. 47-52 | Prazo encerrado. Só registra opção feita, com valores do usuário. Sem registro: custo histórico | `irxAbexErr`, `irxApply` | A1-A9 |
| Desdobramento: quantidade muda, custo total não | P&R IRPF 2026 | perg. 722 (seção geral, não específica do exterior) | Aplica só se registrado | `irxApply` | S1-S9 |
| Grupamento | — | Sem texto expresso | **Analogia** ao desdobramento, marcada na tela. Fração paga em dinheiro: lançar como venda | idem | S3, S10 |
| Troca, incorporação, fusão de ação/ETF no exterior | — | Não localizado | **Pendente de revisão**: não aplica e não calcula o imposto | idem | T1 |
| Devolução de capital de ação/ETF no exterior | P&R offshores | pergs. 38, 39 tratam de controladas | **Pendente de revisão** | idem | T1 |
| Dia sem PTAX (fim de semana, feriado) | BCB (verificado: não publica) | Nenhuma norma localizada dizendo qual usar | **Interpretação não comprovada:** última anterior (até 10 dias); a tela mostra a data usada | `ptOn`, `D.sub` | P2, P3, P7 |
| Sem PTAX válida não há imposto; o câmbio do usuário nunca entra | — | decisão do app | — | `miss` | P4, P5, P6 |
| Dividendo automático é estimativa; retenção só vira crédito se confirmada | — | decisão do app | — | `divEst` | B1-B3b, E1-E3 |
| Duplicidade: só conta uma vez mesmo ativo+data+valor com um automático; parecido (até 7 dias) pergunta | — | decisão do app | — | `divUnicos` | A6-A6f, D3 |

## Câmbio (verificado contra o BCB em GitHub Actions, `tests/bcb-real.js`)
SGS 1 = venda e SGS 10813 = compra de fechamento; iguais à Olinda em todos os dias desde 2020 e aos arquivos diários oficiais nas datas amostradas.

## Falta comprovar
- Qual cotação usar em operação em dia sem publicação.
- Custo pela venda x compra (abaixo). Contador deve confirmar.
- Grupamento (analogia), troca e devolução de capital (sem regra).
- Texto integral literal das normas; IN lida em cópia não oficial.
- Se o limite do crédito vale por pagamento ou pela soma do ativo no ano (igual quando todos têm 30% retidos).
- Retenção dos EUA que a corretora reclassifique e devolva não vira crédito (art. 12, § 4º): conferir o informe anual.
- Ordem de uso entre anos de perda.
- Bens de origem em moeda estrangeira no regime antigo (variação não tributada): sem regra de transição localizada.
- Dividendo de 22/12/2026 do VT: falta o extrato do Banco Inter.
- Pagamento em cotas: vale a norma da declaração do ano.

## Divergência do custo (compra x venda): sem conclusão definitiva
- Lei art. 15 e IN art. 57: venda na data do fato gerador, salvo regra específica. A compra não é fato gerador e nenhum dos dois nomeia o custo de aquisição de aplicações (nos arts. 8º a 12 não há regra).
- IN art. 50, § 5º (só Abex, bens comprados com renda em moeda estrangeira): venda.
- P&R IRPF 2026, 474: venda na data da aquisição, ao tratar do custo em Bens e Direitos. Não diz em separado como apurar o rendimento.
- P&R offshores (versões de 2024), 21: trata justamente da apuração do rendimento e diz COMPRA para o custo e venda para o recebimento.
- Não localizei norma ou solução de consulta que revogue a pergunta 21. Comportamento mantido (venda) e marcado como pendente.
- Antes de 2024: o regime antigo, para origem em reais, também convertia o custo pela venda (P&R IRPF 2026, 639), o que apoia a venda nessas compras. A pergunta 21 não distingue o ano. Origem em moeda estrangeira: sem regra de transição localizada.
- Exemplo medido (carteira usada na conferência de 12/2026): R$ 2,68 de custo (R$ 0,40 de imposto numa venda total).
