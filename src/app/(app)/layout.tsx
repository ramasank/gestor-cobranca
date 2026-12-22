import { Bell, LogOut, Search } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { BotaoTema } from "@/components/tema";
import { iniciais } from "@/components/ui";
import { br, hoje } from "@/lib/regras/datas";
import { contarPendentes } from "@/lib/servidor/acordos";
import { ROTULO_PAPEL, usuarioAtual } from "@/lib/servidor/usuario";
import { contarAvisos } from "@/lib/servidor/visao";
import { sair } from "../login/actions";
import { type GrupoMenu, Menu } from "./menu";

export default async function LayoutApp({ children }: LayoutProps<"/">) {
  const [usuario, pendentes, nAvisos] = await Promise.all([usuarioAtual(), contarPendentes(), contarAvisos(hoje())]);
  const demo = process.env.IXC_MODO !== "real";
  const dia = hoje();

  const grupos: GrupoMenu[] = [
    {
      titulo: "Operação",
      itens: [
        { href: "/meu-painel", rotulo: "Meu painel" },
        { href: "/avisos", rotulo: "Avisos", contador: nAvisos, tom: "perigo" },
        { href: "/inadimplentes", rotulo: "Inadimplentes" },
        { href: "/nova", rotulo: "Nova negociação" },
        { href: "/historico", rotulo: "Histórico" },
      ],
    },
    {
      titulo: "Gestão",
      itens: [
        ...(usuario.papel === "FINANCEIRO" ? [{ href: "/painel", rotulo: "Painel do financeiro" }] : []),
        { href: "/aprovacoes", rotulo: "Aprovações", contador: pendentes, tom: "atencao" },
        { href: "/registro", rotulo: "Registro" },
        { href: "/configuracoes", rotulo: "Configurações" },
      ],
    },
  ];

  return (
    <div className="app-shell flex min-h-screen flex-col bg-canvas md:flex-row">
      <aside className="app-sidebar flex shrink-0 flex-col gap-5">
        <div className="flex items-center justify-between gap-3 md:hidden">
          <Logo />
          <details className="app-mobile-drawer relative">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-xl border border-line-strong px-3 text-sm font-semibold text-ink-soft [&::-webkit-details-marker]:hidden">
              <MenuIcon /> Menu
            </summary>
            <div>
              <div className="app-mobile-menu"><Menu grupos={grupos} /></div>
              <PerfilSidebar usuarioNome={usuario.nome} papel={ROTULO_PAPEL[usuario.papel]} demonstracao={demo} />
            </div>
          </details>
        </div>
        <div className="sidebar-brand hidden md:block"><Logo /></div>
        <div className="hidden md:block"><Menu grupos={grupos} /></div>
        <div className="sidebar-desktop-footer hidden md:block"><PerfilSidebar usuarioNome={usuario.nome} papel={ROTULO_PAPEL[usuario.papel]} demonstracao={demo} /></div>
      </aside>
      <main className="app-main min-w-0 flex-1 px-4 py-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-5">
          <header className="app-topbar flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3 shadow-sm">
            <Link href="/registro" aria-label="Pesquisar no registro" className="flex h-10 min-w-[180px] flex-1 items-center gap-2 rounded-xl border border-line-strong bg-surface-muted px-3 text-sm text-ink-faint transition-colors hover:border-line-strong hover:text-ink sm:max-w-[260px]">
              <Search aria-hidden="true" className="size-[18px]" strokeWidth={1.6} />
              <span className="flex-1">Pesquisar…</span>
              <kbd className="hidden rounded-md border border-line px-1.5 py-0.5 text-[10px] sm:inline">⌘ K</kbd>
            </Link>
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="hidden text-xs text-ink-soft sm:inline">{br(dia)}</span>
              {demo && <span className="hidden rounded-full border border-line-strong bg-surface-muted px-2.5 py-1 text-[11px] font-medium text-ink-soft sm:inline-flex">Modo demonstração</span>}
              <Link href="/avisos" aria-label={`Avisos${nAvisos ? `, ${nAvisos} pendentes` : ""}`} className="relative grid size-10 place-items-center rounded-xl text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink">
                <Bell aria-hidden="true" className="size-[18px]" strokeWidth={1.6} />
                {!!nAvisos && <span aria-hidden="true" className="absolute right-2 top-2 size-2 rounded-full bg-red-400" />}
              </Link>
              <span aria-label={`Usuário ${usuario.nome}`} className="grid size-10 place-items-center rounded-full border border-purple/30 bg-purple-soft text-xs font-semibold text-purple">{iniciais(usuario.nome)}</span>
            </div>
          </header>
          {children}
        </div>
      </main>
    </div>
  );
}

function MenuIcon() {
  return <span aria-hidden="true" className="grid size-5 place-items-center"><span className="flex w-4 flex-col gap-1"><span className="h-px w-full bg-current" /><span className="h-px w-full bg-current" /><span className="h-px w-full bg-current" /></span></span>;
}

function PerfilSidebar({ usuarioNome, papel, demonstracao }: { usuarioNome: string; papel: string; demonstracao: boolean }) {
  return (
    <div className="sidebar-footer mt-auto flex flex-col gap-3">
      {demonstracao && <span className="w-fit rounded-full border border-line-strong bg-surface-muted px-2.5 py-1 text-[11px] font-medium text-ink-faint">Modo demonstração</span>}
      <BotaoTema />
      <div className="sidebar-profile flex min-w-0 items-center justify-between gap-2 rounded-2xl border border-line bg-surface p-3">
        <div className="flex min-w-0 items-center gap-3">
          <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-sm font-bold text-accent-foreground">{iniciais(usuarioNome)}</span>
          <div className="sidebar-profile-copy min-w-0">
            <div className="truncate text-sm font-semibold text-ink">{usuarioNome}</div>
            <div className="truncate text-xs text-ink-faint">{papel}</div>
          </div>
        </div>
        <form action={sair}>
          <button aria-label="Sair" title="Sair" className="grid size-10 shrink-0 place-items-center rounded-xl text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink">
            <LogOut aria-hidden="true" className="size-[18px]" strokeWidth={1.6} />
          </button>
        </form>
      </div>
    </div>
  );
}
