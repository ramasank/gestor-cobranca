# 02 — Telas e fluxos

Referência visual: `prototipo/prototipo-funcional.dc.html` (abre no canvas do Claude; para ler, procure cada `<sc-if value="{{isXxx}}">`).
Marca: **Tri Telecom** (cor de destaque provisória `#1d4ed8`, trocar pela da marca). Interface em pt-BR, responsiva.

## Layout geral
- Menu lateral: Painel do financeiro (só chefe), Avisos, Inadimplentes, Nova negociação, Histórico, Aprovações (com contador), Registro, Relatórios, Configurações.
- Rodapé do menu: usuário logado e perfil.
- Toast de confirmação após cada ação.

## Perfis
| Perfil | Pode |
|---|---|
| Atendimento | negociar, registrar contato/pagamento, fechar acordos dentro da alçada, cancelar com motivo |
| Financeiro (chefe) | tudo do atendimento + aprovar/recusar propostas, alterar Configurações, ver Painel do financeiro |
| Administrador | usuários e conexão com o IXC |

## 1. Avisos (tela inicial do atendimento)
- **Liberação de acesso pendente** (se a liberação automática estiver desligada): cliente + acordo + botão "Marquei como liberado".
- **Retornos de contato**: clientes cujo último contato marcou retorno para hoje ou já passou. Botões: Registrar contato, Negociar.
- **Parcelas de acordo**: grupos *Atrasadas* (com dias de atraso e valor atualizado), *Vencem hoje*, *Próximos 7 dias*. Botões: Copiar lembrete, WhatsApp, Registrar pagamento.

## 2. Inadimplentes (fila de cobrança)
- Lista todos os clientes com débito em aberto. Resumo: nº de clientes e total em aberto.
- Colunas: cliente (nome, documento, PF/PJ, nº de contratos), composição dos débitos ("3 Mensalidades, 1 TX de Serviço"), maior atraso (cor por faixa), total atualizado, acesso (bloqueado/liberado), último contato + retorno, histórico de acordos, botões **Contato** e **Negociar**.
- Filtros: busca, PF/PJ, acesso, atraso (>30/60/90), ordenar (maior atraso, maior valor, retorno mais próximo), "esconder quem já tem acordo em andamento" (Ativo ou Aguardando aprovação).
- Cliente com 1 fatura ≤ R$ 300 aparece marcado "só cobrar, sem acordo".

## 3. Painel de contatos (abre por cima de qualquer tela)
- Formulário: canal (WhatsApp, Ligação, E-mail, Presencial), resultado (Proposta enviada, Lembrete enviado, Falou com o cliente, Não atendeu, Prometeu pagamento, Pediu retorno, Recusou negociar, Número errado), o que foi conversado (obrigatório), data de retorno (opcional).
- Abaixo: histórico de contatos do cliente (mais recente primeiro).

## 4. Nova negociação — Etapa 1: cliente e débitos
1. Busca por **CPF ou CNPJ** (aceita com/sem pontuação). Documento não cadastrado → "Nenhum cliente encontrado" (nunca mostrar outro cliente).
2. Cartão do cliente: nome, documento, contratos, resumo dos débitos, acesso.
3. Cartão de histórico: acordos anteriores (nº, com atraso, quitados), último acordo, último contato/retorno, botão Registrar contato.
4. Alertas: teve atraso em acordo nos últimos 12 meses (perde alçada); já existe acordo em andamento.
5. **Contratos e débitos em aberto**: tabela agrupada por contrato + "Sem contrato vinculado". Checkbox no grupo seleciona todos os débitos do contrato; checkbox por débito. Colunas: Tipo (etiqueta), Descrição, Vencimento, Dias, Original, Juros, Multa, Total, Ano da fatura (a mais antiga marcada "define o desconto"). Linha de total: composição selecionada, totais e valor à vista com %.
6. **Adicionar cobrança**: tipo (Equipamento | Multa fidelidade), contrato. Equipamento: descrição, quantidade, valor unitário. Multa: mostra ativação, fim da fidelidade, mensalidade, meses cumpridos/restantes e a conta. Botão "Adicionar à negociação · R$ X". Cobrança adicionada pode ser removida antes de fechar.
7. Bloqueio "1 fatura até R$ 300" quando aplicável.
8. Botão "Continuar para condições".

