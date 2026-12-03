import type { Metadata } from "next";
import Link from "next/link";
import { Card, PageTitle, StatusBadge, Vazio, botao, campo } from "@/components/ui";
import { br } from "@/lib/regras/datas";
import { money } from "@/lib/regras/dinheiro";
import { STATUS, TIPOS_ACORDO, type TipoAcordo } from "@/lib/regras/status";
import { listarAcordos } from "@/lib/servidor/acordos";
import { usuarioAtual } from "@/lib/servidor/usuario";

export const metadata: Metadata = { title: "Histórico" };

export default async function PaginaHistorico({ searchParams }: PageProps<"/historico">) {
  await usuarioAtual();
  const sp = await searchParams;
  const busca = typeof sp.q === "string" ? sp.q : "";
  const status = typeof sp.status === "string" ? sp.status : "Todos";
  const acordos = await listarAcordos({ busca, status });

  return (
    <>
      <PageTitle titulo="Histórico de negociações" sub="Todos os acordos e propostas, do mais recente ao mais antigo." />
      <Card className="overflow-hidden">
        <form className="flex flex-wrap items-end gap-3 border-b border-slate-100 p-4" role="search">
          <label className="flex min-w-56 flex-1 flex-col gap-1.5 text-xs font-medium text-slate-600">
            Buscar por cliente, documento ou código
            <input name="q" defaultValue={busca} className={campo} />
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-600">
            Situação
            <select name="status" defaultValue={status} className={campo}>
              <option>Todos</option>
              {STATUS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <button className={botao("secundario")}>Filtrar</button>
          <a href={`/historico/csv?${new URLSearchParams({ q: busca, status }).toString()}`} className={botao("secundario")}>
            Exportar CSV
          </a>
        </form>
        {acordos.length === 0 ? (
          <Vazio>Nenhum acordo encontrado.</Vazio>
        ) : (
          <div className="overflow-x-auto">
            <table className="tabular w-full min-w-[820px] border-collapse text-[13px]">
              <thead>
                <tr className="bg-slate-50 text-left text-[11px] uppercase tracking-wide text-slate-600">
                  <th className="px-5 py-2.5">Código</th>
                  <th className="px-3 py-2.5">Cliente</th>
                  <th className="px-3 py-2.5">Data</th>
                  <th className="px-3 py-2.5">Tipo</th>
                  <th className="px-3 py-2.5">Condição</th>
                  <th className="px-3 py-2.5 text-right">Valor</th>
                  <th className="px-5 py-2.5">Situação</th>
                </tr>
              </thead>
              <tbody>
                {acordos.map((a) => (
                  <tr key={a.id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="whitespace-nowrap px-5 py-3">
                      <Link href={`/historico/${a.codigo}`} className="font-semibold text-blue-700 underline-offset-2 hover:underline">
                        {a.codigo}
                      </Link>
                    </td>
                    <td className="px-3 py-3">
                      <div className="font-medium">{a.clienteNome}</div>
                      <div className="text-xs text-slate-500">{a.clienteDoc}</div>
                    </td>
                    <td className="px-3 py-3">{br(a.data)}</td>
                    <td className="px-3 py-3">{TIPOS_ACORDO[a.tipo as TipoAcordo] ?? a.tipo}</td>
                    <td className="px-3 py-3">{a.condicao}</td>
                    <td className="px-3 py-3 text-right">{money(a.valor)}</td>
                    <td className="px-5 py-3">
                      <StatusBadge status={a.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
