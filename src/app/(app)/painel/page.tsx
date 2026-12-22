import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { Card, CardHeader, PageTitle, Vazio, cx } from "@/components/ui";
import { br, brHora, hoje } from "@/lib/regras/datas";
import { money } from "@/lib/regras/dinheiro";
import { mesAtual, mesDaUrl, rotuloMes } from "@/lib/servidor/meu-painel";
import { usuarioAtual } from "@/lib/servidor/usuario";
import { painelFinanceiro, resultadoDoMes } from "@/lib/servidor/visao";
import { SeletorMes } from "../meu-painel/seletor-mes";

export const metadata: Metadata = { title: "Painel do financeiro" };

export default async function PaginaPainel({ searchParams }: PageProps<"/painel">) {
  const usuario = await usuarioAtual();
  if (usuario.papel !== "FINANCEIRO") redirect("/avisos");
  const dia = hoje();
  const sp = await searchParams;
  const mes = mesDaUrl(Array.isArray(sp.mes) ? sp.mes[0] : sp.mes, mesAtual(dia));
  const [p, r] = await Promise.all([painelFinanceiro(dia), resultadoDoMes(mes, dia)]);

  return (
    <>
      <PageTitle titulo="Painel do financeiro" sub={`Resumo do que depende de você, ${usuario.nome.split(" ")[0]}.`} />
      <div className="kpi-grid grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi destaque rotulo="Aguardando sua aprovação" valor={String(p.pendentes.length)} sub="propostas fora da alçada" />
        <Kpi rotulo="Acordos em atraso" valor={String(p.emAtraso.length)} sub={`${money(p.valorEmAtraso)} em acordos`} />
        <Kpi rotulo="Propostas expiradas" valor={String(p.expiradas)} sub="entrada não paga no prazo" />
        <Kpi rotulo="Desconto concedido no mês" valor={money(p.descontoMes)} sub="à vista e quitações" />
      </div>
      <Card className="overflow-hidden">
        <CardHeader
          titulo="Resultado das negociações"
          sub={`Acordos fechados em ${rotuloMes(mes)} (ativos, em atraso ou quitados) e como está o pagamento deles hoje.`}
          acoes={<SeletorMes mes={mes} caminho="/painel" />}
        />
        <div className="flex flex-col gap-4 p-5">
          <div className="kpi-grid grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Kpi destaque rotulo="Negociado com sucesso" valor={money(r.negociado)} sub={`${r.acordos} acordo(s) fechado(s) no mês`} />
            <Kpi rotulo="Já recebido" valor={money(r.recebido)} sub={`${pctDe(r.recebido, r.negociado)} do negociado`} />
            <Kpi rotulo="Entrou em atraso" valor={money(r.emAtraso)} sub={`${pctDe(r.emAtraso, r.negociado)} · ${r.acordosComAtraso} acordo(s) com parcela vencida`} />
            <Kpi rotulo="Ainda a receber" valor={money(r.aReceber)} sub={`${pctDe(r.aReceber, r.negociado)} · parcelas a vencer`} />
          </div>
          {r.negociado > 0 && (
            <div>
              <div aria-hidden="true" className="flex h-2.5 overflow-hidden rounded-full bg-surface-muted">
                <span className="bg-emerald-600" style={{ width: pctDe(r.recebido, r.negociado) }} />
                <span className="bg-rose-600" style={{ width: pctDe(r.emAtraso, r.negociado) }} />
                <span className="bg-line-strong" style={{ width: pctDe(r.aReceber, r.negociado) }} />
              </div>
              <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink-soft">
                <li className="flex items-center gap-1.5"><span aria-hidden="true" className="size-2.5 rounded-full bg-emerald-600" />Recebido</li>
                <li className="flex items-center gap-1.5"><span aria-hidden="true" className="size-2.5 rounded-full bg-rose-600" />Em atraso</li>
                <li className="flex items-center gap-1.5"><span aria-hidden="true" className="size-2.5 rounded-full bg-line-strong" />A receber</li>
              </ul>
            </div>
          )}
        </div>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Caixa titulo="Aguardando aprovação" href="/aprovacoes" link="Ir para Aprovações">
          {p.pendentes.map((a) => (
            <Linha key={a.id} a={`${a.clienteNome} · ${a.codigo}`} b={`${a.condicao} — ${a.motivo}`} href={`/historico/${a.codigo}`} />
          ))}
        </Caixa>
        <Caixa titulo="Acordos em atraso" href="/avisos" link="Ver avisos">
          {p.emAtraso.map((a) => (
            <Linha key={a.id} a={`${a.clienteNome} · ${a.codigo}`} b={`em atraso desde ${br(a.atrasoEm ?? a.data)} · ${a.condicao}`} href={`/historico/${a.codigo}`} />
          ))}
        </Caixa>
        <Caixa titulo="Últimas decisões" href="/registro" link="Ver registro">
          {p.decisoes.map((e) => (
            <Linha
              key={e.id}
              a={`${brHora(e.quando)} · ${e.acordo ? `${e.acordo.codigo} ${e.acordo.clienteNome}` : ""}`}
              b={`${e.usuario?.nome ?? "Sistema"} — ${e.acao}${e.detalhe ? " · " + e.detalhe : ""}`}
              href={e.acordo ? `/historico/${e.acordo.codigo}` : undefined}
            />
          ))}
        </Caixa>
        <Caixa titulo="Mudanças de regras" href="/configuracoes" link="Configurações">
          {p.regras.map((e) => (
            <Linha key={e.id} a={`${brHora(e.quando)} · ${e.usuario?.nome ?? "Sistema"}`} b={e.detalhe} />
          ))}
        </Caixa>
      </div>
    </>
  );
}

/** Parte do total em porcentagem, ex.: "42%". */
function pctDe(parte: number, total: number) {
  return total > 0 ? `${Math.round((parte / total) * 100)}%` : "0%";
}

function Kpi({ rotulo, valor, sub, destaque = false }: { rotulo: string; valor: string; sub: string; destaque?: boolean }) {
  return (
    <Card className={cx("kpi-card p-5", destaque && "kpi-highlight")}>
      <div className="text-xs font-medium text-slate-500">{rotulo}</div>
      <div className={cx("tabular mt-2 font-bold tracking-tight", destaque ? "text-[34px] leading-none" : "text-[26px]")}>{valor}</div>
      <div className="mt-2 text-xs text-slate-500">{sub}</div>
    </Card>
  );
}

function Caixa({ titulo, href, link, children }: { titulo: string; href: string; link: string; children: ReactNode[] }) {
  return (
    <Card className="overflow-hidden">
      <CardHeader
        titulo={titulo}
        acoes={
          <Link href={href} className="text-xs font-semibold text-ink hover:underline">
            {link} →
          </Link>
        }
      />
      {children.length === 0 ? <Vazio>Nada por aqui.</Vazio> : <ul className="divide-y divide-slate-100 text-[13px]">{children}</ul>}
    </Card>
  );
}

function Linha({ a, b, href }: { a: string; b: string; href?: string }) {
  return (
    <li className="px-5 py-2.5">
      <div className="font-medium">
        {href ? (
          <Link href={href} className="hover:underline">
            {a}
          </Link>
        ) : (
          a
        )}
      </div>
      <div className="mt-0.5 text-xs text-slate-500">{b}</div>
    </li>
  );
}
