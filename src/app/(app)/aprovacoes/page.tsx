import type { Metadata } from "next";
import Link from "next/link";
import { Aviso, Card, PageTitle, Vazio } from "@/components/ui";
import { br } from "@/lib/regras/datas";
import { money } from "@/lib/regras/dinheiro";
import { TIPOS_ACORDO, type TipoAcordo } from "@/lib/regras/status";
import { pendentesDeAprovacao } from "@/lib/servidor/acordos";
import { usuarioAtual } from "@/lib/servidor/usuario";
import { FormDecisao } from "./form";

export const metadata: Metadata = { title: "Aprovações" };

export default async function PaginaAprovacoes({ searchParams }: PageProps<"/aprovacoes">) {
  const usuario = await usuarioAtual();
  const nova = (await searchParams).nova;
  const pendentes = await pendentesDeAprovacao();
  const financeiro = usuario.papel === "FINANCEIRO";

  return (
    <>
      <PageTitle
        titulo="Aprovações do financeiro"
        sub="Propostas personalizadas fora da alçada do atendimento. Aprovar reinicia o prazo da entrada a partir de hoje."
      />
      {typeof nova === "string" && <Aviso tipo="alerta">Proposta {nova} enviada para aprovação do financeiro.</Aviso>}
      {!financeiro && <Aviso>Só o financeiro aprova ou recusa. Você pode acompanhar as propostas aqui.</Aviso>}
      {pendentes.length === 0 ? (
        <Card>
          <Vazio>Nenhuma proposta aguardando aprovação.</Vazio>
        </Card>
      ) : (
        pendentes.map((a) => (
          <Card key={a.id} className="flex flex-col gap-4 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <Link href={`/historico/${a.codigo}`} className="font-semibold text-blue-700 hover:underline">
                  {a.codigo}
                </Link>
                <div className="text-sm font-semibold">{a.clienteNome}</div>
                <div className="text-xs text-slate-500">
                  {a.clienteDoc} · feita em {br(a.data)} por {a.criadoPor.nome}
                </div>
              </div>
              <div className="text-right text-sm">
                <div className="text-xs text-slate-500">{TIPOS_ACORDO[a.tipo as TipoAcordo]}</div>
                <div className="font-bold">{a.condicao}</div>
                <div className="text-xs text-slate-500">total dos débitos {money(a.totalDebitos)}</div>
              </div>
            </div>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-slate-500">Motivo do atendimento</dt>
                <dd className="mt-0.5">{a.motivo || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">O que a regra padrão daria</dt>
                <dd className="mt-0.5">{a.padrao || "—"}</dd>
              </div>
            </dl>
            {financeiro && <FormDecisao acordoId={a.id} />}
          </Card>
        ))
      )}
    </>
  );
}
