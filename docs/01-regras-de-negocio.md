# 01 — Regras de negócio

Fonte da verdade para todos os cálculos. Valores marcados com ⚠️ ainda não foram confirmados pelo financeiro e devem ser **configuráveis** (ver `06-pendencias.md`).

## 1. Tipos de débito
Cada débito em aberto do cliente tem um tipo, mostrado como etiqueta:

| Tipo | Origem | Vinculado a contrato? |
|---|---|---|
| **Mensalidade** | fatura mensal do plano | sim |
| **TX de Serviço** | taxa de serviço (mudança de endereço, visita técnica improcedente, troca de roteador por mau uso, configuração de IP fixo…) | às vezes não |
| **Acordo anterior** | parcela em aberto de um acordo antigo | não |
| **Equipamento** | cobrança criada na negociação (equipamento não devolvido) | sim |
| **Multa fidelidade** | cobrança criada na negociação | sim |

Na tela, os débitos são **agrupados por contrato** (nº, plano, local), mais um grupo **"Sem contrato vinculado"**. Cada débito tem descrição (ex.: "Mensalidade nov/2026", "Parcela 2/3 do acordo NG-2026-0611").

## 2. Atualização de cada fatura (juros e multa)
Calculado **por fatura, individualmente**, e depois somado.

- `dias = max(0, hoje − vencimento)` em dias corridos.
- `juros = arred2(original × 1% × dias / 30)` → juros de **1% ao mês, proporcional aos dias**.
- `multa = arred2(original × 2%)` **somente se dias > 0**.
- `total = arred2(original + juros + multa)`.
- Percentuais de juros (1%) e multa (2%) são configuráveis.
- **Equipamento** e **Multa fidelidade** são cobranças novas: sem juros, sem multa, sem desconto.

## 3. Desconto (somente à vista)
- **Só existe desconto no pagamento à vista** (opção à vista e quitação). Parcelado **nunca** tem desconto.
- O desconto é aplicado sobre o **total já com juros e multa** (soma de todas as faturas selecionadas).
- O **percentual** é definido pela **fatura mais antiga** entre as selecionadas (por ano):

| Ano da fatura mais antiga | Desconto (planilha da Tri, 2026) |
|---|---|
| ano atual | 10% |
| 1 ano atrás | 20% |
| 2 anos atrás | 30% |
| 3 anos atrás | 40% |
| 4 anos ou mais | 50% |

- Idade = `anoAtual − anoDoVencimento` (por ano de calendário, como a coluna "Ano do débito" da planilha).
- Cobranças novas (Equipamento, Multa fidelidade) não definem a "mais antiga" e entram no à vista sem desconto ⚠️.
- `aVista = arred2(somaComDesconto × (1 − pct)) + somaCobrançasNovas`.
- Ex.: dívida deste ano + uma de 3 anos atrás → percentual de 3 anos sobre **todo** o total.

## 4. Parcelamento
- **Entrada padrão: 50% do total** (configurável). Entrada paga no **PIX**, parcelas no **boleto**.
- `parcela = arred2((total − entrada) / nºParcelas)`; a última parcela absorve a diferença de centavos.
- **Limite de parcelas: só até o fim do ano corrente.** `maxParcelas = 12 − mêsAtual(0..11)`; vencimentos no **último dia de cada mês**, começando no mês atual.
  - Em dezembro isso dá **1 parcela** ⚠️ — o sistema deve suportar 3 modos configuráveis: `ano` (padrão atual), `dezembro` (em dezembro abre N parcelas no ano seguinte), `livre` (até 12).
- Entrada **abaixo de 50%** não pode ser fechada como padrão: vira **proposta personalizada** (item 6).
- Entrada não pode ser ≥ total.

## 5. Quando NÃO formalizar negociação
- Cliente com **apenas 1 fatura em atraso de valor original até R$ 300** (configurável): não se faz acordo. A tela avisa, trava o avanço e mostra o valor atualizado para orientar o pagamento da própria fatura.
- Se for criada uma cobrança nova (equipamento/multa) junto, deixa de ser "1 fatura" e pode negociar.

## 6. Proposta personalizada e alçada
Quando o cliente não consegue o padrão, o atendente gera uma **proposta personalizada**, de dois tipos:
- **Entrada e negociação:** entrada livre (< 50%) + parcelas (respeitando o limite do item 4).
- **Quitação:** valor único no PIX abaixo do total (desconto livre).
- **Motivo obrigatório** (vai para o registro).

**Alçada do atendimento** ⚠️ (configurável):
- Entrada **≥ 40%** do total → o atendente fecha sozinho.
- Quitação com desconto **≤ 15%** → o atendente fecha sozinho.
- Abaixo disso → status **Aguardando aprovação**; só o **Financeiro (chefe)** aprova ou recusa (recusa exige observação).
- **Histórico do cliente:** se o cliente teve parcela de acordo **em atraso nos últimos 12 meses** (configurável, pode desligar), ele **perde a alçada**: toda proposta personalizada vai para o chefe.

## 7. Validade da proposta
- A entrada (ou o pagamento único) vence em **3 dias** ⚠️ a partir do fechamento (ou da aprovação).
- Se não for paga até lá → acordo **Expirada**; refazer com juros recalculados na data nova.

