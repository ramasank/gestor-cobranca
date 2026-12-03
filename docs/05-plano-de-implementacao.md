# 05 — Plano de implementação

Faça **uma etapa por vez**. Cada etapa tem um prompt pronto para colar no Claude Code e um critério de pronto.
Ao terminar uma etapa: `pnpm build`, `pnpm test`, conferir no navegador, fazer commit.

---

## Etapa 1 — Base, regras e testes
**Prompt:**
> Leia o CLAUDE.md e os arquivos em docs/. Faça a Etapa 1 do docs/05-plano-de-implementacao.md: adicione Vitest; crie `lib/regras/` com funções puras e tipadas para: atualização de fatura (juros/multa), desconto à vista pela fatura mais antiga, entrada mínima, limite e datas de parcelas (3 modos), regra de 1 fatura até R$ 300, alçada (incluindo perda por histórico), multa fidelidade, equipamento, valor atualizado de parcela em atraso e as mensagens ao cliente. Use os casos de teste do item 14 de docs/01 como testes (com `hoje` fixo em 02/12/2026). Remova `ignoreBuildErrors` e corrija os tipos. Não mexa na interface ainda.

**Pronto quando:** todos os casos A–E passam; `pnpm build` sem erros.

## Etapa 2 — IXC no servidor (com mock)
**Prompt:**
> Faça a Etapa 2: reorganize `lib/ixc/` conforme docs/04 (só servidor), com mock usando os clientes de teste de `prototipo/logica-referencia.js` (constante CLIENTES, com contratos, data de ativação, mensalidade, telefone e débitos com tipo). Crie Route Handlers em `app/api/` para buscar cliente por CPF/CNPJ, contratos e débitos em aberto. Corrija os itens 1, 2, 9 e 10 de docs/07.

**Pronto quando:** `GET /api/clientes?doc=...` responde com mock; CPF inexistente → 404; nada do IXC no bundle do navegador.

## Etapa 3 — Banco de dados e login
**Prompt:**
> Faça a Etapa 3: proponha e, depois da minha confirmação, instale Prisma + PostgreSQL com o schema de docs/03 e Auth.js com usuários e perfis (Atendimento, Financeiro, Admin). Crie seed com 1 usuário de cada perfil e as configurações iniciais. Proteja as rotas por perfil. Crie a função `registrarEvento()` usada por todas as ações.

**Pronto quando:** login funciona; atendimento não acessa Configurações nem aprova.

## Etapa 4 — Nova negociação (etapas 1 e 2 da tela)
**Prompt:**
> Faça a Etapa 4: reescreva a Nova negociação conforme docs/02 itens 4 e 5, com a marca Tri Telecom, usando as funções de `lib/regras/` e as APIs da etapa 2. Débitos agrupados por contrato + "Sem contrato vinculado", etiquetas de tipo, seleção por contrato e por débito, "Adicionar cobrança" (equipamento e multa fidelidade), bloqueio de 1 fatura até R$ 300, três opções (parcelado, à vista, personalizada), alçada, mensagem com Copiar e WhatsApp, detalhamento com Copiar tabela. Fechar acordo grava no banco (Acordo, AcordoDebito, Parcela, Evento) — a criação das faturas no IXC fica no mock por enquanto. Corrija os itens 3–8 e 15–17 de docs/07.

**Pronto quando:** os números da tela batem com os casos de teste; acordo aparece no banco com eventos.

## Etapa 5 — Aprovações, Histórico, Registro e termo
**Prompt:**
> Faça a Etapa 5 conforme docs/02 itens 6, 7 e 8: Histórico com detalhe do acordo (parcelas, registrar pagamento com valor atualizado, registro de atividades, cancelar com motivo, refazer negociação, termo de acordo), Aprovações (só Financeiro; recusa exige observação; aprovar recalcula vencimento da entrada) e tela de Registro com busca.

## Etapa 6 — Inadimplentes, contatos e avisos
**Prompt:**
> Faça a Etapa 6 conforme docs/02 itens 1, 2 e 3: fila de Inadimplentes com filtros e ordenação, painel de Contatos (canal, resultado, nota, retorno) e tela de Avisos (liberações pendentes, retornos, parcelas atrasadas/hoje/próximos 7 dias com Copiar lembrete e WhatsApp).

## Etapa 7 — Rotina diária
**Prompt:**
> Faça a Etapa 7: rotina diária descrita no fim de docs/04 (pagamentos, liberação de acesso, expiração, em atraso/regularizado) como Route Handler protegido por segredo, com testes usando data simulada.

## Etapa 8 — Relatórios, Painel do financeiro e Configurações
**Prompt:**
> Faça a Etapa 8 conforme docs/02 itens 9, 10 e 11. Configurações salvas no banco, só Financeiro salva, cada alteração gera evento com valor antigo → novo.

## Etapa 9 — IXC real
**Prompt:**
> Faça a Etapa 9: troque o mock pelo IXC real em `lib/ixc/`, endpoint por endpoint, conforme docs/04. Antes de cada chamada de escrita (criar fatura, baixar/cancelar, liberar acesso), me mostre o request e espere minha confirmação. Mantenha `USE_MOCK=true` funcionando.

**Atenção:** testar primeiro numa base de homologação do IXC, se existir. Ações de escrita no IXC real afetam clientes de verdade.

---

### Dicas para usar o Claude Code
- Peça para ele **planejar antes** em tarefas grandes ("faça um plano da Etapa 4 e espere meu ok").
- Se algo estiver em `docs/06-pendencias.md`, peça para deixar configurável e seguir.
- Quando decidir uma pendência, atualize `docs/01` e `docs/06` — o Claude Code lê esses arquivos.
