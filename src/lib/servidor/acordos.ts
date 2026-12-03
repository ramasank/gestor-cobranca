import "server-only";
import { type ClienteIxc, ixc } from "@/lib/ixc";
import type { FaturaCalculada, ResultadoProposta } from "@/lib/regras/calculo";
import { valorAtualizadoParcela } from "@/lib/regras/calculo";
import type { Regras } from "@/lib/regras/config";
import { type Dia, addDias, ano, br, diffDias, hoje } from "@/lib/regras/datas";
import { money, pct } from "@/lib/regras/dinheiro";
import { mudancaAutomatica, statusAposPagamento } from "@/lib/regras/situacao";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "./db";
import type { Usuario } from "./usuario";

type Tx = Prisma.TransactionClient;

export class ErroAcordo extends Error {}

/** Status em que o acordo ainda está "andando" (não deixa abrir outro para o mesmo cliente sem aviso). */
export const EM_ANDAMENTO = ["Aguardando aprovação", "Ativo", "Em atraso"];

/**
 * Aplica as mudanças automáticas do dia (expirar proposta sem entrada,
 * marcar parcela em atraso). Chamado antes de qualquer tela que mostra acordos.
 */
export async function atualizarSituacoes(dia: Dia = hoje()) {
  const acordos = await db.acordo.findMany({
    where: { status: { in: ["Ativo", "Em atraso"] } },
    include: { parcelas: true },
  });
  for (const a of acordos) {
    const m = mudancaAutomatica(a, dia);
    if (!m) continue;
    await db.$transaction(async (tx) => {
      // Só grava se ninguém mudou o acordo no meio tempo (evita evento repetido).
      const r = await tx.acordo.updateMany({
        where: { id: a.id, status: a.status },
        data: { status: m.status, ...(m.atrasoEm ? { atrasoEm: m.atrasoEm } : {}) },
      });
      if (r.count) await tx.evento.create({ data: { acordoId: a.id, acao: m.acao, detalhe: m.detalhe } });
    });
  }
}

/** Acordo do cliente que teve parcela em atraso dentro da janela de histórico. */
export async function quebraRecente(clienteIxcId: string, r: Regras, dia: Dia = hoje()) {
  if (!r.histBloq) return null;
  const lista = await db.acordo.findMany({
    where: { clienteIxcId, atrasoEm: { not: null } },
    orderBy: { atrasoEm: "desc" },
  });
  return lista.find((a) => diffDias(dia, a.atrasoEm!) <= r.histMeses * 30.4) ?? null;
}

export async function historicoCliente(clienteIxcId: string) {
  const lista = await db.acordo.findMany({ where: { clienteIxcId }, orderBy: { id: "desc" } });
  const comAtraso = lista.filter((a) => a.atrasoEm).length;
  const quitados = lista.filter((a) => a.status === "Quitado").length;
  return {
    resumo: lista.length ? `${lista.length} acordo(s) · ${comAtraso} com atraso · ${quitados} quitado(s)` : "Sem acordos anteriores",
    ultimo: lista[0] ? `Último: ${lista[0].codigo} · ${lista[0].status} (${br(lista[0].data)})` : "",
    emAndamento: lista.find((a) => EM_ANDAMENTO.includes(a.status)) ?? null,
  };
}

async function proximoCodigo(tx: Tx, dia: Dia): Promise<string> {
  const prefixo = `NG-${ano(dia)}-`;
  const ultimo = await tx.acordo.findFirst({ where: { codigo: { startsWith: prefixo } }, orderBy: { codigo: "desc" } });
  const seq = ultimo ? Number(ultimo.codigo.slice(prefixo.length)) + 1 : 1;
  return prefixo + String(seq).padStart(4, "0");
}

async function evento(tx: Tx, acordoId: number, usuarioId: number | null, acao: string, detalhe = "") {
  await tx.evento.create({ data: { acordoId, usuarioId, acao, detalhe } });
}

