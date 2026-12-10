import { CircleCheck, Clock, Handshake, Hourglass, type LucideIcon } from "lucide-react";
import { Card, cx } from "@/components/ui";
import type { ChaveKpi, KpiPainel } from "@/lib/servidor/meu-painel";

const VISUAL: Record<ChaveKpi, { icone: LucideIcon; classe: string }> = {
  feitos: {
    icone: Handshake,
    classe: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300",
  },
  emAndamento: {
    icone: Clock,
    classe: "bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-300",
  },
  pagos: {
    icone: CircleCheck,
    classe: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  },
  pendentes: {
    icone: Hourglass,
    classe: "bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-300",
  },
};

function comparacao(valor: number, anterior: number) {
  const diferenca = valor - anterior;
  if (diferenca === 0) return "Igual ao mês anterior";
  return `${diferenca > 0 ? "+" : "−"}${Math.abs(diferenca)} em relação ao mês anterior`;
}

export function CardsKpi({ kpis }: { kpis: KpiPainel[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {kpis.map((k) => {
        const { icone: Icone, classe } = VISUAL[k.chave];
        return (
          <li key={k.chave}>
            <Card className="flex h-full items-start gap-4 p-5">
              <span className={cx("grid size-11 shrink-0 place-items-center rounded-xl", classe)}>
                <Icone aria-hidden="true" className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink-soft">{k.rotulo}</p>
                <p className="mt-1 text-3xl font-bold tracking-tight text-ink tabular-nums">{k.valor}</p>
                <p className="mt-1 text-xs text-ink-faint">{comparacao(k.valor, k.anterior)}</p>
              </div>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
