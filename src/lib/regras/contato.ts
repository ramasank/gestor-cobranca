/** Opções do registro de contato de cobrança (usadas na tela e no servidor). */
export const CANAIS = ["WhatsApp", "Ligação", "E-mail", "Presencial"] as const;

export const RESULTADOS = [
  "Proposta enviada",
  "Lembrete enviado",
  "Falou com o cliente",
  "Não atendeu",
  "Prometeu pagamento",
  "Pediu retorno",
  "Recusou negociar",
  "Número errado",
] as const;

export type Canal = (typeof CANAIS)[number];
export type Resultado = (typeof RESULTADOS)[number];
