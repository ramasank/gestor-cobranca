import "server-only";
import { type Dia, diffDias, fimDoMes, hoje } from "@/lib/regras/datas";
import { r2 } from "@/lib/regras/dinheiro";
import { atualizarSituacoes } from "./acordos";
import { db } from "./db";

/** Mês no formato AAAA-MM. */
export type Mes = string;

/** Situação de um acordo para o atendente, vista na tabela "Meus clientes". */
export type Situacao = "pagou" | "a_pagar" | "em_andamento" | "atrasado" | "pendente";

/** Fatias da rosca: "A vencer" junta acordos ativos (a pagar e em andamento). */
export type ChaveFatia = "pagou" | "a_vencer" | "atrasado" | "pendente";

export type ChaveKpi = "feitos" | "emAndamento" | "pagos" | "pendentes";

export interface KpiPainel {
  chave: ChaveKpi;
  rotulo: string;
  valor: number;
  anterior: number;
}

export interface LinhaCliente {
  codigo: string;
  clienteIxcId: string;
  clienteNome: string;
  clienteDoc: string;
  contratos: string;
  valor: number;
  status: string;
  situacao: Situacao | null;
  proxima: { vencimento: Dia; valor: number } | null;
}

export interface AprovacaoPainel {
  codigo: string;
  clienteNome: string;
  clienteDoc: string;
  contratos: string;
  valor: number;
  desconto: number;
  data: Dia;
}

const NOMES_MES = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];
const ATIVOS = ["Ativo", "Em atraso"];
/** Parcela em aberto que vence em até este número de dias entra em "A pagar". */
const DIAS_PARA_PAGAR = 7;

export function mesAtual(d: Dia = hoje()): Mes {
  return d.slice(0, 7);
}

/** Lê o mês da URL; valor inválido volta para o padrão. */
export function mesDaUrl(valor: string | undefined, padrao: Mes): Mes {
  return valor && /^\d{4}-(0[1-9]|1[0-2])$/.test(valor) ? valor : padrao;
}

export function rotuloMes(m: Mes): string {
  const [ano, mes] = m.split("-");
  const nome = NOMES_MES[Number(mes) - 1];
  return `${nome[0].toUpperCase()}${nome.slice(1)} de ${ano}`;
}

