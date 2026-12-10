import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { deslocarMes, type Mes, rotuloMes } from "@/lib/servidor/meu-painel";

export function SeletorMes({ mes, aba }: { mes: Mes; aba: string }) {
  const href = (m: Mes) => `/meu-painel?${new URLSearchParams({ mes: m, aba }).toString()}`;
  const botaoMes =
    "grid size-10 place-items-center rounded-lg border border-line-strong bg-surface text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";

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
