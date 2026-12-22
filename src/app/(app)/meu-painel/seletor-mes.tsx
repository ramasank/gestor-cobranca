import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { deslocarMes, type Mes, rotuloMes } from "@/lib/servidor/meu-painel";

/** Setas de mês anterior/próximo. `caminho` permite usar em outras telas (ex.: Painel do financeiro). */
export function SeletorMes({ mes, aba, caminho = "/meu-painel" }: { mes: Mes; aba?: string; caminho?: string }) {
  const href = (m: Mes) => `${caminho}?${new URLSearchParams(aba ? { mes: m, aba } : { mes: m }).toString()}`;
  const botaoMes =
    "grid size-10 place-items-center rounded-lg border border-line-strong bg-surface text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

  return (
    <nav aria-label="Escolher mês" className="flex items-center gap-2">
      <Link href={href(deslocarMes(mes, -1))} aria-label="Mês anterior" className={botaoMes}>
        <ChevronLeft aria-hidden="true" className="size-5" />
      </Link>
      <span className="min-w-40 text-center text-sm font-semibold text-ink" aria-live="polite">
        {rotuloMes(mes)}
      </span>
      <Link href={href(deslocarMes(mes, 1))} aria-label="Próximo mês" className={botaoMes}>
        <ChevronRight aria-hidden="true" className="size-5" />
      </Link>
    </nav>
  );
}
