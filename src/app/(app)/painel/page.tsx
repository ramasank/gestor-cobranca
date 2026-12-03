import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { Card, CardHeader, PageTitle, Vazio } from "@/components/ui";
import { br, brHora, hoje } from "@/lib/regras/datas";
import { money } from "@/lib/regras/dinheiro";
import { usuarioAtual } from "@/lib/servidor/usuario";
import { painelFinanceiro } from "@/lib/servidor/visao";

export const metadata: Metadata = { title: "Painel do financeiro" };

export default async function PaginaPainel() {
  const usuario = await usuarioAtual();
  if (usuario.papel !== "FINANCEIRO") redirect("/avisos");
  const p = await painelFinanceiro(hoje());

  return (
    <>
      <PageTitle titulo="Painel do financeiro" sub={`Resumo do que depende de você, ${usuario.nome.split(" ")[0]}.`} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi rotulo="Aguardando sua aprovação" valor={String(p.pendentes.length)} sub="propostas fora da alçada" />
        <Kpi rotulo="Acordos em atraso" valor={String(p.emAtraso.length)} sub={`${money(p.valorEmAtraso)} em acordos`} />
        <Kpi rotulo="Propostas expiradas" valor={String(p.expiradas)} sub="entrada não paga no prazo" />
        <Kpi rotulo="Desconto concedido no mês" valor={money(p.descontoMes)} sub="à vista e quitações" />
      </div>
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

function Kpi({ rotulo, valor, sub }: { rotulo: string; valor: string; sub: string }) {
  return (
    <Card className="p-5">
      <div className="text-xs font-medium text-slate-500">{rotulo}</div>
      <div className="tabular mt-1 text-2xl font-bold">{valor}</div>
      <div className="mt-1 text-xs text-slate-500">{sub}</div>
    </Card>
  );
}

function Caixa({ titulo, href, link, children }: { titulo: string; href: string; link: string; children: ReactNode[] }) {
  return (
    <Card className="overflow-hidden">
      <CardHeader
        titulo={titulo}
        acoes={
          <Link href={href} className="text-xs font-semibold text-blue-700 hover:underline">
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
