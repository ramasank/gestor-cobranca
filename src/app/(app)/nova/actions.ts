"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { IxcErro, ixc } from "@/lib/ixc";
import {
  type ContratoFidelidade,
  type Fatura,
  type FaturaCalculada,
  calcularFaturas,
  cobrancaEquipamento,
  cobrancaMultaFidelidade,
  simularProposta,
  somenteCobrar,
} from "@/lib/regras/calculo";
import type { Regras } from "@/lib/regras/config";
import { type Dia, hoje } from "@/lib/regras/datas";
import { soDigitos } from "@/lib/regras/dinheiro";
import { ErroAcordo, criarAcordo, historicoCliente, quebraRecente } from "@/lib/servidor/acordos";
import { obterRegras } from "@/lib/servidor/regras";
import { usuarioAtual } from "@/lib/servidor/usuario";

export interface ClienteCarregado {
  cliente: {
    id: string;
    nome: string;
    documento: string;
    telefone: string;
    bloqueado: boolean;
    contratos: { numero: string; plano: string; local: string; ativacao: string; fidelidadeMeses: number; mensalidade: number }[];
  };
  faturas: FaturaCalculada[];
  regras: Regras;
  hoje: Dia;
  historico: { resumo: string; ultimo: string; emAndamento: { codigo: string; status: string } | null };
  quebra: { codigo: string; atrasoEm: string; status: string } | null;
  somenteCobrar: boolean;
}

export type RespostaBusca = { tipo: "ok"; dados: ClienteCarregado } | { tipo: "naoEncontrado" } | { tipo: "erro"; mensagem: string };

export async function buscarCliente(documento: string): Promise<RespostaBusca> {
  await usuarioAtual();
  const d = soDigitos(String(documento));
  if (d.length !== 11 && d.length !== 14) return { tipo: "erro", mensagem: "Digite um CPF (11 dígitos) ou CNPJ (14 dígitos)." };
  try {
    const api = ixc();
    const c = await api.buscarCliente(d);
    if (!c) return { tipo: "naoEncontrado" };
    const [regras, abertas, hist] = await Promise.all([obterRegras(), api.faturasAbertas(c.id), historicoCliente(c.id)]);
    const dia = hoje();
    const faturas = calcularFaturas(abertas, dia, regras);
    const q = await quebraRecente(c.id, regras, dia);
    return {
      tipo: "ok",
      dados: {
        cliente: {
          id: c.id,
          nome: c.nome,
          documento: c.documento,
          telefone: c.telefone,
          bloqueado: c.bloqueado,
          contratos: c.contratos.map(({ numero, plano, local, ativacao, fidelidadeMeses, mensalidade }) => ({
            numero,
            plano,
            local,
            ativacao,
            fidelidadeMeses,
            mensalidade,
          })),
        },
        faturas,
        regras,
        hoje: dia,
        historico: {
          resumo: hist.resumo,
          ultimo: hist.ultimo,
          emAndamento: hist.emAndamento ? { codigo: hist.emAndamento.codigo, status: hist.emAndamento.status } : null,
        },
        quebra: q ? { codigo: q.codigo, atrasoEm: q.atrasoEm!, status: q.status } : null,
        somenteCobrar: somenteCobrar(faturas, regras),
      },
    };
  } catch (e) {
    if (e instanceof IxcErro) return { tipo: "erro", mensagem: e.message };
    throw e;
  }
}

/** Valor digitado; NaN = campo vazio ou inválido (o cálculo devolve a mensagem certa). */
const num = z.union([z.number(), z.nan()]);

const Extra = z.discriminatedUnion("tipo", [
  z.object({
    tipo: z.literal("Equipamento"),
    contrato: z.string().min(1),
    descricao: z.string().trim().min(1, "Descreva o equipamento.").max(200),
    qtd: z.number().int().min(1, "Quantidade de equipamentos inválida.").max(50),
    valorUnitario: z.number().positive("Valor do equipamento inválido.").max(100_000),
  }),
  z.object({ tipo: z.literal("Multa fidelidade"), contrato: z.string().min(1) }),
]);
export type ExtraPedido = z.infer<typeof Extra>;

