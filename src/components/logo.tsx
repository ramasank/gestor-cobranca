import { ChartColumn } from "lucide-react";

export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-lg border border-line-strong bg-surface-muted text-ink">
        <ChartColumn className="size-4" strokeWidth={1.7} />
      </div>
      <div className="min-w-0">
        <div className="truncate text-sm font-semibold leading-tight text-ink">Tri Telecom</div>
        <div className="mt-0.5 text-[10px] tracking-[0.08em] text-ink-faint">GESTOR DE COBRANÇA</div>
      </div>
    </div>
  );
}
