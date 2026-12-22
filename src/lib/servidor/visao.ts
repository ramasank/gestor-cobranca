import "server-only";
/**
 * Consultas de leitura das telas de acompanhamento: Avisos, Inadimplentes,
 * Registro, Relatórios e Painel do financeiro.
 */
import { ixc } from "@/lib/ixc";
import { type FaturaCalculada, calcularFaturas, somar, somenteCobrar, valorAtualizadoParcela } from "@/lib/regras/calculo";
import type { Regras } from "@/lib/regras/config";
import { type Dia, ano, br, diffDias, mes } from "@/lib/regras/datas";
import { money, r2, soDigitos } from "@/lib/regras/dinheiro";
import { STATUS, TIPOS_DEBITO, type TipoDebito, composicao } from "@/lib/regras/status";
import { EM_ANDAMENTO, atualizarSituacoes } from "./acordos";
import { type UltimoContato, ultimosContatos } from "./contatos";
import { db } from "./db";

// ---------------------------------------------------------------------------
// Avisos

export interface ItemParcela {
  acordoId: number;
  clienteIxcId: string;
  codigo: string;
  clienteNome: string;
  clienteFone: string;
  condicao: string;
  parcelaId: number;
  rotulo: string;
  forma: string;
  entrada: boolean;
  vencimento: Dia;
  valor: number;
  /** >0 atrasada, 0 hoje, <0 dias até vencer */
  atraso: number;
  atualizado: number;
  lembrete: string;
}

function lembrete(p: { clienteNome: string; codigo: string; entrada: boolean; rotulo: string; valor: number; vencimento: Dia; forma: string; atraso: number }, valorTxt: string) {
  return (
    `Olá, ${p.clienteNome.split(" ")[0]}! Lembrete do seu acordo ${p.codigo} com a Tri Telecom: ` +
    (p.entrada ? "o pagamento" : `a parcela ${p.rotulo}`) +
    ` de ${valorTxt} ${p.atraso > 0 ? "venceu em" : "vence em"} ${br(p.vencimento)}, no ${p.forma}.`
  );
}

export async function avisos(regras: Regras, dia: Dia) {
  await atualizarSituacoes(dia);
  const [acordos, liberacoes, contatos] = await Promise.all([
    db.acordo.findMany({
      where: { status: { in: ["Ativo", "Em atraso"] } },
      include: { parcelas: { where: { pagoEm: null }, orderBy: { ordem: "asc" } } },
    }),
    db.acordo.findMany({ where: { liberacaoPendente: true }, orderBy: { id: "asc" } }),
    ultimosContatos(),
  ]);

  const atrasadas: ItemParcela[] = [];
  const hoje: ItemParcela[] = [];
  const proximos: ItemParcela[] = [];
  for (const a of acordos) {
    for (const p of a.parcelas) {
      const atraso = diffDias(dia, p.vencimento);
      if (atraso < -7) continue;
      const base = { clienteNome: a.clienteNome, codigo: a.codigo, entrada: p.entrada, rotulo: p.rotulo, valor: p.valor, vencimento: p.vencimento, forma: p.forma, atraso };
      const item: ItemParcela = {
        ...base,
        acordoId: a.id,
        clienteIxcId: a.clienteIxcId,
        clienteFone: a.clienteFone,
        condicao: a.condicao,
        parcelaId: p.id,
        atualizado: valorAtualizadoParcela(p, dia, regras),
        lembrete: lembrete(base, money(p.valor)),
      };
      (atraso > 0 ? atrasadas : atraso === 0 ? hoje : proximos).push(item);
    }
  }
  const porVenc = (x: ItemParcela, y: ItemParcela) => diffDias(x.vencimento, y.vencimento);
  atrasadas.sort(porVenc);
  hoje.sort(porVenc);
  proximos.sort(porVenc);

  // Retornos: o último contato do cliente marcou retorno para hoje ou antes.
  const retornos = [...contatos.values()]
    .filter((c) => c.retornoEm && c.retornoEm <= dia)
    .map((c) => ({ ...c, atraso: diffDias(dia, c.retornoEm!) }))
    .sort((x, y) => y.atraso - x.atraso);

  return { atrasadas, hoje, proximos, liberacoes, retornos };
}