export function deslocarMes(m: Mes, n: number): Mes {
  const [ano, mes] = m.split("-").map(Number);
  const d = new Date(Date.UTC(ano, mes - 1 + n, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

function limitesDoMes(m: Mes) {
  const [ano, mes] = m.split("-").map(Number);
  return { ini: `${m}-01`, fim: fimDoMes(ano, mes - 1) };
}

/** Semanas do mês: dias 1–7, 8–14, 15–21 e 22 até o fim. */
function semanasDoMes(m: Mes) {
  const ultimo = Number(limitesDoMes(m).fim.slice(8, 10));
  const dia = (n: number) => `${m}-${String(n).padStart(2, "0")}`;
  return [
    [1, 7],
    [8, 14],
    [15, 21],
    [22, ultimo],
  ].map(([a, b], i) => ({ rotulo: `Sem. ${i + 1}`, ini: dia(a), fim: dia(b) }));
}

interface AcordoComParcelas {
  status: string;
  parcelas: { vencimento: Dia; pagoEm: string | null }[];
}

function situacaoDo(a: AcordoComParcelas, dia: Dia): Situacao | null {
  switch (a.status) {
    case "Quitado":
      return "pagou";
    case "Em atraso":
      return "atrasado";
    case "Aguardando aprovação":
      return "pendente";
    case "Ativo": {
      const proxima = a.parcelas.find((p) => !p.pagoEm);
      return proxima && diffDias(proxima.vencimento, dia) <= DIAS_PARA_PAGAR ? "a_pagar" : "em_andamento";
    }
    default:
      return null;
  }
}

const CHAVE_FATIA: Partial<Record<Situacao, ChaveFatia>> = {
  pagou: "pagou",
  a_pagar: "a_vencer",
  em_andamento: "a_vencer",
  atrasado: "atrasado",
  pendente: "pendente",
};

function contratosDe(a: { faturas: { contrato: string }[] }): string {
  return [...new Set(a.faturas.map((f) => f.contrato).filter(Boolean))].join(", ") || "—";
}

/**
 * Painel pessoal do atendente: só os acordos criados por ele (criadoPorId).
 * Os números de cada mês valem para os acordos feitos naquele mês.
 */
export async function painelDoAtendente(usuarioId: number, m: Mes) {
  const dia = hoje();
  await atualizarSituacoes(dia);
  const { ini, fim } = limitesDoMes(m);
  const anterior = limitesDoMes(deslocarMes(m, -1));

  const [doMes, doAnterior, parcelasPagas, eventos] = await Promise.all([
    db.acordo.findMany({
      where: { criadoPorId: usuarioId, data: { gte: ini, lte: fim } },
      include: { parcelas: { orderBy: { ordem: "asc" } }, faturas: { select: { contrato: true } } },
      orderBy: { id: "desc" },
    }),
    db.acordo.findMany({
      where: { criadoPorId: usuarioId, data: { gte: anterior.ini, lte: anterior.fim } },
      select: { status: true },
    }),
    db.parcela.findMany({
      where: { pagoEm: { gte: ini, lte: fim }, acordo: { criadoPorId: usuarioId } },
      select: { pagoEm: true },
    }),
    db.evento.findMany({
      where: { usuarioId, quando: { gte: new Date(`${ini}T00:00:00`), lte: new Date(`${fim}T23:59:59`) } },
      orderBy: { id: "desc" },
      take: 5,
      include: { acordo: { select: { codigo: true, clienteNome: true } } },
    }),
  ]);

  const contar = (lista: { status: string }[]) => ({
    feitos: lista.length,
    emAndamento: lista.filter((a) => ATIVOS.includes(a.status)).length,
    pagos: lista.filter((a) => a.status === "Quitado").length,
    pendentes: lista.filter((a) => a.status === "Aguardando aprovação").length,
  });
  const atual = contar(doMes);
  const antes = contar(doAnterior);
  const kpis: KpiPainel[] = [
    { chave: "feitos", rotulo: "Acordos feitos no mês", valor: atual.feitos, anterior: antes.feitos },
    { chave: "emAndamento", rotulo: "Em andamento", valor: atual.emAndamento, anterior: antes.emAndamento },
    { chave: "pagos", rotulo: "Pagos", valor: atual.pagos, anterior: antes.pagos },
    { chave: "pendentes", rotulo: "Pendentes de aprovação", valor: atual.pendentes, anterior: antes.pendentes },
  ];

  const semanas = semanasDoMes(m).map((s) => ({
    rotulo: s.rotulo,
    feitos: doMes.filter((a) => a.data >= s.ini && a.data <= s.fim).length,
    pagos: parcelasPagas.filter((p) => !!p.pagoEm && p.pagoEm >= s.ini && p.pagoEm <= s.fim).length,
  }));

  const fatias: ChaveFatia[] = ["pagou", "a_vencer", "atrasado", "pendente"];
  const situacoes = fatias.map((chave) => {
    const lista = doMes.filter((a) => {
      const s = situacaoDo(a, dia);
      return s !== null && CHAVE_FATIA[s] === chave;
    });
    return { chave, valor: r2(lista.reduce((t, a) => t + a.valor, 0)), qtd: lista.length };
  });

  // Um cliente aparece uma vez, com o acordo mais recente do mês.
  const vistos = new Set<string>();
  const clientes: LinhaCliente[] = [];
  for (const a of doMes) {
    if (vistos.has(a.clienteIxcId)) continue;
    vistos.add(a.clienteIxcId);
    const proxima = a.parcelas.find((p) => !p.pagoEm);
    clientes.push({
      codigo: a.codigo,
      clienteIxcId: a.clienteIxcId,
      clienteNome: a.clienteNome,
      clienteDoc: a.clienteDoc,
      contratos: contratosDe(a),
      valor: a.valor,
      status: a.status,
      situacao: situacaoDo(a, dia),
      proxima: proxima ? { vencimento: proxima.vencimento, valor: proxima.valor } : null,
    });
  }

  const aprovacoes: AprovacaoPainel[] = doMes
    .filter((a) => a.status === "Aguardando aprovação")
    .map((a) => ({
      codigo: a.codigo,
      clienteNome: a.clienteNome,
      clienteDoc: a.clienteDoc,
      contratos: contratosDe(a),
      valor: a.valor,
      desconto: r2(a.totalDebitos - a.valor),
      data: a.data,
    }));

  return {
    total: doMes.length,
    kpis,
    semanas,
    situacoes,
    clientes,
    aprovacoes,
    eventos: eventos.map((e) => ({
      id: e.id,
      quando: e.quando,
      acao: e.acao,
      detalhe: e.detalhe,
      codigo: e.acordo?.codigo ?? null,
      clienteNome: e.acordo?.clienteNome ?? null,
    })),
  };
}

export type PainelDoAtendente = Awaited<ReturnType<typeof painelDoAtendente>>;
