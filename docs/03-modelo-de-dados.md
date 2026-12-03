# 03 — Modelo de dados (sugestão em Prisma)

Clientes, contratos e faturas **vêm do IXC** (não duplicar como fonte da verdade; guardar só o ID do IXC e um retrato no momento do acordo). O banco próprio guarda acordos, contatos, registro, usuários e configurações.

```prisma
enum Perfil { ATENDIMENTO FINANCEIRO ADMIN }
enum StatusAcordo { AGUARDANDO_APROVACAO ATIVO EM_ATRASO QUITADO EXPIRADA RECUSADO CANCELADO }
enum TipoAcordo { PARCELADO A_VISTA PERSONALIZADA_ENTRADA PERSONALIZADA_QUITACAO }
enum TipoDebito { MENSALIDADE TX_SERVICO ACORDO_ANTERIOR EQUIPAMENTO MULTA_FIDELIDADE }
enum FormaPagamento { PIX BOLETO }

model Usuario {
  id        String   @id @default(cuid())
  nome      String
  email     String   @unique
  senhaHash String
  perfil    Perfil
  ativo     Boolean  @default(true)
  criadoEm  DateTime @default(now())
}

model Acordo {
  id              String        @id            // ex.: NG-2026-0844
  ixcClienteId    String
  clienteNome     String                       // retrato no momento do acordo
  clienteDoc      String
  tipo            TipoAcordo
  status          StatusAcordo
  totalDebitos    Int                          // centavos, já com juros/multa
  valorAcordo     Int                          // centavos (à vista/quitação = valor pago; parcelado = total)
  descontoPct     Decimal?                     // só à vista/quitação
  condicao        String                       // texto resumido
  padraoSeria     String?                      // para aprovação
  motivo          String?                      // personalizada
  composicao      String                       // "3 Mensalidades, 1 TX de Serviço (24018, 24390)"
  atrasoEm        DateTime?                    // primeira vez que entrou em atraso (regra de histórico)
  criadoPorId     String
  criadoEm        DateTime      @default(now())
  debitos         AcordoDebito[]
  parcelas        Parcela[]
  eventos         Evento[]
}

model AcordoDebito {                            // faturas incluídas (retrato)
  id            String     @id @default(cuid())
  acordoId      String
  ixcFaturaId   String?                         // null se criada na negociação antes de ir ao IXC
  tipo          TipoDebito
  contrato      String?
  descricao     String
  vencimento    DateTime
  dias          Int
  original      Int
  juros         Int
  multa         Int
  total         Int
}

model Parcela {
  id            String         @id @default(cuid())
  acordoId      String
  rotulo        String          // "Entrada", "1/3", "Pagamento único"
  entrada       Boolean
  forma         FormaPagamento
  vencimento    DateTime
  valor         Int
  ixcFaturaId   String?         // boleto/PIX gerado no IXC
  pagoEm        DateTime?
  valorPago     Int?            // com juros/multa se pago em atraso
}

model Evento {                                  // registro de atividades
  id         String   @id @default(cuid())
  quando     DateTime @default(now())
  quemId     String?                            // null = Sistema
  quemNome   String
  referencia String                             // acordo, cliente ou "Configurações"
  acordoId   String?
  ixcClienteId String?
  acao       String
  detalhe    String?
}

model Contato {
  id           String   @id @default(cuid())
  ixcClienteId String
  quando       DateTime @default(now())
  quemId       String
  canal        String   // WhatsApp | Ligação | E-mail | Presencial
  resultado    String
  nota         String
  retornoEm    DateTime?
}

model Configuracao {                            // uma linha por chave
  chave        String   @id                     // ex.: "juros", "descontoAnos"
  valor        Json
  alteradoPor  String
  alteradoEm   DateTime @updatedAt
}
```

## Configurações e valores iniciais
| Chave | Inicial | Observação |
|---|---|---|
| juros | 1 | % ao mês, pró-rata dia |
| multa | 2 | % |
| entradaPct | 50 | % |
| descontoAnos | [10, 20, 30, 40] | ⚠️ ano atual, 1, 2, 3+ anos |
| modoParcelas | "ano" | ano \| dezembro \| livre |
| parcelasDezembro | 3 | ⚠️ |
| alcadaEntradaPct | 40 | ⚠️ |
| alcadaQuitacaoPct | 15 | ⚠️ |
| historicoBloqueia | true | |
| historicoMeses | 12 | |
| validadeDias | 3 | ⚠️ |
| liberacaoAutomatica | true | |
| minimoUmaFatura | 300 | R$ |
| valorEquipamento | 540 | R$ |
| multaFidelidadePct | 40 | % |
| fidelidadeMeses | 12 | |