/** Número que aparece no menu: o que precisa de ação hoje. */
export async function contarAvisos(dia: Dia): Promise<number> {
  const [parcelas, libs, contatos] = await Promise.all([
    db.parcela.count({ where: { pagoEm: null, vencimento: { lte: dia }, acordo: { status: { in: ["Ativo", "Em atraso"] } } } }),
    db.acordo.count({ where: { liberacaoPendente: true } }),
    ultimosContatos(),
  ]);
  let retornos = 0;
  for (const c of contatos.values()) if (c.retornoEm && c.retornoEm <= dia) retornos++;
  return parcelas + libs + retornos;
}

// ---------------------------------------------------------------------------
// Inadimplentes

export interface LinhaFila {
  clienteId: string;
  nome: string;
  documento: string;
  telefone: string;
  pj: boolean;
  contratos: number;
  composicao: string;
  maiorAtraso: number;
  total: number;
  bloqueado: boolean;
  contato: UltimoContato | null;
  historico: string;
  emAndamento: { codigo: string; status: string } | null;
  soCobrar: boolean;
}

async function resumoAcordosPorCliente() {
  const lista = await db.acordo.findMany({ select: { clienteIxcId: true, codigo: true, status: true, atrasoEm: true }, orderBy: { id: "desc" } });
  const m = new Map<string, { total: number; comAtraso: number; quitados: number; emAndamento: { codigo: string; status: string } | null }>();
  for (const a of lista) {
    const r = m.get(a.clienteIxcId) ?? { total: 0, comAtraso: 0, quitados: 0, emAndamento: null };
    r.total++;
    if (a.atrasoEm) r.comAtraso++;
    if (a.status === "Quitado") r.quitados++;
    if (!r.emAndamento && EM_ANDAMENTO.includes(a.status)) r.emAndamento = { codigo: a.codigo, status: a.status };
    m.set(a.clienteIxcId, r);
  }
  return m;
}

export async function filaInadimplentes(regras: Regras, dia: Dia): Promise<LinhaFila[]> {
  await atualizarSituacoes(dia);
  const [devedores, contatos, acordos] = await Promise.all([ixc().listarDevedores(dia), ultimosContatos(), resumoAcordosPorCliente()]);
  return devedores.map(({ cliente, faturas }) => {
    const calc = calcularFaturas(faturas, dia, regras);
    const h = acordos.get(cliente.id);
    return {
      clienteId: cliente.id,
      nome: cliente.nome,
      documento: cliente.documento,
      telefone: cliente.telefone,
      pj: soDigitos(cliente.documento).length === 14,
      contratos: cliente.contratos.length,
      composicao: composicao(calc),
      maiorAtraso: Math.max(0, ...calc.map((f) => f.dias)),
      total: somar(calc, "total"),
      bloqueado: cliente.bloqueado,
      contato: contatos.get(cliente.id) ?? null,
      historico: h ? `${h.total} acordo(s) · ${h.comAtraso} com atraso · ${h.quitados} quitado(s)` : "Sem acordos anteriores",
      emAndamento: h?.emAndamento ?? null,
      soCobrar: somenteCobrar(calc, regras),
    };
  });
}

// ---------------------------------------------------------------------------
// Registro geral

export interface LinhaRegistro {
  chave: string;
  quando: Date;
  quem: string;
  referencia: string;
  link: string | null;
  acao: string;
  detalhe: string;
}

export async function registroGeral(busca: string): Promise<LinhaRegistro[]> {
  const [eventos, contatos] = await Promise.all([
    db.evento.findMany({
      orderBy: { id: "desc" },
      take: 1000,
      include: { usuario: { select: { nome: true } }, acordo: { select: { codigo: true, clienteNome: true } } },
    }),
    db.contato.findMany({ orderBy: { id: "desc" }, take: 500, include: { usuario: { select: { nome: true } } } }),
  ]);
  const linhas: LinhaRegistro[] = [
    ...eventos.map((e) => ({
      chave: "e" + e.id,
      quando: e.quando,
      quem: e.usuario?.nome ?? "Sistema",
      referencia: e.acordo ? `${e.acordo.codigo} · ${e.acordo.clienteNome}` : e.referencia || "—",
      link: e.acordo ? `/historico/${e.acordo.codigo}` : null,
      acao: e.acao,
      detalhe: e.detalhe,
    })),
    ...contatos.map((c) => ({
      chave: "c" + c.id,
      quando: c.quando,
      quem: c.usuario.nome,
      referencia: `Cliente · ${c.clienteNome}`,
      link: null,
      acao: `Registrou contato (${c.canal}): ${c.resultado}`,
      detalhe: c.nota + (c.retornoEm ? ` · retornar em ${br(c.retornoEm)}` : ""),
    })),
  ];
  const q = busca.trim().toLowerCase();
  return linhas
    .filter((l) => !q || `${l.quem} ${l.referencia} ${l.acao} ${l.detalhe}`.toLowerCase().includes(q))
    .sort((a, b) => b.quando.getTime() - a.quando.getTime())
    .slice(0, 500);
}