/** Monta as cobranças novas com os dados do IXC (o valor da multa nunca vem do navegador). */
function montarExtras(
  extras: ExtraPedido[],
  cliente: { contratos: ContratoFidelidade[] },
  dia: Dia,
  regras: Regras,
): Fatura[] | string {
  const lista: Fatura[] = [];
  for (const [i, e] of extras.entries()) {
    const ct = cliente.contratos.find((c) => c.numero === e.contrato);
    if (!ct) return `O contrato ${e.contrato} não é deste cliente.`;
    const id = `nova-${i + 1}`;
    if (e.tipo === "Equipamento") {
      lista.push(cobrancaEquipamento(id, { contrato: ct.numero, descricao: e.descricao, qtd: e.qtd, valorUnitario: e.valorUnitario }, dia));
    } else {
      if (lista.some((f) => f.tipo === "Multa fidelidade" && f.contrato === ct.numero)) return `A multa fidelidade do contrato ${ct.numero} foi adicionada duas vezes.`;
      const f = cobrancaMultaFidelidade(id, ct, dia, regras);
      if (!f) return `O contrato ${ct.numero} está fora da fidelidade: não há multa a cobrar.`;
      lista.push(f);
    }
  }
  return lista;
}

const PedidoFechar = z.object({
  clienteId: z.string().min(1),
  faturaIds: z.array(z.string().min(1)),
  extras: z.array(Extra).max(20),
  opcao: z.enum(["parc", "vista", "custom"]),
  entrada: num,
  parcelas: z.number().int().min(1).max(12),
  customTipo: z.enum(["parc", "quit"]),
  customEntrada: num,
  customParcelas: z.number().int().min(1).max(12),
  quitacao: num,
  motivo: z.string().max(1000),
});

export type PedidoFechar = z.infer<typeof PedidoFechar>;
export type RespostaFechar = { tipo: "ok"; codigo: string; pendente: boolean } | { tipo: "erro"; mensagem: string };

export async function fecharAcordo(pedido: PedidoFechar): Promise<RespostaFechar> {
  const usuario = await usuarioAtual();
  const p = PedidoFechar.safeParse(pedido);
  if (!p.success) return { tipo: "erro", mensagem: p.error.issues[0].message };
  const dados = p.data;

  try {
    const api = ixc();
    const cliente = await api.clientePorId(dados.clienteId);
    if (!cliente) return { tipo: "erro", mensagem: "Cliente não encontrado no IXC." };

    // Recalcula tudo no servidor com as faturas de agora: o navegador só diz QUAIS escolheu.
    const [regras, abertas] = await Promise.all([obterRegras(), api.faturasAbertas(cliente.id)]);
    const dia = hoje();
    const extras = montarExtras(dados.extras, cliente, dia, regras);
    if (typeof extras === "string") return { tipo: "erro", mensagem: extras };
    const todas = calcularFaturas([...abertas, ...extras], dia, regras);
    if (somenteCobrar(todas, regras)) return { tipo: "erro", mensagem: "Cliente com uma única fatura pequena: não formalizamos acordo." };
    const ids = new Set(dados.faturaIds);
    const doIxc = todas.filter((f) => ids.has(f.id));
    if (doIxc.length !== ids.size) {
      return { tipo: "erro", mensagem: "As faturas do cliente mudaram no IXC (alguma foi paga ou cancelada). Busque o cliente de novo." };
    }
    const sel = todas.filter((f) => ids.has(f.id) || f.nova);
    if (!sel.length) return { tipo: "erro", mensagem: "Selecione ao menos um débito." };

    const quebra = await quebraRecente(cliente.id, regras, dia);
    const proposta = simularProposta(sel, dia, regras, { ...dados, quebraRecente: !!quebra });
    if (proposta.erro) return { tipo: "erro", mensagem: proposta.erro };

    const r = await criarAcordo({ cliente, faturas: sel, proposta, motivo: dados.opcao === "custom" ? dados.motivo : "", usuario, dia });
    // Atualiza também o menu (contador de aprovações), que fica no layout.
    revalidatePath("/", "layout");
    return { tipo: "ok", ...r };
  } catch (e) {
    if (e instanceof IxcErro || e instanceof ErroAcordo) return { tipo: "erro", mensagem: e.message };
    throw e;
  }
}
