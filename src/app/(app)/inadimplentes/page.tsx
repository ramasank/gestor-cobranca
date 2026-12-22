import type { Metadata } from "next";
import Link from "next/link";
import { BotaoContato } from "@/components/painel-contato";
import { ChevronRight } from "lucide-react";
import { Aviso, Badge, Card, PageTitle, Vazio, botao, campo, cx, iniciais } from "@/components/ui";
import { IxcErro } from "@/lib/ixc";
import { hoje } from "@/lib/regras/datas";
import { money, r2 } from "@/lib/regras/dinheiro";
import { textoContato, textoRetorno } from "@/lib/servidor/contatos";
import { obterRegras } from "@/lib/servidor/regras";
import { usuarioAtual } from "@/lib/servidor/usuario";
import { type LinhaFila, filaInadimplentes } from "@/lib/servidor/visao";

export const metadata: Metadata = { title: "Inadimplentes" };

const ORDENS = { atraso: "Maior atraso", valor: "Maior valor", retorno: "Retorno mais próximo" } as const;
type Ordem = keyof typeof ORDENS;

function texto(v: string | string[] | undefined, padrao: string) {
  return typeof v === "string" ? v : padrao;
}

function corAtraso(d: number) {
  return d > 300 ? "bg-rose-100 text-rose-800" : d > 90 ? "bg-amber-100 text-amber-800" : "border border-line-strong bg-transparent text-ink-faint";
}