// ---------------------------------------------------------------------------
// Relatórios e painel

const VALIDOS = ["Ativo", "Em atraso", "Quitado"];
const ehPersonalizada = (tipo: string) => tipo === "PERS_ENTRADA" || tipo === "PERS_QUITACAO";

/** Desconto efetivamente dado: à vista e quitações ativas ou quitadas. */
function descontoDado(a: { tipo: string; status: string; totalDebitos: number; valor: number }) {
  return (a.tipo === "A_VISTA" || a.tipo === "PERS_QUITACAO") && (a.status === "Ativo" || a.status === "Quitado") ? r2(a.totalDebitos - a.valor) : 0;
}

export async function relatorios(regras: Regras, dia: Dia) {
  await atualizarSituacoes(dia);
  const acordos = await db.acordo.findMany({ include: { parcelas: true, criadoPor: { select: { nome: true } } } });

  const porStatus = STATUS.map((s) => {
    const l = acordos.filter((a) => a.status === s);
    return { status: s, qtd: l.length, valor: r2(l.reduce((t, a) => t + a.valor, 0)) };
  });
  const recebido = r2(acordos.reduce((t, a) => t + a.parcelas.reduce((x, p) => x + (p.pagoEm ? (p.pagoValor ?? p.valor) : 0), 0), 0));
  const validos = acordos.filter((a) => VALIDOS.includes(a.status));
  const comAtraso = validos.filter((a) => a.atrasoEm).length;

  const qtd = (s: string) => porStatus.find((x) => x.status === s)!;
  const kpis = {
    registrados: acordos.length,
    ativos: qtd("Ativo").qtd,
    aguardando: qtd("Aguardando aprovação").qtd,
    expirados: qtd("Expirada").qtd,
    negociado: r2(qtd("Ativo").valor + qtd("Em atraso").valor + qtd("Quitado").valor),
    recebido,
    cumprimento: validos.length ? ((validos.length - comAtraso) / validos.length) * 100 : 0,
  };

  // Faturas em aberto por faixa de atraso e dívida por tipo: clientes sem acordo em andamento.
  const emAndamento = new Set(acordos.filter((a) => EM_ANDAMENTO.includes(a.status)).map((a) => a.clienteIxcId));
  let devedores: { faturas: FaturaCalculada[] }[] = [];
  let erroIxc = "";
  try {
    devedores = (await ixc().listarDevedores(dia))
      .filter((d) => !emAndamento.has(d.cliente.id))
      .map((d) => ({ faturas: calcularFaturas(d.faturas, dia, regras) }));
  } catch (e) {
    erroIxc = e instanceof Error ? e.message : String(e);
  }
  const faixas = (
    [
      ["1–30 dias", 1, 30],
      ["31–60 dias", 31, 60],
      ["61–90 dias", 61, 90],
      ["90+ dias", 91, Infinity],
    ] as const
  ).map(([rotulo, de, ate]) => {
    const fs = devedores.flatMap((d) => d.faturas).filter((f) => f.dias >= de && f.dias <= ate);
    return { rotulo, qtd: fs.length, valor: somar(fs, "total") };
  });
  const dividaTipo = TIPOS_DEBITO.map((t: TipoDebito) => ({
    tipo: t,
    valor: somar(
      devedores.flatMap((d) => d.faturas).filter((f) => f.tipo === t),
      "total",
    ),
  })).filter((x) => x.valor > 0);

  const taxa = (l: typeof acordos) => {
    const v = l.filter((a) => VALIDOS.includes(a.status));
    return { qtd: v.length, pctAtraso: v.length ? (v.filter((a) => a.atrasoEm).length / v.length) * 100 : 0 };
  };
  const pessoas = new Map<string, { qtd: number; valor: number; desconto: number }>();
  for (const a of validos) {
    const p = pessoas.get(a.criadoPor.nome) ?? { qtd: 0, valor: 0, desconto: 0 };
    p.qtd++;
    p.valor = r2(p.valor + a.valor);
    p.desconto = r2(p.desconto + descontoDado(a));
    pessoas.set(a.criadoPor.nome, p);
  }

  return {
    kpis,
    porStatus,
    faixas,
    erroIxc,
    padrao: taxa(acordos.filter((a) => !ehPersonalizada(a.tipo))),
    personalizada: taxa(acordos.filter((a) => ehPersonalizada(a.tipo))),
    descontoTotal: r2(acordos.reduce((t, a) => t + descontoDado(a), 0)),
    porPessoa: [...pessoas.entries()].map(([nome, v]) => ({ nome, ...v })),
    dividaTipo,
    entPct: regras.entPct,
  };
}