## 8. Atraso de parcela do acordo — **sem taxa de quebra**
- **Não existe quebra de acordo nem taxa de quebra.** Parcela não paga no vencimento apenas **fica em atraso**.
- Parcela em atraso é cobrada como qualquer fatura: `valorAtualizado = arred2(valor × (1 + 2%) + valor × 1% × dias / 30)`.
- O acordo muda para **Em atraso** enquanto houver parcela vencida e volta para **Ativo** quando regularizada. Tudo quitado → **Quitado**.
- Pagamento registrado com o valor atualizado.

## 9. Cobranças criadas na negociação
**Equipamento não devolvido**
- Valor unitário **R$ 540** (configurável) × quantidade (cliente pode dever mais de um). Escolher contrato e descrição do equipamento.

**Multa fidelidade** (dados do contrato vêm do IXC: data de ativação e valor da mensalidade)
- Fidelidade de **12 meses** a partir da ativação.
- `mesesCumpridos` = meses completos entre a ativação e hoje (o mês só conta quando chega o mesmo dia da ativação) ⚠️ confirmar forma de contagem.
- `mesesRestantes = max(0, 12 − mesesCumpridos)`.
- `multa = arred2(mesesRestantes × valorMensalidade × 40%)` (40% configurável).
- Fora da fidelidade (restantes = 0) → não gera multa.
- Ex.: ativação 10/05/2026, mensalidade R$ 99,90, hoje 02/12/2026 → 6 cumpridos, 6 restantes → 6 × 99,90 = 599,40 × 40% = **R$ 239,76**.

Ao fechar o acordo, cada cobrança nova é criada como fatura no IXC e registrada no log.

## 10. Situações do acordo
`Aguardando aprovação` → `Ativo` ⇄ `Em atraso` → `Quitado`
Outras: `Expirada` (entrada não paga no prazo), `Recusado` (pelo chefe), `Cancelado` (motivo obrigatório).

## 11. Acesso do cliente (bloqueio)
- Se o cliente está bloqueado por inadimplência, ao **pagar a entrada** o acesso é liberado no IXC automaticamente (configurável). Se a liberação automática estiver desligada, gera um aviso "Liberação de acesso pendente".

## 12. Mensagem padrão ao cliente
Parcelado/à vista:
> O valor total dos débitos é de R$ X. Podemos realizar um parcelamento com entrada de R$ Y no PIX mais Nx parcelas de R$ Z no boleto. Para pagamento à vista com desconto, fica por R$ W.

Personalizada (entrada): mesma frase **sem** a parte do à vista.
Quitação: "O valor total dos débitos é de R$ X. Para quitação, podemos fechar por R$ Q no PIX."

## 13. Detalhamento do cálculo (para copiar)
Data de atualização, percentual de desconto aplicado e a fatura que o definiu, e a tabela "Débitos atualizados": Tipo, Contrato, Descrição, Vencimento, Dias, Original, Juros, Multa, Total, com linha de total e valor à vista.

## 14. Casos de teste (data fixa `hoje = 02/12/2026`, tabela de desconto 10/20/30/40)
Usar como testes automatizados em `lib/regras/*.test.ts`.

**Caso A — 3 mensalidades de R$ 139,90**
| Vencimento | Dias | Original | Juros | Multa | Total |
|---|---|---|---|---|---|
| 10/09/2026 | 83 | 139,90 | 3,87 | 2,80 | 146,57 |
| 10/10/2026 | 53 | 139,90 | 2,47 | 2,80 | 145,17 |
| 10/11/2026 | 22 | 139,90 | 1,03 | 2,80 | 143,73 |
Total **435,47** · mais antiga 2026 (ano atual → 10%) · à vista **391,92** · entrada 50% **217,74** · máx. parcelas em dezembro (modo `ano`) = **1**, vencendo 31/12/2026.

**Caso B — débitos de vários anos**
| Vencimento | Dias | Original | Juros | Multa | Total |
|---|---|---|---|---|---|
| 10/11/2024 | 752 | 119,90 | 30,05 | 2,40 | 152,35 |
| 31/03/2025 | 611 | 200,00 | 40,73 | 4,00 | 244,73 |
| 10/06/2025 | 540 | 119,90 | 21,58 | 2,40 | 143,88 |
| 10/12/2025 | 357 | 129,90 | 15,46 | 2,60 | 147,96 |
| 10/07/2026 | 145 | 139,90 | 6,76 | 2,80 | 149,46 |
Total **838,38** · mais antiga 10/11/2024 (2 anos → 30%) · à vista **586,87** · entrada 50% **419,19**.
Desmarcando a de 2024: mais antiga passa a ser 2025 → 20%.

**Caso C — 1 fatura só** · 20/11/2026, R$ 139,90 → 12 dias, juros 0,56, multa 2,80, total 143,26 → **bloqueia negociação** (≤ R$ 300).

**Caso D — multa fidelidade** · ativação 10/05/2026, mensalidade 99,90 → **R$ 239,76**. Ativação 15/09/2025 → 14 meses cumpridos → **R$ 0,00** (fora da fidelidade).

**Caso E — parcela de acordo em atraso** · R$ 97,48 com 7 dias → 97,48 × 1,02 + 97,48 × 1% × 7/30 = **R$ 99,66**.