export default async function PaginaInadimplentes({ searchParams }: PageProps<"/inadimplentes">) {
  await usuarioAtual();
  const sp = await searchParams;
  const f = {
    q: texto(sp.q, ""),
    tipo: texto(sp.tipo, "Todos"),
    acesso: texto(sp.acesso, "Todos"),
    atraso: Number(texto(sp.atraso, "0")) || 0,
    ord: (texto(sp.ord, "atraso") in ORDENS ? texto(sp.ord, "atraso") : "atraso") as Ordem,
    esconder: sp.esconder === "1",
  };
  const dia = hoje();

  let linhas: LinhaFila[] = [];
  let erro = "";
  try {
    linhas = await filaInadimplentes(await obterRegras(), dia);
  } catch (e) {
    if (!(e instanceof IxcErro)) throw e;
    erro = e.message;
  }

  const q = f.q.trim().toLowerCase();
  const filtradas = linhas
    .filter(
      (l) =>
        l.total > 0 &&
        (!f.esconder || !l.emAndamento || l.emAndamento.status === "Em atraso") &&
        (f.tipo === "Todos" || (f.tipo === "PJ") === l.pj) &&
        (f.acesso === "Todos" || (f.acesso === "Bloqueado") === l.bloqueado) &&
        l.maiorAtraso > f.atraso &&
        (!q || `${l.nome} ${l.documento}`.toLowerCase().includes(q)),
    )
    .sort((a, b) => {
      if (f.ord === "valor") return b.total - a.total;
      if (f.ord === "retorno") return (a.contato?.retornoEm ?? "9999").localeCompare(b.contato?.retornoEm ?? "9999");
      return b.maiorAtraso - a.maiorAtraso;
    });
  const totalAberto = r2(filtradas.reduce((t, l) => t + l.total, 0));
  const bloqueados = filtradas.filter((l) => l.bloqueado).length;
  const retornosHoje = filtradas.filter((l) => l.contato?.retornoEm === dia);
  const maioresAtrasos = [...filtradas].sort((a, b) => b.maiorAtraso - a.maiorAtraso).slice(0, 5);

  return (
    <>
      <PageTitle
        titulo="Inadimplentes"
        sub={`${filtradas.length} cliente(s) · ${money(totalAberto)} em aberto, com juros e multa até hoje.`}
      >
        <Link href="/nova" className={botao("primario", "beam")}>+ Nova negociação</Link>
      </PageTitle>
      {erro && <Aviso tipo="erro">Não foi possível consultar o IXC: {erro}</Aviso>}
      <section aria-label="Indicadores de inadimplência" className="kpi-grid grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          ["Total atualizado", money(totalAberto)],
          ["Clientes em aberto", String(filtradas.length)],
          ["Bloqueados", String(bloqueados)],
          ["Com retorno hoje", String(retornosHoje.length)],
        ].map(([rotulo, valor], indice) => (
          <Card key={rotulo} className={cx("kpi-card p-4", indice === 0 && "kpi-highlight")}>
            <p className="text-xs font-medium text-ink-faint">{rotulo}</p>
            <p className="mt-2 text-[26px] font-semibold tracking-tight text-ink tabular-nums">{valor}</p>
          </Card>
        ))}
      </section>
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
      <Card className="overflow-hidden">
        <form className="flex flex-wrap items-end gap-3 border-b border-slate-100 p-4" role="search">
          <label className="flex min-w-52 flex-1 flex-col gap-1.5 text-xs font-medium text-slate-600">
            Buscar por nome ou documento
            <input name="q" defaultValue={f.q} className={campo} />
          </label>
          <Filtro nome="tipo" rotulo="Pessoa" valor={f.tipo} opcoes={[["Todos", "Todos"], ["PF", "PF"], ["PJ", "PJ"]]} />
          <Filtro nome="acesso" rotulo="Acesso" valor={f.acesso} opcoes={[["Todos", "Todos"], ["Bloqueado", "Bloqueado"], ["Liberado", "Liberado"]]} />
          <Filtro
            nome="atraso"
            rotulo="Atraso"
            valor={String(f.atraso)}
            opcoes={[["0", "Qualquer"], ["30", "Mais de 30 dias"], ["60", "Mais de 60 dias"], ["90", "Mais de 90 dias"]]}
          />
          <Filtro nome="ord" rotulo="Ordenar por" valor={f.ord} opcoes={Object.entries(ORDENS)} />
          <label className="flex h-11 items-center gap-2 text-xs font-medium text-slate-600">
            <input type="checkbox" name="esconder" value="1" defaultChecked={f.esconder} className="size-4" />
            Esconder quem já tem acordo em andamento
          </label>
          <button className={botao("secundario")}>Filtrar</button>
        </form>
        {filtradas.length === 0 ? (
          <Vazio>Nenhum cliente com débito nesses filtros.</Vazio>
        ) : (
          <div className="overflow-x-auto">
            <table className="tabular w-full min-w-[1040px] border-collapse text-[13px]">
              <thead>
                <tr className="bg-slate-50 text-left text-[11px] uppercase tracking-wide text-slate-600">
                  <th className="px-5 py-2.5">Cliente</th>
                  <th className="px-3 py-2.5">Débitos</th>
                  <th className="px-3 py-2.5">Maior atraso</th>
                  <th className="px-3 py-2.5 text-right">Total atualizado</th>
                  <th className="px-3 py-2.5">Acesso</th>
                  <th className="px-3 py-2.5">Último contato</th>
                  <th className="px-3 py-2.5">Acordos</th>
                  <th className="px-5 py-2.5">
                    <span className="sr-only">Ações</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtradas.map((l) => {
                  const retorno = textoRetorno(l.contato ?? undefined, dia);
                  return (
                    <tr key={l.clienteId} className="border-t border-slate-100 align-top">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-xs font-bold text-ink">{iniciais(l.nome)}</span>
                          <div className="min-w-0">
                            <div className="font-semibold text-ink">{l.nome}</div>
                            <div className="text-xs text-ink-faint">
                              {l.documento} · {l.pj ? "PJ" : "PF"} · {l.contratos} contrato(s)
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        {l.composicao}
                        {l.soCobrar && <div className="mt-1 text-xs font-medium text-orange-800">1 fatura pequena: só cobrar, sem acordo</div>}
                      </td>
                      <td className="px-3 py-3">
                        <Badge className={corAtraso(l.maiorAtraso)}>{l.maiorAtraso} dias</Badge>
                      </td>
                      <td className="px-3 py-3 text-right font-semibold">{money(l.total)}</td>
                      <td className="px-3 py-3">
                        <Badge className={l.bloqueado ? "bg-rose-100 text-rose-800" : "bg-emerald-100 text-emerald-800"}>
                          {l.bloqueado ? "Bloqueado" : "Liberado"}
                          <ChevronRight aria-hidden="true" className="ml-1 size-3.5" strokeWidth={1.6} />
                        </Badge>
                      </td>
                      <td className="px-3 py-3 text-xs">
                        <div>{textoContato(l.contato ?? undefined)}</div>
                        {retorno && <div className={cx("mt-0.5 font-medium", retorno.includes("atrasado") || retorno.includes("hoje") ? "text-orange-800" : "text-slate-500")}>{retorno}</div>}
                      </td>
                      <td className="px-3 py-3 text-xs">
                        <div className="text-slate-600">{l.historico}</div>
                        {l.emAndamento && (
                          <Link href={`/historico/${l.emAndamento.codigo}`} className="mt-0.5 block font-medium text-ink hover:underline">
                            Em andamento: {l.emAndamento.codigo} ({l.emAndamento.status})
                          </Link>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end gap-2">
                          <BotaoContato
                            clienteId={l.clienteId}
                            clienteNome={l.nome}
                            resumo={`${l.documento} · ${l.historico} · acesso ${l.bloqueado ? "bloqueado" : "liberado"}`}
                            negociarHref={`/nova?cliente=${encodeURIComponent(l.clienteId)}`}
                          />
                          <Link href={`/nova?cliente=${encodeURIComponent(l.clienteId)}`} className={botao("primario", "h-9 px-3 text-xs beam-hover")}>
                            Negociar
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <aside className="flex flex-col gap-4">
        <Card className="p-4">
          <h2 className="text-sm font-semibold text-ink">Retornos de hoje</h2>
          <div className="mt-3 flex flex-col gap-3">
            {retornosHoje.length ? retornosHoje.slice(0, 5).map((l) => (
              <div key={l.clienteId} className="flex items-start gap-3 border-t border-line pt-3 first:border-0 first:pt-0">
                <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-surface-muted text-xs font-semibold text-ink-soft">{iniciais(l.nome)}</span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">{l.nome}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-ink-soft">{textoContato(l.contato ?? undefined)}</p>
                </div>
              </div>
            )) : <p className="text-xs text-ink-faint">Nenhum retorno agendado para hoje.</p>}
          </div>
        </Card>
        <Card className="p-4">
          <h2 className="text-sm font-semibold text-ink">Maiores atrasos</h2>
          <div className="mt-3 flex flex-col gap-3">
            {maioresAtrasos.map((l) => (
              <Link key={l.clienteId} href={`/nova?cliente=${encodeURIComponent(l.clienteId)}`} className="flex items-center justify-between gap-3 border-t border-line pt-3 first:border-0 first:pt-0 hover:text-ink">
                <span className="min-w-0 truncate text-sm text-ink-soft">{l.nome}</span>
                <Badge className={corAtraso(l.maiorAtraso)}>{l.maiorAtraso} dias</Badge>
              </Link>
            ))}
          </div>
        </Card>
      </aside>
      </div>
    </>
  );
}

function Filtro({ nome, rotulo, valor, opcoes }: { nome: string; rotulo: string; valor: string; opcoes: [string, string][] }) {
  return (
    <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-600">
      {rotulo}
      <select name={nome} defaultValue={valor} className={campo}>
        {opcoes.map(([v, r]) => (
          <option key={v} value={v}>
            {r}
          </option>
        ))}
      </select>
    </label>
  );
}