/** Acordos fechados (entraram em vigor): não conta proposta pendente, expirada, recusada nem cancelada. */
const FECHADOS = ["Ativo", "Em atraso", "Quitado"];

/**
 * Resultado das negociações fechadas no mês `m` (AAAA-MM), para o financeiro.
 * Divide o valor negociado pelas parcelas: o que já foi pago, o que venceu sem
 * pagamento e o que ainda vai vencer. As três partes somam o total negociado.
 */
export async function resultadoDoMes(m: string, dia: Dia) {
  await atualizarSituacoes(dia);
  const acordos = await db.acordo.findMany({
    where: { data: { startsWith: m }, status: { in: FECHADOS } },
    select: { valor: true, parcelas: { select: { valor: true, vencimento: true, pagoEm: true } } },
  });

  let recebido = 0;
  let emAtraso = 0;
  let aReceber = 0;
  let acordosComAtraso = 0;
  for (const a of acordos) {
    let atrasou = false;
    for (const p of a.parcelas) {
      if (p.pagoEm) recebido += p.valor;
      else if (p.vencimento < dia) {
        emAtraso += p.valor;
        atrasou = true;
      } else aReceber += p.valor;
    }
    if (atrasou) acordosComAtraso++;
  }

  return {
    acordos: acordos.length,
    negociado: r2(acordos.reduce((t, a) => t + a.valor, 0)),
    recebido: r2(recebido),
    emAtraso: r2(emAtraso),
    acordosComAtraso,
    aReceber: r2(aReceber),
  };
}

export async function painelFinanceiro(dia: Dia) {
  await atualizarSituacoes(dia);
  const [pendentes, emAtraso, expiradas, doMes, decisoes, regras] = await Promise.all([
    db.acordo.findMany({ where: { status: "Aguardando aprovação" }, orderBy: { id: "asc" } }),
    db.acordo.findMany({ where: { status: "Em atraso" }, orderBy: { atrasoEm: "asc" } }),
    db.acordo.count({ where: { status: "Expirada" } }),
    db.acordo.findMany({ where: { data: { startsWith: `${ano(dia)}-${String(mes(dia) + 1).padStart(2, "0")}` } } }),
    db.evento.findMany({
      where: { OR: [{ acao: { startsWith: "Aprovou" } }, { acao: { startsWith: "Recusou" } }] },
      orderBy: { id: "desc" },
      take: 5,
      include: { usuario: { select: { nome: true } }, acordo: { select: { codigo: true, clienteNome: true } } },
    }),
    db.evento.findMany({ where: { referencia: "Configurações" }, orderBy: { id: "desc" }, take: 5, include: { usuario: { select: { nome: true } } } }),
  ]);
  return {
    pendentes,
    emAtraso,
    expiradas,
    descontoMes: r2(doMes.reduce((t, a) => t + descontoDado(a), 0)),
    valorEmAtraso: r2(emAtraso.reduce((t, a) => t + a.valor, 0)),
    decisoes,
    regras,
  };
}
