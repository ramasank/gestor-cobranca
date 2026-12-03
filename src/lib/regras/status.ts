export const STATUS = [
  "Aguardando aprovação",
  "Ativo",
  "Em atraso",
  "Quitado",
  "Expirada",
  "Recusado",
  "Cancelado",
] as const;

export type Status = (typeof STATUS)[number];

export const TIPOS_ACORDO = {
  PARCELADO: "Parcelado",
  A_VISTA: "À vista",
  PERS_ENTRADA: "Personalizada · entrada",
  PERS_QUITACAO: "Personalizada · quitação",
} as const;

export type TipoAcordo = keyof typeof TIPOS_ACORDO;

export const TIPOS_DEBITO = [
  "Mensalidade",
  "TX de Serviço",
  "Acordo anterior",
  "Equipamento",
  "Multa fidelidade",
] as const;

export type TipoDebito = (typeof TIPOS_DEBITO)[number];

const PLURAL: Record<TipoDebito, string> = {
  Mensalidade: "Mensalidades",
  "TX de Serviço": "TX de Serviço",
  "Acordo anterior": "Acordos anteriores",
  Equipamento: "Equipamentos",
  "Multa fidelidade": "Multas fidelidade",
};

/** "3 Mensalidades, 1 TX de Serviço" */
export function composicao(lista: { tipo: TipoDebito; qtd?: number }[]): string {
  const m = new Map<TipoDebito, number>();
  for (const r of lista) m.set(r.tipo, (m.get(r.tipo) ?? 0) + (r.qtd ?? 1));
  return TIPOS_DEBITO.filter((k) => m.get(k))
    .map((k) => {
      const n = m.get(k)!;
      return n + " " + (n > 1 ? PLURAL[k] : k);
    })
    .join(", ");
}
