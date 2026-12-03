# Gestor de Cobrança · Tri Telecom

Sistema interno para negociar faturas em atraso: busca o cliente no IXC, monta a
proposta com as regras da Tri e acompanha o acordo até a quitação.

Baseado no protótipo aprovado no Claude ("Gestor de Cobrança Tri Telecom — prévia
das mudanças") e na análise do projeto ConectaISP.

## Como rodar no computador

Precisa do Node.js 22 ou mais novo.

```bash
npm install                 # instala e gera o cliente do banco
cp .env.example .env        # depois preencha SESSION_SECRET (instruções no arquivo)
npx prisma migrate dev      # cria o banco local (dev.db)
npm run db:seed             # usuários e acordos de exemplo
npm run dev                 # abre em http://localhost:3000
```

Usuários de teste (senha `tri2026`, ou a definida em `SEED_SENHA`):

| Usuário | Papel        | O que pode                                                      |
| ------- | ------------ | --------------------------------------------------------------- |
| `andre` | Atendimento  | Negociar, fechar acordos na alçada, registrar pagamento, cancelar |
| `paula` | Financeiro   | Tudo acima + aprovar/recusar propostas e alterar as regras        |

CPFs/CNPJs da demonstração: 123.456.789-09 · 987.654.321-00 (bloqueado, quebra
recente) · 12.345.678/0001-90 · 111.444.777-35 (débitos antigos) ·
333.222.111-00 (1 fatura pequena).

Outros comandos: `npm test` (regras de cálculo), `npm run typecheck`,
`npm run lint`, `npm run db:reset` (apaga o banco local e recomeça).

## O que já funciona (etapa 1)

- **Login** com dois papéis; sessão assinada em cookie, conferida no banco a cada ação.
- **Nova negociação**: busca por CPF ou CNPJ (avisa quando não encontra), faturas
  por contrato com juros de 1% a.m. proporcional + multa de 2%, e três opções:
  parcelado (entrada no PIX + boletos só até dezembro), à vista com desconto pelo
  ano da fatura mais antiga, e personalizada (entrada menor ou quitação), com alçada.
  Mensagem no modelo padrão, botão de WhatsApp e tabela para copiar.
- **Segurança do cálculo**: o servidor busca as faturas de novo e refaz todas as
  contas antes de gravar; não aceita valores vindos do navegador.
- **Aprovações** do financeiro (recusar exige motivo; aprovar reinicia o prazo da entrada).
- **Histórico** e **detalhe do acordo**: parcelas, pagamento (com juros se atrasado),
  cancelamento com motivo, termo de acordo e registro de tudo com nome e hora.
- **Situação automática**: proposta sem entrada no prazo expira; parcela vencida
  deixa o acordo "Em atraso"; tudo pago vira "Quitado".
- **Configurações**: o financeiro altera as regras (inclusive valor do equipamento e %
  da multa fidelidade); cada mudança fica registrada. Botões Descartar e Restaurar padrão.
- **Cobranças novas na negociação**: equipamento não devolvido (quantidade × valor) e
  multa fidelidade (calculada pela data de ativação e mensalidade do contrato no IXC).
  Entram sem juros, multa ou desconto, e liberam a negociação de "1 fatura pequena".
- **Avisos** (tela inicial do atendimento): liberação de acesso pendente, retornos de
  contato e parcelas atrasadas / vencendo hoje / nos próximos 7 dias, com lembrete
  para copiar, WhatsApp e registrar pagamento.
- **Inadimplentes**: fila com filtros (PF/PJ, acesso, atraso, busca), ordenação e
  "esconder quem já tem acordo em andamento"; botões Contato e Negociar.
- **Contatos**: painel com canal, resultado, conversa e data de retorno, mais o
  histórico do cliente. Enviar no WhatsApp registra o contato sozinho.
- **Registro** geral (acordos, contatos, regras, ações do Sistema), **Relatórios** e
  **Painel do financeiro** (tela inicial do financeiro).
- **Histórico**: exportar CSV, ver débitos incluídos e "Refazer negociação" de
  proposta expirada ou recusada.
- **Rotina diária**: `POST /api/rotina` com `Authorization: Bearer $ROTINA_SEGREDO`,
  para o cron do servidor (expira propostas e marca atrasos).

A especificação completa (regras, telas, pendências com o financeiro) está em `docs/`.

## O que falta

- Cadastro de usuários e troca de senha pela tela (hoje só pelo seed).
- Decisões pendentes com o financeiro: `docs/06-pendencias.md` (todas já estão
  como configuração editável).
- **Integração real com o IXC** (ver abaixo): gerar cobranças, baixar as faturas
  originais, ler pagamentos na rotina diária e liberar acesso.

## IXC

`IXC_MODO=demo` (padrão) usa clientes de exemplo e não envia nada ao IXC.

`IXC_MODO=real` consulta a API do IXC pelo servidor (o token nunca vai para o
navegador). Por enquanto **só leitura** (cliente, contratos e faturas em aberto), e os
nomes de campos precisam ser conferidos na base da Tri. Gerar cobrança e liberar
acesso no IXC real estão bloqueados de propósito até a homologação com o financeiro
(`src/lib/ixc/real.ts`). O pagamento hoje é registrado à mão; com o IXC ligado, a
ideia é ler as baixas de lá.

## Produção

O SQLite serve para desenvolvimento e testes. Para produção, usar Postgres:
trocar o `provider` em `prisma/schema.prisma`, o adaptador em
`src/lib/servidor/db.ts` (`@prisma/adapter-pg`) e os campos de dinheiro para `Decimal`.

## Onde está cada coisa

```
src/lib/regras/      cálculos puros (juros, desconto, parcelas, alçada) + testes
src/lib/ixc/         integração IXC (demo e real)
src/lib/servidor/    banco, sessão, usuário, acordos, regras, contatos, visao (avisos/relatórios)
src/app/(app)/       telas: painel, avisos, inadimplentes, nova, historico, aprovacoes,
                     registro, relatorios, configuracoes
src/app/api/rotina/  rotina diária (cron)
docs/                especificação do sistema
prisma/              modelo do banco, migrações e seed
```
