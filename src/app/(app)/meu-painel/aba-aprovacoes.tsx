import Link from "next/link";
import { Card, CardHeader, Vazio } from "@/components/ui";
import { br } from "@/lib/regras/datas";
import { money } from "@/lib/regras/dinheiro";
import type { AprovacaoPainel } from "@/lib/servidor/meu-painel";
import { SituacaoBadge } from "./situacao-badge";

export function AbaAprovacoes({ linhas }: { linhas: AprovacaoPainel[] }) {
  return (
    <Card>
      <CardHeader titulo="Aguardando aprovação do financeiro" sub="Propostas personalizadas que você criou neste mês" />
      {linhas.length === 0 ? (
        <Vazio>Nenhuma proposta sua aguardando aprovação neste mês.</Vazio>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <caption className="sr-only">Acordos criados por você aguardando aprovação</caption>
            <thead className="border-b border-line text-xs uppercase tracking-wide text-ink-faint">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">Cliente</th>
                <th scope="col" className="px-5 py-3 font-semibold">Contrato</th>
                <th scope="col" className="px-5 py-3 font-semibold">Valor</th>
                <th scope="col" className="px-5 py-3 font-semibold">Desconto</th>
                <th scope="col" className="px-5 py-3 font-semibold">Data</th>
                <th scope="col" className="px-5 py-3 font-semibold">Situação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {linhas.map((a) => (
                <tr key={a.codigo} className="hover:bg-surface-muted/60">
                  <td className="px-5 py-3">
                    <Link href={`/historico/${a.codigo}`} className="font-semibold text-blue-700 hover:underline dark:text-blue-300">
                      {a.codigo}
                    </Link>
                    <p className="text-ink">{a.clienteNome}</p>
                    <p className="text-xs text-ink-faint">{a.clienteDoc}</p>
                  </td>
                  <td className="px-5 py-3 text-ink-soft">{a.contratos}</td>
                  <td className="px-5 py-3 font-semibold text-ink tabular-nums">{money(a.valor)}</td>
                  <td className="px-5 py-3 text-ink-soft tabular-nums">{money(a.desconto)}</td>
                  <td className="px-5 py-3 text-ink-soft tabular-nums">{br(a.data)}</td>
                  <td className="px-5 py-3">
                    <SituacaoBadge situacao="pendente" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
