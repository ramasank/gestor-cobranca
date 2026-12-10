import type { Metadata } from "next";
import Link from "next/link";
import { Card, PageTitle, Vazio, botao, campo } from "@/components/ui";
import { brHora } from "@/lib/regras/datas";
import { usuarioAtual } from "@/lib/servidor/usuario";
import { registroGeral } from "@/lib/servidor/visao";

export const metadata: Metadata = { title: "Registro" };

export default async function PaginaRegistro({ searchParams }: PageProps<"/registro">) {
  await usuarioAtual();
  const q = (await searchParams).q;
  const busca = typeof q === "string" ? q : "";
  const linhas = await registroGeral(busca);

  return (
    <>
      <PageTitle
        titulo="Registro de atividades"
        sub="Tudo o que todos fizeram: acordos, contatos, pagamentos, aprovações, mudanças de regras e ações automáticas do sistema."
      />
      <Card className="overflow-hidden">
        <form className="flex flex-wrap items-end gap-3 border-b border-slate-100 p-4" role="search">
          <label className="flex min-w-56 flex-1 flex-col gap-1.5 text-xs font-medium text-slate-600">
            Buscar por pessoa, cliente, acordo ou ação
            <input name="q" defaultValue={busca} className={campo} />
          </label>
          <button className={botao("secundario")}>Buscar</button>
        </form>
        {linhas.length === 0 ? (
          <Vazio>Nada encontrado.</Vazio>
        ) : (
          <>
          {/* Rolagem própria: a página não cresce sem fim quando há muitos registros. */}
          <div tabIndex={0} role="region" aria-label="Lista de registros (rolável)" className="max-h-[70vh] overflow-auto">
            <table className="w-full min-w-[860px] border-collapse text-[13px]">
              <thead>
                <tr className="sticky top-0 z-10 bg-slate-50 text-left text-[11px] uppercase tracking-wide text-slate-600 shadow-[0_1px_0_0_rgb(226_232_240)] dark:bg-slate-900">
                  <th className="px-5 py-2.5">Quando</th>
                  <th className="px-3 py-2.5">Quem</th>
                  <th className="px-3 py-2.5">Referência</th>
                  <th className="px-5 py-2.5">O que fez</th>
                </tr>
              </thead>
              <tbody>
                {linhas.map((l) => (
                  <tr key={l.chave} className="border-t border-slate-100 align-top">
                    <td className="tabular whitespace-nowrap px-5 py-2.5 text-slate-500">{brHora(l.quando)}</td>
                    <td className="whitespace-nowrap px-3 py-2.5 font-medium">{l.quem}</td>
                    <td className="px-3 py-2.5">
                      {l.link ? (
                        <Link href={l.link} className="text-blue-700 hover:underline">
                          {l.referencia}
                        </Link>
                      ) : (
                        l.referencia
                      )}
                    </td>
                    <td className="px-5 py-2.5">
                      {l.acao}
                      {l.detalhe && <span className="text-slate-500"> · {l.detalhe}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="border-t border-slate-100 px-5 py-2.5 text-xs text-slate-500">{linhas.length} {linhas.length === 1 ? "registro" : "registros"} · os mais recentes primeiro</p>
          </>
        )}
      </Card>
    </>
  );
}
