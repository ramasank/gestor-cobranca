import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Aviso, Badge, Card, CardHeader, PageTitle, StatusBadge, TipoBadge, botao } from "@/components/ui";
import { valorAtualizadoParcela } from "@/lib/regras/calculo";
import { br, brHora, diffDias, hoje } from "@/lib/regras/datas";
import { money } from "@/lib/regras/dinheiro";
import { TIPOS_ACORDO, type TipoAcordo } from "@/lib/regras/status";
import { EM_ANDAMENTO, detalheAcordo } from "@/lib/servidor/acordos";
import { obterRegras } from "@/lib/servidor/regras";
import { usuarioAtual } from "@/lib/servidor/usuario";
import { BotaoPagar, FormCancelar, Termo } from "./acoes";

export async function generateMetadata({ params }: PageProps<"/historico/[codigo]">): Promise<Metadata> {
  return { title: (await params).codigo };
}

export default async function PaginaAcordo({ params, searchParams }: PageProps<"/historico/[codigo]">) {
  await usuarioAtual();
  const { codigo } = await params;
  const novo = (await searchParams).novo === "1";
  const [a, regras] = await Promise.all([detalheAcordo(decodeURIComponent(codigo)), obterRegras()]);
  if (!a) notFound();
  const dia = hoje();
  const recebe = a.status === "Ativo" || a.status === "Em atraso";

  const termo = [
    "CREDORA: Tri Telecom, provedor de internet, com sede na Av. Assis Brasil, 7802 - Sarandi, Porto Alegre - RS, CNPJ [CNPJ DA TRI].",
    `CLIENTE: ${a.clienteNome}, documento ${a.clienteDoc}${a.clienteFone ? ", telefone " + a.clienteFone : ""}.`,
    `1. DÉBITOS: o cliente reconhece os débitos em aberto (${a.itens}), que somam ${money(a.totalDebitos)} atualizados até ${br(a.data)}, com juros de ${regras.juros}% ao mês e multa de ${regras.multa}%.`,
    `2. CONDIÇÃO: ${a.condicao}. Pagamentos: ${a.parcelas.map((p) => `${p.rotulo} de ${money(p.valor)} via ${p.forma} com vencimento em ${br(p.vencimento)}`).join("; ")}.`,
    "3. VALIDADE: a proposta vale até o vencimento do primeiro pagamento. Sem esse pagamento, o acordo perde o efeito e os débitos voltam a ser cobrados com juros atualizados.",
    `4. ATRASO: parcela não paga no vencimento fica em atraso e é cobrada com juros de ${regras.juros}% ao mês e multa de ${regras.multa}%, como qualquer fatura. Não há taxa de quebra de acordo.`,
    "5. ACESSO: havendo bloqueio por inadimplência, o acesso é liberado após a confirmação do primeiro pagamento.",
    `Porto Alegre, ${br(a.data)}. Aceite do cliente: ______________________`,
  ];

  return (
    <>
      <div className="text-sm">
        <Link href="/historico" className="text-ink underline-offset-2 hover:underline">
          ← Histórico
        </Link>
      </div>
      <PageTitle titulo={`Acordo ${a.codigo}`} sub={`${a.clienteNome} · ${a.clienteDoc}`}>
        <StatusBadge status={a.status} />
      </PageTitle>
      {novo && <Aviso tipo="ok">Acordo fechado. Envie a mensagem ao cliente e acompanhe os pagamentos aqui.</Aviso>}

      <Card className="grid gap-4 p-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <Info rotulo="Tipo" valor={TIPOS_ACORDO[a.tipo as TipoAcordo] ?? a.tipo} />
        <Info rotulo="Condição" valor={a.condicao} />
        <Info rotulo="Total dos débitos" valor={money(a.totalDebitos)} />
        <Info rotulo="Valor do acordo" valor={money(a.valor)} />
        <Info rotulo="Débitos" valor={a.itens} />
        <Info rotulo="Feito em" valor={`${br(a.data)} por ${a.criadoPor.nome}`} />
        <Info rotulo="Validade" valor={`primeiro pagamento até ${br(a.validade)}`} />
        {a.motivo && <Info rotulo="Motivo" valor={a.motivo} />}
      </Card>

      <Card className="overflow-hidden">
        <CardHeader titulo="Débitos incluídos" sub={`Valores atualizados em ${br(a.data)}.`} />
        <ul className="divide-y divide-slate-100 text-[13px]">
          {a.faturas.map((f) => (
            <li key={f.id} className="tabular flex flex-wrap items-center justify-between gap-2 px-5 py-2.5">
              <span className="flex flex-wrap items-center gap-2">
                <TipoBadge tipo={f.tipo} />
                {f.descricao}
                <span className="text-slate-500">
                  {f.contrato ? `· contrato ${f.contrato}` : "· sem contrato"}
                  {f.nova ? " · cobrança nova" : ` · venc. ${br(f.vencimento)} · ${f.dias} dias`}
                </span>
              </span>
              <strong>{money(f.total)}</strong>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader titulo="Parcelas" sub="Parcela em atraso é cobrada com juros e multa, como qualquer fatura." />
        <ul className="divide-y divide-slate-100 text-sm">
          {a.parcelas.map((p) => {
            const atraso = diffDias(dia, p.vencimento);
            const situacao = p.pagoEm
              ? `Pago em ${br(p.pagoEm)}` + (p.pagoValor && p.pagoValor !== p.valor ? ` (${money(p.pagoValor)})` : "")
              : atraso > 0
                ? `${atraso} dia(s) em atraso · ${money(valorAtualizadoParcela(p, dia, regras))}`
                : atraso === 0
                  ? "Vence hoje"
                  : "Em aberto";
            const cor = p.pagoEm ? "bg-emerald-100 text-emerald-800" : atraso > 0 ? "bg-rose-100 text-rose-800" : "border border-line-strong bg-transparent text-ink-faint";
            return (
              <li key={p.id} className="tabular flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                <div>
                  <strong>{p.rotulo}</strong> · {p.forma} · vence {br(p.vencimento)} · <strong>{money(p.valor)}</strong>
                </div>
                <div className="flex items-center gap-3">
                  <Badge className={cor}>{situacao}</Badge>
                  {!p.pagoEm && recebe && <BotaoPagar acordoId={a.id} parcelaId={p.id} />}
                </div>
              </li>
            );
          })}
        </ul>
      </Card>

      <Termo codigo={a.codigo} linhas={termo} />

      <Card className="overflow-hidden">
        <CardHeader titulo="Registro" sub="Tudo o que aconteceu neste acordo, com quem fez." />
        <ol tabIndex={0} aria-label="Registro do acordo (rolável)" className="max-h-96 divide-y divide-slate-100 overflow-y-auto text-[13px]">
          {[...a.eventos].reverse().map((e) => (
            <li key={e.id} className="flex flex-wrap gap-x-3 gap-y-1 px-5 py-2.5">
              <span className="tabular w-32 shrink-0 text-slate-500">{brHora(e.quando)}</span>
              <span className="w-36 shrink-0 font-medium">{e.usuario?.nome ?? "Sistema"}</span>
              <span className="min-w-0 flex-1">
                {e.acao}
                {e.detalhe && <span className="text-slate-500"> · {e.detalhe}</span>}
              </span>
            </li>
          ))}
        </ol>
      </Card>

      <div className="flex flex-wrap gap-3">
        {(a.status === "Expirada" || a.status === "Recusado") && (
          <Link href={`/nova?cliente=${encodeURIComponent(a.clienteIxcId)}`} className={botao("primario")}>
            Refazer negociação
          </Link>
        )}
        {EM_ANDAMENTO.includes(a.status) && <FormCancelar acordoId={a.id} />}
      </div>
    </>
  );
}

function Info({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div>
      <div className="text-xs text-slate-500">{rotulo}</div>
      <div className="mt-0.5 font-medium">{valor}</div>
    </div>
  );
}
