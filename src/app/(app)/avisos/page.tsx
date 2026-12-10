import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock, CalendarDays, CircleAlert, KeyRound, Phone, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { BotaoCopiar, BotaoWhatsApp } from "@/components/acoes-mensagem";
import { BotaoContato } from "@/components/painel-contato";
import { Badge, Card, PageTitle, Vazio, botao, cx, iniciais } from "@/components/ui";
import { br, hoje } from "@/lib/regras/datas";
import { money } from "@/lib/regras/dinheiro";
import { textoContato } from "@/lib/servidor/contatos";
import { obterRegras } from "@/lib/servidor/regras";
import { usuarioAtual } from "@/lib/servidor/usuario";
import { type ItemParcela, avisos } from "@/lib/servidor/visao";
import { BotaoPagar } from "../historico/[codigo]/acoes";
import { BotaoLiberar } from "./liberar";

export const metadata: Metadata = { title: "Avisos" };

type Tom = "liberacao" | "retorno" | "atrasado" | "hoje" | "proximo";

const TOM: Record<Tom, { borda: string; cor: string; icone: LucideIcon }> = {
  liberacao: { borda: "border-l-emerald-600", cor: "bg-emerald-100 text-emerald-800", icone: KeyRound },
  retorno: { borda: "border-l-blue-600", cor: "bg-blue-100 text-blue-800", icone: Phone },
  atrasado: { borda: "border-l-rose-600", cor: "bg-rose-100 text-rose-800", icone: CircleAlert },
  hoje: { borda: "border-l-orange-500", cor: "bg-orange-100 text-orange-900", icone: CalendarClock },
  proximo: { borda: "border-l-slate-400", cor: "bg-slate-100 text-slate-700", icone: CalendarDays },
};

export default async function PaginaAvisos() {
  await usuarioAtual();
  const dia = hoje();
  const a = await avisos(await obterRegras(), dia);
  const nada = !a.liberacoes.length && !a.retornos.length && !a.atrasadas.length && !a.hoje.length && !a.proximos.length;

  return (
    <>
      <PageTitle titulo="Avisos" sub={`O que precisa de atenção hoje, ${br(dia)}.`} />
      {nada && (
        <Card>
          <Vazio>Nenhum aviso para hoje.</Vazio>
        </Card>
      )}

      {a.liberacoes.length > 0 && (
        <Secao tom="liberacao" titulo="Liberação de acesso pendente" sub="Entrada paga com cliente bloqueado. Libere no IXC e marque aqui.">
          {a.liberacoes.map((l) => (
            <li key={l.id} className={linha("liberacao")}>
              <Avatar nome={l.clienteNome} tom="liberacao" />
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-ink">{l.clienteNome}</div>
                <Link href={`/historico/${l.codigo}`} className="text-sm text-blue-700 hover:underline">
                  {l.codigo} · {l.condicao}
                </Link>
              </div>
              <BotaoLiberar acordoId={l.id} />
            </li>
          ))}
        </Secao>
      )}

      {a.retornos.length > 0 && (
        <Secao tom="retorno" titulo="Retornos de contato" sub="Clientes que pediram retorno para hoje ou antes.">
          {a.retornos.map((r) => (
            <li key={r.clienteIxcId} className={linha("retorno")}>
              <Avatar nome={r.clienteNome} tom="retorno" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-ink">{r.clienteNome}</span>
                  <Badge className={r.atraso > 0 ? "bg-rose-100 text-rose-800" : "bg-orange-100 text-orange-900"}>
                    {r.atraso > 0 ? `Retorno atrasado ${r.atraso} dia(s)` : "Retornar hoje"}
                  </Badge>
                </div>
                <div className="mt-0.5 text-sm text-ink-soft">
                  {textoContato(r)} — {r.nota}
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <BotaoContato clienteId={r.clienteIxcId} clienteNome={r.clienteNome} rotulo="Registrar contato" />
                <Link href={`/nova?cliente=${encodeURIComponent(r.clienteIxcId)}`} className={botao("primario", "h-9 px-3 text-xs")}>
                  Negociar
                </Link>
              </div>
            </li>
          ))}
        </Secao>
      )}

      <GrupoParcelas tom="atrasado" titulo="Parcelas atrasadas" itens={a.atrasadas} />
      <GrupoParcelas tom="hoje" titulo="Vencem hoje" itens={a.hoje} />
      <GrupoParcelas tom="proximo" titulo="Próximos 7 dias" itens={a.proximos} />
    </>
  );
}

