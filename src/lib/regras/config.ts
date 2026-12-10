import { z } from "zod";

/**
 * Regras de negociação. O financeiro altera em Configurações; cada mudança
 * fica no registro. Valores iniciais iguais aos do protótipo aprovado.
 */
export const RegrasSchema = z.object({
  /** Multa por atraso, % sobre o valor original */
  multa: z.number().min(0).max(20),
  /** Juros ao mês, % proporcional aos dias (dias / 30) */
  juros: z.number().min(0).max(20),
  /** Entrada mínima da proposta padrão, % do total */
  entPct: z.number().min(0).max(100),
  /** Desconto à vista conforme o ano da fatura mais antiga */
  desc0: z.number().min(0).max(100),
  desc1: z.number().min(0).max(100),
  desc2: z.number().min(0).max(100),
  desc3: z.number().min(0).max(100),
  desc4: z.number().min(0).max(100),
  /**
   * "ano": parcelas só até dezembro do ano corrente (em dezembro, 1 parcela);
   * "dezembro": igual, mas em dezembro abre o ano seguinte com `dezMeses` parcelas;
   * "livre": até 12 parcelas, sem limite de ano.
   */
  modo: z.enum(["ano", "dezembro", "livre"]),
  dezMeses: z.number().int().min(1).max(12),
  /** Alçada do atendimento: entrada a partir de X% fecha sem o financeiro */
  alcEnt: z.number().min(0).max(100),
  /** Alçada do atendimento: quitação com até X% de desconto fecha sem o financeiro */
  alcQuit: z.number().min(0).max(100),
  /** Dias para pagar a entrada (validade da proposta) */
  validade: z.number().int().min(1).max(30),
  /** Libera o acesso no IXC sozinho quando a entrada é paga */
  libAuto: z.boolean(),
  /** Cliente que atrasou acordo recente: proposta personalizada sempre vai ao financeiro */
  histBloq: z.boolean(),
  histMeses: z.number().int().min(1).max(60),
  /** Uma única fatura até este valor não vira acordo: só cobrar */
  minUma: z.number().min(0),
  /** Valor de cada equipamento não devolvido (R$) */
  equipValor: z.number().min(0),
  /** Multa de fidelidade: % sobre as mensalidades que faltam */
  fidPct: z.number().min(0).max(100),
});

export type Regras = z.infer<typeof RegrasSchema>;

export const REGRAS_PADRAO: Regras = {
  multa: 2,
  juros: 1,
  entPct: 50,
  desc0: 10,
  desc1: 20,
  desc2: 30,
  desc3: 40,
  desc4: 50,
  modo: "ano",
  dezMeses: 3,
  alcEnt: 40,
  alcQuit: 15,
  validade: 3,
  libAuto: true,
  histBloq: true,
  histMeses: 12,
  minUma: 300,
  equipValor: 540,
  fidPct: 40,
};

export const ROTULO_REGRA: Record<keyof Regras, string> = {
  multa: "Multa (%)",
  juros: "Juros ao mês (%)",
  entPct: "Entrada mínima (%)",
  desc0: "Desconto à vista — ano atual (%)",
  desc1: "Desconto à vista — ano anterior (%)",
  desc2: "Desconto à vista — 2 anos (%)",
  desc3: "Desconto à vista — 3 anos (%)",
  desc4: "Desconto à vista — 4 anos ou mais (%)",
  modo: "Regra de parcelamento",
  dezMeses: "Parcelas em dezembro",
  alcEnt: "Alçada do atendimento — entrada mínima (%)",
  alcQuit: "Alçada do atendimento — desconto máximo na quitação (%)",
  validade: "Validade da proposta (dias)",
  libAuto: "Liberar acesso sozinho ao pagar a entrada",
  histBloq: "Quebra recente manda proposta personalizada ao financeiro",
  histMeses: "Meses de histórico para quebra recente",
  minUma: "Valor mínimo para negociar 1 fatura (R$)",
  equipValor: "Valor do equipamento não devolvido (R$)",
  fidPct: "Multa fidelidade (% das mensalidades restantes)",
};

/** Lê as regras salvas, completando com o padrão o que faltar ou estiver inválido. */
export function lerRegras(json: string | null | undefined): Regras {
  if (!json) return { ...REGRAS_PADRAO };
  try {
    const bruto = JSON.parse(json);
    const r = RegrasSchema.partial().safeParse(bruto);
    return { ...REGRAS_PADRAO, ...(r.success ? r.data : {}) };
  } catch {
    return { ...REGRAS_PADRAO };
  }
}
