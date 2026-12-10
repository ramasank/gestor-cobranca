"use client";
import { Bell, CircleAlert, ClipboardList, History, Handshake, LayoutDashboard, type LucideIcon, Settings, ShieldCheck, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/components/ui";

export type ItemMenu = { href: string; rotulo: string; contador?: number; tom?: "perigo" | "atencao" };
export type GrupoMenu = { titulo: string; itens: ItemMenu[] };

const ICONES: Record<string, LucideIcon> = {
  "/meu-painel": UserRound,
  "/painel": LayoutDashboard,
  "/avisos": Bell,
  "/inadimplentes": CircleAlert,
  "/nova": Handshake,
  "/historico": History,
  "/aprovacoes": ShieldCheck,
  "/registro": ClipboardList,
  "/configuracoes": Settings,
};

export function Menu({ grupos }: { grupos: GrupoMenu[] }) {
  const atual = usePathname();
  return (
    <nav aria-label="Principal" className="flex flex-col gap-6">
      {grupos.map((g) => (
        <div key={g.titulo} className="flex flex-col gap-1">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-faint">{g.titulo}</p>
          <ul className="flex flex-col gap-0.5">
            {g.itens.map((i) => {
              const ativo = atual === i.href || atual.startsWith(i.href + "/");
              const Icone = ICONES[i.href];
              return (
                <li key={i.href}>
                  <Link
                    href={i.href}
                    aria-current={ativo ? "page" : undefined}
                    className={cx(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      ativo ? "bg-blue-700 text-white shadow-sm dark:bg-blue-600" : "text-ink-soft hover:bg-surface-muted hover:text-ink",
                    )}
                  >
                    <Icone aria-hidden="true" className="size-[18px] shrink-0" />
                    <span className="flex-1">{i.rotulo}</span>
                    {!!i.contador && (
                      <span
                        className={cx(
                          "rounded-full px-2 py-0.5 text-[11px] font-bold leading-none text-white",
                          i.tom === "atencao" ? "bg-orange-600" : "bg-rose-600",
                        )}
                      >
                        {i.contador}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