/** Gera no IXC as cobranças (PIX da entrada + boletos) que ainda não foram geradas. */
async function gerarCobrancas(acordoId: number, usuarioId: number) {
  const a = await db.acordo.findUniqueOrThrow({ where: { id: acordoId }, include: { parcelas: { orderBy: { ordem: "asc" } } } });
  const api = ixc();
  let simulado = false;
  try {
    for (const p of a.parcelas.filter((x) => !x.ixcCobrancaId && !x.pagoEm)) {
      const c = await api.gerarCobranca({
        clienteId: a.clienteIxcId,
        valor: p.valor,
        vencimento: p.vencimento,
        forma: p.forma as "PIX" | "Boleto",
        descricao: `Acordo ${a.codigo} · ${p.rotulo}`,
      });
      simulado ||= c.simulado;
      if (c.ixcId) await db.parcela.update({ where: { id: p.id }, data: { ixcCobrancaId: c.ixcId } });
    }
    const pix = a.parcelas.filter((p) => p.forma === "PIX").length;
    const boletos = a.parcelas.length - pix;
    await db.evento.create({
      data: {
        acordoId,
        usuarioId,
        acao: "Gerou cobranças no IXC" + (simulado ? " (simulado)" : ""),
        detalhe: `${pix} PIX` + (boletos ? ` + ${boletos} boleto(s)` : ""),
      },
    });
  } catch (e) {
    await db.evento.create({
      data: { acordoId, acao: "Falha ao gerar cobranças no IXC", detalhe: e instanceof Error ? e.message : String(e) },
    });
  }
}

export interface DadosNovoAcordo {
  cliente: ClienteIxc;
  faturas: FaturaCalculada[];
  proposta: ResultadoProposta;
  motivo: string;
  usuario: Usuario;
  dia: Dia;
}

export async function criarAcordo(d: DadosNovoAcordo): Promise<{ codigo: string; pendente: boolean }> {
  const { cliente, faturas, proposta: p, usuario, dia } = d;
  if (p.erro) throw new ErroAcordo(p.erro);
  const pendente = p.vaiParaAprovacao;
  const contratos = [...new Set(faturas.map((f) => f.contrato ?? "sem contrato"))].join(", ");

  const acordo = await db.$transaction(async (tx) => {
    const codigo = await proximoCodigo(tx, dia);
    const a = await tx.acordo.create({
      data: {
        codigo,
        clienteIxcId: cliente.id,
        clienteNome: cliente.nome,
        clienteDoc: cliente.documento,
        clienteFone: cliente.telefone,
        data: dia,
        tipo: p.tipo,
        status: pendente ? "Aguardando aprovação" : "Ativo",
        totalDebitos: p.total,
        valor: p.valorFinal,
        condicao: p.condicao,
        padrao: p.padrao,
        motivo: d.motivo.trim(),
        itens: `${p.composicao} (${contratos})`,
        validade: p.plano[0].vencimento,
        criadoPorId: usuario.id,
        parcelas: { create: p.plano.map((x) => ({ ...x })) },
        faturas: {
          create: faturas.map((f) => ({
            ixcFaturaId: f.nova ? "" : f.id,
            nova: !!f.nova,
            tipo: f.tipo,
            contrato: f.contrato ?? "",
            descricao: f.descricao,
            vencimento: f.vencimento,
            dias: f.dias,
            original: f.valor,
            juros: f.juros,
            multa: f.multa,
            total: f.total,
          })),
        },
      },
    });

    for (const f of faturas.filter((x) => x.nova)) {
      await evento(tx, a.id, usuario.id, `Incluiu cobrança nova: ${f.tipo}`, `${f.descricao} · ${money(f.valor)} · contrato ${f.contrato ?? "—"}`);
    }

    if (p.tipo === "PERS_ENTRADA" || p.tipo === "PERS_QUITACAO") {
      const quit = p.tipo === "PERS_QUITACAO";
      await evento(
        tx, a.id, usuario.id,
        quit ? "Criou proposta de quitação" : "Criou proposta personalizada",
        `${quit ? "desconto" : "entrada"} ${pct(p.pctPersonalizada)} · motivo: ${d.motivo.trim()}`,
      );
      await evento(tx, a.id, usuario.id, pendente ? "Enviou para aprovação do financeiro" : "Fechou na alçada do atendimento");
    } else if (p.tipo === "PARCELADO") {
      await evento(tx, a.id, usuario.id, "Fechou acordo parcelado", `entrada PIX até ${br(p.plano[0].vencimento)} + ${p.parcelas} boleto(s)`);
    } else {
      await evento(tx, a.id, usuario.id, "Fechou acordo à vista", `PIX até ${br(p.plano[0].vencimento)}`);
    }
    return a;
  });

  if (!pendente) await gerarCobrancas(acordo.id, usuario.id);
  return { codigo: acordo.codigo, pendente };
}

