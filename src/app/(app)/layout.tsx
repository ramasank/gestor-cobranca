import { Logo } from "@/components/logo";
import { hoje } from "@/lib/regras/datas";
import { contarPendentes } from "@/lib/servidor/acordos";
import { ROTULO_PAPEL, usuarioAtual } from "@/lib/servidor/usuario";
import { contarAvisos } from "@/lib/servidor/visao";
import { sair } from "../login/actions";
import { Menu } from "./menu";

export default async function LayoutApp({ children }: LayoutProps<"/">) {
  const [usuario, pendentes, nAvisos] = await Promise.all([usuarioAtual(), contarPendentes(), contarAvisos(hoje())]);
  const demo = process.env.IXC_MODO !== "real";
  const conta = (n: number) => (n ? ` (${n})` : "");

  const itens = [
    ...(usuario.papel === "FINANCEIRO" ? [{ href: "/painel", rotulo: "Painel do financeiro" }] : []),
    { href: "/avisos", rotulo: "Avisos" + conta(nAvisos) },
    { href: "/inadimplentes", rotulo: "Inadimplentes" },
    { href: "/nova", rotulo: "Nova negociação" },
    { href: "/historico", rotulo: "Histórico" },
    { href: "/aprovacoes", rotulo: "Aprovações" + conta(pendentes) },
    { href: "/registro", rotulo: "Registro" },
    { href: "/relatorios", rotulo: "Relatórios" },
    { href: "/configuracoes", rotulo: "Configurações" },
  ];

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="flex flex-col gap-6 border-b border-slate-200 bg-white px-4 py-5 md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 md:border-b-0 md:border-r">
        <Logo />
        <Menu itens={itens} />
        <div className="mt-auto flex flex-col gap-3 text-xs">
          {demo && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-amber-900">
              <strong>Modo demonstração:</strong> clientes de exemplo; nada é enviado ao IXC.
            </p>
          )}
          <div>
            <div className="font-semibold text-slate-900">{usuario.nome}</div>
            <div className="text-slate-500">{ROTULO_PAPEL[usuario.papel]}</div>
          </div>
          <form action={sair}>
            <button className="text-slate-600 underline underline-offset-2 hover:text-slate-900">Sair</button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-7 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-5">{children}</div>
      </main>
    </div>
  );
}
