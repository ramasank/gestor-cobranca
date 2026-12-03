# 04 — Integração com o IXC Soft

**Regra de ouro:** toda chamada ao IXC acontece no servidor (Route Handlers em `app/api/...` ou Server Actions). Credenciais em `.env`:

```
IXC_URL=https://SEU-IXC/webservice/v1
IXC_TOKEN=usuario:token
USE_MOCK=true
```

O IXC usa autenticação **Basic** com o token e, para listagens, requisição com cabeçalho `ixcsoft: listar` e corpo de filtro (`qtype`, `query`, `oper`, `page`, `rp`, `sortname`, `sortorder`). **Confirmar cada endpoint e campo na documentação/instância da Tri** — os nomes abaixo são o ponto de partida já usado em `lib/ixc/client.ts`.

## O que precisamos do IXC
| Necessidade | Endpoint provável | Campos importantes | Observação |
|---|---|---|---|
| Buscar cliente por CPF/CNPJ | `cliente` | id, razao, cnpj_cpf, fone/celular, status | aceitar CPF **e** CNPJ |
| Contratos do cliente | `cliente_contrato` | id, plano, endereço, **data_ativacao**, valor da mensalidade, status de acesso (bloqueado) | data de ativação e mensalidade → multa fidelidade |
| Faturas em aberto | `fn_areceber` | id, id_contrato (pode vir vazio), data_vencimento, valor, status, **tipo/origem** | classificar: Mensalidade, TX de Serviço, Acordo anterior |
| Criar fatura avulsa | `fn_areceber` (POST) | cliente, contrato, valor, vencimento, descrição | equipamento, multa fidelidade, entrada PIX, parcelas boleto |
| Boleto / PIX | `fn_areceber` (consulta/ação) | linha digitável, QR Code / copia-e-cola PIX | enviar no WhatsApp |
| Baixar/cancelar faturas originais | `fn_areceber` (ação) | — | **definir regra** (ver pendências) |
| Consultar pagamento | `fn_areceber/{id}` | status, data e valor pago | rotina diária |
| Liberar acesso | desbloqueio de contrato / liberação em confiança | — | ao pagar a entrada |

## Como classificar o tipo do débito
Definir com o financeiro qual campo do IXC indica a origem (plano de contas, descrição, tipo de recebimento). Sugestão de mapeamento a confirmar:
- fatura de contrato com plano mensal → **Mensalidade**
- recebimento de serviço/taxa → **TX de Serviço**
- fatura gerada por acordo anterior (descrição/obs. com nº do acordo) → **Acordo anterior**

## Camada no código
```
lib/ixc/
  client.ts      // fetch autenticado (servidor), paginação, erros
  clientes.ts    // buscarClientePorDocumento, contratosDoCliente
  faturas.ts     // faturasEmAberto, criarFatura, consultarPagamento, baixar/cancelar
  acesso.ts      // liberarAcesso
  mock.ts        // dados de teste (os clientes do protótipo)
  mapear.ts      // IXC -> tipos internos (TipoDebito etc.)
```
Com `USE_MOCK=true`, tudo responde com os clientes de teste do protótipo (ver `prototipo/logica-referencia.js`, constante `CLIENTES`).

## Rotina diária (cron, ex.: 06:00)
1. Consultar pagamento das parcelas abertas → registrar pagamento (valor pago) e quitar acordo se for o caso.
2. Entrada paga + cliente bloqueado → liberar acesso (ou criar aviso).
3. Entrada vencida sem pagamento → acordo `EXPIRADA`.
4. Parcela vencida sem pagamento → acordo `EM_ATRASO` (+ `atrasoEm` na primeira vez). Regularizou → `ATIVO`.
Cada mudança gera `Evento` com quem = "Sistema".
Implementar como Route Handler protegido por segredo, chamado pelo cron do servidor (Vercel Cron ou crontab).
