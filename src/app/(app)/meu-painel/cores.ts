import type { ChaveFatia, Situacao } from "@/lib/servidor/meu-painel";

export const FATIAS: { chave: ChaveFatia; rotulo: string; cor: string }[] = [
  { chave: "pagou", rotulo: "Pagaram", cor: "var(--success)" },
  { chave: "a_vencer", rotulo: "A vencer", cor: "var(--focus)"},
  { chave: "atrasado", rotulo: "Atrasados", cor: "var(--danger)" },
  { chave: "pendente", rotulo: "Pendentes de aprovação", cor: "var(--warning)" },
];

export const SITUACAO_VISUAL: Record<Situacao, { rotulo: string; classe: string }> = {
  pagou: {
    rotulo: "Pagou",
    classe: "bg-emerald-100 text-emerald-800",
  },
  a_pagar: {
    rotulo: "A pagar",
    classe: "bg-orange-100 text-orange-800",
  },
  em_andamento: {
    rotulo: "Em andamento",
    classe: "bg-purple-soft text-purple",
  },
  atrasado: {
    rotulo: "Atrasado",
    classe: "bg-rose-100 text-rose-800",
  },
  pendente: {
    rotulo: "Pendente",
    classe: "bg-yellow-100 text-yellow-800",
  },
};
