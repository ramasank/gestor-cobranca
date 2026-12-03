import type { Metadata } from "next";
import Link from "next/link";
import { BotaoCopiar, BotaoWhatsApp } from "@/components/acoes-mensagem";
import { BotaoContato } from "@/components/painel-contato";
import { Badge, Card, CardHeader, PageTitle, Vazio, botao, cx } from "@/components/ui";
import { br, hoje } from "@/lib/regras/datas";
import { money } from "@/lib/regras/dinheiro";
import { textoContato } from "@/lib/servidor/contatos";
import { obterRegras } from "@/lib/servidor/regras";
import { usuarioAtual } from "@/lib/servidor/usuario";
import { type ItemParcela, avisos } from "@/lib/servidor/visao";
import { BotaoPagar } from "../historico/[codigo]/acoes";
import { BotaoLiberar } from "./liberar";

export const metadata: Metadata = { title: "Avisos" };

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
        <Card className="overflow-hidden border-orange-200">
          <CardHeader titulo="Liberação de acesso pendente" sub="Entrada paga com cliente bloqueado. Libere no IXC e marque aqui." />
          <ul className="divide-y divide-slate-100 text-sm">
            {a.liberacoes.map((l) => (
              <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                <div>
                  <div className="font-semibold">{l.clienteNome}</div>
                  <Link href={`/historico/${l.codigo}`} className="text-xs text-blue-700 hover:underline">
                    {l.codigo} · {l.condicao}
                  </Link>
                </div>
                <BotaoLiberar acordoId={l.id} />
              </li>
            ))}
          </ul>
        </Card>
      )}

      {a.retornos.length > 0 && (
        <Card className="overflow-hidden">
          <CardHeader titulo="Retornos de contato" sub="Clientes que pediram retorno para hoje ou antes." />
          <ul className="divide-y divide-slate-100 text-sm">
            {a.retornos.map((r) => (
              <li key={r.clienteIxcId} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{r.clienteNome}</span>
                    <Badge className={r.atraso > 0 ? "bg-rose-100 text-rose-800" : "bg-orange-100 text-orange-800"}>
                      {r.atraso > 0 ? `Retorno atrasado ${r.atraso} dia(s)` : "Retornar hoje"}
                    </Badge>
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    {textoContato(r)} — {r.nota}
                  </div>
                </div>
                <div className="flex gap-2">
                  <BotaoContato clienteId={r.clienteIxcId} clienteNome={r.clienteNome} rotulo="Registrar contato" />
                  <Link href={`/nova?cliente=${encodeURIComponent(r.clienteIxcId)}`} className={botao("primario", "h-9 px-3 text-xs")}>
                    Negociar
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <GrupoParcelas titulo="Parcelas atrasadas" cor="bg-rose-600" itens={a.atrasadas} />
      <GrupoParcelas titulo="Vencem hoje" cor="bg-orange-600" itens={a.hoje} />
      <GrupoParcelas titulo="Próximos 7 dias" cor="bg-blue-600" itens={a.proximos} />
    </>
  );
}

function GrupoParcelas({ titulo, cor, itens }: { titulo: string; cor: string; itens: ItemParcela[] }) {
  return (
    <Card className="overflow-hidden">
      <CardHeader
        titulo={
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className={cx("size-2.5 rounded-full", cor)} />
            {titulo}
          </span>
        }
        acoes={<span className="text-xs text-slate-500">{itens.length} parcela(s)</span>}
      />
      {itens.length === 0 ? (
        <Vazio>Nenhuma parcela.</Vazio>
      ) : (
        <ul className="divide-y divide-slate-100 text-sm">
          {itens.map((p) => (
            <li key={p.parcelaId} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
              <div className="min-w-0 flex-1">
                <div className="font-semibold">{p.clienteNome}</div>
                <div className="text-xs text-slate-500">
                  <Link href={`/historico/${p.codigo}`} className="text-blue-700 hover:underline">
                    {p.codigo}
                  </Link>{" "}
                  · {p.condicao}
                </div>
                <div className="tabular mt-1 text-[13px]">
                  {p.rotulo} · {p.forma} · vence {br(p.vencimento)} · <strong>{money(p.valor)}</strong>
                  <span className="text-slate-500">
                    {" "}
                    ·{" "}
                    {p.atraso > 0
                      ? `${p.atraso} dia(s) de atraso · atualizado ${money(p.atualizado)}`
                      : p.atraso === 0
                        ? "vence hoje"
                        : `vence em ${-p.atraso} dia(s)`}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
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
          ))}
        </ul>
      )}
    </Card>
  );
}