## 5. Nova negociação — Etapa 2: condições e mensagem
- Campos: entrada no PIX (rótulo mostra "mín. 50% = R$ X"), nº de parcelas no boleto (lista limitada pela regra do ano).
- Caixa informativa: limite de parcelas, desconto aplicado e por qual fatura, validade da proposta.
- Três cartões selecionáveis:
  1. **Parcelado** — entrada + N× parcela, vencimentos.
  2. **À vista com desconto** — valor e %.
  3. **Personalizada** — mostra se está dentro/fora da alçada.
- Se personalizada: alterna "Entrada e negociação" / "Quitação", campos, mensagem de alçada (verde dentro / laranja fora) e **motivo**.
- Mensagem para o cliente (modelo do item 12 das regras) com **Copiar** e **Enviar no WhatsApp** (registra contato).
- Detalhamento do cálculo com **Copiar tabela** (formato para colar em planilha).
- Aviso vermelho quando algo impede fechar (entrada < 50% oferece botão "Gerar proposta personalizada com esta entrada").
- Rodapé: Voltar · o que será gerado ("1 PIX até dd/mm + N boletos") · botão **Fechar acordo** ou **Enviar para aprovação**.

## 6. Histórico
- Busca e filtro por situação; tabela com acordo, cliente, data, tipo, valor, condição, situação, botão **Abrir**.
- Detalhe do acordo: situação, condição, validade, débitos incluídos, tabela de parcelas (com valor atualizado se atrasada e botão Registrar pagamento), **registro de atividades**, botões: Ver termo de acordo, Refazer negociação (Expirada/Recusado), Cancelar acordo (motivo obrigatório).
- **Termo de acordo**: credora (Tri Telecom, Av. Assis Brasil, 7802 - Sarandi, Porto Alegre - RS, CNPJ a preencher), cliente, débitos, condição e datas, cláusulas de validade, atraso (sem taxa de quebra) e liberação de acesso, campo de aceite. Na versão real: PDF.
- Exportar CSV.

## 7. Aprovações (chefe)
- Cartão por proposta: cliente, criada por, total, proposta, "padrão seria", motivo do atendimento, observação do financeiro, **Recusar** (exige observação) e **Aprovar**. Atendimento vê em modo leitura.

## 8. Registro de atividades
- Tabela única: quando, quem, referência (acordo/cliente/Configurações), o que fez + detalhe. Busca. Inclui ações automáticas ("Sistema") e alterações de regras (valor antigo → novo).

## 9. Relatórios
- KPIs: acordos registrados, valor negociado, recebido, taxa de cumprimento (acordos sem atraso).
- Barras: acordos por situação; faturas em aberto por faixa de atraso.
- "Para o financeiro": atraso padrão × personalizada, desconto concedido por atendente, acordos fechados por atendente, dívida em aberto por tipo.

## 10. Painel do financeiro (só chefe)
- KPIs: aguardando aprovação, acordos em atraso, propostas expiradas, desconto concedido no mês.
- Caixas: aguardando aprovação, acordos em atraso, últimas decisões, mudanças de regras — cada uma com atalho.

## 11. Configurações (só chefe salva; atendimento vê bloqueado)
- Cálculo e entrada: multa %, juros % a.m., entrada mínima %, valor do equipamento, multa fidelidade %, mínimo para negociar 1 fatura (R$).
- Desconto à vista pela fatura mais antiga: 4 faixas.
- Limite de parcelamento: modo (`ano`/`dezembro`/`livre`) e nº de parcelas em dezembro.
- Alçada: entrada mínima % e desconto máximo de quitação %.
- Histórico do cliente: ligar/desligar perda de alçada e nº de meses.
- Acompanhamento: validade da proposta (dias), liberação automática de acesso.
- Conexão IXC (admin): URL e token — salvos no servidor.
- Botões: Descartar, Restaurar padrão, Salvar regras (gera registro com antes → depois).