async function carregar(tx: Tx, id: number) {
  const a = await tx.acordo.findUnique({ where: { id }, include: { parcelas: { orderBy: { ordem: "asc" } } } });
  if (!a) throw new ErroAcordo("Acordo não encontrado.");
  return a;
}

export async function registrarPagamento(acordoId: number, parcelaId: number, usuario: Usuario, r: Regras, dia: Dia = hoje()) {
  const res = await db.$transaction(async (tx) => {
    const a = await carregar(tx, acordoId);
    if (a.status !== "Ativo" && a.status !== "Em atraso") throw new ErroAcordo(`Acordo ${a.status.toLowerCase()}: não recebe pagamento.`);
    const p = a.parcelas.find((x) => x.id === parcelaId);
    if (!p) throw new ErroAcordo("Parcela não encontrada.");
    if (p.pagoEm) throw new ErroAcordo("Essa parcela já está paga.");

    const valor = valorAtualizadoParcela(p, dia, r);
    await tx.parcela.update({ where: { id: p.id }, data: { pagoEm: dia, pagoValor: valor } });
    await evento(
      tx, a.id, usuario.id, "Registrou pagamento",
      `${p.rotulo} ${money(valor)}` + (valor !== p.valor ? " (com juros e multa de atraso)" : ""),
    );

    const parcelas = a.parcelas.map((x) => (x.id === p.id ? { ...x, pagoEm: dia } : x));
    const s = statusAposPagamento(a.status, parcelas, dia);
    if (s.status !== a.status) await tx.acordo.update({ where: { id: a.id }, data: { status: s.status } });
    for (const e of s.eventos) await evento(tx, a.id, null, e.acao, e.detalhe);
    return { entrada: p.entrada, clienteIxcId: a.clienteIxcId };
  });

  // Entrada paga: libera o acesso se o cliente estiver bloqueado.
  if (res.entrada) {
    const cliente = await ixc().clientePorId(res.clienteIxcId).catch(() => null);
    if (cliente?.bloqueado) {
      if (r.libAuto) {
        try {
          const l = await ixc().liberarAcesso(cliente.id);
          await db.evento.create({ data: { acordoId, acao: "Liberou o acesso no IXC" + (l.simulado ? " (simulado)" : ""), detalhe: "entrada paga" } });
        } catch (e) {
          await db.evento.create({ data: { acordoId, acao: "Falha ao liberar o acesso no IXC", detalhe: e instanceof Error ? e.message : String(e) } });
        }
      } else {
        await db.$transaction([
          db.acordo.update({ where: { id: acordoId }, data: { liberacaoPendente: true } }),
          db.evento.create({ data: { acordoId, acao: "Pediu liberação manual do acesso", detalhe: "entrada paga, liberação automática desligada" } }),
        ]);
      }
    }
  }
}

