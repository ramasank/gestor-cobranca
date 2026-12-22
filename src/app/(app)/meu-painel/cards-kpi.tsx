import { CircleCheck, Clock, Handshake, Hourglass, type LucideIcon } from "lucide-react";
import { Card, cx } from "@/components/ui";
import type { ChaveKpi, KpiPainel } from "@/lib/servidor/meu-painel";

const VISUAL: Record<ChaveKpi, { icone: LucideIcon; classe: string }> = {
  feitos: {
    icone: Handshake,
    classe: "bg-slate-100 text-slate-700",
  },
  emAndamento: {
    icone: Clock,
    classe: "bg-purple-soft text-purple",
  },
  pagos: {
    icone: CircleCheck,
    classe: "bg-emerald-100 text-emerald-800",
  },
  pendentes: {
    icone: Hourglass,
    classe: "bg-yellow-100 text-yellow-800",
  },
};

function comparacao(valor: number, anterior: number) {
  const diferenca = valor - anterior;
  if (diferenca === 0) return "Igual ao mês anterior";
  return `${diferenca > 0 ? "+" : "−"}${Math.abs(diferenca)} em relação ao mês anterior`;
}

export function CardsKpi({ kpis }: { kpis: KpiPainel[] }) {
  return (
    <ul className="kpi-grid grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {kpis.map((k, indice) => {
        const { icone: Icone, classe } = VISUAL[k.chave];
        return (
          <li key={k.chave}>
            <Card className={cx("kpi-card flex h-full items-start gap-4 p-5", indice === 0 && "kpi-highlight")}>
              <span className={cx("grid size-11 shrink-0 place-items-center rounded-xl", classe)}>
                <Icone aria-hidden="true" className="size-4" strokeWidth={1.7} />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink-soft">{k.rotulo}</p>
                <p className="mt-1 text-[22px] font-bold tracking-tight text-ink tabular-nums">{k.valor}</p>
                <p className="mt-1 text-xs text-ink-faint">{comparacao(k.valor, k.anterior)}</p>
              </div>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
