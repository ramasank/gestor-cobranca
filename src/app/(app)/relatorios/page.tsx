import type { Metadata } from "next";
import { Aviso, Card, CardHeader, PageTitle, Vazio } from "@/components/ui";
import { hoje } from "@/lib/regras/datas";
import { money, pct } from "@/lib/regras/dinheiro";
import { obterRegras } from "@/lib/servidor/regras";
import { usuarioAtual } from "@/lib/servidor/usuario";
import { relatorios } from "@/lib/servidor/visao";

export const metadata: Metadata = { title: "Relatórios" };

export default async function PaginaRelatorios() {
  await usuarioAtual();
  const r = await relatorios(await obterRegras(), hoje());
  const k = r.kpis;

  return (
    <>
      <PageTitle titulo="Relatórios" sub="Números calculados a partir dos acordos registrados e das faturas em aberto no IXC." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi rotulo="Acordos registrados" valor={String(k.registrados)} sub={`${k.ativos} ativos · ${k.aguardando} aguardando aprovação`} />
        <Kpi rotulo="Valor negociado" valor={money(k.negociado)} sub="ativos, em atraso e quitados" />
        <Kpi rotulo="Recebido" valor={money(k.recebido)} sub="parcelas pagas" />
        <Kpi rotulo="Taxa de cumprimento" valor={pct(k.cumprimento)} sub={`acordos sem atraso · ${k.expirados} proposta(s) expirada(s)`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <CardHeader titulo="Acordos por situação" sub="Quantidade e valor de cada situação." />
          <Barras linhas={r.porStatus.map((s) => ({ rotulo: s.status, medida: s.qtd, texto: `${s.qtd} · ${money(s.valor)}` }))} />
        </Card>
        <Card className="overflow-hidden">
          <CardHeader titulo="Faturas em aberto por faixa de atraso" sub="Clientes sem acordo em andamento, valores atualizados." />
          {r.erroIxc ? (
            <Aviso tipo="erro" className="m-5">
              Não foi possível consultar o IXC: {r.erroIxc}
            </Aviso>
          ) : (
            <Barras linhas={r.faixas.map((f) => ({ rotulo: f.rotulo, medida: f.valor, texto: `${f.qtd} fatura(s) · ${money(f.valor)}` }))} />
          )}
        </Card>
      </div>

      <h2 className="mt-2 text-lg font-bold">Para o financeiro</h2>
      <div className="grid gap-4 lg:grid-cols-2">
        <Lista
          titulo="Atraso: padrão × personalizada"
          sub="Acordos ativos, em atraso ou quitados que tiveram parcela em atraso"
          linhas={[
            [`Padrão (entrada ≥ ${r.entPct}% ou à vista)`, r.padrao.qtd ? `${pct(r.padrao.pctAtraso)} com atraso (${r.padrao.qtd} acordo(s))` : "sem acordos"],
            ["Personalizada (entrada menor ou quitação)", r.personalizada.qtd ? `${pct(r.personalizada.pctAtraso)} com atraso (${r.personalizada.qtd} acordo(s))` : "sem acordos"],
          ]}
        />
        <Lista
          titulo="Desconto concedido por atendente"
          sub={`À vista e quitações ativas ou quitadas · total ${money(r.descontoTotal)}`}
          linhas={r.porPessoa.map((p) => [p.nome, money(p.desconto)])}
        />
        <Lista
          titulo="Acordos fechados por atendente"
          sub="Ativos, em atraso e quitados"
          linhas={r.porPessoa.map((p) => [p.nome, `${p.qtd} acordo(s) · ${money(p.valor)}`])}
        />
        <Lista titulo="Dívida em aberto por tipo" sub="Clientes sem acordo em andamento, valores atualizados" linhas={r.dividaTipo.map((d) => [d.tipo, money(d.valor)])} />
      </div>
    </>
  );
}

function Kpi({ rotulo, valor, sub }: { rotulo: string; valor: string; sub: string }) {
  return (
    <Card className="p-5">
      <div className="text-xs font-medium text-slate-500">{rotulo}</div>
      <div className="tabular mt-1 text-2xl font-bold">{valor}</div>
      <div className="mt-1 text-xs text-slate-500">{sub}</div>
    </Card>
  );
}

/** Barras horizontais de uma cor (magnitude), com o valor escrito ao lado. */
function Barras({ linhas }: { linhas: { rotulo: string; medida: number; texto: string }[] }) {
  const max = Math.max(1, ...linhas.map((l) => l.medida));
  return (
    <ul className="flex flex-col gap-3 px-5 py-4 text-[13px]">
      {linhas.map((l) => (
        <li key={l.rotulo} title={`${l.rotulo}: ${l.texto}`} className="grid grid-cols-[8.5rem_1fr_auto] items-center gap-3">
          <span className="text-slate-600">{l.rotulo}</span>
          <span className="h-2.5 min-w-0">
            <span className="block h-2.5 rounded-full bg-blue-700" style={{ width: `${(l.medida / max) * 100}%`, minWidth: l.medida ? 4 : 0 }} />
          </span>
          <span className="tabular whitespace-nowrap text-right text-slate-900">{l.texto}</span>
        </li>
      ))}
    </ul>
  );
}

function Lista({ titulo, sub, linhas }: { titulo: string; sub: string; linhas: [string, string][] }) {
  return (
    <Card className="overflow-hidden">
      <CardHeader titulo={titulo} sub={sub} />
      {linhas.length === 0 ? (
        <Vazio>Sem dados ainda.</Vazio>
      ) : (
        <dl className="divide-y divide-slate-100 text-[13px]">
          {linhas.map(([a, b]) => (
            <div key={a} className="flex flex-wrap justify-between gap-2 px-5 py-2.5">
              <dt className="text-slate-600">{a}</dt>
              <dd className="tabular font-semibold">{b}</dd>
            </div>
          ))}
        </dl>
      )}
    </Card>
  );
}