/** Atendimento liberou o acesso do cliente no IXC à mão (aviso de liberação pendente). */
export async function marcarLiberado(acordoId: number, usuario: Usuario) {
  await db.$transaction(async (tx) => {
    const r = await tx.acordo.updateMany({ where: { id: acordoId, liberacaoPendente: true }, data: { liberacaoPendente: false } });
    if (!r.count) throw new ErroAcordo("Essa liberação já foi registrada.");
    await evento(tx, acordoId, usuario.id, "Liberou o acesso no IXC manualmente");
  });
}

export async function aprovar(acordoId: number, obs: string, usuario: Usuario, r: Regras, dia: Dia = hoje()) {
  const validade = addDias(dia, r.validade);
  await db.$transaction(async (tx) => {
    const a = await carregar(tx, acordoId);
    if (a.status !== "Aguardando aprovação") throw new ErroAcordo("Essa proposta não está aguardando aprovação.");
    const ent = a.parcelas.find((p) => p.entrada);
    if (ent) await tx.parcela.update({ where: { id: ent.id }, data: { vencimento: validade } });
    await tx.acordo.update({ where: { id: a.id }, data: { status: "Ativo", validade } });
    await evento(tx, a.id, usuario.id, "Aprovou a proposta", (obs.trim() ? obs.trim() + " · " : "") + `entrada vence ${br(validade)}`);
  });
  await gerarCobrancas(acordoId, usuario.id);
}

export async function recusar(acordoId: number, obs: string, usuario: Usuario) {
  if (!obs.trim()) throw new ErroAcordo("Escreva o motivo da recusa.");
  await db.$transaction(async (tx) => {
    const a = await carregar(tx, acordoId);
    if (a.status !== "Aguardando aprovação") throw new ErroAcordo("Essa proposta não está aguardando aprovação.");
    await tx.acordo.update({ where: { id: a.id }, data: { status: "Recusado" } });
    await evento(tx, a.id, usuario.id, "Recusou a proposta", obs.trim());
  });
}

export async function cancelar(acordoId: number, motivo: string, usuario: Usuario) {
  if (!motivo.trim()) throw new ErroAcordo("Escreva o motivo do cancelamento.");
  await db.$transaction(async (tx) => {
    const a = await carregar(tx, acordoId);
    if (!EM_ANDAMENTO.includes(a.status)) throw new ErroAcordo(`Acordo ${a.status.toLowerCase()} não pode ser cancelado.`);
    await tx.acordo.update({ where: { id: a.id }, data: { status: "Cancelado" } });
    await evento(tx, a.id, usuario.id, "Cancelou o acordo", motivo.trim());
  });
}

export async function listarAcordos(filtro: { busca?: string; status?: string }) {
  await atualizarSituacoes();
  const busca = filtro.busca?.trim();
  return db.acordo.findMany({
    where: {
      ...(filtro.status && filtro.status !== "Todos" ? { status: filtro.status } : {}),
      ...(busca
        ? { OR: [{ clienteNome: { contains: busca } }, { codigo: { contains: busca.toUpperCase() } }, { clienteDoc: { contains: busca } }] }
        : {}),
    },
    orderBy: { id: "desc" },
    take: 300,
  });
}

export async function detalheAcordo(codigo: string) {
  await atualizarSituacoes();
  return db.acordo.findUnique({
    where: { codigo },
    include: {
      parcelas: { orderBy: { ordem: "asc" } },
      faturas: { orderBy: { vencimento: "asc" } },
      eventos: { orderBy: { id: "asc" }, include: { usuario: { select: { nome: true } } } },
      criadoPor: { select: { nome: true } },
    },
  });
}

export async function pendentesDeAprovacao() {
  await atualizarSituacoes();
  return db.acordo.findMany({
    where: { status: "Aguardando aprovação" },
    orderBy: { id: "asc" },
    include: { criadoPor: { select: { nome: true } }, parcelas: { orderBy: { ordem: "asc" } } },
  });
}

export async function contarPendentes() {
  return db.acordo.count({ where: { status: "Aguardando aprovação" } });
}
