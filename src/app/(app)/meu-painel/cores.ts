import type { ChaveFatia, Situacao } from "@/lib/servidor/meu-painel";

/** Mesmas cores de status do app: verde pago, azul em andamento, laranja a vencer, vermelho atrasado, amarelo pendente. */
export const FATIAS: { chave: ChaveFatia; rotulo: string; cor: string }[] = [
  { chave: "pagou", rotulo: "Pagaram", cor: "#059669" },
  { chave: "a_vencer", rotulo: "A vencer", cor: "#2563eb" },
  { chave: "atrasado", rotulo: "Atrasados", cor: "#e11d48" },
  { chave: "pendente", rotulo: "Pendentes de aprovação", cor: "#ca8a04" },
];

export const SITUACAO_VISUAL: Record<Situacao, { rotulo: string; classe: string }> = {
  pagou: {
    rotulo: "Pagou",
    classe: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  },
  a_pagar: {
    rotulo: "A pagar",
    classe: "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300",
  },
  em_andamento: {
    rotulo: "Em andamento",
    classe: "bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-300",
  },
  atrasado: {
    rotulo: "Atrasado",
    classe: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300",
  },
  pendente: {
    rotulo: "Pendente",
    classe: "bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-300",
  },
};
