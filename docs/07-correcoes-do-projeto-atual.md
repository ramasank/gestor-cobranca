# 07 — Problemas encontrados no projeto atual (v0 / "ConectaISP")

Corrigir na Etapa 1.

1. `buscarClientePorCpf` devolve `clientesMock[0]` quando o CPF não existe → deve devolver `null` ("Nenhum cliente encontrado").
2. Só aceita CPF; o campo diz "CPF ou CNPJ" → validar e buscar CNPJ também.
3. Depois da busca vai direto para a etapa 2 (pula a seleção de faturas).
4. Ao fechar o acordo só as parcelas viram fatura; a **entrada** não é gerada.
5. Campos sem efeito: "Juros do parcelamento", "Data da entrada", "Primeiro vencimento", periodicidade "Quinzenal", valores de parcela editados na etapa 3. → Remover (juros de parcelamento não existe nas regras) ou ligar à lógica.
6. Desconto limitado a 20% do total da dívida (texto diz "dos encargos") → substituir pela regra de desconto à vista do `01`.
7. Entrada pode ser maior que a dívida sem aviso.
8. "Selecionar todas" inverte a seleção quando há itens marcados.
9. Tudo é `'use client'`; a tela afirma que as credenciais ficam no servidor, mas não ficam → mover IXC para o servidor.
10. `USE_MOCK` usa `process.env.USE_MOCK` em código de cliente (no navegador é `undefined`).
11. `next.config.mjs` com `ignoreBuildErrors: true` e vários `any`.
12. Modo escuro incompleto (vários fundos brancos fixos).
13. Login de enfeite (já abre logado, aceita qualquer senha).
14. Dashboard, Histórico e Relatórios com números fixos no código; datas fixas de 2024 e "Hoje, 12 de junho".
15. Permite até 24 parcelas (regra: até o fim do ano).
16. Sem opção à vista; texto da proposta fora do modelo padrão.
17. Marca "ConectaISP" → Tri Telecom.