function linha(tom: Tom) {
  return cx("flex flex-wrap items-center gap-4 border-l-4 px-5 py-4", TOM[tom].borda);
}

function Avatar({ nome, tom }: { nome: string; tom: Tom }) {
  return (
    <span aria-hidden="true" className={cx("grid size-11 shrink-0 place-items-center rounded-full text-sm font-bold", TOM[tom].cor)}>
      {iniciais(nome)}
    </span>
  );
}

function Secao({ tom, titulo, sub, contagem, children }: { tom: Tom; titulo: string; sub?: string; contagem?: string; children: ReactNode }) {
  const Icone = TOM[tom].icone;
  return (
    <Card className="overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className={cx("grid size-10 shrink-0 place-items-center rounded-xl", TOM[tom].cor)}>
            <Icone className="size-5" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-ink">{titulo}</h2>
            {sub && <p className="mt-0.5 text-sm text-ink-soft">{sub}</p>}
          </div>
        </div>
        {contagem && <Badge className={TOM[tom].cor}>{contagem}</Badge>}
      </header>
      <ul className="divide-y divide-line">{children}</ul>
    </Card>
  );
}

function GrupoParcelas({ tom, titulo, itens }: { tom: Tom; titulo: string; itens: ItemParcela[] }) {
  if (itens.length === 0) {
    const Icone = TOM[tom].icone;
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-line-strong bg-surface px-5 py-3.5 text-sm">
        <Icone aria-hidden="true" className="size-4 text-ink-faint" />
        <span className="font-semibold text-ink">{titulo}</span>
        <span className="text-ink-soft">Nenhuma parcela.</span>
      </div>
    );
  }
  return (
    <Secao tom={tom} titulo={titulo} contagem={`${itens.length} parcela(s)`}>
      {itens.map((p) => (
        <LinhaParcela key={p.parcelaId} parcela={p} tom={tom} />
      ))}
    </Secao>
  );
}

function LinhaParcela({ parcela: p, tom }: { parcela: ItemParcela; tom: Tom }) {
  const marca =
    p.atraso > 0
      ? { rotulo: `${p.atraso} dia(s) de atraso`, cor: "bg-rose-100 text-rose-800" }
      : p.atraso === 0
        ? { rotulo: "vence hoje", cor: "bg-orange-100 text-orange-900" }
        : { rotulo: `vence em ${-p.atraso} dia(s)`, cor: "bg-blue-100 text-blue-800" };

  return (
    <li className={linha(tom)}>
      <Avatar nome={p.clienteNome} tom={tom} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-ink">{p.clienteNome}</span>
          <Badge className={marca.cor}>{marca.rotulo}</Badge>
        </div>
        <div className="mt-0.5 text-sm text-ink-soft">
          <Link href={`/historico/${p.codigo}`} className="font-medium text-blue-700 hover:underline">
            {p.codigo}
          </Link>{" "}
          · {p.condicao}
        </div>
        <div className="tabular mt-1 text-[13px] text-ink-soft">
          {p.rotulo} · {p.forma} · vence {br(p.vencimento)}
        </div>
      </div>
      <div className="flex min-w-28 flex-col items-end gap-0.5 text-right">
        <span className="tabular text-lg font-bold text-ink">{money(p.valor)}</span>
        {p.atraso > 0 && <span className="tabular text-xs text-ink-faint">atualizado {money(p.atualizado)}</span>}
      </div>
      <div className="flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto">
        <BotaoCopiar texto={p.lembrete} rotulo="Copiar lembrete" aviso="Lembrete copiado" />
        <BotaoWhatsApp
          fone={p.clienteFone}
          texto={p.lembrete}
          clienteId={p.clienteIxcId}
          clienteNome={p.clienteNome}
          resultado="Lembrete enviado"
          nota={`${p.codigo} · ${p.rotulo} ${money(p.valor)}`}
        />
        <BotaoPagar acordoId={p.acordoId} parcelaId={p.parcelaId} />
      </div>
    </li>
  );
}
