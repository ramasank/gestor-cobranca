import { LogOut } from "lucide-react";
import { Logo } from "@/components/logo";
import { BotaoTema } from "@/components/tema";
import { iniciais } from "@/components/ui";
import { hoje } from "@/lib/regras/datas";
import { contarPendentes } from "@/lib/servidor/acordos";
import { ROTULO_PAPEL, usuarioAtual } from "@/lib/servidor/usuario";
import { contarAvisos } from "@/lib/servidor/visao";
import { sair } from "../login/actions";
import { type GrupoMenu, Menu } from "./menu";

export default async function LayoutApp({ children }: LayoutProps<"/">) {
  const [usuario, pendentes, nAvisos] = await Promise.all([usuarioAtual(), contarPendentes(), contarAvisos(hoje())]);
  const demo = process.env.IXC_MODO !== "real";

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
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="flex flex-col gap-6 border-b border-line bg-surface px-4 py-5 md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:overflow-y-auto md:border-b-0 md:border-r">
        <Logo />
        <Menu grupos={grupos} />
        <div className="mt-auto flex flex-col gap-3">
          {demo && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900">
              <strong>Modo demonstração:</strong> clientes de exemplo; nada é enviado ao IXC.
            </p>
          )}
          <BotaoTema />
          <div className="flex flex-col gap-3 rounded-xl border border-line p-3">
            <div className="flex items-center gap-3">
              <div
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center rounded-full bg-blue-100 text-sm font-bold text-blue-800"
              >
                {iniciais(usuario.nome)}
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-ink">{usuario.nome}</div>
                <div className="truncate text-xs text-ink-faint">{ROTULO_PAPEL[usuario.papel]}</div>
              </div>
            </div>
            <form action={sair}>
              <button className="flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink">
                <LogOut aria-hidden="true" className="size-4" />
                Sair
              </button>
            </form>
          </div>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-7 sm:px-8 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-6">{children}</div>
      </main>
    </div>
  );
}
