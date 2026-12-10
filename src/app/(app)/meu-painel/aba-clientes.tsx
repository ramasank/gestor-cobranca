import Link from "next/link";
import { botao, Campo, campo, Card, iniciais, Vazio } from "@/components/ui";
import { br } from "@/lib/regras/datas";
import { money } from "@/lib/regras/dinheiro";
import type { LinhaCliente, Mes } from "@/lib/servidor/meu-painel";
import { SituacaoBadge } from "./situacao-badge";

const POR_PAGINA = 8;

const FILTROS = [
  { chave: "todos", rotulo: "Todos" },
  { chave: "pagou", rotulo: "Pagou" },
  { chave: "a_pagar", rotulo: "A pagar" },
  { chave: "atrasado", rotulo: "Atrasado" },
  { chave: "em_andamento", rotulo: "Em andamento" },
] as const;

type Filtro = (typeof FILTROS)[number]["chave"];

interface Props {
  linhas: LinhaCliente[];
  mes: Mes;
  busca: string;
  filtro: string;
  pagina: string | undefined;
}

export function AbaClientes({ linhas, mes, busca, filtro: filtroBruto, pagina: paginaBruta }: Props) {
  const filtro: Filtro = FILTROS.find((f) => f.chave === filtroBruto)?.chave ?? "todos";
  const termo = busca.trim().toLowerCase();

  const filtradas = linhas.filter(
    (l) =>
      (filtro === "todos" || l.situacao === filtro) &&
      (!termo || `${l.clienteNome} ${l.clienteDoc} ${l.codigo}`.toLowerCase().includes(termo)),
  );
  const paginas = Math.max(1, Math.ceil(filtradas.length / POR_PAGINA));
  const pagina = Math.min(Math.max(1, Number(paginaBruta) || 1), paginas);
  const fatia = filtradas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);

  const linkPagina = (p: number) =>
    `/meu-painel?${new URLSearchParams({ mes, aba: "clientes", q: busca, situacao: filtro, pagina: String(p) }).toString()}`;

  return (
    <Card>
      <form method="get" role="search" className="flex flex-wrap items-end gap-3 border-b border-line p-5">
        <input type="hidden" name="mes" value={mes} />
        <input type="hidden" name="aba" value="clientes" />
        <div className="min-w-56 flex-1">
          <Campo rotulo="Buscar cliente">
            <input
              name="q"
              type="search"
              defaultValue={busca}
              placeholder="Nome, documento ou código"
              className={campo}
            />
          </Campo>
        </div>
        <div className="w-full sm:w-56">
          <Campo rotulo="Situação">
            <select name="situacao" defaultValue={filtro} className={campo}>
              {FILTROS.map((f) => (
                <option key={f.chave} value={f.chave}>
                  {f.rotulo}
                </option>
              ))}
            </select>
          </Campo>
        </div>
        <button type="submit" className={botao("secundario")}>
          Filtrar
        </button>
      </form>

      {fatia.length === 0 ? (
        <Vazio>
          {linhas.length === 0
            ? "Você ainda não atendeu clientes neste mês."
            : "Nenhum cliente encontrado com esses filtros."}
        </Vazio>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <caption className="sr-only">Clientes atendidos por você no mês selecionado</caption>
            <thead className="border-b border-line text-xs uppercase tracking-wide text-ink-faint">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">Cliente</th>
                <th scope="col" className="px-5 py-3 font-semibold">Contrato</th>
                <th scope="col" className="px-5 py-3 font-semibold">Valor</th>
                <th scope="col" className="px-5 py-3 font-semibold">Próxima parcela</th>
                <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                <th scope="col" className="px-5 py-3">
                  <span className="sr-only">Ações</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {fatia.map((l) => (
                <tr key={l.codigo} className="hover:bg-surface-muted/60">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="grid size-9 shrink-0 place-items-center rounded-full bg-blue-100 text-xs font-bold text-blue-800 dark:bg-blue-950 dark:text-blue-300"
                      >
                        {iniciais(l.clienteNome)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-ink">{l.clienteNome}</p>
                        <p className="text-xs text-ink-faint">{l.clienteDoc}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-ink-soft">{l.contratos}</td>
                  <td className="px-5 py-3 font-semibold text-ink tabular-nums">{money(l.valor)}</td>
                  <td className="px-5 py-3 text-ink-soft tabular-nums">
                    {l.proxima ? `${br(l.proxima.vencimento)} · ${money(l.proxima.valor)}` : "—"}
                  </td>
                  <td className="px-5 py-3">
                    <SituacaoBadge situacao={l.situacao} status={l.status} />
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link href={`/historico/${l.codigo}`} className={botao("secundario", "h-9 px-3")}>
                      Ver<span className="sr-only"> {l.clienteNome}</span>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {filtradas.length > 0 && (
        <nav aria-label="Paginação" className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 text-sm">
          <span className="text-ink-soft">
            Página {pagina} de {paginas}
          </span>
          <div className="flex gap-2">
            {pagina > 1 ? (
              <Link href={linkPagina(pagina - 1)} className={botao("secundario", "h-9 px-3")}>
                Anterior
              </Link>
            ) : (
              <span className={botao("secundario", "h-9 px-3 opacity-50")} aria-disabled="true">
                Anterior
              </span>
            )}
            {pagina < paginas ? (
              <Link href={linkPagina(pagina + 1)} className={botao("secundario", "h-9 px-3")}>
                Próxima
              </Link>
            ) : (
              <span className={botao("secundario", "h-9 px-3 opacity-50")} aria-disabled="true">
                Próxima
              </span>
            )}
          </div>
        </nav>
      )}
    </Card>
  );
}
