import Link from "next/link";
import { cx } from "@/components/ui";
import type { Mes } from "@/lib/servidor/meu-painel";

export const ABAS = [
  { chave: "visao", rotulo: "Visão geral" },
  { chave: "clientes", rotulo: "Meus clientes" },
  { chave: "aprovacoes", rotulo: "Aprovações" },
] as const;

export type Aba = (typeof ABAS)[number]["chave"];

export function AbasPainel({ mes, atual }: { mes: Mes; atual: Aba }) {
  return (
    <nav aria-label="Abas do painel" className="flex gap-1 overflow-x-auto border-b border-line">
      {ABAS.map((aba) => {
        const ativa = aba.chave === atual;
        return (
          <Link
            key={aba.chave}
            href={`/meu-painel?${new URLSearchParams({ mes, aba: aba.chave }).toString()}`}
            aria-current={ativa ? "page" : undefined}
            className={cx(
              "-mb-px whitespace-nowrap border-b-2 px-4 py-3 text-sm font-semibold transition-colors",
              ativa
                ? "border-blue-700 text-blue-800 dark:border-blue-400 dark:text-blue-300"
                : "border-transparent text-ink-soft hover:text-ink",
            )}
          >
            {aba.rotulo}
          </Link>
        );
      })}
    </nav>
  );
}
