"use client";
import { Bell, CircleAlert, ClipboardList, History, Handshake, LayoutDashboard, type LucideIcon, PanelLeftClose, PanelLeftOpen, Search, Settings, ShieldCheck, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { cx } from "@/components/ui";

export type ItemMenu = { href: string; rotulo: string; contador?: number; tom?: "perigo" | "atencao" };
export type GrupoMenu = { titulo: string; itens: ItemMenu[] };

const CHAVE_MENU = "gc-menu-recolhido";
let estadoMenuMemoria: boolean | null = null;

function lerEstadoMenu() {
  if (typeof window === "undefined" || window.innerWidth < 768) return false;
  try {
    const salvo = window.localStorage.getItem(CHAVE_MENU);
    if (salvo !== null) return salvo === "true";
  } catch {
    if (estadoMenuMemoria !== null) return estadoMenuMemoria;
  }
  return estadoMenuMemoria ?? (window.innerWidth >= 768 && window.innerWidth <= 1280);
}

function assinarEstadoMenu(notificar: () => void) {
  window.addEventListener("resize", notificar);
  window.addEventListener("storage", notificar);
  window.addEventListener("gc-menu-change", notificar as EventListener);
  return () => {
    window.removeEventListener("resize", notificar);
    window.removeEventListener("storage", notificar);
    window.removeEventListener("gc-menu-change", notificar as EventListener);
  };
}

const estadoMenuNoServidor = () => false;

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
  const recolhido = useSyncExternalStore(assinarEstadoMenu, lerEstadoMenu, estadoMenuNoServidor);

  function alternar() {
    const proximo = !recolhido;
    estadoMenuMemoria = proximo;
    try {
      localStorage.setItem(CHAVE_MENU, String(proximo));
    } catch {
      /* A memória mantém a escolha desta sessão quando o armazenamento está indisponível. */
    }
    window.dispatchEvent(new Event("gc-menu-change"));
  }

  const IconeRecolher = recolhido ? PanelLeftOpen : PanelLeftClose;

  return (
    <nav aria-label="Principal" data-collapsed={recolhido} className="flex flex-col gap-4">
      <div className={cx("flex items-center gap-2", recolhido ? "flex-col" : "justify-between")}>
        <Link href="/registro" aria-label="Buscar no registro" title={recolhido ? "Buscar" : undefined} className={cx("flex h-10 min-w-0 items-center gap-2 rounded-xl border border-line px-3 text-xs text-ink-faint transition-colors hover:bg-surface-muted", recolhido ? "w-11 justify-center px-0" : "flex-1")}>
          <Search aria-hidden="true" className="size-[18px] shrink-0" strokeWidth={1.6} />
          {!recolhido && <><span className="flex-1">Buscar…</span><kbd className="rounded-md border border-line px-1.5 py-0.5 text-[10px]">⌘ K</kbd></>}
        </Link>
        <button type="button" aria-label={recolhido ? "Expandir navegação" : "Recolher navegação"} aria-pressed={recolhido} onClick={alternar} className="grid size-11 shrink-0 place-items-center rounded-xl text-ink-faint transition-colors hover:bg-surface-muted hover:text-ink">
          <IconeRecolher aria-hidden="true" className="size-[18px]" strokeWidth={1.6} />
        </button>
      </div>
      {grupos.map((g, indice) => (
        <div key={g.titulo} className={cx("flex flex-col gap-1", indice > 0 && "border-t border-line pt-4")}>
          {!recolhido && <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-sidebar-label">{g.titulo}</p>}
          <ul className="flex flex-col gap-1">
            {g.itens.map((i) => {
              const ativo = atual === i.href || atual.startsWith(i.href + "/");
              const Icone = ICONES[i.href];
              return (
                <li key={i.href}>
                  <Link href={i.href} aria-current={ativo ? "page" : undefined} title={recolhido ? i.rotulo : undefined} className={cx("menu-item group relative flex min-h-11 items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-colors", recolhido && "mx-auto size-11 min-h-11 justify-center rounded-full p-0", ativo ? "menu-active beam text-ink" : "text-ink-soft hover:bg-sidebar-active hover:text-ink")}>
                    <Icone aria-hidden="true" className="size-[18px] shrink-0" strokeWidth={1.6} />
                    {!recolhido && <><span className="min-w-0 flex-1 truncate">{i.rotulo}</span>{!!i.contador && <span className={cx("min-w-6 rounded-full border px-2 py-0.5 text-center text-[11px] font-semibold leading-none", i.tom === "atencao" ? "border-amber-400/30 text-amber-300" : "border-red-400/30 text-red-300")}>{i.contador}</span>}</>}
                    {recolhido && !!i.contador && <span aria-hidden="true" className={cx("menu-dot", i.tom === "atencao" ? "menu-dot-warning" : "menu-dot-danger")} />}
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
