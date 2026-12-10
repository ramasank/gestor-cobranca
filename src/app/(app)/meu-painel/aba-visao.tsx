import { Card, CardHeader, Vazio } from "@/components/ui";
import { brHora } from "@/lib/regras/datas";
import type { PainelDoAtendente } from "@/lib/servidor/meu-painel";
import { GraficoSemanas, GraficoSituacoes } from "./graficos";

export function AbaVisaoGeral({ painel }: { painel: PainelDoAtendente }) {
  const temSemanas = painel.semanas.some((s) => s.feitos > 0 || s.pagos > 0);
  const temSituacoes = painel.situacoes.some((s) => s.qtd > 0);

  return (
    <div className="grid gap-6 xl:grid-cols-5">
      <Card className="xl:col-span-3">
        <CardHeader titulo="Acordos feitos x pagos" sub="Por semana do mês" />
        <div className="p-5">
          {temSemanas ? <GraficoSemanas dados={painel.semanas} /> : <Vazio>Nenhum acordo ou pagamento neste mês.</Vazio>}
        </div>
      </Card>

      <Card className="xl:col-span-2">
        <CardHeader titulo="Clientes por situação" sub="Valor dos seus acordos" />
        <div className="p-5">
          {temSituacoes ? <GraficoSituacoes dados={painel.situacoes} /> : <Vazio>Nenhum acordo feito neste mês.</Vazio>}
        </div>
      </Card>

      <Card className="xl:col-span-5">
        <CardHeader titulo="Em andamento agora" sub="Seus últimos atendimentos neste mês" />
        {painel.eventos.length === 0 ? (
          <Vazio>Nenhum atendimento registrado neste mês.</Vazio>
        ) : (
          <ol className="divide-y divide-line">
            {painel.eventos.map((e) => (
              <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">{e.acao}</p>
                  <p className="text-xs text-ink-soft">
                    {e.codigo ? `${e.codigo} · ${e.clienteNome}` : "Sem acordo vinculado"}
                    {e.detalhe ? ` · ${e.detalhe}` : ""}
                  </p>
                </div>
                <time dateTime={e.quando.toISOString()} className="text-xs text-ink-faint tabular-nums">
                  {brHora(e.quando)}
                </time>
              </li>
            ))}
          </ol>
        )}
      </Card>
    </div>
  );
}
